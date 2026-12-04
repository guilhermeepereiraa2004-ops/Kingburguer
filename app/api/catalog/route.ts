import { kingLocalOrders, localOrderRequest, orderJson } from "@/lib/king-order-service";
export const dynamic = "force-dynamic";
export function GET(request: Request) { return localOrderRequest(request, async () => { const state = await kingLocalOrders.read(); return orderJson({ brand: 'King Burger', products: state.products, orderingEnabled: state.storeOpen, deliveryFee: state.deliveryFee }); }); }
