/* King only. Persistent records contain only call IDs, state and expiry. */
const waiterCache='king-waiter-state-v1';
const waiterKey=new URL('/__king_waiter_state__',self.location.origin).href;
const waiterTTL=48*60*60*1000;
const validCall=id=>typeof id==='string'&&/^[a-f0-9-]{36}$/i.test(id);
let recordsPromise,writeTail=Promise.resolve(),retrying;
async function records(){
 if(!recordsPromise)recordsPromise=(async()=>{
  const map=new Map();
  try{const saved=await (await self.caches.open(waiterCache)).match(waiterKey);for(const item of await saved?.json()||[]){
   if(validCall(item.id)&&['pending','confirmed'].includes(item.state)&&item.at>Date.now()-waiterTTL)map.set(item.id,item);
  }}catch{/* Storage may be unavailable; retain recovery in this worker. */}
  return map;
 })();
 return recordsPromise;
}
async function remember(id,state){
 const map=await records();
 if(state==='pending'&&map.get(id)?.state==='confirmed')return;
 map.set(id,{id,state,at:Date.now()});
 for(const [key,item] of map)if(item.at<Date.now()-waiterTTL)map.delete(key);
 if(map.size>2000)for(const item of [...map.values()].sort((a,b)=>a.at-b.at).slice(0,map.size-2000))map.delete(item.id);
 writeTail=writeTail.catch(()=>{}).then(async()=>{
  try{await (await self.caches.open(waiterCache)).put(waiterKey,new Response(JSON.stringify([...map.values()]),{headers:{'Content-Type':'application/json'}}));}catch{/* An onscreen recovery notice is still retained. */}
 });
 await writeTail;
}
async function callState(id){const item=(await records()).get(id);return item&&item.at>Date.now()-waiterTTL?item.state:null;}
async function request(url,options={}){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
 try{return await fetch(url,{...options,credentials:'same-origin',cache:'no-store',signal:controller.signal});}finally{clearTimeout(timer);}
}
async function notifyPanels(type){
 for(const client of await self.clients.matchAll({type:'window',includeUncontrolled:true})){
  const url=new URL(client.url);
  if(url.origin===self.location.origin&&(url.pathname==='/admin'||url.pathname.startsWith('/admin/')))client.postMessage({type});
 }
}
async function closeWaiterNotification(id){for(const notice of await self.registration.getNotifications({tag:'king-waiter-'+id}))notice.close();}
async function show(title,options){
 try{await self.registration.showNotification(title,options);}catch{
  const basic={...options};delete basic.requireInteraction;delete basic.renotify;delete basic.actions;
  await self.registration.showNotification(title,basic);
 }
}
const icons={icon:'/king-burguer/admin-icon-192.png',badge:'/king-burguer/admin-icon-192.png'};
async function showConfirmed(id){
 // A visible, silent receipt also satisfies Safari's userVisibleOnly contract.
 await show('Atendimento confirmado',{...icons,body:'Este chamado já foi reconhecido pela equipe.',tag:'king-waiter-'+id,
  silent:true,renotify:false,requireInteraction:false,data:{kind:'waiter-confirmed',callId:id}});
}
async function showRecovery(id,status){
 await show('Confirmação pendente na King',{...icons,
  body:status===401||status===403?'Entre no painel para concluir a confirmação.':'A confirmação ainda não chegou à equipe. Reconecte-se para tentar novamente.',
  tag:'king-waiter-'+id,silent:true,renotify:false,requireInteraction:true,
  data:{kind:'waiter',callId:id},actions:[{action:'acknowledge',title:'Tentar confirmar'},{action:'open',title:'Abrir painel'}]});
 try{await self.registration.sync?.register('king-waiter-ack');}catch{/* Safari recovers on opening the panel. */}
}
async function openPanel(section){
 const target=new URL('/admin?section='+section,self.location.origin).href;
 const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
 const panel=windows.find(client=>{const url=new URL(client.url);return url.origin===self.location.origin&&(url.pathname==='/admin'||url.pathname.startsWith('/admin/'));});
 if(panel){const navigated=await panel.navigate(target);if(navigated)return navigated.focus();}
 return self.clients.openWindow(target);
}
async function acknowledge(id){
 if(await callState(id)==='confirmed'){await closeWaiterNotification(id);return true;}
 await remember(id,'pending');
 let status=0;
 try{
  const response=await request('/api/king/admin/tables',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'acknowledge',id})});status=response.status;
  if(response.ok){await remember(id,'confirmed');await closeWaiterNotification(id);await notifyPanels('KING_WAITER_CALL');return true;}
 }catch{/* Keep the intent for background sync or panel reconnection. */}
 if(await callState(id)==='confirmed'){await closeWaiterNotification(id);return true;}
 await showRecovery(id,status);return false;
}
async function retryAcknowledgements(){
 if(retrying)return retrying;
 retrying=(async()=>{for(const item of [...(await records()).values()].filter(item=>item.state==='pending'&&item.at>Date.now()-waiterTTL).slice(0,20)){
  if(!await acknowledge(item.id))throw new Error('Confirmação ainda pendente.');
 }})();
 try{await retrying;}finally{retrying=null;}
}
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('sync',event=>{if(event.tag==='king-waiter-ack')event.waitUntil(retryAcknowledgements());});
self.addEventListener('message',event=>{
 let url;try{url=new URL(event.source?.url);}catch{return;}
 if(url.origin!==self.location.origin||!(url.pathname==='/admin'||url.pathname.startsWith('/admin/')))return;
 if(event.data?.type==='KING_RETRY_WAITER_ACKS')event.waitUntil(retryAcknowledgements().catch(()=>{}));
 if(event.data?.type==='KING_WAITER_CONFIRMED'&&validCall(event.data.callId))event.waitUntil((async()=>{
  await remember(event.data.callId,'confirmed');await closeWaiterNotification(event.data.callId);
 })());
});
self.addEventListener('push',event=>{
 let data={};try{data=event.data?.json()||{};}catch{}
 event.waitUntil((async()=>{
  const waiter=['waiter','waiter-ack'].includes(data.kind)&&validCall(data.callId);
  if(waiter){
   if(data.kind==='waiter-ack')await remember(data.callId,'confirmed');
   if(await callState(data.callId)==='confirmed'){
    await closeWaiterNotification(data.callId);await showConfirmed(data.callId);await notifyPanels('KING_WAITER_CALL');return;
   }
   if(await callState(data.callId)==='pending'){
    if(!await acknowledge(data.callId))return;
    await showConfirmed(data.callId);return;
   }
   try{
    const response=await request('/api/king/admin/tables');
    if(response.ok){const state=await response.json();if(!state.waiterCalls?.some(call=>call.id===data.callId)){
     await remember(data.callId,'confirmed');await closeWaiterNotification(data.callId);await showConfirmed(data.callId);return;
    }}
   }catch{/* A new call is still useful while reconnecting. */}
   if(await callState(data.callId)==='confirmed'){await showConfirmed(data.callId);return;}
  }
  const code=typeof data.code==='string'&&/^KB\d{1,12}$/.test(data.code)?data.code:null;
  const table=typeof data.code==='string'?data.code.slice(0,40):'Uma mesa';
  await show(data.test?'Notificações da King ativadas':waiter?'Mesa chamando na King':'Novo pedido na King Burger',{
   ...icons,body:data.test?'Este aparelho está pronto para receber os avisos.':waiter?table+' precisa de atendimento.':code?'Pedido '+code+' recebido. Abra o painel para preparar.':'Chegou um novo pedido. Abra o painel para conferir.',
   tag:waiter?'king-waiter-'+data.callId:typeof data.tag==='string'?data.tag.slice(0,100):'king-new-order',
   ...(waiter?{data:{kind:'waiter',callId:data.callId},actions:[{action:'acknowledge',title:'Estou ciente'},{action:'open',title:'Abrir painel'}]}:{}),
   renotify:true,requireInteraction:true,silent:false});
  if(!data.test)await notifyPanels(waiter?'KING_WAITER_CALL':'KING_NEW_ORDER');
 })());
});
self.addEventListener('notificationclick',event=>{
 const data=event.notification.data||{};
 event.waitUntil((async()=>{
  if(data.kind==='waiter'&&event.action==='acknowledge'&&validCall(data.callId)){
   if(await acknowledge(data.callId)){event.notification.close();return;}
   try{await openPanel('mesas');}catch{/* The pending intent remains even offline. */}
   return;
  }
  event.notification.close();return openPanel(['waiter','waiter-confirmed'].includes(data.kind)?'mesas':'pedidos');
 })());
});
