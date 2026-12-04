import { kingLocalOrders, localOrderRequest, orderJson } from "@/lib/king-order-service";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export function GET(request: Request) { return localOrderRequest(request, async () => { const state = await kingLocalOrders.read(); return orderJson({ orders: state.orders, deliveryFee: state.deliveryFee }); }); }
