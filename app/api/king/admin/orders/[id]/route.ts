import { kingLocalOrders, localOrderRequest, orderBody, orderJson } from "@/lib/king-order-service";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export function PATCH(request: Request, context: { params: Promise<{ id: string }> }) { return localOrderRequest(request, async () => {
  const { id } = await context.params, body = await orderBody(request) as { status?: unknown } | null;
  return orderJson({ order: await kingLocalOrders.setStatus(id, body?.status) });
}); }
