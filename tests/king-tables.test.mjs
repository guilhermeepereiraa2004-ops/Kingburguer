import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import {join,resolve,dirname,basename} from 'node:path';
import {tmpdir} from 'node:os';
import vm from 'node:vm';
import {createKingLocalStore} from '../lib/king-local-store.ts';
import {kingRequestPolicy} from '../lib/king-request-policy.ts';
import {createKingNotifications} from '../lib/king-notifications.ts';

async function fixture(t){
 const dir=await mkdtemp(join(tmpdir(),'king-tables-test-'));
 t.after(async()=>{
  if(dirname(resolve(dir))!==resolve(tmpdir())||!basename(dir).startsWith('king-tables-test-'))throw new Error('Unsafe test cleanup');
  await rm(dir,{recursive:true,force:true});
 });
 return {dir,store:createKingLocalStore(dir,[])};
}
test('tables survive restart and renaming with exactly the same QR token, and only deletion invalidates it',async t=>{
 const {dir,store}=await fixture(t);
 const draft={action:'create',id:randomUUID(),name:'Mesa 1'};
 const [a,b]=await Promise.all([store.manageTable(draft),store.manageTable(draft)]);
 assert.equal(a.token,b.token);assert.match(a.token,/^[a-f0-9]{64}$/);
 assert.equal((await store.read()).tables.length,1);
 const reopened=createKingLocalStore(dir,[]);
 await reopened.manageTable({action:'rename',id:a.id,name:'Varanda'});
 assert.equal((await reopened.read()).tables[0].token,a.token);
 assert.deepEqual(await reopened.table(a.token),{name:'Varanda',pending:false});
 await assert.rejects(reopened.manageTable({action:'create',id:randomUUID(),name:'varanda'}),e=>e.status===409);
 await assert.rejects(reopened.table(a.id),e=>e.status===404);
 await reopened.manageTable({action:'delete',id:a.id});
 await assert.rejects(reopened.table(a.token),e=>e.status===404);
 await reopened.manageTable({action:'delete',id:a.id});
 await assert.rejects(reopened.manageTable(draft),e=>e.status===409);
 assert.equal((await reopened.read()).tables.length,0);
});
test('concurrent calls coalesce, recognition is global, retries never re-ring a recognized call, and later calls work',async t=>{
 const {dir,store}=await fixture(t);
 const table=await store.manageTable({action:'create',id:randomUUID(),name:'Mesa 2'});
 const request={requestId:randomUUID()};
 await Promise.all([store.callWaiter(table.token,request),store.callWaiter(table.token,{requestId:randomUUID()}),store.callWaiter(table.token,request)]);
 let state=await store.read();
 assert.equal(state.waiterCalls.length,1);assert.equal(state.pushEvents.length,1);
 assert.equal(state.pushEvents[0].kind,'waiter');
 const secondPanel=createKingLocalStore(dir,[]);
 assert.equal((await secondPanel.table(table.token)).pending,true);
 const call=state.waiterCalls[0];
 await secondPanel.manageTable({action:'acknowledge',id:call.id});
 await store.manageTable({action:'acknowledge',id:call.id});
 state=await store.read();
 assert(state.waiterCalls[0].acknowledgedAt);
 assert.equal((await store.table(table.token)).pending,false);
 assert.equal(state.pushEvents.filter(e=>e.kind==='waiter').length,0);
 assert.equal(state.pushEvents.filter(e=>e.kind==='waiter-ack').length,1);
 await store.callWaiter(table.token,request);
 assert.equal((await store.table(table.token)).pending,false);
 await store.callWaiter(table.token,{requestId:randomUUID()});
 assert.equal((await store.table(table.token)).pending,true);
 await store.manageTable({action:'delete',id:table.id});
 state=await store.read();
 assert.equal(state.waiterCalls.filter(c=>!c.acknowledgedAt).length,0);
 assert.equal(state.pushEvents.filter(e=>e.kind==='waiter').length,0);
});
test('only table read/call routes are public and cross-origin requests remain refused',()=>{
 const token='a'.repeat(64);
 const config={productionHost:'king.example',vercel:'1'};
 const request=(path,method='GET',origin='https://king.example')=>new Request('https://king.example'+path,{method,headers:{host:'king.example',origin}});
 for(const method of ['GET','POST'])assert.equal(kingRequestPolicy(request('/api/king/tables/'+token,method),config).admin,false);
 assert.equal(kingRequestPolicy(request('/api/king/tables/'+token,'DELETE'),config).admin,true);
 assert.equal(kingRequestPolicy(request('/api/king/admin/tables','POST'),config).admin,true);
 assert.equal(kingRequestPolicy(request('/api/king/admin/tables/qr'),config).admin,true);
 assert.equal(kingRequestPolicy(request('/api/king/tables/'+token,'POST','https://foreign.example'),config).allowed,false);
});
test('table push and recognition are delivered to registered devices with the same notification tag',async t=>{
 const {dir,store}=await fixture(t),sent=[];
 const notifications=createKingNotifications(dir,{
  generateKeys:()=>({publicKey:'test-public',privateKey:'test-private'}),
  send:async(_target,payload)=>{sent.push(payload);},
 });
 await notifications.act({action:'enable',subscription:{endpoint:'https://fcm.googleapis.com/fcm/send/test-table',keys:{p256dh:'a'.repeat(87),auth:'b'.repeat(22)}}});
 const table=await store.manageTable({action:'create',id:randomUUID(),name:'Mesa 4'});
 await store.callWaiter(table.token,{requestId:randomUUID()});
 const event=(await store.read()).pushEvents[0];
 await notifications.dispatch(event);
 await store.manageTable({action:'acknowledge',id:event.callId});
 const ack=(await store.read()).pushEvents[0];
 await notifications.dispatch(ack);
 assert.equal(sent.length,2);assert.equal(sent[0].kind,'waiter');assert.equal(sent[1].kind,'waiter-ack');
 assert.equal(sent[0].tag,sent[1].tag);assert.equal(sent[0].callId,event.id);
});
test('service worker closes a recognized table notice and acknowledgement sends an authenticated request',async()=>{
 const source=await readFile(new URL('../public/king-admin-notifications-sw.js',import.meta.url),'utf8');
 const listeners={},requests=[],messages=[];let closed=0;
 const id=randomUUID();
 const self={
  location:{origin:'https://king.example'},
  addEventListener:(type,handler)=>listeners[type]=handler,
  registration:{getNotifications:async()=>[{close:()=>closed++}],showNotification:async()=>{}},
  clients:{matchAll:async()=>[{url:'https://king.example/admin',postMessage:m=>messages.push(m)}]},
 };
 vm.runInNewContext(source,{self,URL,AbortController,setTimeout,clearTimeout,fetch:async(...args)=>{requests.push(args);return {ok:true};}});
 let pending;
 listeners.push({data:{json:()=>({kind:'waiter-ack',callId:id})},waitUntil:p=>pending=p});
 await pending;assert.equal(closed,1);assert.equal(messages[0].type,'KING_WAITER_CALL');
 const nextId=randomUUID();
 listeners.notificationclick({action:'acknowledge',notification:{data:{kind:'waiter',callId:nextId},close:()=>closed++},waitUntil:p=>pending=p});
 await pending;
 assert.equal(requests[0][0],'/api/king/admin/tables');
 assert.equal(requests[0][1].credentials,'same-origin');
 assert.equal(JSON.parse(requests[0][1].body).id,nextId);
});
