import { kingLocalOrders, localOrderRequest, orderJson } from '@/lib/king-order-service';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(request: Request, {params}: {params: Promise<{token:string}>}) {
  return localOrderRequest(request,async()=>{
    const {token}=await params;
    const response=orderJson({order:await kingLocalOrders.track(token)});
    response.headers.set('Referrer-Policy','no-referrer');
    response.headers.set('X-Robots-Tag','noindex, nofollow');
    return response;
  });
}
