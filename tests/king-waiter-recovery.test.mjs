import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import vm from 'node:vm';
import {publishKingPush} from '../lib/king-push-publish.ts';
const source=await readFile(new URL('../public/king-admin-notifications-sw.js',import.meta.url),'utf8');
function fixture(options={}){
 const saved=options.saved??new Map(),notices=new Map(),shown=[],requests=[],opened=[],messages=[],sync=[];
 const listeners={},pending=new Set(options.calls??[]);let offline=false,status=200;
 const self={location:{origin:'https://king.example'},addEventListener:(type,fn)=>listeners[type]=fn,
  caches:{open:async()=>({match:async key=>saved.has(key)?new Response(saved.get(key)):undefined,put:async(key,response)=>saved.set(key,await response.text())})},
  registration:{sync:{register:async tag=>sync.push(tag)},getNotifications:async({tag})=>notices.has(tag)?[notices.get(tag)]:[],showNotification:async(title,config)=>{
   if(options.rejectActions&&config.actions)throw new Error('actions unsupported');
   shown.push({title,config});notices.set(config.tag,{data:config.data,close:()=>notices.delete(config.tag)});
  }},
  clients:{claim:async()=>{},matchAll:async()=>[{url:'https://king.example/admin',navigate:async()=>null,postMessage:m=>messages.push(m)}],openWindow:async url=>opened.push(url)},skipWaiting:async()=>{},
 };
 vm.runInNewContext(source,{self,URL,Response,AbortController,setTimeout,clearTimeout,fetch:async(url,config)=>{
  requests.push({url,config});if(offline)throw Error('offline');
  if(options.fetch)return options.fetch(url,config,pending);
  if(config.method==='POST'&&status===200)pending.delete(JSON.parse(config.body).id);
  return {ok:status===200,status,json:async()=>({waiterCalls:[...pending].map(id=>({id}))})};
 }});
 async function fire(type,data){let promise;listeners[type]({...data,waitUntil:p=>promise=p});await promise;}
 return {saved,notices,shown,requests,opened,messages,sync,pending,
  network:(isOffline,httpStatus=200)=>{offline=isOffline;status=httpStatus;},
  push:(id,kind='waiter')=>fire('push',{data:{json:()=>({kind,callId:id,code:'Mesa teste',tag:'king-waiter-'+id})}}),
  click:(id,action='acknowledge')=>fire('notificationclick',{action,notification:{data:{kind:'waiter',callId:id},close:()=>notices.delete('king-waiter-'+id)}}),
  retry:()=>fire('sync',{tag:'king-waiter-ack'}),
  message:(data,url='https://king.example/admin')=>fire('message',{data,source:{url}}),
 };
}
test('offline click retains a durable recovery notice, survives worker restart and retries with authenticated request',async()=>{
 const id=randomUUID(),f=fixture({calls:[id]});await f.push(id);f.network(true);await f.click(id);
 assert(f.pending.has(id));assert(f.notices.has('king-waiter-'+id));assert.equal(f.shown.at(-1).title,'Confirmação pendente na King');assert.equal(f.sync[0],'king-waiter-ack');
 const restarted=fixture({saved:f.saved,calls:[id]});await restarted.retry();
 assert(!restarted.pending.has(id));assert.equal(restarted.requests[0].config.credentials,'same-origin');assert.equal(restarted.requests[0].config.method,'POST');
 assert.equal(restarted.messages[0].type,'KING_WAITER_CALL');
});
test('expired session and server failure preserve pending confirmation until login or recovery',async()=>{
 for(const status of [401,403,500]){
  const id=randomUUID(),f=fixture({calls:[id]});f.network(false,status);await f.click(id);
  assert(f.pending.has(id));assert(f.notices.has('king-waiter-'+id));assert.match(f.shown.at(-1).config.body,status===500?/Reconecte-se/:/Entre no painel/);
  f.network(false);await f.message({type:'KING_RETRY_WAITER_ACKS'});assert(!f.pending.has(id));assert.equal(f.notices.size,0);
 }
});
test('recognized calls never re-alarm after delayed offline delivery or worker restart; receipt remains visible and silent',async()=>{
 const id=randomUUID(),f=fixture({calls:[id]});await f.push(id);await f.click(id);
 const restarted=fixture({saved:f.saved});restarted.network(true);await restarted.push(id);
 assert.equal(restarted.requests.length,0);assert.equal(restarted.shown.length,1);
 const notice=restarted.shown[0];assert.equal(notice.title,'Atendimento confirmado');assert.equal(notice.config.silent,true);assert.equal(notice.config.renotify,false);assert.equal(notice.config.actions,undefined);
});
test('acknowledgement push closes only matching alarm and always displays a quiet visible receipt',async()=>{
 const a=randomUUID(),b=randomUUID(),f=fixture({calls:[a,b]});await f.push(a);await f.push(b);await f.push(a,'waiter-ack');
 assert.equal(f.notices.get('king-waiter-'+a).data.kind,'waiter-confirmed');assert.equal(f.notices.get('king-waiter-'+b).data.kind,'waiter');
 assert.equal(f.shown.at(-1).config.silent,true);assert.equal(f.shown.at(-1).config.requireInteraction,false);
});
test('acknowledgement arriving while original push checks server cannot restore the alarm',async()=>{
 let release;const id=randomUUID(),f=fixture({fetch:()=>new Promise(resolve=>release=resolve)});
 const original=f.push(id);while(!release)await new Promise(r=>setTimeout(r,0));
 await f.push(id,'waiter-ack');release({ok:true,json:async()=>({waiterCalls:[{id}]})});await original;
 assert(f.shown.every(n=>n.config.silent===true));assert.equal(f.notices.get('king-waiter-'+id).data.kind,'waiter-confirmed');
});
test('only same-origin admin pages can request local reconciliation; confirmations cannot be downgraded by retry',async()=>{
 const id=randomUUID(),f=fixture();await f.message({type:'KING_WAITER_CONFIRMED',callId:id},'https://foreign.example/admin');
 await f.message({type:'KING_WAITER_CONFIRMED',callId:id},'https://king.example/mesa/x');assert.equal(f.saved.size,0);
 await f.message({type:'KING_WAITER_CONFIRMED',callId:id});f.network(true);await f.push(id);assert.equal(f.shown.at(-1).config.silent,true);
});
test('failed click cannot replace a recognition received from another device with a pending warning',async()=>{
 let fail;const id=randomUUID(),f=fixture({fetch:()=>new Promise((_resolve,reject)=>fail=reject)});
 const click=f.click(id);while(!fail)await new Promise(r=>setTimeout(r,0));
 await f.push(id,'waiter-ack');fail(new Error('response lost'));await click;
 assert.equal(f.shown.filter(n=>n.title==='Confirmação pendente na King').length,0);assert.equal(f.opened.length,0);
});
test('older than 48 hour cache entries are ignored and cached state stores no customer/table data',async()=>{
 const id=randomUUID(),key='https://king.example/__king_waiter_state__',saved=new Map([[key,JSON.stringify([{id,state:'confirmed',at:Date.now()-49*3600000}])]]);
 const f=fixture({saved,calls:[id]});await f.push(id);assert.equal(f.shown.at(-1).title,'Mesa chamando na King');await f.click(id);
 const data=JSON.parse(saved.get(key));assert.deepEqual(Object.keys(data[0]).sort(),['at','id','state']);assert.equal(data[0].state,'confirmed');
});
test('unsupported actions fall back to body tap opening the table panel without acknowledging',async()=>{
 const id=randomUUID(),f=fixture({calls:[id],rejectActions:true});await f.push(id);assert.equal(f.shown[0].config.actions,undefined);
 await f.click(id,'');assert(f.pending.has(id));assert.equal(f.opened[0],'https://king.example/admin?section=mesas');
});
const event=()=>({id:randomUUID(),code:'Mesa teste',kind:'waiter',createdAt:Date.now(),delivered:[],attempts:0,nextAttemptAt:0});
test('publishing reserves durable recovery before events and retries producer failures with stable idempotency',async()=>{
 const events=[event(),event()],sent=[],waits=[];let failures=2;
 const result=await publishKingPush(events,{now:()=>60000,sleep:async ms=>waits.push(ms),deliver:async()=>assert.fail('fallback not needed'),send:async(message,options)=>{sent.push({message,options});if('eventId' in message&&failures-->0)throw Error('transient broker outage');}});
 assert.deepEqual(sent[0].message,{recover:true});assert.equal(sent[0].options.delaySeconds,30);assert.equal(sent[0].options.idempotencyKey,'recovery:2');assert.equal(result.pending,0);assert.equal(result.recoveryScheduled,true);
 assert.deepEqual(waits,[200,800]);assert(sent.filter(x=>x.message.eventId===events[0].id).every(x=>x.options.idempotencyKey===events[0].id));
});
test('producer failure uses provider fallback, preserves failed outbox entries and continues other events',async()=>{
 const events=[event(),event()],delivered=[];
 const result=await publishKingPush(events,{sleep:async()=>{},send:async message=>{if('eventId' in message)throw Error('broker unavailable');},deliver:async id=>{delivered.push(id);if(id===events[0].id)throw Error('provider unavailable');}});
 assert.deepEqual(delivered,events.map(e=>e.id));assert.equal(result.pending,1);assert.equal(result.recoveryScheduled,true);
});
test('complete broker outage still attempts direct delivery and reports unresolved events without discarding them',async()=>{
 const result=await publishKingPush([event()],{sleep:async()=>{},send:async()=>{throw Error('offline');},deliver:async()=>{throw Error('offline');}});
 assert.equal(result.pending,1);assert.equal(result.recoveryScheduled,false);
});
