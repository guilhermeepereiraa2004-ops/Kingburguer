/* King only. No external receipt URLs or customer details. */
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));

async function notifyPanels(type) {
 for(const client of await self.clients.matchAll({type:'window',includeUncontrolled:true})){
  const url=new URL(client.url);
  if(url.origin===self.location.origin&&(url.pathname==='/admin'||url.pathname.startsWith('/admin/')))client.postMessage({type});
 }
}
async function closeWaiterNotification(callId) {
 const tag='king-waiter-'+callId;
 for(const notice of await self.registration.getNotifications({tag}))notice.close();
}
async function openPanel(section) {
 const target=new URL('/admin?section='+section,self.location.origin).href;
 const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
 const panel=windows.find(client=>{
  const url=new URL(client.url);
  return url.origin===self.location.origin&&(url.pathname==='/admin'||url.pathname.startsWith('/admin/'));
 });
 if(panel){const navigated=await panel.navigate(target);if(navigated)return navigated.focus();}
 return self.clients.openWindow(target);
}
self.addEventListener('push',event=>{
 let data={};try{data=event.data?.json()||{};}catch{}
 event.waitUntil((async()=>{
  const waiter=['waiter','waiter-ack'].includes(data.kind)&&typeof data.callId==='string'&&/^[a-f0-9-]{36}$/i.test(data.callId);
  if(waiter&&data.kind==='waiter-ack'){
   await closeWaiterNotification(data.callId);
   await notifyPanels('KING_WAITER_CALL');
   return;
  }
  if(waiter){
   try{
    const response=await fetch('/api/king/admin/tables',{credentials:'same-origin',cache:'no-store'});
    if(response.ok){
     const state=await response.json();
     if(!state.waiterCalls?.some(call=>call.id===data.callId))return;
    }
   }catch{ /* The pending notification remains useful while reconnecting. */ }
  }
  const code=typeof data.code==='string'&&/^KB\d{1,12}$/.test(data.code)?data.code:null;
  const table=typeof data.code==='string'?data.code.slice(0,40):'Uma mesa';
  const title=data.test?'Notificações da King ativadas':waiter?'Mesa chamando na King':'Novo pedido na King Burger';
  const options={
   body:data.test?'Este aparelho está pronto para receber os avisos.':waiter?table+' precisa de atendimento.':code?'Pedido '+code+' recebido. Abra o painel para preparar.':'Chegou um novo pedido. Abra o painel para conferir.',
   icon:'/king-burguer/admin-icon-192.png',badge:'/king-burguer/admin-icon-192.png',
   tag:typeof data.tag==='string'?data.tag.slice(0,100):'king-new-order',
   ...(waiter?{data:{kind:'waiter',callId:data.callId},actions:[{action:'acknowledge',title:'Estou ciente'},{action:'open',title:'Abrir painel'}]}:{}),
  };
  try{await self.registration.showNotification(title,{...options,renotify:true,requireInteraction:true,silent:false});}
  catch{await self.registration.showNotification(title,options);}
  if(!data.test)await notifyPanels(waiter?'KING_WAITER_CALL':'KING_NEW_ORDER');
 })());
});
self.addEventListener('notificationclick',event=>{
 const data=event.notification.data||{};
 event.waitUntil((async()=>{
  if(data.kind==='waiter'&&event.action==='acknowledge'&&typeof data.callId==='string'&&/^[a-f0-9-]{36}$/i.test(data.callId)){
   try{
    const response=await fetch('/api/king/admin/tables',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'acknowledge',id:data.callId})});
    if(response.ok){
     event.notification.close();
     await closeWaiterNotification(data.callId);
     await notifyPanels('KING_WAITER_CALL');
     return;
    }
   }catch{ /* Open the panel to confirm with a restored connection. */ }
  }
  event.notification.close();
  return openPanel(data.kind==='waiter'?'mesas':'pedidos');
 })());
});
