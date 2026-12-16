import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import sharp from 'sharp';
import {kingStorefrontManifest as manifest,kingAppleStartupImages} from '../domain/king-pwa.ts';
import {kingWorkerReady} from '../lib/king-worker-ready.ts';
const source=await readFile(new URL('../public/king-storefront-sw.js',import.meta.url),'utf8');

test('storefront installs at the hero with round PNG icons and correctly sized Apple launch images',async()=>{
  assert.equal(manifest.id,'/');assert.equal(manifest.start_url,'/');assert.equal(manifest.scope,'/');assert.equal(manifest.display,'standalone');
  assert.equal(manifest.background_color,manifest.theme_color);
  for(const icon of manifest.icons){const meta=await sharp(await readFile(new URL('../public'+icon.src,import.meta.url))).metadata();assert.equal(meta.width+'x'+meta.height,icon.sizes);assert.equal(meta.format,'png');}
  const round=await sharp(await readFile(new URL('../public/king-burguer/pwa/icon-512-v1.png',import.meta.url))).raw().toBuffer({resolveWithObject:true});
  assert.equal(round.data[3],0,'round logo must have transparent corners');
  const mask=await sharp(await readFile(new URL('../public/king-burguer/pwa/maskable-512-v1.png',import.meta.url))).raw().toBuffer({resolveWithObject:true});assert.equal(mask.data[3],255);
  assert.equal(new Set(kingAppleStartupImages.map(i=>i.url)).size,kingAppleStartupImages.length);
  for(const image of kingAppleStartupImages){const [width,height]=image.url.match(/launch-(\d+)x(\d+)/).slice(1).map(Number);const meta=await sharp(await readFile(new URL('../public'+image.url,import.meta.url))).metadata();assert.equal(meta.width,width);assert.equal(meta.height,height);assert.match(image.media,/orientation: (portrait|landscape)/);}
});

function fixture(){
  const listeners={},stores=new Map(),requests=[];let offline=false,denied=false;
  const key=value=>typeof value==='string'?new URL(value,'https://king.test').href:value.url;
  const caches={keys:async()=>[...stores.keys()],delete:async name=>stores.delete(name),open:async name=>{
    if(denied)throw Error('storage unavailable');if(!stores.has(name))stores.set(name,new Map());const store=stores.get(name);
    return {addAll:async urls=>{for(const url of urls)store.set(key(url),new Response(url));},match:async request=>store.get(key(request))?.clone(),put:async(request,response)=>store.set(key(request),response),keys:async()=>[...store.keys()].map(url=>({url})),delete:async request=>store.delete(key(request))};
  }};
  vm.runInNewContext(source,{URL,Response,caches,self:{location:{origin:'https://king.test'},addEventListener:(type,fn)=>listeners[type]=fn,skipWaiting:async()=>{},clients:{claim:async()=>{}}},fetch:async request=>{requests.push(key(request));if(offline)throw Error('offline');return new Response('network:'+key(request));}});
  async function fire(type,request){let response;const pending=[];listeners[type]({request,waitUntil:p=>pending.push(p),respondWith:p=>response=p});const result=response===undefined?undefined:await response;await Promise.all(pending);return result;}
  return {stores,requests,caches,fire,network:value=>offline=!value,deny:()=>denied=true,request:(path,extra={})=>({url:new URL(path,'https://king.test').href,method:'GET',mode:'cors',...extra})};
}
test('public worker never intercepts private pages, APIs, customer data, POSTs or dynamic image requests',async()=>{
  const f=fixture();for(const path of ['/api/king/menu','/api/king/orders','/admin','/admin/login','/pedido/secret','/mesa/token','/_next/image?url=x','/?_rsc=123','https://other.test/asset'])assert.equal(await f.fire('fetch',f.request(path)),undefined,path);
  assert.equal(await f.fire('fetch',f.request('/',{method:'POST',mode:'navigate'})),undefined);assert.equal(f.requests.length,0);assert.equal(f.stores.size,0);
});
test('navigation is always live and offline fallback contains no cached home or customer data',async()=>{
  const f=fixture();await f.fire('install');const navigation=f.request('/',{mode:'navigate'});
  assert.match(await (await f.fire('fetch',navigation)).text(),/network:/);assert.equal(f.stores.get('king-storefront-shell-v1').size,3);
  f.network(false);assert.equal(await (await f.fire('fetch',navigation)).text(),'/king-offline.html');
  assert.equal(await (await f.fire('fetch',f.request('/king-burguer/pwa/icon-192-v1.png'))).text(),'/king-burguer/pwa/icon-192-v1.png');
  f.deny();assert.equal((await f.fire('fetch',navigation)).status,503);
});
test('immutable cache stays bounded and activation preserves the admin notification cache',async()=>{
  const f=fixture();await f.fire('install');f.stores.set('king-waiter-state-v1',new Map());f.stores.set('king-storefront-static-old',new Map());await f.fire('activate');assert(f.stores.has('king-waiter-state-v1'));assert(!f.stores.has('king-storefront-static-old'));
  for(let i=0;i<82;i++)await f.fire('fetch',f.request('/_next/static/test-'+i+'.js'));assert.equal(f.stores.get('king-storefront-static-v1').size,80);
  f.network(false);assert.match(await (await f.fire('fetch',f.request('/_next/static/test-81.js'))).text(),/network:/);
  const denied=fixture();denied.deny();assert.match(await (await denied.fire('fetch',denied.request('/_next/static/a.js'))).text(),/network:/);
});
test('push preparation waits for its own admin registration despite an already active public worker',async()=>{
  const registration=new EventTarget(),worker=new EventTarget();worker.state='installing';registration.installing=worker;
  let complete=false;const ready=kingWorkerReady(registration,1000).then(()=>complete=true);
  await Promise.resolve();assert.equal(complete,false);
  registration.active=worker;worker.state='activated';worker.dispatchEvent(new Event('statechange'));await ready;assert.equal(complete,true);
  await kingWorkerReady(registration,1);
});
test('late admin installation and activation timeout are handled without depending on navigator.ready',async()=>{
  const registration=new EventTarget();const ready=kingWorkerReady(registration,1000);const worker=new EventTarget();worker.state='installing';registration.installing=worker;registration.dispatchEvent(new Event('updatefound'));
  registration.active=worker;worker.state='activated';worker.dispatchEvent(new Event('statechange'));await ready;
  await assert.rejects(kingWorkerReady(new EventTarget(),5),/preparação dos avisos/);
});
