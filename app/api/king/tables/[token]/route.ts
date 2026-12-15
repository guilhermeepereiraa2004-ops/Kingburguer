import { after } from 'next/server';
import { flushKingPush } from '@/lib/king-push-service';
import { kingLocalOrders, localOrderRequest, orderBody, orderJson } from '@/lib/king-order-service';
export const runtime='nodejs';
export const dynamic='force-dynamic';
type Context={params:Promise<{token:string}>};
export function GET(request:Request,{params}:Context) {
 return localOrderRequest(request,async()=>{
  const result=await kingLocalOrders.table((await params).token);
  if(result.pending)after(flushKingPush);
  return orderJson(result);
 });
}
export function POST(request:Request,{params}:Context) {
 return localOrderRequest(request,async()=>{
  const result=await kingLocalOrders.callWaiter((await params).token,await orderBody(request));
  after(flushKingPush);
  return orderJson(result);
 });
}
