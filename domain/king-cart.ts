export type KingProduct = { id: string; name: string; category: string; price: number; ingredients: string; image: string; active?: boolean; stock?: number | null; lowStock?: number; maxQty?: number; extraType?: string; productName?: string; flavor?: string; size?: string; featured?: boolean; priceOnRequest?: boolean };
import { isKingDeliveryProduct } from './king-delivery.ts';
export const kingProductLimit = (product: KingProduct) => !isKingDeliveryProduct(product) || product.active === false || product.priceOnRequest || product.price <= 0 ? 0 : Math.min(product.maxQty ?? 99, product.stock ?? 99);
export const kingRemaining = (product:KingProduct, inCart:number) => Math.max(0,kingProductLimit(product)-inCart);
export type KingCart = Record<string, number>;
export type KingCartLine = { product: KingProduct; quantity: number; total: number };
const reais = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export const kingMoney = (value: number) => reais.format(value / 100);
export function changeKingQuantity(cart: KingCart, id: string, delta: number): KingCart {
  if (!Number.isSafeInteger(delta)) return cart;
  const next = { ...cart }, quantity = Math.max(0, Math.min(99, (cart[id] || 0) + delta));
  if (quantity) next[id] = quantity; else delete next[id];
  return next;
}
export function kingCartLines(cart: KingCart, products: readonly KingProduct[]): KingCartLine[] {
  return products.flatMap(product => {
    const quantity = cart[product.id];
    return Number.isSafeInteger(quantity) && quantity > 0 && quantity <= 99 ? [{ product, quantity, total: product.price * quantity }] : [];
  });
}
export function kingOrderText(lines: KingCartLine[], notes: string) {
  const subtotal = lines.reduce((sum, line) => sum + line.total, 0);
  return ["Meu pedido — King Burger", "", ...lines.map(({ product, quantity, total }) => `${quantity}× ${product.name} — ${kingMoney(total)}`), "", `Subtotal dos produtos: ${kingMoney(subtotal)}`, "Entrega e disponibilidade: a confirmar com a hamburgueria.", ...(notes.trim() ? ["", `Observações: ${notes.trim()}`] : [])].join("\n");
}
