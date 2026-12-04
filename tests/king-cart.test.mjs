import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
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
test('demo menu contains three burgers and one side, with valid prices and generated local photos',()=>{
 const menu=JSON.parse(readFileSync(new URL('../data/king-menu.json',import.meta.url),'utf8'));
 assert.equal(new Set(menu.map(product=>product.id)).size,4);
 assert.deepEqual(['Clássicos','Artesanais','Batatas'].map(category=>menu.filter(product=>product.category===category).length),[1,2,1]);
 for(const product of menu){assert.ok(Number.isSafeInteger(product.price)&&product.price>0);const png=readFileSync(new URL('../public'+product.image,import.meta.url));assert.equal(png.subarray(1,4).toString(),'PNG');}
 assert.equal(menu.find(product=>product.id==='king-duplo').price,3290);
});
test('database access is blocked even if an external connection URL were accidentally inherited',async()=>{
 const {blockExternalDatabase}=await import('../lib/disconnected-copy.ts');
 assert.throws(()=>blockExternalDatabase(),/não utiliza banco de dados/);
});
