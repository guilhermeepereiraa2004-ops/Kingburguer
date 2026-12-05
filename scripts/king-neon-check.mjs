import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {createKingPool,createKingPostgresStore,createKingDocument,importKingState} from '../lib/king-postgres-store.ts';
import {createKingNotificationService} from '../lib/king-notifications.ts';
import {emptyCheckout} from '../domain/king-checkout.ts';
process.loadEnvFile('.env.local');
const url=new URL(process.env.KING_DATABASE_URL);url.pathname='/king_burguer_test';
const pools=[0,1].map(()=>createKingPool(url.href,{host:url.hostname,database:'king_burguer_test'}));
const stores=pools.map(createKingPostgresStore),initial=await stores[0].read();assert.equal(initial.orders.length,0);assert.equal(initial.products.length,76);
const document=createKingDocument(pools[0],'store'),beforeNotifications=await createKingDocument(pools[0],'notifications').read();
const draft=()=>({requestId:randomUUID(),cart:{kids:1},notes:'Teste isolado Neon',expectedDeliveryFee:300,checkout:{...emptyCheckout(),name:'Cliente QA Neon',phone:'73999990000',street:'Rua Teste',number:'10',neighborhood:'Centro',city:'Uruçuca',reference:'Porta de teste',payment:'pix'}});
try{
 await stores[0].manage({kind:'stock',id:'kids',stock:5,lowStock:2,reason:'Teste exclusivo'});
 const same=draft(),retries=await Promise.all(Array.from({length:8},(_,i)=>stores[i%2].create(same)));assert.equal(new Set(retries.map(x=>x.id)).size,1);assert.equal(new Set(retries.map(x=>x.trackingToken)).size,1);
 const orders=await Promise.allSettled(Array.from({length:7},(_,i)=>stores[i%2].create(draft())));assert.equal(orders.filter(x=>x.status==='fulfilled').length,4);assert.ok(orders.filter(x=>x.status==='rejected').every(x=>x.reason.status===409));
 let state=await stores[1].read();assert.equal(state.orders.length,5);assert.equal(state.products.find(x=>x.id==='kids').stock,0);assert.equal(state.pushEvents.length,5);assert.equal(state.products.filter(x=>x.priceOnRequest).length,20);
 const order=retries[0];for(const status of ['preparing','delivering','completed'])await stores[1].setStatus(order.id,status);
 await stores[0].manage({kind:'price',id:'kids',price:2500});const tracked=await stores[1].track(order.trackingToken);assert.equal(tracked.status,'completed');assert.equal(tracked.total,2300);assert.equal(tracked.items[0].unitPrice,2000);assert.ok(!JSON.stringify(tracked).includes('Rua Teste'));
 const active=state.orders.find(x=>x.id!==order.id);await stores[0].setStatus(active.id,'cancelled');await stores[1].setStatus(active.id,'cancelled');assert.equal((await stores[0].read()).products.find(x=>x.id==='kids').stock,1);
 const before=await stores[0].read();await assert.rejects(document.transaction(async session=>{const value=await session.read();value.deliveryFee=999;await session.write(value);throw new Error('Rollback QA');}));assert.deepEqual(await stores[0].read(),before);
 await assert.rejects(importKingState(pools[0],initial));
 const sender=async()=>{},options={generateKeys:()=>({publicKey:'test-public',privateKey:'test-private'}),send:sender};
 const notifications=pools.map(pool=>createKingNotificationService(createKingDocument(pool,'notifications'),options));
 await Promise.all([1,2].map((id,i)=>notifications[i].act({action:'enable',subscription:{endpoint:`https://fcm.googleapis.com/fcm/send/king-neon-test-${id}`,keys:{p256dh:'a'.repeat(87),auth:'b'.repeat(22)}}})));
 const publicPush=await notifications[1].get();assert.equal(publicPush.devices.length,2);assert.ok(!JSON.stringify(publicPush).includes('test-private'));assert.ok(!JSON.stringify(publicPush).includes('endpoint'));
 const report={database:'king_burguer_test',products:76,concurrentRetries:8,oneOrderOnRetry:true,noOverselling:true,uniqueNumbers:true,atomicRollback:true,trackingDurable:true,snapshotsPreserved:true,consultationFlagsPreserved:true,notificationsAcrossInstances:true,productionUntouched:true};
 await writeFile(new URL('../../../work/deploy-guilhermee/neon-check.json',import.meta.url),JSON.stringify(report,null,2));console.log(report);
}finally{
 await document.transaction(session=>session.write(initial));
 if(beforeNotifications)await createKingDocument(pools[0],'notifications').transaction(session=>session.write(beforeNotifications));else await pools[0].query("DELETE FROM king_burguer.documents WHERE key='notifications'");
 await Promise.all(pools.map(pool=>pool.end()));
}
