import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {join,resolve,dirname,basename} from 'node:path';
import {tmpdir} from 'node:os';
import {createKingLocalStore} from '../lib/king-local-store.ts';
import {emptyCheckout} from '../domain/king-checkout.ts';
import {validTrackingToken,trackingPath,trackingFinished} from '../domain/king-tracking.ts';
import {kingRequestPolicy} from '../lib/king-request-policy.ts';
const seeds=JSON.parse(await readFile(new URL('../data/test-menu.json',import.meta.url),'utf8'));
async function fixture(t){const directory=await mkdtemp(join(tmpdir(),'king-tracking-'));t.after(async()=>{if(dirname(resolve(directory))!==resolve(tmpdir())||!basename(directory).startsWith('king-tracking-'))throw new Error('Unsafe cleanup');await rm(directory,{recursive:true,force:true});});return{directory,store:createKingLocalStore(directory,seeds)};}
const draft=()=>({requestId:randomUUID(),cart:{'x-salada':1},expectedDeliveryFee:300,notes:'Observação privada',checkout:{...emptyCheckout(),name:'Cliente Particular',phone:'73999990000',street:'Rua Privada',number:'22',neighborhood:'Centro',city:'Uruçuca',reference:'Referência privada',payment:'pix'}});

test('a confirmed order has a unique durable tracking link, identical for concurrent retries',async t=>{
 const {store,directory}=await fixture(t),input=draft();
 const results=await Promise.all(Array.from({length:6},()=>store.create(input)));
 const token=results[0].trackingToken;assert.ok(validTrackingToken(token));assert.equal(new Set(results.map(x=>x.trackingToken)).size,1);assert.notEqual((await store.create(draft())).trackingToken,token);
 assert.equal((await createKingLocalStore(directory,seeds).track(token)).number,1);assert.equal(trackingPath(token),`/pedido/${token}`);
 for(const invalid of ['KB-0001',results[0].id,input.requestId,'a'.repeat(63),'../admin',undefined]){assert.equal(trackingPath(invalid),null);await assert.rejects(store.track(invalid),e=>e.status===404);}
 await assert.rejects(store.track('f'.repeat(64)),e=>e.status===404);
});
test('tracking exposes only a public receipt and follows every admin status without changing snapshots',async t=>{
 const {store}=await fixture(t),order=await store.create(draft());
 await store.manage({kind:'price',id:'x-salada',price:1800});
 for(const status of ['received','preparing','delivering','completed']){
  if(status!=='received')await store.setStatus(order.id,status);
  const receipt=await store.track(order.trackingToken);assert.equal(receipt.status,status);assert.equal(receipt.items[0].unitPrice,1200);assert.equal(receipt.total,1500);
  assert.deepEqual(Object.keys(receipt).sort(),['number','status','createdAt','updatedAt','items','subtotal','deliveryFee','total'].sort());
  const text=JSON.stringify(receipt);for(const secret of [order.id,order.requestId,order.trackingToken,'Cliente Particular','73999990000','Rua Privada','Referência privada','Observação privada'])assert.ok(!text.includes(secret));
 }
 assert.equal(trackingFinished('completed'),true);assert.equal(trackingFinished('delivering'),false);
 const cancelled=await store.create(draft());await store.setStatus(cancelled.id,'cancelled');assert.equal((await store.track(cancelled.trackingToken)).status,'cancelled');assert.equal(trackingFinished('cancelled'),true);
});
test('retrying a legacy order adds a link once without recreating stock movements or notifications',async t=>{
 const {store,directory}=await fixture(t),input=draft(),order=await store.create(input),state=await store.read();delete state.orders[0].trackingToken;
 await writeFile(join(directory,'orders.json'),JSON.stringify(state));
 const retry=await store.create(input),after=await store.read();assert.equal(retry.id,order.id);assert.ok(validTrackingToken(retry.trackingToken));assert.equal((await store.create(input)).trackingToken,retry.trackingToken);assert.equal(after.orders.length,1);assert.deepEqual(after.movements,state.movements);assert.deepEqual(after.pushEvents,state.pushEvents);
});
test('tracking reads are public routes while mutations and cross-origin requests retain existing restrictions',()=>{
 const url=`http://127.0.0.1:5190/api/king/tracking/${'a'.repeat(64)}`;
 assert.equal(kingRequestPolicy(new Request(url,{headers:{host:'127.0.0.1:5190'}}),{}).admin,false);
 assert.equal(kingRequestPolicy(new Request(url,{method:'POST',headers:{host:'127.0.0.1:5190'}}),{}).admin,true);
 assert.equal(kingRequestPolicy(new Request(url,{headers:{host:'127.0.0.1:5190',origin:'https://external.example'}}),{}).allowed,false);
});
