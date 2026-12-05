'use client';
import Image from 'next/image';
import {useEffect,useState} from 'react';
import {ArrowLeft,Check,ChefHat,Copy,PackageCheck,ReceiptText,Truck,X} from 'lucide-react';
import {kingMoney} from '@/domain/king-cart';
import {orderNumber} from '@/domain/king-checkout';
import {trackingFinished,validTrackingToken,type KingTrackingOrder} from '@/domain/king-tracking';
import '@/app/king-order-tracking.css';

const stages=[
  {id:'received',label:'Recebido',description:'Seu pedido chegou à King.',icon:ReceiptText},
  {id:'preparing',label:'Em preparo',description:'O capricho já está na chapa.',icon:ChefHat},
  {id:'delivering',label:'Saiu para entrega',description:'Seu King está a caminho.',icon:Truck},
  {id:'completed',label:'Concluído',description:'Pedido entregue. Bom apetite!',icon:PackageCheck},
] as const;
const date=(value:string)=>new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Bahia',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date(value));

export function KingOrderTracking({token}:{token:string}) {
  const [order,setOrder]=useState<KingTrackingOrder|null>(null),[error,setError]=useState(''),[notFound,setNotFound]=useState(false);
  const [url,setUrl]=useState(''),[copied,setCopied]=useState(false),[copyError,setCopyError]=useState('');
  useEffect(()=>{
    setUrl(window.location.href);
    if(!validTrackingToken(token)){setNotFound(true);return;}
    let disposed=false,running=false,finished=false;
    let timer:ReturnType<typeof setTimeout>|undefined,controller:AbortController|undefined;
    async function refresh(){
      if(disposed||finished||running||document.hidden)return;
      clearTimeout(timer);running=true;controller=new AbortController();
      const timeout=setTimeout(()=>controller?.abort(),10000);
      try{
        const response=await fetch(`/api/king/tracking/${token}`,{cache:'no-store',signal:controller.signal});
        if(response.status===404){if(!disposed)setNotFound(true);finished=true;return;}
        if(!response.ok)throw new Error('Falha ao consultar pedido');
        const data=await response.json() as {order:KingTrackingOrder};
        if(!data.order||!['received','preparing','delivering','completed','cancelled'].includes(data.order.status))throw new Error('Resposta inválida');
        if(!disposed){setOrder(current=>current?.updatedAt===data.order.updatedAt&&current.status===data.order.status?current:data.order);setError('');}
        finished=trackingFinished(data.order.status);
      }catch{
        if(!disposed&&!document.hidden)setError('Não foi possível atualizar agora. Vamos tentar novamente automaticamente.');
      }finally{
        clearTimeout(timeout);running=false;
        if(!disposed&&!finished&&!document.hidden)timer=setTimeout(()=>void refresh(),3000);
      }
    }
    function visibility(){if(document.hidden){clearTimeout(timer);controller?.abort();}else void refresh();}
    document.addEventListener('visibilitychange',visibility);window.addEventListener('online',visibility);
    void refresh();
    return()=>{disposed=true;clearTimeout(timer);controller?.abort();document.removeEventListener('visibilitychange',visibility);window.removeEventListener('online',visibility);};
  },[token]);
  async function copy(){
    try{await navigator.clipboard.writeText(url);setCopied(true);setCopyError('');}
    catch{setCopyError('Selecione e copie o endereço no campo abaixo.');}
  }
  const current=stages.findIndex(stage=>stage.id===order?.status),cancelled=order?.status==='cancelled';
  const active=current>=0?stages[current]:null;
  return <div className="kt-page">
    <header className="kt-header"><a href="/#inicio" aria-label="King Burger, início"><Image src="/king-burguer/hero-royal/logo-transparent.webp" alt="" width={95} height={84}/></a><a href="/#cardapio"><ArrowLeft size={16}/> Voltar ao cardápio</a></header>
    <main className="kt-main">
      <div className="kt-heading"><span className="kt-eyebrow">SEU KING, PASSO A PASSO</span><h1>Acompanhe seu pedido<span>.</span></h1><p>Da nossa chapa até você.</p></div>
      {notFound?<section className="kt-panel kt-empty"><X size={32}/><h2>Link não encontrado.</h2><p>Confira se o endereço foi copiado por inteiro.</p><a href="/#cardapio" className="kt-primary">Ir para o cardápio <ArrowLeft size={16}/></a></section>:<>
        {error&&<p className="kt-error" role="status">{error}{order?' O último status confirmado continua abaixo.':''}</p>}
        {!order?<section className="kt-panel kt-loading" role="status">Consultando seu pedido…</section>:<>
          <section className={`kt-panel kt-progress${cancelled?' is-cancelled':''}`} aria-label="Situação do pedido">
            <div className="kt-order-top"><strong>{orderNumber(order.number)}</strong><span>{date(order.createdAt)}</span></div>
            <div className="kt-current" role="status" aria-live="polite" aria-atomic="true"><span className="kt-current-icon">{cancelled?<X size={32}/>:active&&<active.icon size={32}/>}</span><div><span>STATUS DO PEDIDO</span><h2>{cancelled?'Pedido cancelado':active?.label}</h2><p>{cancelled?'A loja cancelou este pedido. Entre em contato com a King para mais informações.':active?.description}</p></div></div>
            {!cancelled&&<ol className="kt-timeline" aria-label="Etapas do pedido">{stages.map((stage,index)=><li key={stage.id} className={index<current?'is-done':index===current?'is-current':''} aria-current={index===current?'step':undefined}><span>{index<current?<Check size={17}/>:<stage.icon size={19}/>}</span><div><strong>{stage.label}</strong><small>{stage.description}</small></div></li>)}</ol>}
            <p className="kt-live"><i className={error?'is-offline':''}/>{trackingFinished(order.status)?'Acompanhamento finalizado.':error?'Reconectando à King…':'Atualiza automaticamente. Pode deixar esta página aberta.'}</p>
            <p className="kt-updated">Última alteração: {date(order.updatedAt)}</p>
          </section>
          <div className="kt-side"><section className="kt-panel kt-summary"><span className="kt-eyebrow">ESCOLHIDO POR VOCÊ</span><h2>Resumo do pedido</h2><ul>{order.items.map((item,index)=><li key={index}><span><b>{item.quantity}×</b> {item.name}</span><strong>{kingMoney(item.total)}</strong></li>)}</ul><dl><div><dt>Produtos</dt><dd>{kingMoney(order.subtotal)}</dd></div><div><dt>Entrega</dt><dd>{kingMoney(order.deliveryFee)}</dd></div><div className="kt-total"><dt>Total</dt><dd>{kingMoney(order.total)}</dd></div></dl></section>
          <section className="kt-panel kt-share"><h2>Seu link de acompanhamento</h2><p>Guarde este link para voltar quando quiser.</p><label className="kt-link-label" htmlFor="kt-link">Endereço do seu pedido</label><input id="kt-link" readOnly value={url} onFocus={event=>event.currentTarget.select()}/><button className="kt-primary" type="button" onClick={()=>void copy()}><Copy size={17}/>{copied?'Link copiado!':'Copiar link'}</button><p className="kt-copy-status" role="status">{copyError||(copied?'Pronto! O link foi copiado.':'')}</p></section></div>
        </>}
      </>}
    </main><footer className="kt-footer">King Burger Petiscaria · Capricho em cada pedido.</footer>
  </div>;
}
