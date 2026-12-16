import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../components/king-royal-loader.tsx',import.meta.url),'utf8').replace(/\r\n/g,'\n');
const prepaint=source.match(/const entrancePosition = `([\s\S]*?)`;/)[1];
// Exercise the actual completion effect without React or animation timers.
const complete=source.match(/if \(done\) \{([\s\S]*?)\n      return;\n    \}/)[1];
function enter({type='navigate',hash='',top=0,previous=null}={}){
 const calls=[],dataset={},listeners={};let saved,releases=0;
 const context={location:{pathname:'/',search:'',hash},scrollY:top,performance:{getEntriesByType:()=>[{type}]},document:{documentElement:{dataset},getElementById:id=>({scrollIntoView:()=>calls.push(id)})},sessionStorage:{getItem:()=>JSON.stringify(previous),setItem:(key,value)=>{saved=JSON.parse(value);}},addEventListener:(event,callback)=>{listeners[event]=callback;},entrance:{release:()=>{releases++;}}};
 vm.runInNewContext(prepaint,context);
 return {dataset,calls,finish:()=>vm.runInNewContext('{'+complete+'}',context),location:context.location,hide:()=>listeners.pagehide(),saved:()=>saved,releases:()=>releases};
}
test('finished intro never follows a stale cardapio fragment from history or reload',()=>{
 for(const type of ['reload','back_forward']){
  const state=enter({type,hash:'#cardapio',previous:{path:'/',top:0}});assert.equal(state.dataset.kingIntro,undefined);state.finish();assert.deepEqual(state.calls,[]);assert.equal(state.releases(),1);
 }
});
test('fresh direct section links skip the intro and resolve their original target once',()=>{
 for(const hash of ['#cardapio','#sobre','#contato']){const state=enter({hash});assert.equal(state.dataset.kingIntro,'skip');state.finish();state.finish();assert.deepEqual(state.calls,[hash.slice(1)]);}
});
test('reloads and history inside the menu preserve browser restoration without following fragment again',()=>{
 for(const type of ['reload','back_forward']){const state=enter({type,hash:'#cardapio',previous:{path:'/',top:1800}});assert.equal(state.dataset.kingIntro,'skip');state.finish();assert.deepEqual(state.calls,[]);}
});
test('a late fragment change cannot hijack the end of a crown flight or an older incoming target',()=>{
 for(const hash of ['', '#inicio', '#sobre']){const state=enter({hash});state.location.hash='#cardapio';state.finish();assert.deepEqual(state.calls,[]);}
});
test('position memory is path-specific and records only path and scroll offset',()=>{
 const state=enter({type:'reload',previous:{path:'/admin',top:1800}});assert.equal(state.dataset.kingIntro,undefined);state.hide();assert.deepEqual(state.saved(),{path:'/',top:0});
});
