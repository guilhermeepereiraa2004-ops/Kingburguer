'use client';
import {useState,type FormEvent} from 'react';
import {ArrowRight,LockKeyhole,Eye,EyeOff} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import '@/app/king-admin-login.css';
export function KingAdminLogin(){
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[show,setShow]=useState(false);
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();if(busy)return;const form=new FormData(event.currentTarget);setBusy(true);setError('');
    try{
      const response=await fetch('/api/king/auth/sign-in/username',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:form.get('username'),password:form.get('password')})});
      if(!response.ok){setError(response.status===429?'Muitas tentativas. Aguarde um minuto e tente novamente.':'Usuário ou senha inválidos.');return;}
      window.location.assign('/admin');
    }catch{setError('Não foi possível entrar. Confira sua conexão e tente novamente.');}finally{setBusy(false);}
  }
  return <main className="ba-login"><section className="ba-login-card"><Link className="ba-login-logo" href="/" aria-label="King Burger, voltar ao site"><Image src="/king-burguer/hero-royal/logo-transparent.webp" alt="King Burger" width={1328} height={1174} sizes="140px"/></Link><span className="ba-login-kicker">PAINEL DA LOJA</span><h1>Seu negócio.<br/><em>Nas suas mãos.</em></h1><p>Entre para acompanhar os pedidos<br/>e cuidar da King Burger.</p><form onSubmit={submit}><label htmlFor="king-login-user">Usuário<input id="king-login-user" name="username" autoComplete="username" required maxLength={40} placeholder="King Burguer" disabled={busy}/></label><label htmlFor="king-login-password">Senha<span className="ba-login-password"><input id="king-login-password" name="password" type={show?'text':'password'} autoComplete="current-password" required maxLength={128} placeholder="Sua senha" disabled={busy}/><button type="button" aria-label={show?'Ocultar senha':'Mostrar senha'} onClick={()=>setShow(v=>!v)}>{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></span></label>{error?<p role="alert" className="ba-login-error">{error}</p>:null}<button className="ba-login-submit" type="submit" disabled={busy}><LockKeyhole size={17}/>{busy?'Entrando…':'Entrar no painel'}<ArrowRight size={19}/></button></form><Link className="ba-login-back" href="/">Voltar ao cardápio</Link></section></main>;
}
