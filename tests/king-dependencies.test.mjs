import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {QueueClient} from '@vercel/queue';
import {connectorResponse,connectorErrorRecovery} from '../lib/connector-errors.mts';

test('updated Zod preserves successful connector validation and strips internal envelope fields',async()=>{
 const response=connectorResponse({status:'success',requestId:'test-1',privateToken:'never-public',result:{content:[{type:'text',text:'ok'}],structuredContent:{count:2},privateMetadata:'never-public'}});
 assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'private, no-store');
 assert.deepEqual(await response.json(),{status:'success',requestId:'test-1',result:{content:[{type:'text',text:'ok'}],structuredContent:{count:2}}});
});
test('updated Zod preserves failure envelopes and rejects ambiguous or non-JSON results',async()=>{
 const response=connectorResponse({status:'rate_limited',message:'Try later',requestId:'x',retryAfterMs:1200});assert.equal(response.status,200);assert.equal((await response.json()).retryAfterMs,1200);
 for(const input of [{status:'success',result:{content:'invalid'}},{status:'success',error:'secret',result:{content:[]}},{status:'upstream_error',message:''},{status:'success',result:{content:[{type:'text',value:1n}]}}]){
  const failed=connectorResponse(input);assert.equal(failed.status,502);const body=await failed.json();assert.equal(body.status,'upstream_error');assert(!JSON.stringify(body).includes('secret'));
 }
});
test('connector recovery requests reconnection only for explicit authentication outcomes',()=>{
 assert.deepEqual(connectorErrorRecovery({status:'reauthentication_required',message:'Reconnect'},'Teste','/connect'),{message:'Reconnect',action:{label:'Connect Teste',href:'/connect'}});
 assert.deepEqual(connectorErrorRecovery({status:'upstream_error',message:'Not confirmed'},'Teste','/connect'),{message:'Not confirmed'});
});
test('queue SDK keeps dispatch/consumer APIs and scoped glob dependency matches Next route patterns',()=>{
 const client=new QueueClient({region:'iad1'});assert.equal(typeof client.send,'function');assert.equal(typeof client.handleCallback,'function');
 // Resolve from the actual SDK, rather than accidentally testing ESLint's copy.
 const sdkRequire=createRequire(import.meta.resolve('@vercel/queue')),{minimatch}=sdkRequire('minimatch');
 const route='app/api/king/queue/push/route.ts';
 for(const pattern of [route,'app/api/**/route.ts','app/api/king/queue/*/route.ts'])assert(minimatch(route,pattern),pattern);
 for(const pattern of ['app/api/other/**','pages/api/**','app/api/**/route.js'])assert(!minimatch(route,pattern),pattern);
});
