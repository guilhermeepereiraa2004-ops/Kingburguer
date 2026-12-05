import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {join,resolve,dirname,basename} from 'node:path';
import {tmpdir} from 'node:os';
import {isKingDeliveryProduct,kingDeliveryProducts} from '../domain/king-delivery.ts';
import {kingProductLimit} from '../domain/king-cart.ts';
import {emptyCheckout} from '../domain/king-checkout.ts';
import {createKingLocalStore} from '../lib/king-local-store.ts';
const menu=JSON.parse(await readFile(new URL('../data/king-menu.json',import.meta.url),'utf8'));
const excluded=menu.filter(p=>!isKingDeliveryProduct(p));
const draft=id=>({requestId:randomUUID(),cart:{[id]:1},expectedDeliveryFee:300,notes:'',checkout:{...emptyCheckout(),name:'Cliente Isolado',phone:'73999990000',street:'Rua Teste',number:'10',neighborhood:'Centro',city:'Uruçuca',reference:'Porta azul',payment:'pix'}});
async function fixture(t){const directory=await mkdtemp(join(tmpdir(),'king-delivery-'));t.after(async()=>{if(dirname(resolve(directory))!==resolve(tmpdir())||!basename(directory).startsWith('king-delivery-'))throw new Error('Unsafe cleanup');await rm(directory,{recursive:true,force:true});});return createKingLocalStore(directory,menu);}
test('delivery hides every drink and wine glass while preserving burgers, snacks and other beverages',()=>{
 const visible=kingDeliveryProducts(menu);
 assert.equal(menu.length,76);assert.equal(excluded.length,21);assert.equal(visible.length,55);
 assert.deepEqual(Object.fromEntries(['Hambúrgueres','Petiscos','Bebidas'].map(c=>[c,visible.filter(p=>p.category===c).length])),{'Hambúrgueres':16,'Petiscos':12,'Bebidas':27});
 assert.deepEqual(visible,menu.filter(p=>p.category!=='Drinks'&&p.id!=='taca-vinho'));
 assert.ok(excluded.some(p=>p.id==='taca-vinho'));
 for(const p of excluded)assert.equal(kingProductLimit(p),0,p.name);
 assert.equal(isKingDeliveryProduct({id:'novo-drink',category:'Drinks'}),false);
});
test('all 21 excluded items reject even valid direct checkout without changing any stored data',async t=>{
 const store=await fixture(t),before=await store.read();
 for(const p of excluded)await assert.rejects(store.create(draft(p.id)),error=>error.status===409&&error.message.includes('não está disponível no delivery'),p.name);
 assert.deepEqual(await store.read(),before);
 // A mixed stale cart is rejected atomically too.
 const mixed=draft(menu.find(p=>p.category==='Hambúrgueres').id);mixed.cart[excluded[0].id]=1;
 await assert.rejects(store.create(mixed),error=>error.status===409);
 assert.deepEqual(await store.read(),before);
});
test('permitted burgers, snacks and priced beverages can still be ordered in isolation',async t=>{
 const store=await fixture(t);
 for(const category of ['Hambúrgueres','Petiscos','Bebidas']){
  const p=menu.find(p=>p.category===category&&isKingDeliveryProduct(p)&&p.price>0&&!p.priceOnRequest);
  const order=await store.create(draft(p.id));assert.equal(order.items[0].id,p.id);assert.equal(order.total,p.price+300);
 }
 const state=await store.read();assert.equal(state.orders.length,3);assert.equal(state.products.length,76);
});
