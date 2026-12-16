import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {paymentReport,customerWhatsApp,paymentMethod} from '../domain/king-payments.ts';
import {financeRows} from '../domain/king-admin.ts';
import {createKingStore,initialKingState} from '../lib/king-store.ts';

const sale=(method,value,status='completed',at='2026-12-15T15:30:00Z')=>({id:randomUUID(),number:1,status,createdAt:'2026-12-14T20:15:00Z',updatedAt:at,completedAt:at,total:value,customer:{name:'Cliente Teste'},payment:{method,cashReceived:20000,change:19000}});
const entry=(method,value,extra={})=>({id:randomUUID(),type:'income',date:'2026-12-15',createdAt:'2026-12-15T15:00:00Z',description:'Venda',value,paymentMethod:method,sale:[{id:'test',name:'Teste',quantity:1,unitPrice:value}],...extra});
test('payment totals group credit/debit, preserve cents and exclude pending, cancelled, manual and expenses',()=>{
 const data={orders:[sale('cash',1000),sale('pix',2000),sale('credit',3000),sale('debit',1000),sale('cash',9999,'received'),sale('pix',9999,'cancelled')],finance:[entry('pix',500),entry(undefined,700),entry('cash',9999,{sale:undefined}),entry('credit',9999,{type:'expense'})]};
 const report=paymentReport(data,'today','2026-12-15');
 assert.equal(report.total,8200);assert.equal(report.count,6);assert.deepEqual(report.groups.map(({id,value,rank})=>({id,value,rank})),[{id:'card',value:4000,rank:1},{id:'pix',value:2500,rank:2},{id:'cash',value:1000,rank:3}]);
 assert.equal(report.credit,3000);assert.equal(report.debit,1000);assert.deepEqual(report.unknown,{count:1,value:700});assert.equal(report.most[0].id,'card');assert.equal(report.least[0].id,'cash');
});
test('report respects Bahia completion date and all supported periods; finance keeps order and completion times',()=>{
 const before=sale('pix',100,'completed','2026-12-01T02:59:59Z'),after=sale('cash',200,'completed','2026-12-01T03:00:00Z');
 const data={orders:[before,after],finance:[]};
 assert.equal(paymentReport(data,'month','2026-12-15').total,200);assert.equal(paymentReport(data,'today','2026-12-01').total,200);assert.equal(paymentReport(data,'week','2026-12-06').total,300);assert.equal(paymentReport(data,'all','2026-12-15').total,300);
 const rows=financeRows(data.orders,[]);assert.equal(rows[0].id,after.id);assert.equal(rows[0].orderCreatedAt,after.createdAt);assert.equal(rows[0].createdAt,after.completedAt);assert.equal(rows[0].paymentMethod,'cash');
});
test('ranking handles no sales, equal totals and missing methods without inventing cash sales',()=>{
 assert.deepEqual(paymentReport({orders:[],finance:[]}).most,[]);
 const tied=paymentReport({orders:[sale('cash',100),sale('pix',100),sale('debit',100)],finance:[]},'all');assert.deepEqual(tied.groups.map(g=>g.rank),[1,1,1]);assert.equal(tied.most.length,3);assert.equal(tied.least.length,3);
 const legacy=paymentReport({orders:[],finance:[entry(undefined,100)]},'all');assert.equal(legacy.total,100);assert.equal(legacy.groups.find(g=>g.id==='cash').value,0);assert.equal(legacy.most.length,0);
});
test('counter sale validates method, persists snapshots, and cannot change payment through an idempotent retry',async()=>{
 let state=initialKingState([{id:'test',name:'Lanche Teste',price:1300,active:true}]);
 const persistence={read:async()=>structuredClone(state),transaction:async fn=>fn({read:async()=>structuredClone(state),write:async next=>{state=structuredClone(next);}})};
 let store=createKingStore(persistence);const input={kind:'sale',id:randomUUID(),paymentMethod:'pix',sale:[{id:'test',quantity:2,unitPrice:1300}]};
 await assert.rejects(store.manage({...input,paymentMethod:undefined}));await assert.rejects(store.manage({...input,paymentMethod:'invalid'}));assert.equal(state.finance.length,0);
 await store.manage(input);store=createKingStore(persistence);await store.manage(input);assert.equal(state.finance.length,1);assert.equal(state.finance[0].paymentMethod,'pix');assert.equal(state.finance[0].value,2600);
 await assert.rejects(store.manage({...input,paymentMethod:'cash'}),e=>e.status===409);assert.equal(state.finance[0].paymentMethod,'pix');
 const manual={kind:'finance',id:randomUUID(),type:'income',description:'Entrada de teste',date:state.finance[0].date,value:100,paymentMethod:'cash'};await store.manage(manual);await store.manage(manual);await assert.rejects(store.manage({...manual,paymentMethod:'pix'}),e=>e.status===409);
});
test('WhatsApp accepts Brazilian formatted numbers without sending messages and rejects invalid destinations',()=>{
 assert.equal(customerWhatsApp('+55 (73) 99999-0000'),'https://wa.me/5573999990000');assert.equal(customerWhatsApp('7333330000'),'https://wa.me/557333330000');assert.equal(customerWhatsApp('123'),null);assert.equal(paymentMethod('__proto__'),undefined);
});
