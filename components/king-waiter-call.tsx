'use client';
import {useEffect,useRef,useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {BellRing,Check} from 'lucide-react';
import {postKingMutation,KingSendError} from '@/domain/king-submission';
import '@/app/king-tables.css';

export function KingWaiterCall({token,name,initialPending}:{token:string;name:string;initialPending:boolean}) {
 const [pending,setPending]=useState(initialPending),[called,setCalled]=useState(initialPending);
 const [sending,setSending]=useState(false),[error,setError]=useState(''),[missing,setMissing]=useState(false);
 const request=useRef<string|null>(null),busy=useRef(false);
 useEffect(()=>{
  const controller=new AbortController();
  let running=false;
  async function refresh(){
   if(running||busy.current||document.hidden) return;
   running=true;
   try{
    const response=await fetch('/api/king/tables/'+token,{cache:'no-store',signal:controller.signal});
    if(response.status===404){setMissing(true);return;}
    if(!response.ok)throw new Error();
    const data=await response.json() as {pending:boolean};
    if(!controller.signal.aborted&&!busy.current){setPending(data.pending);setError('');}
   }catch{if(!controller.signal.aborted)setError('Conexão interrompida. Tentaremos atualizar novamente.');}
   finally{running=false;}
  }
  const timer=setInterval(()=>void refresh(),3000);
  const visible=()=>void refresh();
  document.addEventListener('visibilitychange',visible);
  window.addEventListener('online',visible);
  return()=>{controller.abort();clearInterval(timer);document.removeEventListener('visibilitychange',visible);window.removeEventListener('online',visible);};
 },[token]);
 async function call(){
  if(busy.current||pending||missing) return;
  busy.current=true;setSending(true);setError('');
  request.current??=crypto.randomUUID();
  try{
   const data=await postKingMutation<{pending:boolean}>('/api/king/tables/'+token,{requestId:request.current});
   setPending(data.pending);setCalled(true);request.current=null;
  }catch(reason){
   if(reason instanceof KingSendError){
    request.current=null;
    if(reason.status===404)setMissing(true);
    setError(reason.message);
   }else setError('Não recebemos a confirmação. Toque novamente para confirmar o mesmo chamado.');
  }finally{busy.current=false;setSending(false);}
 }
 return <main className="kw-page"><section className="kw-card">
  <Image src="/king-burguer/hero-royal/logo-transparent.webp" alt="King Burguer" width={130} height={115} loading="eager"/>
  <span className="kw-table">{name}</span>
  <h1>{missing?'Mesa indisponível.':pending?'Já chamamos a equipe.':'Precisa de atendimento?'}</h1>
  <p>{missing?'Peça ajuda à equipe da King.':pending?'Seu chamado está na nossa equipe. Aguarde a confirmação por aqui.':called?'A equipe confirmou seu chamado. Se precisar, pode chamar novamente.':'Toque no botão e nossa equipe será avisada.'}</p>
  {!missing&&<button className="kw-call" onClick={()=>void call()} disabled={pending||sending}>{pending?<Check size={24}/>:<BellRing size={24}/>}
   {sending?'Chamando…':pending?'Aguardando atendimento':called?'Chamar novamente':'Chamar garçom'}
  </button>}
  <p className="kw-status" role="status" aria-live="polite">{error||(called&&!pending?'Chamado confirmado pela equipe.':'')}</p>
  <Link href="/#cardapio" prefetch={false}>Ver cardápio</Link>
 </section></main>;
}
