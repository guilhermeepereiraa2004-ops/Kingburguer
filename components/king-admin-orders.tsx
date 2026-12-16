'use client';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { ArrowRight, GripVertical, ShoppingBag, MessageCircle, MapPin, Printer, ExternalLink } from 'lucide-react';
import { customerWhatsApp } from '@/domain/king-payments';
import { trackingPath } from '@/domain/king-tracking';
import { kingMoney } from '@/domain/king-cart';
import { orderNumber, orderStatusLabels, paymentLabels, type KingOrder, type OrderStatus } from '@/domain/king-checkout';
import { nextOrderStatus, normalizeSearch, orderDate } from '@/domain/king-admin';

const stages: OrderStatus[] = ['received','preparing','delivering','completed'];
const actions: Partial<Record<OrderStatus,string>> = {received:'Aceitar e preparar',preparing:'Saiu para entrega',delivering:'Concluir pedido'};
export function AdminOrderDetails({order}:{order:KingOrder}) {
 const c=order.customer;
 return <div className="ba-order-details">
   <section className="ba-order-block"><h4>Itens do pedido</h4><ul>{order.items.map(item=><li key={item.key??item.id}><span><em>{item.quantity}×</em> {item.name}</span><b>{kingMoney(item.total)}</b></li>)}</ul><dl className="ba-order-totals"><div><dt>Produtos</dt><dd>{kingMoney(order.subtotal)}</dd></div><div><dt>Entrega</dt><dd>{kingMoney(order.deliveryFee)}</dd></div><div><dt>Total</dt><dd>{kingMoney(order.total)}</dd></div></dl></section>
   <section className="ba-order-block"><h4><MapPin size={14}/>Endereço de entrega</h4><p className="ba-address-street">{c.street}, {c.number}</p><p>{c.neighborhood}</p>{c.complement&&<p><b>Complemento:</b> {c.complement}</p>}{c.reference&&<p><b>Referência:</b> {c.reference}</p>}</section>
   {order.notes&&<section className="ba-order-block ba-order-observation"><h4>Observações do cliente</h4><p>{order.notes}</p></section>}
   <section className="ba-order-block"><h4>Pagamento · {paymentLabels[order.payment.method]}</h4>{order.payment.method==='cash'?(order.payment.needsChange?<dl className="ba-order-totals"><div><dt>Receber do cliente</dt><dd>{kingMoney(order.payment.cashReceived??order.total)}</dd></div><div className="ba-cash-change"><dt>Levar de troco</dt><dd>{kingMoney(order.payment.change??0)}</dd></div></dl>:<p>Não precisa de troco.</p>):<p>Forma escolhida no pedido. Confira o recebimento antes de concluir.</p>}</section>
   <div className="ba-order-tools"><a href={`/admin/comanda/${order.id}`} target="_blank" rel="noreferrer"><Printer size={15}/>Imprimir</a>{trackingPath(order.trackingToken)&&<a href={trackingPath(order.trackingToken)!} target="_blank" rel="noreferrer"><ExternalLink size={15}/>Acompanhar</a>}</div>
 </div>;
}
export function KingAdminOrders({orders,busy,onStatus,onCancel}:{orders:KingOrder[];busy:boolean;onStatus:(id:string,status:OrderStatus)=>Promise<boolean>;onCancel:(order:KingOrder)=>void}) {
 const [stage,setStage]=useState<OrderStatus>('received'),[cancelled,setCancelled]=useState(false),[search,setSearch]=useState(''),[drag,setDrag]=useState<string|null>(null);
 const visible=orders.filter(o=>normalizeSearch(`${o.customer.name} ${o.customer.phone} ${orderNumber(o.number)}`).includes(normalizeSearch(search)));
 const dragged=orders.find(o=>o.id===drag);
 const gesture=useRef<{id:string;pointer:number;x:number;y:number;moving:boolean}|null>(null),preview=useRef<HTMLDivElement>(null);
 function cancelDrag(){gesture.current=null;setDrag(null);}
 useEffect(()=>{if(!drag)return;const cancel=(event:KeyboardEvent)=>{if(event.key==='Escape'){gesture.current=null;setDrag(null);}};const blur=()=>{gesture.current=null;setDrag(null);};window.addEventListener('keydown',cancel);window.addEventListener('blur',blur);return()=>{window.removeEventListener('keydown',cancel);window.removeEventListener('blur',blur);};},[drag]);
 function startDrag(event:PointerEvent<HTMLButtonElement>,order:KingOrder){if(busy||event.button!==0||event.pointerType==='touch'||!nextOrderStatus[order.status])return;event.preventDefault();event.currentTarget.setPointerCapture(event.pointerId);gesture.current={id:order.id,pointer:event.pointerId,x:event.clientX,y:event.clientY,moving:false};}
 function moveDrag(event:PointerEvent<HTMLButtonElement>){const current=gesture.current;if(!current||current.pointer!==event.pointerId)return;if(!current.moving){if(Math.hypot(event.clientX-current.x,event.clientY-current.y)<6)return;current.moving=true;setDrag(current.id);}if(preview.current)preview.current.style.transform=`translate(${event.clientX+14}px,${event.clientY+14}px)`;}
 async function finishDrag(event:PointerEvent<HTMLButtonElement>){const current=gesture.current;const destination=document.elementFromPoint(event.clientX,event.clientY)?.closest<HTMLElement>('.ba-column')?.dataset.stage as OrderStatus|undefined;cancelDrag();if(!current?.moving||busy||current.pointer!==event.pointerId)return;const order=orders.find(o=>o.id===current.id);if(order&&destination&&nextOrderStatus[order.status]===destination&&await onStatus(order.id,destination))setStage(destination);}
 function card(order:KingOrder){const whatsapp=customerWhatsApp(order.customer.phone);return <article className={`ba-order-card${drag===order.id?" is-dragging":""}`} key={order.id} aria-label={`Pedido ${orderNumber(order.number)}`}>
   <header><div><strong>{orderNumber(order.number)}</strong><small>{orderDate(order.createdAt)}</small></div>{nextOrderStatus[order.status]&&<button type="button" className="ba-grip" onPointerDown={event=>startDrag(event,order)} onPointerMove={moveDrag} onPointerUp={event=>void finishDrag(event)} onPointerCancel={cancelDrag} onLostPointerCapture={cancelDrag} aria-label={`Arrastar ${orderNumber(order.number)} para a próxima etapa`} title="Arraste para a próxima etapa"><GripVertical size={18}/></button>}</header>
   <h3>{order.customer.name}</h3>
   {whatsapp?<a className="ba-order-whatsapp" href={whatsapp} target="_blank" rel="noreferrer" aria-label={`Falar com ${order.customer.name} no WhatsApp`}><MessageCircle size={16}/>Falar no WhatsApp<ExternalLink size={13}/></a>:<a className="ba-order-whatsapp" href={`tel:${order.customer.phone.replace(/\D/g,'')}`}>Ligar para o cliente</a>}
   <div className="ba-order-price"><span>{paymentLabels[order.payment.method]}<small>{order.items.reduce((sum,item)=>sum+item.quantity,0)} itens</small></span><b>{kingMoney(order.total)}</b></div>
   {order.payment.needsChange&&<p className="ba-change">Levar {kingMoney(order.payment.change??0)} de troco</p>}
   <details><summary>Ver itens e entrega</summary><AdminOrderDetails order={order}/></details>
   {nextOrderStatus[order.status]&&<footer><button className="ba-primary" disabled={busy} onClick={async()=>{const next=nextOrderStatus[order.status]!;if(await onStatus(order.id,next))setStage(next);}}>{actions[order.status]}<ArrowRight size={15}/></button><button className="ba-link danger" disabled={busy} onClick={()=>onCancel(order)}>Cancelar pedido</button></footer>}
 </article>;}

 return <><div ref={preview} className="ba-drag-preview" hidden={!dragged} aria-hidden="true">{dragged&&orderNumber(dragged.number)}</div><div className="ba-row"><label className="ba-search">Buscar pedido<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Nome, telefone ou KB-0001"/></label><div className="ba-pills"><button aria-pressed={!cancelled} onClick={()=>setCancelled(false)}>Fluxo</button><button aria-pressed={cancelled} onClick={()=>setCancelled(true)}>Cancelados ({orders.filter(o=>o.status==='cancelled').length})</button></div></div><p className="ba-muted">Avance pelos botões ou arraste pela alça até a próxima etapa.</p>{cancelled?<div className="ba-grid">{visible.filter(o=>o.status==='cancelled').map(card)}{!visible.some(o=>o.status==='cancelled')&&<p>Nenhum pedido cancelado.</p>}</div>:<><div className="ba-stage-tabs ba-pills" aria-label="Etapa dos pedidos">{stages.map(s=><button key={s} aria-pressed={stage===s} onClick={()=>setStage(s)}>{orderStatusLabels[s]} ({orders.filter(o=>o.status===s).length})</button>)}</div><div className="ba-board">{stages.map(s=><section key={s} data-stage={s} className={`ba-column ${stage===s?'is-selected':''} ${dragged&&nextOrderStatus[dragged.status]===s?'is-drop':''}`}><header><span className={`ba-dot is-${s}`}/><h2>{orderStatusLabels[s]}</h2><b>{visible.filter(o=>o.status===s).length}</b></header>{visible.filter(o=>o.status===s).map(card)}{!visible.some(o=>o.status===s)&&<p className="ba-board-empty"><ShoppingBag size={20}/>Nenhum pedido nesta etapa.</p>}</section>)}</div></>}</>;
}

