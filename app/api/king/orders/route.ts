import { after } from 'next/server';
import { flushKingPush } from '@/lib/king-push-service';
import { kingLocalOrders, localOrderRequest, orderBody, orderJson } from "@/lib/king-order-service";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export function POST(request: Request) { return localOrderRequest(request, async () => {const order=await kingLocalOrders.create(await orderBody(request));after(flushKingPush);return orderJson({order},201);}); }
