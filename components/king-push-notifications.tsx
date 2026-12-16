'use client';
import {kingWorkerReady} from '@/lib/king-worker-ready';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { BellRing, MonitorSmartphone, Pencil, Trash2 } from 'lucide-react';
import { KingDialog } from './king-dialog';
import { kingWaiterWorkerMessage } from './king-waiter-worker';
import { orderDate } from '@/domain/king-admin';
import type { KingPushDevice } from '@/domain/king-push';
type Config={publicKey:string;devices:KingPushDevice[];enabled?:boolean;deviceId?:string|null;error?:string};
const url='/api/king/admin/notifications';
async function request(body?:Record<string,unknown>,signal?:AbortSignal){const response=await fetch(url,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:undefined,body:body?JSON.stringify(body):undefined,cache:'no-store',signal});const data=await response.json() as Config;if(!response.ok)throw new Error(data.error||'Não foi possível consultar as notificações.');return data;}
function applicationKey(value:string){const text=atob(value.replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(text,char=>char.charCodeAt(0));}
export function KingPushNotifications(){
 const [config,setConfig]=useState<Config|null>(null),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[current,setCurrent]=useState<string|null>(null),[message,setMessage]=useState(''),[error,setError]=useState(''),[support,setSupport]=useState(''),[edit,setEdit]=useState<{device:KingPushDevice;remove:boolean}|null>(null);
 const registration=useRef<ServiceWorkerRegistration|null>(null),mounted=useRef(false);
 const refresh=useCallback(async(signal?:AbortSignal)=>{
  setError('');setReady(false);
  try{
   const data=await request(undefined,signal);if(signal?.aborted)return;setConfig(data);
   const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
   if(ios&&!matchMedia('(display-mode: standalone)').matches){setSupport('No iPhone ou iPad, adicione o painel à Tela de Início pelo menu Compartilhar e abra o ícone para ativar os avisos.');return;}
   if(!window.isSecureContext||!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window)){setSupport('Este navegador não oferece Web Push. Use um navegador atualizado com notificações habilitadas.');return;}
   const worker=await navigator.serviceWorker.register('/king-admin-notifications-sw.js',{scope:'/admin',updateViaCache:'none'});await worker.update();
   await kingWorkerReady(worker);
   if(signal?.aborted)return;registration.current=worker;kingWaiterWorkerMessage({type:'KING_RETRY_WAITER_ACKS'});const subscription=await worker.pushManager.getSubscription();
   if(subscription){const status=await request({action:'status',endpoint:subscription.endpoint},signal);if(signal?.aborted)return;setCurrent(status.enabled&&Notification.permission==='granted'?status.deviceId??null:null);setConfig(status);}else setCurrent(null);
   setSupport(Notification.permission==='denied'?'Os avisos estão bloqueados. Libere as notificações nas configurações deste site e tente novamente.':'');setReady(true);
  }catch(reason){if(!signal?.aborted)setError(reason instanceof Error?reason.message:'Falha ao preparar as notificações.');}
 },[]);
 useEffect(()=>{mounted.current=true;const controller=new AbortController();queueMicrotask(()=>{if(!controller.signal.aborted)void refresh(controller.signal);});return()=>{mounted.current=false;controller.abort();};},[refresh]);
 async function action(kind:'enable'|'test'|'disable'){
  if(busy||!registration.current||!config)return;setBusy(true);setError('');setMessage('');
  try{
   let subscription=await registration.current.pushManager.getSubscription();
   if(kind==='enable'){
    if(await Notification.requestPermission()!=='granted')throw new Error('Permissão não concedida. Você pode liberá-la nas configurações deste site.');
    const key=applicationKey(config.publicKey);
    if(subscription){const previous=subscription.options.applicationServerKey;if(!previous||String(new Uint8Array(previous))!==String(key)){await subscription.unsubscribe();subscription=null;}}
    subscription??=await registration.current.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
   }
   if(!subscription)throw new Error('Ative os avisos neste aparelho primeiro.');
   const data=await request(kind==='enable'?{action:kind,subscription:subscription.toJSON()}:{action:kind,endpoint:subscription.endpoint});
   if(kind==='disable'){await subscription.unsubscribe();setCurrent(null);}else if(kind==='enable')setCurrent(data.deviceId??null);
   setConfig(data);setMessage(kind==='test'?'Teste enviado. Confira a central de notificações do aparelho.':kind==='enable'?'Aparelho ativado para receber novos pedidos.':'Avisos desativados neste aparelho.');
  }catch(reason){setError(reason instanceof Error?reason.message:'Não foi possível concluir.');}
  finally{if(mounted.current)setBusy(false);}
 }
 async function saveDevice(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(!edit||busy)return;const body=edit.remove?{action:'remove-device',id:edit.device.id}:{action:'rename-device',id:edit.device.id,label:new FormData(event.currentTarget).get('label')};setBusy(true);setError('');
  try{const data=await request(body);if(edit.remove&&edit.device.id===current){await (await registration.current?.pushManager.getSubscription())?.unsubscribe();setCurrent(null);}setConfig(data);setMessage(edit.remove?'Aparelho removido.':'Nome do aparelho atualizado.');setEdit(null);}catch(reason){setError(reason instanceof Error?reason.message:'Não foi possível salvar.');}finally{setBusy(false);}
 }
 return <section className="ba-panel"><BellRing size={30}/><h2>Avisos com o painel fechado</h2><p>Receba os avisos de pedidos e mesas neste aparelho, mesmo com o painel fechado.</p>{support&&<p role="status">{support}</p>}<div className="ba-row"><button className="ba-primary" disabled={!ready||busy||!!current} onClick={()=>void action('enable')}>{current?'Este aparelho está ativado':'Ativar neste aparelho'}</button>{current&&<><button className="ba-secondary" disabled={busy} onClick={()=>void action('test')}>Testar aviso</button><button className="ba-secondary" disabled={busy} onClick={()=>void action('disable')}>Desativar neste aparelho</button></>}<button className="ba-link" disabled={busy} onClick={()=>void refresh()}>Atualizar aparelhos</button></div><p className="ba-push-message" role="status">{message}</p>{error&&<p className="ba-alert is-error" role="alert">{error}</p>}<div className="ba-device-list"><h3><MonitorSmartphone size={19}/>Aparelhos cadastrados ({config?.devices.length??0}/20)</h3>{config?.devices.length?config.devices.map(device=><article className="ba-device" key={device.id}><div><b>{device.label}</b>{device.id===current&&<small>Este aparelho</small>}<small>Atualizado em {orderDate(new Date(device.updatedAt).toISOString())}</small></div><div className="ba-device-actions"><button className="ba-secondary" disabled={busy} aria-label={`Renomear ${device.label}`} onClick={()=>setEdit({device,remove:false})}><Pencil size={14}/>Renomear</button><button className="ba-secondary" disabled={busy} aria-label={`Remover ${device.label}`} onClick={()=>setEdit({device,remove:true})}><Trash2 size={14}/>Remover</button></div></article>):<p className="ba-muted">Nenhum aparelho cadastrado.</p>}</div>{edit&&<KingDialog titleId="ba-device-title" label="Fechar edição de aparelho" className="bb-management-dialog" closeDisabled={busy} onClose={()=>setEdit(null)}><h2 id="ba-device-title">{edit.remove?'Remover aparelho?':'Renomear aparelho'}</h2><form className="ba-form" onSubmit={saveDevice}>{edit.remove?<p>{edit.device.label} deixará de receber os avisos da King.</p>:<label>Nome do aparelho<input name="label" required maxLength={60} defaultValue={edit.device.label}/></label>}{error&&<p role="alert">{error}</p>}<button className="ba-primary" disabled={busy}>{edit.remove?'Confirmar remoção':'Salvar nome'}</button></form></KingDialog>}</section>;
}
