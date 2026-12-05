import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {join,resolve,dirname,basename} from 'node:path';
import {tmpdir} from 'node:os';
import {createKingLocalStore} from '../lib/king-local-store.ts';
import {emptyCheckout} from '../domain/king-checkout.ts';
import {kingProductLimit} from '../domain/king-cart.ts';
const seeds=JSON.parse(await readFile(new URL('../data/test-menu.json',import.meta.url),'utf8'));
async function fixture(t){const directory=await mkdtemp(join(tmpdir(),'king-real-menu-'));t.after(async()=>{if(dirname(resolve(directory))!==resolve(tmpdir())||!basename(directory).startsWith('king-real-menu-'))throw new Error('Unsafe cleanup');await rm(directory,{recursive:true,force:true});});return createKingLocalStore(directory,seeds);}
const draft=id=>({requestId:randomUUID(),cart:{[id]:1},expectedDeliveryFee:300,notes:'',checkout:{...emptyCheckout(),name:'Cliente Isolado',phone:'73999990000',street:'Rua Teste',number:'10',neighborhood:'Centro',city:'Uruçuca',reference:'Porta azul',payment:'pix'}});
const drink={id:'bebida-consulta',name:'Bebida a consultar',category:'Bebidas',price:0,priceOnRequest:true,ingredients:'Refrigerante em lata. Valor a consultar.',image:'',active:true,stock:null,lowStock:5,maxQty:99};
test('consultation price cannot become a free order; a confirmed admin price enables ordering',async t=>{
 const store=await fixture(t);await store.manage({kind:'product',isNew:true,...drink});let product=(await store.read()).products.find(p=>p.id===drink.id);assert.equal(kingProductLimit(product),0);await assert.rejects(store.create(draft(drink.id)),error=>error.status===409);
 await store.manage({kind:'price',id:drink.id,price:700});product=(await store.read()).products.find(p=>p.id===drink.id);assert.equal(product.priceOnRequest,false);assert.equal(product.ingredients,'Refrigerante em lata.');assert.equal(kingProductLimit(product),99);assert.equal((await store.create(draft(drink.id))).total,1000);
 await assert.rejects(store.manage({kind:'product',...drink,priceOnRequest:false}));
});
test('catalog import is atomic, keeps non-catalog state/custom items and refuses stale edits',async t=>{
 const store=await fixture(t),before=await store.read();await store.setDeliveryFee(500);await store.manage({kind:'product',isNew:true,...drink,id:'custom-keep'});
 const current=await store.read();await assert.rejects(store.importCatalog([{...drink}],['x-salada'],before.products),error=>error.status===409);
 const next=await store.importCatalog([{...drink}],['x-salada'],current.products);assert.equal(next.deliveryFee,500);assert.ok(next.products.some(p=>p.id==='custom-keep'));assert.ok(!next.products.some(p=>p.id==='x-salada'));assert.ok(next.products.some(p=>p.id===drink.id));assert.deepEqual(next.finance,current.finance);assert.deepEqual(next.orders,current.orders);
 await assert.rejects(store.importCatalog([{...drink},{...drink}],[],next.products));assert.deepEqual((await store.read()).products,next.products);
});
test('active order protects replacement, completion preserves immutable history during catalog import',async t=>{
 const store=await fixture(t),order=await store.create(draft('x-salada'));let state=await store.read();await assert.rejects(store.importCatalog([{...drink}],['x-salada'],state.products),error=>error.status===409);
 for(const status of ['preparing','delivering','completed'])await store.setStatus(order.id,status);state=await store.read();await store.importCatalog([{...drink}],['x-salada'],state.products);assert.equal((await store.read()).orders[0].items[0].unitPrice,1200);
});
test('repeat imports update descriptions/prices without resetting stock or manual availability',async t=>{
 const store=await fixture(t);await store.manage({kind:'product',...drink,price:500,priceOnRequest:false});await store.manage({kind:'stock',id:drink.id,stock:3,lowStock:2,reason:'Saldo real'});await store.manage({kind:'availability',id:drink.id,active:false});const before=await store.read();
 const after=await store.importCatalog([{...drink,name:'Bebida atualizada',price:800,priceOnRequest:false}],[],before.products);const product=after.products.find(p=>p.id===drink.id);assert.equal(product.stock,3);assert.equal(product.active,false);assert.equal(product.lowStock,2);assert.equal(product.price,800);assert.deepEqual(after.movements,before.movements);
});
