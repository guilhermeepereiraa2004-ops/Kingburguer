import { kingNotifications } from '@/lib/king-push-service';
import { localOrderRequest, orderBody, orderJson } from '@/lib/king-order-service';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export function GET(request:Request){return localOrderRequest(request,async()=>orderJson(await kingNotifications.get()));}
export function POST(request:Request){return localOrderRequest(request,async()=>orderJson(await kingNotifications.act(await orderBody(request),request.headers.get('user-agent')??'')));}
