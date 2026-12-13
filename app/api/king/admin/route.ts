import { after } from 'next/server';
import { flushKingPush } from '@/lib/king-push-service';
import { kingLocalOrders, localOrderRequest, orderBody, orderJson } from '@/lib/king-order-service';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export function GET(request: Request) {
 return localOrderRequest(request, async () => {
  after(flushKingPush);
  const {orders,products,deliveryFee,storeOpen,movements,finance,tables=[],waiterCalls=[]}=await kingLocalOrders.read();
  return orderJson({orders,products,deliveryFee,storeOpen,movements,finance,tables,waiterCalls:waiterCalls.filter(call=>!call.acknowledgedAt)});
 });
}
export function POST(request: Request) {
 return localOrderRequest(request, async () => {
  await kingLocalOrders.manage(await orderBody(request));
  return orderJson({ok:true});
 });
}
