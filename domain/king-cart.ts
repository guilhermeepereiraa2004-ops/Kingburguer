export type KingProduct = { id: string; name: string; category: string; price: number; ingredients: string; image: string; active?: boolean; stock?: number | null; lowStock?: number; maxQty?: number; extraType?: string; productName?: string; flavor?: string; size?: string; featured?: boolean; priceOnRequest?: boolean };
import { acceptsExtras, burgerExtras, variantKey } from './king-extras.ts';
import { isKingDeliveryProduct } from './king-delivery.ts';
export const kingProductLimit = (product: KingProduct) => !isKingDeliveryProduct(product) || product.active === false || product.priceOnRequest || product.price <= 0 ? 0 : Math.min(product.maxQty ?? 99, product.stock ?? 99);
export const kingRemaining = (product:KingProduct, inCart:number) => Math.max(0,kingProductLimit(product)-inCart);
export type KingCart = Record<string, number>;
export type KingCartLine = { key:string; product: KingProduct; name:string; unitPrice:number; quantity: number; total: number; extras:typeof burgerExtras };
const reais = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export const kingMoney = (value: number) => reais.format(value / 100);
export function changeKingQuantity(cart: KingCart, id: string, delta: number): KingCart {
  if (!Number.isSafeInteger(delta)) return cart;
  const next = { ...cart }, quantity = Math.max(0, Math.min(99, (cart[id] || 0) + delta));
  if (quantity) next[id] = quantity; else delete next[id];
  return next;
}
export function productQuantity(cart:KingCart,id:string) {
  return Object.entries(cart).reduce((sum,[key,qty]) => key.split('+')[0] === id ? sum+qty : sum,0);
}
export function resolveCartLine(key:string, quantity:unknown, products:readonly KingProduct[]):KingCartLine|null {
  const [id,...ids] = key.split('+');
  const product = products.find(item => item.id===id);
  if (!product || typeof quantity !== 'number' || !Number.isSafeInteger(quantity) || quantity<1 || quantity>99) return null;
  const extras = burgerExtras.filter(extra=>ids.includes(extra.id));
  if (ids.length && (!acceptsExtras(product) || extras.length!==ids.length || variantKey(id,ids)!==key)) return null;
  const unitPrice = product.price + extras.reduce((sum,extra)=>sum+extra.price,0);
  const name = [product.name,...extras.map(extra=>extra.name)].join(' + ');
  return {key,product,name,unitPrice,quantity,total:unitPrice*quantity,extras};
}
export function kingCartLines(cart: KingCart, products: readonly KingProduct[]): KingCartLine[] {
  return Object.entries(cart).map(([key,qty])=>resolveCartLine(key,qty,products)).filter(line=>line!==null);
}
export function kingOrderText(lines: KingCartLine[], notes: string) {
  const subtotal = lines.reduce((sum, line) => sum + line.total, 0);
  return ["Meu pedido — King Burger", "", ...lines.map(({ name, quantity, total }) => `${quantity}× ${name} — ${kingMoney(total)}`), "", `Subtotal dos produtos: ${kingMoney(subtotal)}`, "Entrega e disponibilidade: a confirmar com a hamburgueria.", ...(notes.trim() ? ["", `Observações: ${notes.trim()}`] : [])].join("\n");
}
