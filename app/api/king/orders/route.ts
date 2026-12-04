import { kingLocalOrders, localOrderRequest, orderBody, orderJson } from "@/lib/king-order-service";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export function POST(request: Request) { return localOrderRequest(request, async () => orderJson({ order: await kingLocalOrders.create(await orderBody(request)) }, 201)); }
