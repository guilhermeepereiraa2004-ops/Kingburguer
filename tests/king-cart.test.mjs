import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {kingCartLines,kingMoney,kingOrderText,changeKingQuantity} from '../domain/king-cart.ts';
const products=JSON.parse(readFileSync(new URL('../data/test-menu.json',import.meta.url),'utf8'));
test('selection totals combine different products, preserve centavos and never add unknown delivery charges',()=>{
 let cart=changeKingQuantity({},'x-salada',2);cart=changeKingQuantity(cart,'santa-catarina',1);cart=changeKingQuantity(cart,'batata-mini-cheddar',1);
 const lines=kingCartLines(cart,products);
 assert.equal(lines.reduce((sum,line)=>sum+line.quantity,0),4);
 assert.equal(lines.reduce((sum,line)=>sum+line.total,0),6199);
 const text=kingOrderText(lines,'  Sem cebola.  ');
 assert.ok(text.includes(kingMoney(6199)));assert.ok(text.includes('Observações: Sem cebola.'));assert.ok(text.includes('Entrega e disponibilidade: a confirmar'));
 assert.ok(!text.includes('Point'));assert.ok(!text.includes('Pedido confirmado'));
});
test('quantity reductions remove the line, cannot go negative, and unknown or corrupt selections cannot affect totals',()=>{
 const cart=changeKingQuantity({'x-salada':2},'x-salada',-2);assert.deepEqual(cart,{});assert.deepEqual(changeKingQuantity(cart,'x-salada',-1),{});
 assert.deepEqual(kingCartLines({unknown:3,'x-salada':-1,'alagoas':1.5},products),[]);
 assert.equal(changeKingQuantity({'x-salada':98},'x-salada',5)['x-salada'],99);
 assert.deepEqual(changeKingQuantity({},'x-salada',NaN),{});
});
test('real PDF menu has every food/drink variant, valid WebP photos and consultation prices never masquerade as free products',async()=>{
 const sharp=createRequire(import.meta.url)('sharp');
 const menu=JSON.parse(readFileSync(new URL('../data/king-menu.json',import.meta.url),'utf8'));
 assert.equal(menu.length,76);assert.equal(new Set(menu.map(product=>product.id)).size,76);
 assert.deepEqual(['Hambúrgueres','Petiscos','Drinks','Bebidas'].map(category=>menu.filter(product=>product.category===category).length),[16,12,20,28]);
 assert.equal(menu.filter(product=>product.priceOnRequest).length,20);
 for(const product of menu){assert.ok(Number.isSafeInteger(product.price));assert.ok(product.priceOnRequest?product.price===0:product.price>0);assert.ok(product.image.endsWith('.webp'));const photo=readFileSync(new URL('../public'+product.image,import.meta.url));assert.equal(photo.subarray(0,4).toString(),'RIFF');assert.equal(photo.subarray(8,12).toString(),'WEBP');const meta=await sharp(photo).metadata();assert.equal(meta.format,'webp');assert.ok(meta.width>=1024&&meta.height>=1024);}
 const expected={kids:2000,fumaca:2100,'supremo-kings':2300,'king-frango':2500,solano:2500,'king-picles':2600,'da-casa':2700,autentico:2700,magnifico:2800,'king-2-0':2800,'king-lombinho':2800,'royal-king':3000,'gonzalo-king':3200,americano:3500,'super-king':3500,turbulencia:4000};
 for(const[id,price]of Object.entries(expected))assert.equal(menu.find(p=>p.id===id).price,price);
 assert.ok(menu.find(p=>p.id==='fumaca').ingredients.includes('cream cheese'));assert.ok(!menu.find(p=>p.id==='fumaca').ingredients.includes('cheddar'));
});

test('database access is blocked even if an external connection URL were accidentally inherited',async()=>{
 const {blockExternalDatabase}=await import('../lib/disconnected-copy.ts');
 assert.throws(()=>blockExternalDatabase(),/não utiliza banco de dados/);
});
