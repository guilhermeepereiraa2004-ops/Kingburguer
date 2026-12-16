import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { emptyCheckout } from '../domain/king-checkout.ts';
import { createKingLocalStore } from '../lib/king-local-store.ts';
const products=JSON.parse(await readFile(new URL('../data/test-menu.json',import.meta.url),'utf8'));
async function fixture(t){
 const directory=await mkdtemp(join(tmpdir(),'king-orders-test-'));
 t.after(async()=>{if(dirname(resolve(directory))!==resolve(tmpdir())||!basename(directory).startsWith('king-orders-test-'))throw new Error('Unsafe test cleanup');await rm(directory,{recursive:true,force:true});});
 return{directory,store:createKingLocalStore(directory,products)};
}
const request=()=>({requestId:randomUUID(),cart:{'x-salada':2},notes:'Teste isolado.',expectedDeliveryFee:300,checkout:{...emptyCheckout(),name:'Cliente Teste',phone:'77999990000',street:'Rua Teste',number:'123',neighborhood:'Bairro Teste',city:'Cidade Teste',reference:'Portão azul',payment:'cash',needsChange:'yes',cashAmount:'50,00'}});
test('orders and delivery settings persist across store instances without any database',async t=>{
 const {directory,store}=await fixture(t);assert.equal((await store.read()).deliveryFee,300);
 const order=await store.create(request());assert.equal(order.number,1);assert.equal(order.total,2700);assert.equal(order.payment.change,2300);
 await store.setDeliveryFee(500);await store.setStatus(order.id,'preparing');
 const reopened=await createKingLocalStore(directory,products).read();assert.equal(reopened.deliveryFee,500);assert.equal(reopened.orders[0].status,'preparing');assert.equal(reopened.orders[0].deliveryFee,300);
});
test('retrying and concurrent submissions do not duplicate orders or lose numbering',async t=>{
 const{store}=await fixture(t),same=request();
 const orders=await Promise.all(Array.from({length:12},()=>store.create(same)));
 assert.equal(new Set(orders.map(order=>order.id)).size,1);assert.equal((await store.read()).orders.length,1);
 const distinct=await Promise.all(Array.from({length:5},()=>store.create(request())));
 assert.deepEqual(distinct.map(order=>order.number),[2,3,4,5,6]);assert.equal((await store.read()).orders.length,6);
});
test('a changed fee requires a fresh review, while a successful retry keeps the original totals',async t=>{
 const{store}=await fixture(t),input=request(),first=await store.create(input);
 await store.setDeliveryFee(500);assert.equal((await store.create(input)).id,first.id);
 await assert.rejects(store.create(request()),error=>error.status===409&&error.deliveryFee===500);
 await assert.rejects(store.setDeliveryFee(-1));await assert.rejects(store.setDeliveryFee(3.5));
 await assert.rejects(store.setStatus(first.id,'unknown'));assert.equal((await store.read()).orders.length,1);
});


test('custom burgers share stock, preserve extras and use local delivery without a city field', async t=>{
 const {store}=await fixture(t);
 const product={...(await store.read()).products[0],category:'Hambúrgueres',price:2000};
 await store.manage({kind:'product',...product});
 await store.manage({kind:'stock',id:product.id,stock:3,lowStock:1,reason:'Teste'});
 const input=request();
 delete input.checkout.city;
 input.checkout.payment='pix';
 const custom=product.id+'+bacon+blend+geleia-amora';
 input.cart={[product.id]:1,[custom]:2};
 await assert.rejects(store.create({...input,cart:{[product.id]:2,[custom]:2}}),e=>e.status===409);
 await assert.rejects(store.create({...input,cart:{[product.id+'+segredo']:1}}));
 const order=await store.create(input);
 assert.equal(order.customer.city,'Uruçuca');
 assert.equal(order.subtotal,7900);
 assert.equal(order.items[1].unitPrice,2950);
 assert.deepEqual(order.items[1].extras.map(e=>e.price),[600,350,0]);
 assert.match((await store.track(order.trackingToken)).items[1].name,/Geleia de amora/);
 assert.equal((await store.read()).products.find(p=>p.id===product.id).stock,0);
 await store.setStatus(order.id,'cancelled');
 assert.equal((await store.read()).products.find(p=>p.id===product.id).stock,3);
});
test('counter sales use catalog prices, preserve item snapshots and debit stock exactly once',async t=>{
 const {store}=await fixture(t);
 const product=products[0], id=randomUUID();
 await store.manage({kind:'stock',id:product.id,stock:3,lowStock:0,reason:'Teste'});
 const sale={kind:'sale',id,paymentMethod:'pix',sale:[{id:product.id,quantity:2,unitPrice:product.price}]};
 await assert.rejects(store.manage({...sale,sale:[{...sale.sale[0],unitPrice:1}]}),e=>e.status===409);
 await Promise.all([store.manage(sale),store.manage(sale)]);
 await assert.rejects(store.manage({...sale,sale:[{...sale.sale[0],quantity:1}]}),e=>e.status===409);
 const state=await store.read();
 assert.equal(state.finance.length,1);assert.equal(state.finance[0].sale[0].name,product.name);
 assert.equal(state.finance[0].value,2*product.price);assert.equal(state.orders.length,0);
 assert.equal(state.products.find(p=>p.id===product.id).stock,1);
});
