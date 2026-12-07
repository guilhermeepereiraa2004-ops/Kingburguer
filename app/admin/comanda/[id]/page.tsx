import { headers } from 'next/headers';
import { notFound,redirect } from 'next/navigation';
import { kingAdminSession } from '@/lib/king-auth';
import { kingLocalOrders } from '@/lib/king-order-service';
import { kingMoney } from '@/domain/king-cart';
import { orderNumber, paymentLabels } from '@/domain/king-checkout';
import { orderDate } from '@/domain/king-admin';
import { KingPrintButton } from '@/components/king-print-button';
import './receipt.css';

export const dynamic='force-dynamic';
export default async function Comanda({params}:{params:Promise<{id:string}>}) {
  if((process.env.VERCEL || process.env.KING_REQUIRE_AUTH==='1') && !await kingAdminSession(await headers())) redirect('/admin/login');
  const {id}=await params;
  const order=(await kingLocalOrders.read()).orders.find(item=>item.id===id);
  if(!order) notFound();
  const {customer,payment} = order;
  return <main className="king-receipt"><nav><a href="/admin">Voltar ao painel</a><KingPrintButton/></nav>
    <article><header><b>King Burguer</b><h1>Comanda {orderNumber(order.number)}</h1><time>{orderDate(order.createdAt)}</time></header>
      <h2>Entrega</h2><strong>{customer.name}</strong><p>{customer.phone}<br/>{customer.street}, {customer.number} · {customer.neighborhood} {customer.city}<br/>{customer.complement}</p><p>Referência: {customer.reference}</p>
      <h2>Itens</h2><ul>{order.items.map((item,i)=><li key={i}><span>{item.quantity}× {item.name}</span><b>{kingMoney(item.total)}</b></li>)}</ul>
      {order.notes&&<p><b>Observação</b><br/>{order.notes}</p>}
      <dl><div><dt>Produtos</dt><dd>{kingMoney(order.subtotal)}</dd></div><div><dt>Entrega</dt><dd>{kingMoney(order.deliveryFee)}</dd></div><div><dt>Total</dt><dd><strong>{kingMoney(order.total)}</strong></dd></div></dl>
      <p>{paymentLabels[payment.method]}{payment.method==='cash' && (payment.needsChange ? <><br/>Receber {kingMoney(payment.cashReceived!)} · Troco {kingMoney(payment.change!)}</> : ' · Sem troco')}</p>
    </article></main>;
}
