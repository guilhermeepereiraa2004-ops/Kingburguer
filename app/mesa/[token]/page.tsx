import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {kingLocalOrders} from '@/lib/king-order-service';
import {KingWaiterCall} from '@/components/king-waiter-call';
import {KingOrderError} from '@/domain/king-checkout';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Chamar garçom | King Burguer',robots:{index:false,follow:false}};
export default async function TablePage({params}:{params:Promise<{token:string}>}) {
 const {token}=await params;
 const table=await kingLocalOrders.table(token).catch(error=>{
  if(error instanceof KingOrderError&&error.status===404)notFound();
  throw error;
 });
 return <KingWaiterCall token={token} name={table.name} initialPending={table.pending}/>;
}
