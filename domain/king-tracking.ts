import type { KingOrder } from './king-checkout.ts';

export const validTrackingToken = (token: unknown): token is string => typeof token === 'string' && /^[a-f0-9]{64}$/.test(token);
export const trackingPath = (token: unknown) => validTrackingToken(token) ? `/pedido/${token}` : null;
export const trackingFinished = (status: KingOrder['status']) => status === 'completed' || status === 'cancelled';
/** Explicit allowlist: the bearer link never reveals customer details, notes or internal IDs. */
export function publicKingOrder(order: KingOrder) {
  return {
    number: order.number, status: order.status, createdAt: order.createdAt, updatedAt: order.updatedAt,
    items: order.items.map(({name,quantity,unitPrice,total})=>({name,quantity,unitPrice,total})),
    subtotal: order.subtotal, deliveryFee: order.deliveryFee, total: order.total,
  };
}
export type KingTrackingOrder = ReturnType<typeof publicKingOrder>;
