'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, MessageCircle, Phone } from 'lucide-react';
import { normalizePhone } from '@/domain/king-admin';
import { customerWhatsApp } from '@/domain/king-payments';

export function KingOrderContact({name,phone}:{name:string;phone:string}) {
  const [copyState,setCopyState]=useState<'idle'|'copied'|'error'>('idle');
  const number=useRef<HTMLSpanElement>(null);
  const digits=phone.replace(/\D/g,''),national=normalizePhone(phone),whatsapp=customerWhatsApp(phone);
  const formatted=national.replace(/^(\d{2})(\d{4,5})(\d{4})$/,'($1) $2-$3');
  const display=/^\d{10,11}$/.test(national)?`${digits!==national?'+55 ':''}${formatted}`:phone;
  useEffect(()=>{
    if(copyState!=='copied')return;
    const timer=setTimeout(()=>setCopyState('idle'),2500);
    return()=>clearTimeout(timer);
  },[copyState]);
  async function copyPhone(){
    try{
      if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(digits);
      setCopyState('copied');
    }catch{
      setCopyState('error');
      if(number.current)window.getSelection()?.selectAllChildren(number.current);
    }
  }
  return <div className="ba-order-contact">
    <div className="ba-contact-phone">
      <span className="ba-contact-caption" role="status">{copyState==='copied'?'Número copiado!':'Telefone do cliente'}</span>
      <div className="ba-contact-number-row"><span ref={number} className="ba-contact-number">{display}</span><button type="button" className="ba-contact-copy" onClick={()=>void copyPhone()} aria-label={`Copiar telefone de ${name}`} title={copyState==='copied'?'Número copiado':'Copiar número'}>{copyState==='copied'?<Check size={16}/>:<Copy size={16}/>}</button></div>
    </div>
    {copyState==='error'&&<p className="ba-contact-copy-error" role="alert">Não foi possível copiar automaticamente. Selecione o número e copie pelo menu do aparelho.</p>}
    <a className="ba-order-whatsapp" href={whatsapp??`tel:${digits}`} target={whatsapp?'_blank':undefined} rel={whatsapp?'noreferrer':undefined} aria-label={whatsapp?`Falar com ${name} no WhatsApp`:`Ligar para ${name}`}><span className="ba-whatsapp-symbol">{whatsapp?<MessageCircle size={18}/>:<Phone size={18}/>}</span><span className="ba-whatsapp-text"><b>{whatsapp?'WhatsApp':'Ligar'}</b><small>Falar com cliente</small></span><ArrowUpRight size={16} className="ba-whatsapp-arrow"/></a>
  </div>;
}
