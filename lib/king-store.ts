import { KING_PUSH_TTL, type KingPushEvent } from '../domain/king-push.ts';
import { randomUUID, randomBytes } from 'node:crypto';
import { createKingTables } from './king-tables.ts';
import type { KingTable, KingWaiterCall } from '../domain/king-tables.ts';
import { publicKingOrder, validTrackingToken } from '../domain/king-tracking.ts';
import { KingOrderError, orderStatusLabels, prepareKingOrder, type KingOrder, type OrderStatus } from '../domain/king-checkout.ts';
import type { KingProduct } from '../domain/king-cart.ts';
import { kingProductLimit } from '../domain/king-cart.ts';
import { paymentMethod } from '../domain/king-payments.ts';
import { adminInteger, adminText, businessDay, nextOrderStatus, validateProduct, type FinanceEntry, type StockMovement } from '../domain/king-admin.ts';

export type KingState = { version: 1; tables?:KingTable[]; deletedTableIds?:string[]; waiterCalls?:KingWaiterCall[]; pushEvents?: KingPushEvent[]; deliveryFee: number; nextNumber: number; orders: KingOrder[]; products: KingProduct[]; storeOpen: boolean; finance: FinanceEntry[]; movements: StockMovement[] };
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
    ...createKingTables(persistence),
    async track(token: unknown) {
      if (!validTrackingToken(token)) throw new KingOrderError('Link de acompanhamento não encontrado.',404);
      const order = (await read()).orders.find(order=>order.trackingToken===token);
      if (!order) throw new KingOrderError('Link de acompanhamento não encontrado.',404);
      return publicKingOrder(order);
    },
    /** Offline maintenance import: caller must stop other processes using this local directory. */
    importCatalog(input:unknown,replaceIds:readonly string[],expectedProducts:readonly KingProduct[]){return persistence.transaction(async({read,write})=>{
      if(!Array.isArray(input)||!input.length||input.length>200)throw new KingOrderError('Catálogo inválido.');
      const incoming=input.map(product=>validateProduct(product as Record<string,unknown>));
      if(new Set(incoming.map(product=>product.id)).size!==incoming.length)throw new KingOrderError('Há códigos repetidos no catálogo.');
      const state=await read();
      if(JSON.stringify(state.products)!==JSON.stringify(expectedProducts))throw new KingOrderError('O catálogo mudou. Confira as alterações antes de importar.',409);
      const remove=new Set(replaceIds);
      if(state.orders.some(order=>!['completed','cancelled'].includes(order.status)&&order.items.some(item=>remove.has(item.id))))throw new KingOrderError('Conclua ou cancele os pedidos dos produtos substituídos antes da importação.',409);
      const incomingIds=new Set(incoming.map(product=>product.id));
      const merged=incoming.map(product=>{const previous=state.products.find(p=>p.id===product.id);return previous?{...product,stock:previous.stock,active:previous.active,lowStock:previous.lowStock,maxQty:previous.maxQty,featured:previous.featured}:product;});
      state.products=[...merged,...state.products.filter(product=>!remove.has(product.id)&&!incomingIds.has(product.id))];
      await write(state);return state;
    });},
    pendingPush:async()=> (await read()).pushEvents?.filter(event=>event.nextAttemptAt<=Date.now())??[],
    settlePush(id:string,delivered:string[],done:boolean){return persistence.transaction(async({read,write})=>{
      const state=await read(),event=state.pushEvents?.find(event=>event.id===id);if(!event)return;
      if(done||Date.now()-event.createdAt>KING_PUSH_TTL)state.pushEvents=state.pushEvents!.filter(event=>event.id!==id);
      else {event.delivered=[...new Set([...event.delivered,...delivered])];event.attempts++;event.nextAttemptAt=Date.now()+Math.min(300000,15000*2**Math.min(event.attempts,5));}
      await write(state);
    });},
    create(input: unknown) { return persistence.transaction(async ({read,write}) => {
      const state = await read(), requestId = (input as { requestId?: unknown } | null)?.requestId;
      const previous = state.orders.find(order => order.requestId === requestId);
      if (previous) {
        if (!previous.trackingToken) { previous.trackingToken=randomBytes(32).toString('hex'); await write(state); }
        return previous;
      }
      if (!state.storeOpen) throw new KingOrderError('A loja está fechada para novos pedidos no momento.', 409);
      const prepared = prepareKingOrder(input, state.products, state.deliveryFee), now = new Date().toISOString();
      const prices = (input as { expectedPrices?: Record<string, number> }).expectedPrices;
      const quantities = new Map<string,number>();
      for (const item of prepared.items) {
        const product = state.products.find(p => p.id === item.id)!;
        const count = (quantities.get(item.id) ?? 0) + item.quantity;
        quantities.set(item.id,count);
        if (count > kingProductLimit(product)) throw new KingOrderError(`${product.name}: indisponível ou quantidade acima do saldo/limite. Atualize a sacola.`,409);
        if (prices && prices[item.key ?? item.id] !== item.unitPrice) throw new KingOrderError('O preço de um produto mudou. Confira a sacola e revise novamente.',409);
      }
      const order: KingOrder = { ...prepared, id: randomUUID(), trackingToken: randomBytes(32).toString('hex'), number: state.nextNumber++, status: "received", createdAt: now, updatedAt: now };
      order.reservedStock = [];
      for (const item of order.items) {
        const product = state.products.find(p => p.id === item.id)!;
        if (product.stock !== null && product.stock !== undefined) { product.stock -= item.quantity; order.reservedStock.push(item.id); state.movements.unshift({id:randomUUID(), productId:item.id, delta:-item.quantity, reason:`Pedido KB-${order.number}`, createdAt:now}); }
      }
      state.orders.unshift(order); state.pushEvents??=[];state.pushEvents.push({id:order.id,code:`KB${String(order.number).padStart(4,'0')}`,createdAt:Date.parse(now),delivered:[],attempts:0,nextAttemptAt:0}); await write(state); return order;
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
        if (previous) { product.stock = previous.stock; if(body.featured===undefined)product.featured=previous.featured; state.products[state.products.indexOf(previous)] = product; }
        else { state.products.push(product); if (product.stock) state.movements.unshift({id:randomUUID(),productId:product.id,delta:product.stock,reason:'Saldo inicial',createdAt:now}); }
      } else if (body.kind === 'availability' || body.kind === 'price' || body.kind === 'stock' || body.kind === 'featured') {
        const product = state.products.find(p => p.id === body.id);
        if (!product) throw new KingOrderError('Produto não encontrado.',404);
        if (body.kind === 'availability') { if (typeof body.active !== 'boolean') throw new KingOrderError('Disponibilidade inválida.'); product.active = body.active; }
        if (body.kind === 'featured') { if(typeof body.featured!=='boolean')throw new KingOrderError('Confira a sugestão.');product.featured=body.featured; }
        if (body.kind === 'price') {
          product.price = adminInteger(body.price,'o preço',1);
          if (product.priceOnRequest) {
            const description = product.ingredients.replace(/\s*Valor a consultar\.\s*$/i,'').trim();
            if (description.length >= 3) product.ingredients = description;
          }
          product.priceOnRequest=false;
        }
        if (body.kind === 'stock') {
          const stock = body.stock === null ? null : adminInteger(body.stock,'o estoque'), reason = adminText(body.reason,'o motivo do ajuste',200,3);
          const previous = product.stock;
          // Do not discard reservations while orders are in progress.
          if (stock === null && state.orders.some(o => !['completed','cancelled'].includes(o.status) && o.reservedStock?.includes(product.id))) throw new KingOrderError('Conclua ou cancele os pedidos deste produto antes de desativar o controle de estoque.',409);
          product.stock = stock; product.lowStock = adminInteger(body.lowStock,'o alerta de estoque');
          state.movements.unshift({id:randomUUID(),productId:product.id,delta:(stock??0)-(previous??0),reason:stock===null?`Controle desativado: ${reason}`:previous==null?`Controle ativado: ${reason}`:reason,createdAt:now});
        }
      } else if (body.kind === 'sale') {
        const id = adminText(body.id,'o identificador',36);
        if (!/^[a-f\d-]{36}$/i.test(id) || !Array.isArray(body.sale) || !body.sale.length || body.sale.length>200) throw new KingOrderError('Confira os produtos da venda.');
        const previous = state.finance.find(entry=>entry.id===id);
        if(previous){
          const same = previous.paymentMethod===body.paymentMethod && previous.sale && previous.sale.length===body.sale.length && previous.sale.every((line,index)=>{
            const request=(body.sale as Record<string,unknown>[])[index];
            return request && line.id===request.id && line.quantity===request.quantity && line.unitPrice===request.unitPrice;
          });
          if(!same) throw new KingOrderError('Este registro já pertence a outra venda.',409);
          return state;
        }
        const method=paymentMethod(body.paymentMethod);
        if(!method) throw new KingOrderError('Escolha a forma de pagamento da venda.');
        const seen = new Set<string>();
        const sale = body.sale.map(raw=>{
          if(!raw || typeof raw!=='object' || seen.has(raw.id)) throw new KingOrderError('Confira os itens da venda.');
          const product=state.products.find(p=>p.id===raw.id);
          if(!product || product.active===false) throw new KingOrderError('Um produto está indisponível.',409);
          seen.add(product.id);
          const quantity=adminInteger(raw.quantity,'a quantidade',1,Math.min(product.stock??99,product.maxQty??99));
          const unitPrice=adminInteger(raw.unitPrice,'o preço unitário',1);
          if(!product.priceOnRequest && unitPrice!==product.price) throw new KingOrderError('O preço mudou. Confira o produto novamente.',409);
          return {id:product.id,name:product.name,quantity,unitPrice};
        });
        const value=sale.reduce((sum,item)=>sum+item.quantity*item.unitPrice,0);
        for(const line of sale){
          const product=state.products.find(p=>p.id===line.id)!;
          if(product.stock!=null){
            product.stock-=line.quantity;
            state.movements.unshift({id:randomUUID(),productId:line.id,delta:-line.quantity,reason:'Venda avulsa',createdAt:now});
          }
        }
        state.finance.unshift({id,type:'income',description:sale.map(item=>item.quantity+'× '+item.name).join(', '),sale,value,paymentMethod:method,date:businessDay(new Date(now)),createdAt:now});
      } else if (body.kind === 'finance') {
        const id = adminText(body.id,'o identificador',80);
        if (!/^[a-f\d-]{36}$/i.test(id)) throw new KingOrderError('Identificador inválido.');
        if (body.type !== 'income' && body.type !== 'expense') throw new KingOrderError('Tipo de lançamento inválido.');
        const date = adminText(body.date,'a data',10);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < '2000-01-01' || date > businessDay() || !Number.isFinite(Date.parse(`${date}T12:00:00-03:00`)) || businessDay(new Date(`${date}T12:00:00-03:00`)) !== date) throw new KingOrderError('Informe uma data válida até hoje.');
        const method=paymentMethod(body.paymentMethod);
        if(body.paymentMethod!==undefined&&!method) throw new KingOrderError('Forma de pagamento inválida.');
        const entry:FinanceEntry={id,type:body.type,description:adminText(body.description,'a descrição',200,3),value:adminInteger(body.value,'o valor',1),date,createdAt:now,...(method?{paymentMethod:method}:{})};
        const previous=state.finance.find(e=>e.id===id);
        if(previous){
          if(previous.type!==entry.type||previous.description!==entry.description||previous.value!==entry.value||previous.date!==entry.date||previous.paymentMethod!==entry.paymentMethod)throw new KingOrderError('Este lançamento já foi registrado com outros dados. Confira o caixa antes de lançar outro valor.',409);
          return state;
        }
        state.finance.unshift(entry);
      } else throw new KingOrderError('Operação não reconhecida.');
      await write(state); return state;
    }); },
  };
}
