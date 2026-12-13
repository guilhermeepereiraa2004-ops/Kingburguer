import { kingLocalOrders, localOrderRequest } from '@/lib/king-order-service';
import { kingTableURL, tableQRCode } from '@/lib/king-table-qr';
import { KingOrderError } from '@/domain/king-checkout';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export function GET(request:Request) {
 return localOrderRequest(request,async()=>{
  const id=new URL(request.url).searchParams.get('id');
  const table=(await kingLocalOrders.read()).tables?.find(table=>table.id===id);
  if(!table) throw new KingOrderError('Mesa não encontrada.',404);
  return new Response(await tableQRCode(await kingTableURL(table.token)),{
   headers:{'Content-Type':'image/svg+xml','Cache-Control':'private, no-store'},
  });
 });
}
