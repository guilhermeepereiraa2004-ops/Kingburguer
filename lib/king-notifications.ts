import {createHash,randomUUID} from 'node:crypto';
import {mkdir,readFile,rename,rm,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {KingOrderError} from '../domain/king-checkout.ts';
import {pushDeviceLabel,pushDeviceName,validateKingPushTarget,type KingPushDevice,type KingPushEvent,type KingPushTarget} from '../domain/king-push.ts';
import type {KingDocumentPersistence,KingDocumentSession} from './king-postgres-store.ts';
type Keys={publicKey:string;privateKey:string};
type Device=KingPushDevice&{target:KingPushTarget;createdAt:number};
export type KingNotificationState=Keys&{version:1;devices:Device[]};
type State=KingNotificationState;
type Sender=(target:KingPushTarget,payload:Record<string,unknown>,keys:Keys)=>Promise<unknown>;
type Options={generateKeys:()=>Keys;send:Sender};
export function createKingNotifications(directory:string,options:Options){
 const filename=join(directory,'notifications.json');let pending:Promise<unknown>=Promise.resolve();
 const read=async():Promise<State|null>=>{try{return JSON.parse(await readFile(filename,'utf8')) as State;}catch(error){if((error as NodeJS.ErrnoException).code!=='ENOENT')throw error;return null;}};
 async function write(state:State){await mkdir(directory,{recursive:true});const temp=join(directory,`push-${randomUUID()}.tmp`);try{await writeFile(temp,JSON.stringify(state),{flag:'wx',mode:0o600});await rename(temp,filename);}finally{await rm(temp,{force:true});}}
 return createKingNotificationService({transaction:action=>{const next=pending.then(()=>action({read,write}),()=>action({read,write}));pending=next.catch(()=>undefined);return next;}},options);
}
export function createKingNotificationService(persistence:KingDocumentPersistence<State>,options:Options){
 return {
  get:()=>persistence.transaction(session=>operations(session,options).get()),
  act:(input:unknown,agent='')=>persistence.transaction(session=>operations(session,options).act(input,agent)),
  dispatch:(event:KingPushEvent)=>persistence.transaction(session=>operations(session,options).dispatch(event)),
 };
}
function operations(session:KingDocumentSession<State>,{generateKeys,send}:Options){
 const write=session.write;
 const serial=<T>(fn:()=>Promise<T>)=>fn();
 async function read():Promise<State>{let state=await session.read();if(!state){state={version:1,...generateKeys(),devices:[]};await write(state);}if(state.version!==1||!state.privateKey||!state.publicKey||!Array.isArray(state.devices))throw new Error('Notificações King inválidas.');return state;}
 const publicState=(state:State)=>({publicKey:state.publicKey,devices:state.devices.map(({id,label,updatedAt})=>({id,label,updatedAt}))});
 const idFor=(endpoint:string)=>createHash('sha256').update(endpoint).digest('hex');
 async function removeIfExpired(state:State,device:Device,error:unknown){if([404,410].includes(Number((error as {statusCode?:number})?.statusCode))){state.devices=state.devices.filter(d=>d.id!==device.id);await write(state);return true;}return false;}
 return {
  get:()=>serial(async()=>publicState(await read())),
  act:(input:unknown,agent='')=>serial(async()=>{
   if(!input||typeof input!=='object'||Array.isArray(input))throw new KingOrderError('Operação de notificação inválida.');
   const body=input as Record<string,unknown>,state=await read();
   if(body.action==='remove-device'||body.action==='rename-device'){
    if(typeof body.id!=='string'||!/^[a-f0-9]{64}$/.test(body.id))throw new KingOrderError('Aparelho inválido.');
    const device=state.devices.find(d=>d.id===body.id);if(!device)throw new KingOrderError('Aparelho não encontrado.',404);
    if(body.action==='remove-device')state.devices=state.devices.filter(d=>d.id!==body.id);else{device.label=pushDeviceName(body.label);device.updatedAt=Date.now();}
    await write(state);return {ok:true,...publicState(state)};
   }
   if(body.action==='enable'){
    const target=validateKingPushTarget(body.subscription),id=idFor(target.endpoint),previous=state.devices.find(d=>d.id===id);
    if(!previous&&state.devices.length>=20)throw new KingOrderError('Limite de 20 aparelhos. Remova um aparelho antes de continuar.',409);
    if(previous){previous.target=target;previous.updatedAt=Date.now();}else state.devices.push({id,label:pushDeviceLabel(agent),target,createdAt:Date.now(),updatedAt:Date.now()});
    await write(state);return {ok:true,enabled:true,deviceId:id,...publicState(state)};
   }
   if(!['status','disable','test'].includes(String(body.action)))throw new KingOrderError('Operação de notificação inválida.');
   if(typeof body.endpoint!=='string'||body.endpoint.length>4096)throw new KingOrderError('Inscrição inválida.');
   const device=state.devices.find(d=>d.id===idFor(body.endpoint as string));
   if(body.action==='status')return {ok:true,enabled:!!device,deviceId:device?.id??null,...publicState(state)};
   if(body.action==='disable'){state.devices=state.devices.filter(d=>d.id!==device?.id);await write(state);return {ok:true,enabled:false,...publicState(state)};}
   if(!device)throw new KingOrderError('Ative este aparelho antes de testar.',404);
   try{await send(device.target,{test:true,tag:'king-push-test'},state);}catch(error){if(await removeIfExpired(state,device,error))throw new KingOrderError('A inscrição expirou. Ative este aparelho novamente.',409);throw new KingOrderError('Não foi possível enviar o teste. Tente novamente.',503);}
   return {ok:true,...publicState(state)};
  }),
  dispatch:(event:KingPushEvent)=>serial(async()=>{
   const state=await read(),delivered=[...event.delivered];
   const eligible=state.devices.filter(d=>d.createdAt<=event.createdAt&&!delivered.includes(d.id));
   for(const device of eligible){try{await send(device.target,event.kind?{kind:event.kind,callId:event.callId,code:event.code,tag:`king-waiter-${event.callId}`}:{code:event.code,tag:`king-order-${event.id}`},state);delivered.push(device.id);}catch(error){if(await removeIfExpired(state,device,error))delivered.push(device.id);}}
   return {delivered,done:eligible.every(d=>delivered.includes(d.id))};
  }),
 };
}
