import { randomUUID } from 'node:crypto';
import { KingOrderError, orderStatusLabels, prepareKingOrder, type KingOrder, type OrderStatus } from '../domain/king-checkout.ts';
import type { KingProduct } from '../domain/king-cart.ts';
import { kingProductLimit } from '../domain/king-cart.ts';
import { adminInteger, adminText, businessDay, nextOrderStatus, validateProduct, type FinanceEntry, type StockMovement } from '../domain/king-admin.ts';

export type KingState = { version: 1; deliveryFee: number; nextNumber: number; orders: KingOrder[]; products: KingProduct[]; storeOpen: boolean; finance: FinanceEntry[]; movements: StockMovement[] };
export type KingSession = { read: () => Promise<KingState>; write: (state: KingState) => Promise<void> };
export type KingPersistence = { read: () => Promise<KingState>; transaction: <T>(action: (session: KingSession) => Promise<T>) => Promise<T> };
export function initialKingState(products: readonly KingProduct[]): KingState {
  return {version:1,deliveryFee:300,nextNumber:1,orders:[],products:products.map(p=>({...p,active:true,stock:null,lowStock:5,maxQty:99})),storeOpen:true,finance:[],movements:[]};
}
/** Shared business rules. Every mutation must run in one persistence transaction. */
export function createKingStore(persistence: KingPersistence) {
  const read = persistence.read;
  return {
    read,
    create(input: unknown) { return persistence.transaction(async ({read,write}) => {
      const state = await read(), requestId = (input as { requestId?: unknown } | null)?.requestId;
      const previous = state.orders.find(order => order.requestId === requestId);
      if (previous) return previous;
      if (!state.storeOpen) throw new KingOrderError('A loja está fechada para novos pedidos no momento.', 409);
      const prepared = prepareKingOrder(input, state.products, state.deliveryFee), now = new Date().toISOString();
      const prices = (input as { expectedPrices?: Record<string, number> }).expectedPrices;
      for (const item of prepared.items) {
        const product = state.products.find(p => p.id === item.id)!;
        if (item.quantity > kingProductLimit(product)) throw new KingOrderError(`${product.name}: indisponível ou quantidade acima do saldo/limite. Atualize a sacola.`,409);
        if (prices && prices[item.id] !== product.price) throw new KingOrderError('O preço de um produto mudou. Confira a sacola e revise novamente.',409);
      }
      const order: KingOrder = { ...prepared, id: randomUUID(), number: state.nextNumber++, status: "received", createdAt: now, updatedAt: now };
      order.reservedStock = [];
      for (const item of order.items) {
        const product = state.products.find(p => p.id === item.id)!;
        if (product.stock !== null && product.stock !== undefined) { product.stock -= item.quantity; order.reservedStock.push(item.id); state.movements.unshift({id:randomUUID(), productId:item.id, delta:-item.quantity, reason:`Pedido KB-${order.number}`, createdAt:now}); }
      }
      state.orders.unshift(order); await write(state); return order;
    }); },
    setDeliveryFee(deliveryFee: unknown) { return persistence.transaction(async ({read,write}) => {
      if (typeof deliveryFee !== "number" || !Number.isSafeInteger(deliveryFee) || deliveryFee < 0 || deliveryFee > 100_000) throw new KingOrderError("Informe uma taxa entre R$ 0,00 e R$ 1.000,00.");
      const state = await read(); state.deliveryFee = deliveryFee; await write(state); return deliveryFee;
    }); },
    setStatus(id: string, status: unknown) { return persistence.transaction(async ({read,write}) => {
      if (typeof status !== "string" || !Object.hasOwn(orderStatusLabels, status)) throw new KingOrderError("Situação do pedido inválida.");
      const state = await read(), order = state.orders.find(item => item.id === id);
      if (!order) throw new KingOrderError("Pedido não encontrado.", 404);
      if (order.status === status) return order;
      if (nextOrderStatus[order.status] !== status && !(status === 'cancelled' && !['completed','cancelled'].includes(order.status))) throw new KingOrderError('Esta etapa não pode ser alterada. Atualize o painel.',409);
      if (status === 'cancelled') for (const item of order.items) {
        const product = state.products.find(p => p.id === item.id);
        if (order.reservedStock?.includes(item.id) && product?.stock !== null && product?.stock !== undefined) { product.stock += item.quantity; state.movements.unshift({id:randomUUID(),productId:item.id,delta:item.quantity,reason:`Cancelamento KB-${order.number}`,createdAt:new Date().toISOString()}); }
      }
      order.status = status as OrderStatus; order.updatedAt = new Date().toISOString();
      if (status === 'completed') order.completedAt = order.updatedAt;
      await write(state); return order;
    }); },
    manage(input: unknown) { return persistence.transaction(async ({read,write}) => {
      if (!input || typeof input !== 'object' || Array.isArray(input)) throw new KingOrderError('Alteração inválida.');
      const body = input as Record<string,unknown>, state = await read(), now = new Date().toISOString();
      if (body.kind === 'store') {
        if (typeof body.open !== 'boolean') throw new KingOrderError('Informe o funcionamento da loja.');
        state.storeOpen = body.open;
      } else if (body.kind === 'product') {
        const product = validateProduct(body), previous = state.products.find(p => p.id === product.id);
        if (body.isNew === true && previous) throw new KingOrderError('Este código já pertence a outro produto. Escolha um código diferente.',409);
        // Existing balances change only through the adjustment operation, with a reason.
        if (previous) { product.stock = previous.stock; state.products[state.products.indexOf(previous)] = product; }
        else { state.products.push(product); if (product.stock) state.movements.unshift({id:randomUUID(),productId:product.id,delta:product.stock,reason:'Saldo inicial',createdAt:now}); }
      } else if (body.kind === 'availability' || body.kind === 'price' || body.kind === 'stock') {
        const product = state.products.find(p => p.id === body.id);
        if (!product) throw new KingOrderError('Produto não encontrado.',404);
        if (body.kind === 'availability') { if (typeof body.active !== 'boolean') throw new KingOrderError('Disponibilidade inválida.'); product.active = body.active; }
        if (body.kind === 'price') product.price = adminInteger(body.price,'o preço',1);
        if (body.kind === 'stock') {
          const stock = body.stock === null ? null : adminInteger(body.stock,'o estoque'), reason = adminText(body.reason,'o motivo do ajuste',200,3);
          const previous = product.stock;
          // Do not discard reservations while orders are in progress.
          if (stock === null && state.orders.some(o => !['completed','cancelled'].includes(o.status) && o.reservedStock?.includes(product.id))) throw new KingOrderError('Conclua ou cancele os pedidos deste produto antes de desativar o controle de estoque.',409);
          product.stock = stock; product.lowStock = adminInteger(body.lowStock,'o alerta de estoque');
          state.movements.unshift({id:randomUUID(),productId:product.id,delta:(stock??0)-(previous??0),reason:stock===null?`Controle desativado: ${reason}`:previous==null?`Controle ativado: ${reason}`:reason,createdAt:now});
        }
      } else if (body.kind === 'finance') {
        const id = adminText(body.id,'o identificador',80);
        if (!/^[a-f\d-]{36}$/i.test(id)) throw new KingOrderError('Identificador inválido.');
        if (body.type !== 'income' && body.type !== 'expense') throw new KingOrderError('Tipo de lançamento inválido.');
        const date = adminText(body.date,'a data',10);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < '2000-01-01' || date > businessDay() || !Number.isFinite(Date.parse(`${date}T12:00:00-03:00`)) || businessDay(new Date(`${date}T12:00:00-03:00`)) !== date) throw new KingOrderError('Informe uma data válida até hoje.');
        const entry:FinanceEntry={id,type:body.type,description:adminText(body.description,'a descrição',200,3),value:adminInteger(body.value,'o valor',1),date,createdAt:now};
        const previous=state.finance.find(e=>e.id===id);
        if(previous){
          if(previous.type!==entry.type||previous.description!==entry.description||previous.value!==entry.value||previous.date!==entry.date)throw new KingOrderError('Este lançamento já foi registrado com outros dados. Confira o caixa antes de lançar outro valor.',409);
          return state;
        }
        state.finance.unshift(entry);
      } else throw new KingOrderError('Operação não reconhecida.');
      await write(state); return state;
    }); },
  };
}
