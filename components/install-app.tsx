"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowDownToLine, ArrowRight, Check, Share, Smartphone, X } from "lucide-react";
import "@/app/install-app.css";
import { BrandLogo } from "@/components/brand-logo";
import { DecorativeSpark } from "@/components/decorative-spark";

type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function readStandalone(){return window.matchMedia('(display-mode: standalone)').matches||Boolean((navigator as Navigator&{standalone?:boolean}).standalone);}
function subscribeStandalone(update:()=>void){const media=window.matchMedia('(display-mode: standalone)');media.addEventListener('change',update);return()=>media.removeEventListener('change',update);}
const noPlatformChanges=()=>()=>{};
function readPlatform(){return /iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)?'ios':/Android/.test(navigator.userAgent)?'android':'desktop';}

export function InstallApp({compact=false}:{compact?:boolean}) {
  const promptRef = useRef<InstallPrompt | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [installed, setInstalled] = useState(false);
  const standalone = useSyncExternalStore(subscribeStandalone,readStandalone,()=>false);
  const platform = useSyncExternalStore(noPlatformChanges,readPlatform,()=>'desktop');
  const ios=platform==='ios';
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const onPrompt = (event: Event) => { event.preventDefault(); promptRef.current = event as InstallPrompt; };
    const onInstalled = () => { promptRef.current = null; setInstalled(true); dialogRef.current?.close(); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    const prompt = promptRef.current;
    if (!prompt) { dialogRef.current?.showModal(); return; }
    promptRef.current = null;
    setBusy(true);
    setMessage("");
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      setMessage(choice.outcome === "accepted" ? "Conclua a instalação na janela do navegador." : "Tudo bem! Você pode adicionar o King Burguer quando quiser.");
    } catch {
      setMessage("Veja como adicionar o King Burguer pelo menu do navegador.");
      dialogRef.current?.showModal();
    } finally { setBusy(false); }
  }

  if (installed||standalone) return null;

  const instructions = <dialog ref={dialogRef} className="install-dialog king-install-dialog" aria-labelledby="install-dialog-title" onClick={event=>{if(event.target===event.currentTarget){const rect=event.currentTarget.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)event.currentTarget.close();}}}>
      <button type="button" className="install-close" aria-label="Fechar instruções" onClick={()=>dialogRef.current?.close()}><X size={22}/></button>
      <span className="install-dialog-icon"><Smartphone size={27}/></span><h2 id="install-dialog-title">Seu King Burguer na tela inicial</h2><p>É rapidinho. Depois, é só tocar no ícone para abrir o cardápio.</p>
      {ios ? <><h3>No iPhone ou iPad</h3><ol><li>Abra este site no <strong>Safari</strong>.</li><li>Toque em <strong>Compartilhar <Share size={15}/></strong> no menu do navegador.</li><li>Escolha <strong>Adicionar à Tela de Início</strong>. Se aparecer, mantenha <strong>Abrir como App da Web</strong> ativado.</li><li>Confirme em <strong>Adicionar</strong>.</li></ol></> : platform==='android'?<><h3>No Android</h3><ol><li>Abra este site no <strong>Chrome</strong>.</li><li>Toque no menu <strong>⋮</strong> do navegador.</li><li>Escolha <strong>Instalar app</strong> ou <strong>Adicionar à tela inicial</strong> e confirme.</li></ol><p>Se a opção não aparecer, abra o link fora do navegador do Instagram ou WhatsApp, usando o Chrome.</p></>:<><h3>No computador</h3><ol><li>Abra este site no <strong>Chrome ou Edge</strong>.</li><li>Procure o ícone de instalação na barra de endereço ou a opção <strong>Instalar app</strong> no menu.</li><li>Confirme a instalação para abrir a King em uma janela própria.</li></ol></>}
      <p className="install-online-note">Você precisa de internet para consultar o cardápio e fazer pedidos.</p><button type="button" className="button primary" onClick={()=>dialogRef.current?.close()}>Entendi <Check size={17}/></button>
    </dialog>;
  if(compact)return <div className="king-install-footer"><button type="button" className="king-install-trigger" disabled={busy} onClick={()=>void install()}><ArrowDownToLine size={16}/>{busy?"Abrindo…":"Instalar app"}</button><span className="king-install-feedback" role="status">{message}</span>{instructions}</div>;

  return <section className="install-section container" aria-labelledby="install-heading">
    <div className="install-card">
      <div className="install-art" aria-hidden="true"><div className="install-phone"><span className="install-camera"/><span className="install-app-icon"><BrandLogo variant="icon" decorative/></span><strong>King Burguer</strong><span>CLÁSSICOS & ARTESANAIS</span><div className="install-phone-pill"><Check size={13}/> Sempre por perto</div></div><span className="install-spark"><DecorativeSpark/></span></div>
      <div className="install-copy"><div className="eyebrow"><Smartphone size={15}/> KING BURGER NO CELULAR</div><h2 id="install-heading">Seu cardápio.<br/> Sempre por perto.</h2><p>Adicione o King Burguer à tela inicial e vá direto ao cardápio, sem precisar procurar o link. Seu próximo burger começa aqui.</p><button type="button" className="button primary install-button" disabled={busy} onClick={()=>void install()}><ArrowDownToLine size={19}/>{busy ? "Abrindo instalação…" : ios ? "Adicionar à tela inicial" : "Instalar o King Burguer"}<ArrowRight size={18}/></button><small>Grátis. Sem loja de aplicativos. Direto na sua tela inicial.</small><p className="install-feedback" role="status">{message}</p></div>
    </div>
    {instructions}
  </section>;
}
