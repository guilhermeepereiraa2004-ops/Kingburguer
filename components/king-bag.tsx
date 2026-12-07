"use client";
import { KingProductImage } from "./king-product-image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Check, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { KingDialog } from "./king-dialog";
import { KingCheckoutForm } from "./king-checkout-form";
import { kingMoney, kingProductLimit, type KingProduct, type KingCartLine } from "@/domain/king-cart";
import { orderNumber, parseKingAmount, paymentLabels, validateCheckout, type KingCheckout, type KingOrder, type CheckoutErrors } from "@/domain/king-checkout";
import { KingSendError, postKingMutation, type KingSubmission, type OrderDraft } from '@/domain/king-submission';
import { trackingPath } from '@/domain/king-tracking';
import "@/app/king-checkout.css";

type Stage = "bag" | "checkout" | "review";
export function KingBag({ suggestions = [], lines, notes, onNotes, checkout, onCheckout, onPlaced, onChange, onRemove, onClose, storeOpen, submission, onPending }: {
  suggestions?: KingProduct[]; lines: KingCartLine[]; notes: string; onNotes: (value: string) => void; checkout: KingCheckout; onCheckout: (value: KingCheckout) => void; onPlaced: () => void;
  onChange: (id: string, delta: number) => void; onRemove: (id: string) => void; onClose: () => void; storeOpen: boolean;
  submission:KingSubmission<OrderDraft,KingOrder>; onPending:(value:boolean)=>void;
}) {
  const [stage, setStage] = useState<Stage>("bag"), [deliveryFee, setDeliveryFee] = useState<number | null>(null), [settingsAttempt, setSettingsAttempt] = useState(0);
  const reviewedPrices = useRef<Record<string,number>>({});
  const [errors, setErrors] = useState<CheckoutErrors>({}), [error, setError] = useState(""), [sending, setSending] = useState(false), [receipt, setReceipt] = useState<KingOrder | null>(null);
  const heading = useRef<HTMLHeadingElement>(null), formArea = useRef<HTMLDivElement>(null), submitting = useRef(false);
  const subtotal = lines.reduce((sum, line) => sum + line.total, 0), quantity = lines.reduce((sum, line) => sum + line.quantity, 0), total = subtotal + (deliveryFee ?? 0);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/king/settings", { cache: "no-store", signal: controller.signal }).then(async response => { const data = await response.json() as { deliveryFee: number; storeOpen: boolean; error?: string }; if (!response.ok) throw new Error(data.error); return data; })
      .then(data => { if (!controller.signal.aborted) { setDeliveryFee(data.deliveryFee); setError(''); } })
      .catch(reason => { if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "Não foi possível consultar a entrega."); });
    return () => controller.abort();
  }, [settingsAttempt]);
  useEffect(() => { if (storeOpen) setError(current => current === 'A loja está fechada para novos pedidos no momento.' ? '' : current); }, [storeOpen]);
  useEffect(() => { formArea.current?.scrollTo({ top: 0 }); heading.current?.closest("dialog")?.scrollTo({top:0}); heading.current?.focus({ preventScroll: true }); }, [stage, receipt]);
  function updateCheckout(value: KingCheckout) { onCheckout(value); setErrors({}); setError(""); }
  function reviewOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const nextErrors = validateCheckout(checkout, total); setErrors(nextErrors);
    if (Object.keys(nextErrors).length) { setError("Confira os campos destacados."); document.getElementById(`bb-checkout-${Object.keys(nextErrors)[0]}`)?.focus(); return; }
    reviewedPrices.current=Object.fromEntries(lines.map(line=>[line.key,line.unitPrice]));
    setError(""); setStage("review");
  }
  async function placeOrder() {
    if (submitting.current || (!submission.pending && (deliveryFee === null || !storeOpen))) return;
    const nextErrors = submission.pending ? {} : validateCheckout(checkout, total);
    if (Object.keys(nextErrors).length) { setErrors(nextErrors); setStage("checkout"); return; }
    submitting.current = true; setSending(true); setError("");onPending(true);
    try {
      const order=await submission.send({cart:Object.fromEntries(lines.map(line=>[line.key,line.quantity])),checkout,notes,expectedDeliveryFee:deliveryFee!,expectedPrices:reviewedPrices.current,items:lines.map(line=>({id:line.key,name:line.name,quantity:line.quantity,total:line.total})),total},async({id,input})=>{
        const {items:_,total:__,...body}=input;
        const data=await postKingMutation<{order:KingOrder}>('/api/king/orders',{...body,requestId:id});
        if(!data.order?.id||data.order.requestId!==id)throw new Error('Resposta do pedido não confirmada.');
        return data.order;
      });
      setReceipt(order); onPlaced();
      const destination=trackingPath(order.trackingToken);
      if(destination)window.location.assign(destination);
    } catch (reason) {
      if(reason instanceof KingSendError){if(typeof reason.deliveryFee==='number')setDeliveryFee(reason.deliveryFee);setErrors(reason.fields);setStage('checkout');setError(reason.message);}
      else setError('Não conseguimos confirmar a resposta da loja. Confirme o envio anterior para evitar um pedido duplicado.');
    }
    finally { submitting.current = false; setSending(false);onPending(Boolean(submission.pending)); }
  }
  const pending=submission.pending;
  const title = receipt ? "Pedido recebido!" : pending ? 'Confirmar envio.' : stage === "bag" ? "Sua sacola." : stage === "checkout" ? "Entrega e pagamento." : "Confira seu pedido.";
  return <KingDialog className="br-bag bb-order-flow" titleId="br-bag-title" label="Fechar seu pedido" onClose={onClose} closeDisabled={sending}>
    <header className="br-bag-heading"><span className="br-kicker">KING BURGER</span><h2 ref={heading} tabIndex={-1} id="br-bag-title">{title}</h2>
      <p>{receipt ? `${orderNumber(receipt.number)} · Seu pedido chegou à loja.` : quantity ? `${quantity} ${quantity === 1 ? "item escolhido" : "itens escolhidos"} do nosso cardápio.` : "Escolha seus favoritos para começar."}</p>
      {!receipt && !pending && lines.length ? <ol className="bb-order-steps">{([ ["bag", "Sacola"], ["checkout", "Entrega e pagamento"], ["review", "Revisão"] ] as const).map(([value, label], index) => <li key={value} aria-current={stage === value ? "step" : undefined}><b>{index + 1}</b>{label}</li>)}</ol> : null}
    </header>
    {receipt ? <><div className="br-bag-content bb-receipt"><span className="bb-receipt-check"><Check size={32}/></span><h3>{orderNumber(receipt.number)}</h3><p>Pedido recebido pela King Burger.</p>
      <ul className="bb-review-items">{receipt.items.map(item => <li key={item.name}><span>{item.quantity}× {item.name}</span><strong>{kingMoney(item.total)}</strong></li>)}</ul>
      <div className="bb-review-card"><h3>Entrega para {receipt.customer.name}</h3><p>{receipt.customer.street}, {receipt.customer.number} · {receipt.customer.neighborhood}<br/>{receipt.customer.city}{receipt.customer.complement ? ` · ${receipt.customer.complement}` : ""}</p><p>Referência: {receipt.customer.reference}</p><p>Telefone: {receipt.customer.phone}</p></div>
      <div className="bb-review-card"><h3>{paymentLabels[receipt.payment.method]}</h3>{receipt.payment.cashReceived !== null ? <p>Dinheiro: {kingMoney(receipt.payment.cashReceived)} · Troco: <strong>{kingMoney(receipt.payment.change!)}</strong></p> : receipt.payment.method === "cash" ? <p>Sem necessidade de troco.</p> : null}</div>
    </div><footer className="br-bag-footer"><div><span>Total com entrega</span><strong>{kingMoney(receipt.total)}</strong></div>{trackingPath(receipt.trackingToken)?<a className="button primary" href={trackingPath(receipt.trackingToken)!}>Acompanhar pedido <ArrowRight size={18}/></a>:<button type="button" className="button primary" onClick={onClose}>Voltar ao cardápio <ArrowRight size={18}/></button>}</footer></> : pending ? <><div className="br-bag-content bb-order-content"><p className="bb-order-error" role="status">{sending?"Confirmando o envio com a loja…":error||"Há um envio anterior aguardando confirmação. Os itens e dados desse envio estão preservados."}</p><ul className="bb-review-items">{pending.input.items.map(item=><li key={item.name}><span>{item.quantity}× {item.name}</span><strong>{kingMoney(item.total)}</strong></li>)}</ul><div className="bb-review-card"><h3>{pending.input.checkout.name}</h3><p>{pending.input.checkout.street}, {pending.input.checkout.number} · {pending.input.checkout.neighborhood}</p><p>{paymentLabels[pending.input.checkout.payment as keyof typeof paymentLabels]}</p></div></div><footer className="br-bag-footer"><div><span>Total do envio anterior</span><strong>{kingMoney(pending.input.total)}</strong></div><button type="button" className="button primary" disabled={sending} onClick={()=>void placeOrder()}>{sending?"Confirmando…":"Confirmar envio anterior"}<ArrowRight size={18}/></button></footer></> : lines.length ? <>
      <div ref={formArea} className="br-bag-content bb-order-content">
        {!storeOpen ? <div className="bb-order-error" role="status">A loja está fechada para novos pedidos no momento.</div> : null}
        {error ? <div className="bb-order-error" role="alert">{error}{deliveryFee === null ? <button type="button" onClick={() => setSettingsAttempt(value => value + 1)}>Tentar novamente</button> : null}</div> : null}
        {stage !== "bag" ? <button type="button" className="bb-order-back" disabled={sending} onClick={() => { setError(""); setStage(stage === "review" ? "checkout" : "bag"); }}><ArrowLeft size={16}/>{stage === "review" ? "Editar dados" : "Voltar à sacola"}</button> : null}
        {stage === "bag" ? <><ul className="br-bag-lines">{lines.map(({ key, product, unitPrice, extras, quantity, total: lineTotal }) => <li key={key}>
          <div className="br-bag-photo"><KingProductImage product={product} width={1254} height={1254} sizes="110px" alt={product.name}/></div>
          <div className="br-bag-line-copy"><h3>{product.name}</h3>{extras.length>0 && <p>{extras.map(extra=>extra.name).join(" + ")}</p>}<span>{kingMoney(unitPrice)} por unidade</span><strong>{kingMoney(lineTotal)}</strong><div className="br-quantity" role="group" aria-label={`Quantidade de ${product.name} no pedido`}><button type="button" aria-label={`Diminuir ${product.name} no pedido`} onClick={() => onChange(key, -1)}><Minus size={15}/></button><output>{quantity}</output><button type="button" aria-label={`Aumentar ${product.name} no pedido`} disabled={lines.filter(line=>line.product.id===product.id).reduce((sum,line)=>sum+line.quantity,0) >= kingProductLimit(product) || !storeOpen} onClick={() => onChange(key, 1)}><Plus size={15}/></button></div></div>
          <button type="button" className="br-remove" aria-label={`Retirar ${product.name} do pedido`} onClick={() => onRemove(key)}><Trash2 size={17}/></button>
        </li>)}</ul>{suggestions.length>0&&<section className="king-bag-suggestions"><h3>Que tal acompanhar?</h3><p>Escolhas da King para completar seu pedido.</p>{suggestions.filter(product=>kingProductLimit(product)>(lines.find(line=>line.product.id===product.id)?.quantity??0)).map(product=><div key={product.id}><span><b>{product.name}</b><small>{kingMoney(product.price)}</small></span><button type="button" className="br-add" disabled={!storeOpen} onClick={()=>onChange(product.id,1)} aria-label={`Adicionar ${product.name} como acompanhamento`}>Adicionar <Plus size={16}/></button></div>)}</section>}<label className="br-notes" htmlFor="br-order-notes">Observação do pedido (opcional)<textarea id="br-order-notes" maxLength={500} rows={3} value={notes} placeholder="Algum detalhe para a loja?" onChange={event => onNotes(event.target.value)}/></label>
          <button type="button" className="br-continue-shopping" onClick={onClose}>Escolher mais itens <ArrowRight size={16}/></button></> : stage === "checkout" ? <KingCheckoutForm checkout={checkout} onChange={updateCheckout} errors={errors} total={total} onSubmit={reviewOrder}/> : <>
          <section className="bb-review-card"><div className="bb-review-heading"><h3>Itens da sacola</h3><button type="button" disabled={sending} onClick={() => setStage("bag")}>Editar itens</button></div><ul className="bb-review-items">{lines.map(line => <li key={line.key}><span>{line.quantity}× {line.name}</span><strong>{kingMoney(line.total)}</strong></li>)}</ul>{notes.trim() ? <p>Observação: {notes.trim()}</p> : null}</section>
          <section className="bb-review-card"><h3>{checkout.name}</h3><p>{checkout.phone}</p><p>{checkout.street}, {checkout.number} · {checkout.neighborhood}<br/>{checkout.city}{checkout.complement ? ` · ${checkout.complement}` : ""}</p><p><b>Referência:</b> {checkout.reference}</p></section>
          <section className="bb-review-card"><h3>{paymentLabels[checkout.payment as keyof typeof paymentLabels]}</h3>{checkout.payment === "cash" ? checkout.needsChange === "yes" ? <p>Dinheiro: {kingMoney(parseKingAmount(checkout.cashAmount)!)}<br/><b>Troco: {kingMoney(parseKingAmount(checkout.cashAmount)! - total)}</b></p> : <p>Não precisa de troco.</p> : null}</section>
        </>}
      </div>
      <footer className="br-bag-footer bb-checkout-totals"><section className="bb-totals-summary"><h3>Resumo do pedido</h3><ul>{lines.map(line=><li key={line.key}><span>{line.quantity}× {line.name}</span><b>{kingMoney(line.total)}</b></li>)}</ul></section><div><span>Produtos</span><b>{kingMoney(subtotal)}</b></div><div><span>Entrega</span><b>{deliveryFee === null ? "Consultando…" : kingMoney(deliveryFee)}</b></div><div className="bb-order-total"><span>Total</span><strong>{deliveryFee === null ? "—" : kingMoney(total)}</strong></div>
        {stage === "checkout" ? <button key="review" form="bb-checkout-form" type="submit" className="button primary" disabled={deliveryFee === null || !storeOpen}>Revisar pedido <ArrowRight size={18}/></button> : <button key="continue" type="button" className="button primary" disabled={sending || deliveryFee === null || !storeOpen} onClick={event => { event.preventDefault(); if (stage === "bag") setStage("checkout"); else void placeOrder(); }}>{sending ? "Enviando pedido…" : stage === "bag" ? "Continuar pedido" : "Enviar pedido"}<ArrowRight size={18}/></button>}
      </footer>
    </> : <div className="br-bag-empty"><ShoppingBag size={58} strokeWidth={1.1}/><h3>Sua sacola está vazia.</h3><p>Escolha um hambúrguer ou uma batata do cardápio.</p><button type="button" className="button primary" onClick={onClose}>Explorar o cardápio <ArrowRight size={18}/></button></div>}
  </KingDialog>;
}



