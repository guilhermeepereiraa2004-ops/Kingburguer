'use client';
import {useState,type FormEvent} from 'react';
import {ArrowRight,ArrowLeft,LockKeyhole,UserRound,Eye,EyeOff,ShieldCheck,LoaderCircle,Crown,TriangleAlert} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import '@/app/king-admin-login.css';
export function KingAdminLogin(){
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[show,setShow]=useState(false);
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();if(busy)return;const form=new FormData(event.currentTarget);setBusy(true);setError('');
    try{
      const response=await fetch('/api/king/auth/sign-in/username',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:form.get('username'),password:form.get('password'),rememberMe:true})});
      if(!response.ok){setError(response.status===429?'Muitas tentativas. Aguarde um minuto e tente novamente.':'Usuário ou senha inválidos.');return;}
      window.location.assign('/admin');
    }catch{setError('Não foi possível entrar. Confira sua conexão e tente novamente.');}finally{setBusy(false);}
  }
  return <main className="ba-login ba-login--premium" aria-labelledby="king-login-title">
    <div className="ba-login-shell">
      <aside className="ba-login-brand" aria-label="King Burguer">
        <header className="ba-login-brand-header"><Link href="/" aria-label="King Burguer, voltar ao site"><Image src="/king-burguer/hero-royal/logo-transparent.webp" alt="King Burguer" width={1328} height={1174} sizes="100px" loading="eager"/></Link><span><Crown size={13}/> FEITO DO JEITO KING</span></header>
        <div className="ba-login-brand-copy"><span className="ba-login-brand-eyebrow">QUEM FAZ A KING ACONTECER</span><p>Seu reino.<br/><em>Nas suas mãos.</em></p><span>Pedidos, mesas e gestão.<br/>Tudo no seu ritmo.</span></div>
        <div className="ba-login-brand-art" aria-hidden="true"><Image src="/king-burguer/hero-royal/burger-crown-v5-1672.webp" alt="" width={1672} height={941} sizes="(max-width: 900px) 1px, (max-width: 1440px) 75vw, 1000px" quality={85}/></div>
        <footer className="ba-login-brand-footer"><span>KING BURGUER</span><i/><span>CAPRICHO EM CADA DETALHE.</span></footer>
      </aside>
      <section className="ba-login-access">
        <header className="ba-login-access-header"><Link className="ba-login-mobile-logo" href="/" aria-label="King Burguer, voltar ao site"><Image src="/king-burguer/hero-royal/logo-transparent.webp" alt="King Burguer" width={1328} height={1174} sizes="78px" loading="eager"/></Link><Link className="ba-login-return" href="/"><ArrowLeft size={16}/><span>Voltar ao cardápio</span></Link></header>
        <div className="ba-login-form-wrap"><div className="ba-login-emblem" aria-hidden="true"><Crown size={23}/></div><span className="ba-login-form-kicker">PAINEL DA LOJA</span><h1 id="king-login-title">Bem-vindo<br/>de volta.</h1><p className="ba-login-description">Entre para cuidar de cada detalhe da King.</p>
          <form onSubmit={submit} aria-busy={busy} aria-describedby={error?'king-login-error':undefined}>
            <label htmlFor="king-login-user">Usuário<span className="ba-login-field"><UserRound size={18} aria-hidden="true"/><input id="king-login-user" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required maxLength={40} placeholder="King Burguer" disabled={busy}/></span></label>
            <label htmlFor="king-login-password">Senha<span className="ba-login-field ba-login-password"><LockKeyhole size={18} aria-hidden="true"/><input id="king-login-password" name="password" type={show?'text':'password'} autoComplete="current-password" required maxLength={128} placeholder="Digite sua senha" disabled={busy}/><button type="button" aria-label={show?'Ocultar senha':'Mostrar senha'} aria-pressed={show} disabled={busy} onClick={()=>setShow(v=>!v)}>{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></span></label>
            {error&&<p id="king-login-error" role="alert" className="ba-login-error"><TriangleAlert size={17} aria-hidden="true"/>{error}</p>}
            <button className="ba-login-submit" type="submit" disabled={busy}><span>{busy?<><LoaderCircle size={18} className="ba-login-spinner"/>Entrando…</>:'Entrar no painel'}</span><span className="ba-login-submit-arrow" aria-hidden="true"><ArrowRight size={19}/></span></button>
          </form>
          <div className="ba-login-secure"><ShieldCheck size={15}/><span>Área restrita à equipe King.</span></div>
        </div>
        <footer className="ba-login-access-footer"><span>KING BURGUER</span><span>Bom trabalho. Ótimos pedidos.</span></footer>
      </section>
    </div>
  </main>;
}
