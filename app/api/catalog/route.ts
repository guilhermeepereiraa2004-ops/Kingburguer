import { kingLocalOrders, localOrderRequest, orderJson } from "@/lib/king-order-service";
import { kingDeliveryProducts } from '@/domain/king-delivery';
export const dynamic = "force-dynamic";
export function GET(request: Request) { return localOrderRequest(request, async () => { const state = await kingLocalOrders.read(); return orderJson({ brand: 'King Burger', products: kingDeliveryProducts(state.products), orderingEnabled: state.storeOpen, deliveryFee: state.deliveryFee }); }); }
