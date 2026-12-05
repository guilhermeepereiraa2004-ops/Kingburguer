/* King only. No caches, external receipt URLs, customer details or Point services. */
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('push',event=>{
 let data={};try{data=event.data?.json()||{};}catch{}
 const code=typeof data.code==='string'&&/^KB\d{1,12}$/.test(data.code)?data.code:null;
 const title=data.test?'Notificações da King ativadas':'Novo pedido na King Burger';
 const options={body:data.test?'Este aparelho está pronto para receber os avisos.':code?`Pedido ${code} recebido. Abra o painel para preparar.`:'Chegou um novo pedido. Abra o painel para conferir.',icon:'/king-burguer/admin-icon-192.png',badge:'/king-burguer/admin-icon-192.png',tag:typeof data.tag==='string'?data.tag.slice(0,100):'king-new-order'};
 event.waitUntil((async()=>{
  try{await self.registration.showNotification(title,{...options,renotify:true,requireInteraction:true,silent:false});}catch{await self.registration.showNotification(title,options);}
  if(code&&!data.test)for(const client of await self.clients.matchAll({type:'window',includeUncontrolled:true})){const url=new URL(client.url);if(url.origin===self.location.origin&&(url.pathname==='/admin'||url.pathname.startsWith('/admin/')))client.postMessage({type:'KING_NEW_ORDER'});}
 })());
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();const target=new URL('/admin?section=pedidos',self.location.origin).href;
 event.waitUntil((async()=>{const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});const panel=windows.find(client=>{const url=new URL(client.url);return url.origin===self.location.origin&&(url.pathname==='/admin'||url.pathname.startsWith('/admin/'));});if(panel){const navigated=await panel.navigate(target);if(navigated)return navigated.focus();}return self.clients.openWindow(target);})());
});
