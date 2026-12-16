/* Public PWA only. Never cache customer data, live prices or admin pages. */
const shellCache='king-storefront-shell-v1',staticCache='king-storefront-static-v1';
const offline='/king-offline.html';
const shell=[offline,'/king-burguer/pwa/icon-192-v1.png','/king-burguer/pwa/icon-512-v1.png'];
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{try{await (await caches.open(shellCache)).addAll(shell);}catch{/* Online navigation still works when storage is unavailable. */}await self.skipWaiting();})());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    try{for(const name of await caches.keys())if(name.startsWith('king-storefront-')&&![shellCache,staticCache].includes(name))await caches.delete(name);}catch{}
    await self.clients.claim();
  })());
});
async function immutable(request,event){
  try{const saved=await (await caches.open(staticCache)).match(request)||await (await caches.open(shellCache)).match(request);if(saved)return saved;}catch{}
  const response=await fetch(request);
  if(response.ok&&response.type!=='opaque'){
    const copy=response.clone();
    event.waitUntil((async()=>{try{
      const cache=await caches.open(staticCache);await cache.put(request,copy);
      const keys=await cache.keys();for(const key of keys.slice(0,Math.max(0,keys.length-80)))await cache.delete(key);
    }catch{/* Cache quota or permission must never break the response. */}})());
  }
  return response;
}
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==self.location.origin)return;
  // The /admin worker has its own scope and push subscription. Pass these
  // requests straight through even before that registration becomes active.
  if(/^\/(admin|api|pedido|mesa)(\/|$)/.test(url.pathname))return;
  if(request.mode==='navigate'&&url.pathname==='/'){
    event.respondWith(fetch(request).catch(async()=>{
      try{const fallback=await (await caches.open(shellCache)).match(offline);if(fallback)return fallback;}catch{}
      return new Response('Conecte-se à internet para abrir a King Burguer.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
    }));return;
  }
  const versioned=url.pathname.startsWith('/_next/static/')||url.pathname.startsWith('/king-burguer/pwa/')||
    url.pathname.startsWith('/king-burguer/hero-royal/')||url.pathname.startsWith('/king-burguer/loader/')||url.pathname.startsWith('/fonts/poppins/');
  if(!url.search&&versioned)event.respondWith(immutable(request,event));
});
