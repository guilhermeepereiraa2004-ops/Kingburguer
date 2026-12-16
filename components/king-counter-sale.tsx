import { useState, type FormEvent } from 'react';
import { KingDialog } from './king-dialog';
import { kingMoney, type KingProduct } from '@/domain/king-cart';
import { parseKingAmount, paymentLabels, type PaymentMethod } from '@/domain/king-checkout';
import { businessDay } from '@/domain/king-admin';
import { postKingMutation, KingSendError, type FinanceDraft, type KingSubmission } from '@/domain/king-submission';

type Props = {products:KingProduct[]; submission:KingSubmission<FinanceDraft,{ok:boolean}>; onClose:()=>void; onRefresh:()=>Promise<void>};
type Line = {id:string; name:string; quantity:number; unitPrice:number};

export function KingCounterSale({products,submission,onClose,onRefresh}:Props) {
  const catalog = products.filter(p=>p.active!==false && (p.stock??1)>0);
  const [selected,setSelected] = useState('');
  const [method,setMethod] = useState<PaymentMethod|''>('');
  const [qty,setQty] = useState('1'), [quoted,setQuoted] = useState('');
  const [lines,setLines] = useState<Line[]>([]), [error,setError] = useState(''), [sending,setSending] = useState(false);
  const product = catalog.find(p=>p.id===selected);
  const total = lines.reduce((sum,line)=>sum+line.quantity*line.unitPrice,0);
  function add(event:FormEvent) {
    event.preventDefault();
    if(!product) return;
    const quantity=Number(qty), unitPrice=product.priceOnRequest?parseKingAmount(quoted):product.price;
    const previous=lines.find(l=>l.id===selected), combined=quantity+(previous?.quantity??0);
    if(!Number.isSafeInteger(quantity)||quantity<1||combined>Math.min(product.stock??99,product.maxQty??99)) {setError('Confira a quantidade disponível.');return;}
    if(!unitPrice || (previous && previous.unitPrice!==unitPrice)) {setError('Confira o preço unitário deste produto.');return;}
    setLines([...lines.filter(l=>l.id!==selected), {id:selected,name:product.name,unitPrice,quantity:combined}]);
    setSelected('');setQty('1');setQuoted('');setError('');
  }
  async function save() {
    if(sending || (!submission.pending && !lines.length)) return;
    if(!submission.pending&&!method){setError('Escolha a forma de pagamento.');return;}
    setSending(true);setError('');
    try {
      await submission.send({type:'income',date:businessDay(),description:'Venda avulsa',value:total,paymentMethod:method||undefined,sale:lines.map(({id,quantity,unitPrice})=>({id,quantity,unitPrice}))},async({id,input})=>{
        const result=await postKingMutation<{ok:boolean}>('/api/king/admin',{kind:'sale',id,...input});
        if(result.ok!==true) throw new Error();
        return result;
      });
      onClose();await onRefresh();
    } catch(reason) {setError(reason instanceof KingSendError?reason.message:'Resposta não confirmada. Tente confirmar a mesma venda.');}
    finally {setSending(false);}
  }
  const locked=sending||!!submission.pending;
  return <KingDialog className="bb-management-dialog" titleId="sale-title" label="Fechar venda" closeDisabled={sending} onClose={onClose}>
    <h2 id="sale-title">Venda avulsa</h2>
    <form className="ba-form" onSubmit={add}><fieldset disabled={locked} className="ba-sale-fields">
      <label htmlFor="ba-sale-product">Produto</label><select id="ba-sale-product" required value={selected} onChange={event=>{setSelected(event.target.value);setQuoted('');}}><option value="">Escolha no cardápio</option>{catalog.map(p=><option key={p.id} value={p.id}>{p.name} · {p.priceOnRequest?'A consultar':kingMoney(p.price)}</option>)}</select>
      <label>Quantidade<input type="number" required min="1" max="99" value={qty} onChange={e=>setQty(e.target.value)}/></label>
      {product?.priceOnRequest && <label>Preço combinado por unidade (R$)<input inputMode="decimal" required value={quoted} onChange={e=>setQuoted(e.target.value)}/></label>}
      <button className="ba-secondary">Adicionar produto</button>
    </fieldset></form>
    <ul className="ba-sale-items">{lines.map(line=><li key={line.id}><span>{line.quantity}× {line.name}<small>{kingMoney(line.unitPrice*line.quantity)}</small></span><button disabled={locked} onClick={()=>setLines(lines.filter(l=>l.id!==line.id))} aria-label={'Retirar '+line.name}>Retirar</button></li>)}</ul>
    <p>Total <strong>{kingMoney(total)}</strong></p>
    <div className="ba-sale-payment"><label htmlFor="ba-sale-payment">Forma de pagamento</label><select id="ba-sale-payment" required disabled={locked} value={submission.pending?.input.paymentMethod??method} onChange={event=>setMethod(event.target.value as PaymentMethod)}><option value="">Selecione o pagamento</option>{Object.entries(paymentLabels).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></div>
    {error&&<p role="alert">{error}</p>}<button className="ba-primary" disabled={sending||!lines.length} onClick={()=>void save()}>{sending?'Registrando…':submission.pending?'Confirmar venda anterior':'Registrar venda'}</button>
  </KingDialog>;
}
