import { after } from 'next/server';
import { flushKingPush } from '@/lib/king-push-service';
import { kingLocalOrders, localOrderRequest, orderBody, orderJson } from '@/lib/king-order-service';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export function GET(request:Request) {
 return localOrderRequest(request,async()=>{
  const {tables=[],waiterCalls=[]}=await kingLocalOrders.read();
  return orderJson({tables,waiterCalls:waiterCalls.filter(call=>!call.acknowledgedAt)});
 });
}
export function POST(request:Request) {
 return localOrderRequest(request,async()=>{
  const result=await kingLocalOrders.manageTable(await orderBody(request));
  after(flushKingPush);
  return orderJson(result);
 });
}
