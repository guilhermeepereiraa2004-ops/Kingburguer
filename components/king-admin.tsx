'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, RefreshCw, Check, LogOut } from 'lucide-react';
import { KingAdminNavigation, adminSections, type AdminSection } from './king-admin-navigation';
import { KingAdminTables,type TableDraft } from './king-admin-tables';
import { KingDialog } from './king-dialog';
import { AdminProducts } from './king-admin-products';
import { KingPushNotifications } from './king-push-notifications';
import { KingAdminOrders } from './king-admin-orders';
import { AdminOverview, AdminStock, AdminPrices, AdminCustomers, AdminFinance } from './king-admin-views';
import { useKingOrderSound } from './use-king-order-sound';
import { kingWaiterWorkerMessage } from './king-waiter-worker';
import { orderNumber, type KingOrder, type OrderStatus } from '@/domain/king-checkout';
import { orderDate, type KingDashboard } from '@/domain/king-admin';
import { createKingSubmission, type FinanceDraft } from '@/domain/king-submission';
import '@/app/king-admin.css';
import '@/app/king-admin-parity.css';

const sections=adminSections;
type Section=AdminSection;
export type AdminMutation=(input:Record<string,unknown>)=>Promise<boolean>;
export function KingAdmin({canLogout=false}:{canLogout?:boolean}){
 const [data,setData]=useState<KingDashboard|null>(null),[tab,setTab]=useState<Section>('dashboard'),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[updated,setUpdated]=useState(''),[connected,setConnected]=useState(false),[cancel,setCancel]=useState<KingOrder|null>(null),[ack,setAck]=useState<string[]>([]);
 const heading=useRef<HTMLHeadingElement>(null),pending=useRef(false),mutating=useRef(false),generation=useRef(0);
 const [loadError,setLoadError]=useState(''),[needsLogin,setNeedsLogin]=useState(false);
 async function signOut(){if(busy||financeSubmission.pending||tableSubmission.pending)return;try{const response=await fetch('/api/king/auth/sign-out',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});if(!response.ok)throw new Error();window.location.assign('/admin/login');}catch{setError('Não foi possível sair. Tente novamente.');}}
 const [financeSubmission]=useState(()=>createKingSubmission<FinanceDraft,{ok:boolean}>());
 const [tableSubmission]=useState(()=>createKingSubmission<TableDraft,{id:string}>());
 const calls=data?.waiterCalls??[];
 const unseen=(data?.orders??[]).filter(o=>o.status==='received'&&!ack.includes(o.id)).map(o=>o.id);
 const sound=useKingOrderSound([...unseen,...calls.map(call=>'waiter:'+call.id)]);
 const load=useCallback(async(signal?:AbortSignal)=>{
  if(pending.current||mutating.current)return;pending.current=true;const version=generation.current;
  try{const response=await fetch('/api/king/admin',{cache:'no-store',signal}),payload=await response.json() as KingDashboard&{error?:string};if(response.status===401)setNeedsLogin(true);if(!response.ok)throw new Error(payload.error||'Não foi possível carregar o painel.');setNeedsLogin(false);if(signal?.aborted||version!==generation.current)return;setData(payload);setConnected(true);setLoadError('');setUpdated(new Date().toISOString());}
  catch(reason){if(!signal?.aborted&&version===generation.current){setConnected(false);setLoadError(reason instanceof Error?reason.message:'Falha na conexão.');}}
  finally{pending.current=false;}
 },[]);
 useEffect(()=>{const controller=new AbortController();void load(controller.signal);const timer=setInterval(()=>void load(controller.signal),3000);const refresh=()=>{if(document.visibilityState==='visible')void load(controller.signal);};window.addEventListener('focus',refresh);window.addEventListener('online',refresh);document.addEventListener('visibilitychange',refresh);const pushRefresh=(event:MessageEvent)=>{if(['KING_NEW_ORDER','KING_WAITER_CALL'].includes(event.data?.type))void load(controller.signal);};navigator.serviceWorker?.addEventListener('message',pushRefresh);try{const ids=JSON.parse(localStorage.getItem('king-ack-v1')||'[]');if(Array.isArray(ids))setAck(ids.filter(id=>typeof id==='string'));}catch{}return()=>{controller.abort();clearInterval(timer);window.removeEventListener('focus',refresh);window.removeEventListener('online',refresh);document.removeEventListener('visibilitychange',refresh);navigator.serviceWorker?.removeEventListener('message',pushRefresh);};},[load]);
 useEffect(()=>{const section=new URLSearchParams(location.search).get('section');if(section&&Object.hasOwn(sections,section))setTab(section as Section);},[]);
 useEffect(()=>{const retry=()=>{if(document.visibilityState==='visible')kingWaiterWorkerMessage({type:'KING_RETRY_WAITER_ACKS'});};retry();window.addEventListener('online',retry);window.addEventListener('focus',retry);document.addEventListener('visibilitychange',retry);return()=>{window.removeEventListener('online',retry);window.removeEventListener('focus',retry);document.removeEventListener('visibilitychange',retry);};},[]);
 function acknowledge(ids:string[]){setAck(current=>{const next=[...new Set([...current,...ids])].slice(-2000);try{localStorage.setItem('king-ack-v1',JSON.stringify(next));}catch{}return next;});}
 async function write(url:string,method:string,input:Record<string,unknown>){if(mutating.current)return false;mutating.current=true;generation.current++;setBusy(true);setError('');setNotice('');let ok=false;try{const response=await fetch(url,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(input)}),payload=await response.json() as {error?:string};if(!response.ok)throw new Error(payload.error||'Não foi possível salvar.');setNotice('Alteração salva.');ok=true;}catch(reason){setError(reason instanceof Error?reason.message:'Não foi possível salvar.');}finally{mutating.current=false;setBusy(false);await load();}return ok;}
 const mutate:AdminMutation=input=>write('/api/king/admin','POST',input);
 const tableMutation:AdminMutation=async input=>{const ok=await write('/api/king/admin/tables','POST',input);if(ok&&input.action==='acknowledge'&&typeof input.id==='string')kingWaiterWorkerMessage({type:'KING_WAITER_CONFIRMED',callId:input.id});return ok;};
 async function status(id:string,status:OrderStatus){const ok=await write(`/api/king/admin/orders/${id}`,'PATCH',{status});if(ok)acknowledge([id]);return ok;}
 function navigate(section:Section){setTab(section);setNotice('');history.replaceState(null,'',`/admin?section=${section}`);window.scrollTo({top:0});requestAnimationFrame(()=>heading.current?.focus({preventScroll:true}));}
 const active=data?.orders.filter(o=>!['completed','cancelled'].includes(o.status)).length??0;
 return <div className="ba-app"><KingAdminNavigation active={tab} pending={active} connected={connected} onNavigate={navigate}/><main className="ba-main"><header className="ba-topbar"><span>Gestão <i>/</i> <b>{sections[tab].label}</b></span><div><span className={`ba-connection ${connected?'is-connected':''}`}><i/>{connected?'Atualizado ao vivo':'Conectando…'}</span><button aria-label="Atualizar painel" onClick={()=>{setError('');void load();}}><RefreshCw size={17}/></button>{needsLogin&&<a href="/admin/login" target="_blank" rel="noopener noreferrer" className="ba-reauth">Entrar novamente</a>}{canLogout&&<button type="button" aria-label="Sair do admin" title="Sair do admin" onClick={()=>void signOut()} disabled={busy||!!financeSubmission.pending||!!tableSubmission.pending}><LogOut size={17}/></button>}</div></header><div className="ba-content"><div className="ba-page-title"><span>KING BURGER</span><h1 ref={heading} tabIndex={-1}>{sections[tab].label}<em>.</em></h1><p>{sections[tab].description}</p></div>{loadError&&<p className="ba-alert is-error" role="alert">{loadError}<button onClick={()=>void load()}>Tentar novamente</button></p>}{error&&<p className="ba-alert is-error" role="alert">{error}<button onClick={()=>{setError('');void load();}}>Tentar novamente</button></p>}{notice&&<p className="ba-alert" role="status">{notice}</p>}{unseen.length>0&&<div className="ba-new-order"><Bell size={23}/><div><strong>{unseen.length} pedido(s) novo(s)!</strong><p>{sound.enabled?'A sineta avisa até você reconhecer.':'Ative a sineta em Notificações para ouvir os avisos.'}</p></div><button onClick={()=>acknowledge(unseen)}><Check size={16}/>Estou ciente</button></div>}
 {!data?<p className="ba-empty">Carregando o painel…</p>:<>
 {calls.length>0&&tab!=='mesas'&&<section className="ba-panel ba-waiter-alert"><h2>Precisam de atendimento</h2>{calls.map(call=><div className="ba-waiter-call" key={call.id}><Bell size={24}/><div><strong>{call.tableName}</strong><small>{orderDate(call.createdAt)}</small></div><button className="ba-primary" disabled={busy} onClick={()=>void tableMutation({action:'acknowledge',id:call.id})}>Estou ciente</button></div>)}</section>}
 {tab==='mesas'&&<><section className="ba-panel"><h2>Avisos de atendimento</h2><p>{sound.enabled&&sound.ready?'Sineta pronta neste aparelho.':'Ative a sineta neste aparelho para ouvir os chamados com o painel aberto.'}</p><div className="ba-row"><button className="ba-primary" disabled={calls.length>0&&sound.enabled} onClick={sound.toggleSound}>{sound.enabled?'Desativar sineta':'Ativar sineta'}</button>{sound.enabled&&<button className="ba-secondary" onClick={sound.unlockSound}>{sound.ready?'Testar som':'Liberar som'}</button>}<button className="ba-secondary" onClick={()=>navigate('notificacoes')}>Configurar avisos push</button></div>{sound.error&&<p role="alert">{sound.error}</p>}</section><KingAdminTables tables={data.tables??[]} calls={calls} busy={busy} mutate={tableMutation} submission={tableSubmission} onRefresh={load}/></>}
 {tab==='dashboard'&&<AdminOverview data={data} busy={busy} mutate={mutate}/>}
 {tab==='pedidos'&&<KingAdminOrders orders={data.orders} busy={busy} onStatus={status} onCancel={setCancel}/>}
 {tab==='cardapio'&&<AdminProducts products={data.products} busy={busy} mutate={mutate}/>}
 {tab==='estoque'&&<AdminStock data={data} busy={busy} mutate={mutate}/>}
 {tab==='precos'&&<AdminPrices data={data} busy={busy} mutate={mutate} saveFee={amount=>write('/api/king/admin/settings','PUT',{deliveryFee:amount})}/>}
 {tab==='clientes'&&<AdminCustomers orders={data.orders}/>}
 {tab==='financeiro'&&<AdminFinance data={data} busy={busy} submission={financeSubmission} onRefresh={load}/>}
 {tab==='notificacoes'&&<section className="ba-panel ba-notifications"><Bell size={30}/><h2>Sineta de pedidos e mesas</h2><p>O aviso toca enquanto houver pedidos novos ou chamados de mesas não reconhecidos, com o painel aberto neste navegador.</p><div className="ba-row"><button className="ba-primary" disabled={calls.length>0&&sound.enabled} onClick={sound.toggleSound}>{sound.enabled?'Desativar sineta':'Ativar sineta'}</button>{sound.enabled&&<button className="ba-secondary" onClick={sound.unlockSound}>{sound.ready?'Testar sineta':'Liberar som'}</button>}</div><p role="status">{sound.enabled?(sound.ready?'Sineta ativada.':'Toque em Liberar som para permitir o áudio.'):'Sineta desativada.'}</p>{sound.error&&<p role="alert">{sound.error}</p>}</section>}
 <div hidden={tab!=='notificacoes'}><KingPushNotifications/></div><p className="ba-last-update">{updated&&`Atualizado em ${orderDate(updated)} · a cada 3 segundos`}</p></>}
 </div></main>{cancel&&<KingDialog titleId="ba-cancel-title" label="Fechar cancelamento" className="bb-management-dialog" closeDisabled={busy} onClose={()=>setCancel(null)}><h2 id="ba-cancel-title">Cancelar {orderNumber(cancel.number)}?</h2><p>O pedido será encerrado e as unidades com controle de estoque voltarão ao saldo. Confirme antes de continuar.</p><button className="ba-primary" disabled={busy} onClick={async()=>{if(await status(cancel.id,'cancelled'))setCancel(null);}}>Confirmar cancelamento</button></KingDialog>}</div>;
}

