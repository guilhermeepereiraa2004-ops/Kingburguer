import type {Metadata} from 'next';
import {KingOrderTracking} from '@/components/king-order-tracking';
export const metadata:Metadata={title:'Acompanhe seu pedido | King Burger',robots:{index:false,follow:false},referrer:'no-referrer'};
export default async function Page({params}:{params:Promise<{token:string}>}) {
  const {token}=await params;
  return <KingOrderTracking token={token}/>;
}
