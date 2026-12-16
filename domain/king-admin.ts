import type { KingTable, KingWaiterCall } from './king-tables.ts';
import type { KingProduct } from './king-cart.ts';
import { KingOrderError, type KingOrder, type OrderStatus, type PaymentMethod } from './king-checkout.ts';

export type StockMovement = { id: string; productId: string; delta: number; reason: string; createdAt: string };
export type FinanceEntry = { id: string; type: 'income' | 'expense'; description: string; value: number; date: string; createdAt: string; paymentMethod?:PaymentMethod; sale?:{id:string;name:string;quantity:number;unitPrice:number}[] };
export type KingDashboard = { tables?:KingTable[]; waiterCalls?:KingWaiterCall[]; orders: KingOrder[]; products: KingProduct[]; deliveryFee: number; storeOpen: boolean; movements: StockMovement[]; finance: FinanceEntry[] };
export const nextOrderStatus: Partial<Record<OrderStatus, OrderStatus>> = { received: 'preparing', preparing: 'delivering', delivering: 'completed' };
export const businessDay = (time = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bahia', year: 'numeric', month: '2-digit', day: '2-digit' }).format(time);
export const normalizeSearch = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR').trim().replace(/\s+/g, ' ');
export const normalizePhone = (value: string) => value.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
export const orderDate = (value: string) => new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Bahia', dateStyle: 'short', timeStyle: 'short' }).format(new Date(value));
export function adminText(value: unknown, label: string, max: number, min = 1) {
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max) throw new KingOrderError(`Confira ${label}.`);
  return value.trim();
}
export function adminInteger(value: unknown, label: string, min = 0, max = 1_000_000) {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < min || value > max) throw new KingOrderError(`Confira ${label}.`);
  return value;
}
export const extraTypes: Record<string,string> = {refrigerante:'Refrigerante',suco:'Suco',agua:'Água',energetico:'Energético','batata-frita':'Batata frita',outros:'Outros produtos'};
export const isAccompaniment = (product:KingProduct) => !!product.extraType || ['Batatas','Bebidas','Outros','Petiscos','Drinks'].includes(product.category);
export function validateProduct(input: Record<string, unknown>): KingProduct {
  const id = adminText(input.id, 'o código do produto', 80);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new KingOrderError('Use apenas letras minúsculas, números e hífens no código.');
  if (!['Clássicos', 'Artesanais', 'Batatas', 'Bebidas', 'Combos', 'Outros', 'Hambúrgueres', 'Petiscos', 'Drinks'].includes(String(input.category))) throw new KingOrderError('Escolha a categoria.');
  const image = input.image === '' ? '' : adminText(input.image, 'a foto', 200);
  if (image && !/^\/king-burguer\/produtos\/[a-z0-9-]+\.(png|webp)$/.test(image)) throw new KingOrderError('Escolha uma foto local do cardápio.');
  if (typeof input.active !== 'boolean') throw new KingOrderError('Confira a disponibilidade.');
  const extraType = typeof input.extraType === 'string' ? input.extraType : '';
  if (extraType && !Object.hasOwn(extraTypes, extraType)) throw new KingOrderError('Escolha o tipo do acompanhamento.');
  const productName = input.productName ? adminText(input.productName, 'o nome ou marca', 80) : '';
  const flavor = input.flavor ? adminText(input.flavor, 'o sabor', 80) : '';
  const size = input.size ? adminText(input.size, 'o tamanho ou porção', 60) : '';
  if (['refrigerante','suco'].includes(extraType) && !flavor) throw new KingOrderError('Informe o sabor da bebida.');
  if (extraType && (!productName || !size)) throw new KingOrderError('Informe o nome/marca e tamanho do acompanhamento.');
  if (input.featured !== undefined && typeof input.featured !== 'boolean') throw new KingOrderError('Confira a sugestão de acompanhamento.');
  if(input.priceOnRequest!==undefined&&typeof input.priceOnRequest!=='boolean')throw new KingOrderError('Confira o preço a consultar.');
  return { priceOnRequest: input.priceOnRequest===true, extraType, productName, flavor, size, featured: input.featured === true, id, name: adminText(input.name, 'o nome', 100, 2), category: String(input.category), ingredients: adminText(input.ingredients, 'a descrição', 500, 3), image, price: adminInteger(input.price, 'o preço', input.priceOnRequest===true?0:1), active: input.active, stock: input.stock === null ? null : adminInteger(input.stock, 'o saldo'), lowStock: adminInteger(input.lowStock, 'o alerta de estoque'), maxQty: adminInteger(input.maxQty, 'o limite por pedido', 1, 99) };
}
export function customerProfiles(orders: KingOrder[]) {
  const profiles = new Map<string, { id: string; name: string; phone: string; address: string; orders: KingOrder[]; spent: number }>();
  for (const order of orders.filter(o => o.status === 'completed').sort((a,b) => b.createdAt.localeCompare(a.createdAt)||b.number-a.number)) {
    const id = normalizePhone(order.customer.phone), c = order.customer;
    const profile = profiles.get(id) ?? { id, name: c.name, phone: c.phone, address: `${c.street}, ${c.number} · ${c.neighborhood} · ${c.city}`, orders: [], spent: 0 };
    profile.orders.push(order); profile.spent += order.total; profiles.set(id, profile);
  }
  return [...profiles.values()].sort((a,b) => a.name.localeCompare(b.name,'pt-BR') || a.id.localeCompare(b.id));
}
export function customerHistory(orders:KingOrder[], phone:string) { return orders.filter(o=>normalizePhone(o.customer.phone)===normalizePhone(phone)).toSorted((a,b)=>b.createdAt.localeCompare(a.createdAt)||b.number-a.number); }
export function financeRows(orders: KingOrder[], entries: FinanceEntry[]) {
  return [...orders.filter(o => o.status === 'completed').map(o => ({ id: o.id, date: businessDay(new Date(o.completedAt ?? o.updatedAt)), createdAt:o.completedAt ?? o.updatedAt, orderCreatedAt:o.createdAt, paymentMethod:o.payment.method, description: `KB-${String(o.number).padStart(4,'0')} · ${o.customer.name}`, type: 'income' as const, value: o.total, origin: 'Venda concluída' })), ...entries.map(e => ({ ...e, orderCreatedAt:undefined, origin: e.sale ? 'Venda avulsa' : 'Lançamento manual' }))].sort((a,b) => b.date.localeCompare(a.date)||(b.createdAt??'').localeCompare(a.createdAt??'')||a.id.localeCompare(b.id));
}
export function periodIncludes(date: string, period: string, today = businessDay()) {
  if (period === 'all') return true;
  if (period === 'today') return date === today;
  if (period === 'week') { const start = new Date(`${today}T12:00:00-03:00`); start.setUTCDate(start.getUTCDate()-6); return date >= businessDay(start) && date <= today; }
  return date.slice(0,7) === today.slice(0,7);
}
export function dashboardReport(data: KingDashboard, today = businessDay()) {
  const rows = financeRows(data.orders, data.finance).filter(row => periodIncludes(row.date, 'month', today));
  const income = rows.filter(r => r.type === 'income').reduce((s,r) => s+r.value,0), expenses = rows.filter(r => r.type === 'expense').reduce((s,r) => s+r.value,0);
  const sales = data.orders.filter(o => o.status === 'completed' && periodIncludes(businessDay(new Date(o.completedAt ?? o.updatedAt)), 'month', today));
  const saleRows=rows.filter(row=>row.origin==='Venda concluída'||row.origin==='Venda avulsa');
  const saleTotal=saleRows.reduce((sum,row)=>sum+row.value,0);
  const received = data.orders.filter(o => o.status !== 'cancelled' && periodIncludes(businessDay(new Date(o.createdAt)), 'month', today));
  const weekdays = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map(label => ({ label, count: 0 }));
  received.forEach(o => weekdays[new Date(`${businessDay(new Date(o.createdAt))}T12:00:00-03:00`).getUTCDay()].count++);
  return { income, expenses, balance: income-expenses, average: saleRows.length ? Math.round(saleTotal/saleRows.length) : 0, count: received.length, completed: saleRows.length, weekdays, top: customerProfiles(sales).toSorted((a,b)=>b.spent-a.spent||b.orders.length-a.orders.length||a.name.localeCompare(b.name,'pt-BR'))[0], topTies: (()=>{const profiles=customerProfiles(sales);const peak=Math.max(0,...profiles.map(c=>c.spent));return profiles.filter(c=>c.spent===peak).length;})(), peakDays: weekdays.filter(d=>d.count>0&&d.count===Math.max(...weekdays.map(d=>d.count))).map(d=>d.label) };
}

export function financeTrend(data:Pick<KingDashboard,'orders'|'finance'>, today=businessDay()) {
 const current=today.slice(0,7);
 const rows=financeRows(data.orders,data.finance);
 return Array.from({length:12},(_,index)=>{
  const date=new Date(`${current}-01T12:00:00-03:00`);date.setUTCMonth(date.getUTCMonth()+index-6);
  const key=businessDay(date).slice(0,7), future=key>current;
  const monthRows=rows.filter(r=>r.date.startsWith(key));
  return {key,label:new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Bahia',month:'short',year:'2-digit'}).format(date), status:future?'upcoming':key===current?'current':'closed',income:future?null:monthRows.filter(r=>r.type==='income').reduce((s,r)=>s+r.value,0),balance:future?null:monthRows.reduce((s,r)=>s+(r.type==='income'?r.value:-r.value),0)};
 });
}
