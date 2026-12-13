import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, dirname, basename } from 'node:path';
import vm from 'node:vm';
import { createKingLocalStore } from '../lib/king-local-store.ts';
import { createKingNotifications } from '../lib/king-notifications.ts';
import { emptyCheckout } from '../domain/king-checkout.ts';
import { businessDay, customerHistory, customerProfiles, dashboardReport, financeTrend, normalizeSearch, validateProduct } from '../domain/king-admin.ts';
import { validateKingPushTarget, pushDeviceName } from '../domain/king-push.ts';
const products=JSON.parse(await readFile(new URL('../data/king-menu.json',import.meta.url),'utf8'));
async function fixture(t){const dir=await mkdtemp(join(tmpdir(),'king-parity-'));t.after(async()=>{if(dirname(resolve(dir))!==resolve(tmpdir())||!basename(dir).startsWith('king-parity-'))throw new Error('Unsafe cleanup');await rm(dir,{recursive:true,force:true});});return {dir,store:createKingLocalStore(dir,products)};}
const draft=()=>({requestId:randomUUID(),notes:'',cart:{[products[0].id]:1},expectedDeliveryFee:300,checkout:{...emptyCheckout(),name:'Ana Souza',phone:'73999990000',street:'Rua Teste',number:'12',neighborhood:'Centro',city:'Uruçuca',reference:'Porta azul',payment:'pix'}});
const drink={kind:'product',isNew:true,id:'suco-teste',name:'Suco de laranja 300 ml',category:'Bebidas',price:800,ingredients:'Suco de laranja natural.',image:'',active:true,stock:4,lowStock:1,maxQty:3,extraType:'suco',productName:'Suco natural',flavor:'Laranja',size:'300 ml',featured:true};
test('Point accompaniments retain structured fields, own stock, fixed price and recommendations',async t=>{
 const{dir,store}=await fixture(t);await store.manage(drink);
 let state=await createKingLocalStore(dir,products).read(),product=state.products.find(p=>p.id===drink.id);
 assert.equal(product.flavor,'Laranja');assert.equal(product.featured,true);assert.equal(product.stock,4);
 await store.manage({...drink,isNew:false,stock:999,featured:undefined,name:'Suco editado'});
 state=await store.read();product=state.products.find(p=>p.id===drink.id);assert.equal(product.stock,4);assert.equal(product.featured,true);
 await store.manage({kind:'featured',id:drink.id,featured:false});assert.equal((await store.read()).products.find(p=>p.id===drink.id).featured,false);
 const order=await store.create({...draft(),cart:{[drink.id]:2}});assert.equal(order.subtotal,1600);assert.equal((await store.read()).products.find(p=>p.id===drink.id).stock,2);
 await assert.rejects(store.create({...draft(),cart:{[drink.id]:3}}),error=>error.status===409);
 for(const patch of [{flavor:''},{size:''},{extraType:'illegal'},{featured:'true'},{image:'https://example.com/x.png'}])assert.throws(()=>validateProduct({...drink,...patch}));
 assert.equal((await store.read()).products[0].stock,null);
});
test('customer history includes every status; totals count only completed and latest sale data wins',async t=>{
 const{store}=await fixture(t);const first=await store.create(draft());for(const status of ['preparing','delivering','completed'])await store.setStatus(first.id,status);
 const second=await store.create({...draft(),checkout:{...draft().checkout,name:'Ana Atualizada',phone:'+55 (73) 99999-0000'}});
 await store.setStatus(second.id,'cancelled');const orders=(await store.read()).orders,profiles=customerProfiles(orders);
 assert.equal(profiles.length,1);assert.equal(profiles[0].name,'Ana Souza');assert.equal(profiles[0].spent,first.total);assert.equal(profiles[0].orders.length,1);
 const history=customerHistory(orders,'+55 73 99999-0000');assert.equal(history.length,2);assert.equal(history[0].status,'cancelled');assert.equal(normalizeSearch('  JoÃo   DA  Silva '),'joao da silva');
});
test('monthly chart uses Bahia calendar, keeps future months empty and separates manual income from ticket',async t=>{
 const{store}=await fixture(t),order=await store.create(draft());const completed={...order,status:'completed',createdAt:'2026-12-01T02:59:00Z',completedAt:'2026-12-02T03:00:00Z'};
 const data={...(await store.read()),orders:[completed,{...completed,id:randomUUID(),number:2,customer:{...completed.customer,name:'Bia',phone:'73999990001'}}],finance:[{id:'manual',date:'2026-12-02',type:'income',value:10000},{id:'out',date:'2026-11-03',type:'expense',value:9000}]};
 const report=dashboardReport(data,'2026-12-04');assert.equal(report.average,order.total);assert.equal(report.income,2*order.total+10000);assert.equal(report.count,0);assert.equal(report.topTies,2);
 const trend=financeTrend(data,'2026-12-04');assert.equal(trend.length,12);assert.equal(trend.filter(m=>m.status==='upcoming').length,5);assert.ok(trend.filter(m=>m.status==='upcoming').every(m=>m.income===null&&m.balance===null));assert.equal(trend.find(m=>m.key==='2026-11').balance,-9000);assert.equal(trend.find(m=>m.key==='2026-12').income,2*order.total+10000);
 assert.equal(businessDay(new Date('2026-12-01T02:59:59Z')),'2026-11-30');
});
test('order notification event shares the order commit and retries never enqueue twice',async t=>{
 const{dir,store}=await fixture(t);const input=draft(),order=await store.create(input);await store.create(input);assert.equal((await store.pendingPush()).length,1);
 await store.settlePush(order.id,['device-a'],false);const state=await createKingLocalStore(dir,products).read();assert.deepEqual(state.pushEvents[0].delivered,['device-a']);assert.equal(state.pushEvents[0].attempts,1);assert.equal((await store.pendingPush()).length,0);
 await store.settlePush(order.id,['device-a'],true);assert.deepEqual(await store.pendingPush(),[]);assert.equal((await store.read()).orders.length,1);
});
const target=(id=1)=>({endpoint:`https://fcm.googleapis.com/fcm/send/test-${id}`,keys:{p256dh:'a'.repeat(87),auth:'b'.repeat(22)}});
test('push rejects arbitrary URLs, local hosts, bad keys and invalid device names',()=>{
 for(const endpoint of ['http://fcm.googleapis.com/x','https://127.0.0.1/x','https://fcm.googleapis.com.evil.test/x','https://evil.test/x','https://user@fcm.googleapis.com/x','https://fcm.googleapis.com:8443/x','https://fcm.googleapis.com/x#secret'])assert.throws(()=>validateKingPushTarget({...target(),endpoint}));
 assert.throws(()=>validateKingPushTarget({...target(),keys:{p256dh:'x',auth:'y'}}));for(const name of ['',' '.repeat(3),'a'.repeat(61),'name\ncontrol'])assert.throws(()=>pushDeviceName(name));assert.equal(pushDeviceName(' Caixa '),'Caixa');
});
test('push keys survive restart, device management stays private and test sends only to registered target',async t=>{
 const{dir}=await fixture(t),sent=[];let generated=0;const options={generateKeys:()=>{generated++;return {publicKey:'own-public-key',privateKey:'own-private-key'};},send:async(target,payload)=>sent.push({target,payload})};
 let push=createKingNotifications(dir,options);const initial=await push.get();assert.equal(initial.publicKey,'own-public-key');assert.ok(!JSON.stringify(initial).includes('private'));
 const enabled=await push.act({action:'enable',subscription:target()},'Chrome/100 Windows');assert.match(enabled.deviceId,/^[a-f0-9]{64}$/);assert.equal(enabled.devices[0].label,'Chrome · Windows');assert.ok(!JSON.stringify(enabled).includes('endpoint'));
 await push.act({action:'rename-device',id:enabled.deviceId,label:'Cozinha King'});push=createKingNotifications(dir,options);assert.equal((await push.get()).devices[0].label,'Cozinha King');assert.equal(generated,1);
 await assert.rejects(push.act({action:'test',endpoint:target(9).endpoint}),error=>error.status===404);assert.equal(sent.length,0);
 await push.act({action:'test',endpoint:target().endpoint});assert.equal(sent.length,1);assert.equal(sent[0].payload.test,true);
 await push.act({action:'remove-device',id:enabled.deviceId});assert.equal((await push.act({action:'status',endpoint:target().endpoint})).enabled,false);
});
test('push retries failed devices without resending successes; expired subscriptions removed and cap enforced',async t=>{
 const{dir}=await fixture(t);let failure=true;const counts=new Map();const push=createKingNotifications(dir,{generateKeys:()=>({publicKey:'own',privateKey:'secret'}),send:async(target)=>{counts.set(target.endpoint,(counts.get(target.endpoint)||0)+1);if(target.endpoint.endsWith('-2')&&failure)throw {statusCode:503};if(target.endpoint.endsWith('-3'))throw {statusCode:410};}});
 for(let id=1;id<=3;id++)await push.act({action:'enable',subscription:target(id)});
 const event={id:randomUUID(),code:'KB0001',createdAt:Date.now(),delivered:[],attempts:0,nextAttemptAt:0};const first=await push.dispatch(event);assert.equal(first.done,false);assert.equal(first.delivered.length,2);assert.equal((await push.get()).devices.length,2);
 failure=false;const second=await push.dispatch({...event,delivered:first.delivered});assert.equal(second.done,true);assert.equal(counts.get(target(1).endpoint),1);assert.equal(counts.get(target(2).endpoint),2);
 for(let id=4;id<=21;id++)await push.act({action:'enable',subscription:target(id)});assert.equal((await push.get()).devices.length,20);await assert.rejects(push.act({action:'enable',subscription:target(22)}),error=>error.status===409);
});
test('King service worker displays own notices and opens only own admin',async()=>{
 const source=await readFile(new URL('../public/king-admin-notifications-sw.js',import.meta.url),'utf8');const listeners={},shown=[],opened=[];
 const self={location:{origin:'http://127.0.0.1:5190'},addEventListener:(type,fn)=>listeners[type]=fn,registration:{showNotification:async(title,options)=>shown.push({title,options})},clients:{matchAll:async()=>[],openWindow:async url=>opened.push(url)}};
 vm.runInNewContext(source,{self,URL});let work;listeners.push({data:{json:()=>({code:'KB0001',tag:'king-test'})},waitUntil:promise=>work=promise});await work;assert.equal(shown.length,1);assert.match(shown[0].title,/King/);assert.match(shown[0].options.body,/KB0001/);
 listeners.notificationclick({notification:{close(){}},waitUntil:promise=>work=promise});await work;assert.deepEqual(opened,['http://127.0.0.1:5190/admin?section=pedidos']);assert.ok(!source.includes('point-do-hamburguer'));assert.ok(!/fetch\(['"]https?:/.test(source));
});
