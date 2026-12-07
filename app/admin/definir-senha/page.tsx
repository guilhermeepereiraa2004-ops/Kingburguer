'use client';

import {useEffect, useState, useSyncExternalStore, type FormEvent} from 'react';
import Image from 'next/image';
import '@/app/king-admin-login.css';

const subscribe = () => () => {};
export default function DefineAdminPassword() {
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  return <main className="ba-login"><section className="ba-login-card">
    <Image className="ba-login-logo" src="/king-burguer/hero-royal/logo-transparent.webp" alt="King Burguer" width={140} height={124}/>
    {hydrated && <PasswordForm/>}
    <a className="ba-login-back" href="/admin/login">Entrar no painel</a>
  </section></main>;
}

function PasswordForm() {
  const [token, setToken] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get('token') ?? '');
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (window.location.hash) window.history.replaceState(window.history.state, '', window.location.pathname);
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !token) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get('newPassword') !== data.get('confirmation')) {
      setError('Digite a mesma senha nos dois campos.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      const response = await fetch('/api/king/auth/reset-password', {
        method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({token, newPassword: data.get('newPassword')}),
      });
      if (!response.ok) {
        const details = await response.json().catch(() => null) as {code?: string} | null;
        if (response.status === 429) setError('Aguarde um minuto e tente novamente.');
        else if (details?.code === 'INVALID_TOKEN') {
          setToken('');
          form.reset();
          setError('Este link expirou ou já foi usado. Solicite um novo link privado.');
        } else setError('Não foi possível salvar. Confira a senha e tente novamente.');
        return;
      }
      setToken('');
      form.reset();
      setSaved(true);
    } catch {
      setError('Confira sua conexão e tente novamente.');
    } finally {
      setBusy(false);
    }
  }

  return <>
    <h1>{saved ? 'Senha definida.' : 'Defina sua senha.'}</h1>
    <p>Usuário do painel <strong>King Burguer</strong></p>
    {!saved && token && <form onSubmit={save}>
      <label>Nova senha<input name="newPassword" type="password" autoComplete="new-password" required minLength={12} maxLength={128} placeholder="Pelo menos 12 caracteres" disabled={busy}/></label>
      <label>Confirme sua senha<input name="confirmation" type="password" autoComplete="new-password" required minLength={12} maxLength={128} disabled={busy}/></label>
      <button className="ba-login-submit" disabled={busy}>{busy ? 'Salvando…' : 'Salvar minha senha'}</button>
    </form>}
    {!saved && !token && !error && <p>Abra o link privado de definição de senha para continuar.</p>}
    {error && <p className="ba-login-error" role="alert">{error}</p>}
  </>;
}
