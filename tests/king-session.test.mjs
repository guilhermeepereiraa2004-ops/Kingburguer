import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {memoryAdapter} from 'better-auth/adapters/memory';
import {createKingAuth,kingSessionLifetime,kingSessionRenewalAge} from '../lib/king-auth-config.ts';
import {readKingAdminSession,withKingSessionCookies} from '../lib/king-admin-session.ts';

async function fixture({email='owner@example.test',verified=true,secure=false}={}){
 const tables=Object.fromEntries(['user','account','session','verification','rate_limit'].map(name=>['king_auth_'+name,[]]));
 const base=secure?'https://king.example.test':'http://localhost:5192';
 const auth=createKingAuth(memoryAdapter(tables),randomBytes(32).toString('hex'),{baseURL:base,provision:true,secure});
 const password=randomBytes(20).toString('hex');await auth.api.signUpEmail({body:{name:'King Burguer',email,password,username:'King Burguer'}});
 tables.king_auth_user[0].emailVerified=verified;
 const login=await auth.handler(new Request(base+'/api/king/auth/sign-in/username',{method:'POST',headers:{'Content-Type':'application/json',origin:base},body:JSON.stringify({username:'King Burguer',password,rememberMe:true})}));
 assert.equal(login.status,200);const cookies=login.headers.getSetCookie();const cookie=cookies.map(value=>value.split(';')[0]).join('; ');
 return {auth,tables,base,login,cookies,headers:new Headers({cookie})};
}

test('persistent login sets a secure HttpOnly cookie and survives an overnight absence without browser refresh',async()=>{
 const f=await fixture({secure:true});assert.equal(kingSessionLifetime,400*86400);assert.equal(kingSessionRenewalAge,86400);
 const cookie=f.cookies.find(value=>value.includes('session_token='));assert.match(cookie,/Max-Age=34560000/i);assert.match(cookie,/HttpOnly/i);assert.match(cookie,/Secure/i);assert.match(cookie,/SameSite=Lax/i);
 f.tables.king_auth_session[0].createdAt=new Date(Date.now()-3*86400000);
 const read=await readKingAdminSession(f.auth,f.headers,'owner@example.test');assert(read.session);assert(read.session.session.expiresAt>Date.now()+398*86400000);
 assert.equal(read.headers.getSetCookie().length,0);
});

test('still valid old 12-hour login upgrades on API usage and renewed cookie reaches the actual response',async()=>{
 const f=await fixture(),oldExpiry=new Date(Date.now()+3600000);f.tables.king_auth_session[0].expiresAt=oldExpiry;
 const page=await readKingAdminSession(f.auth,f.headers,'owner@example.test');assert(page.session);assert.equal(page.session.session.expiresAt.getTime(),oldExpiry.getTime());assert.equal(page.headers.getSetCookie().length,0);
 const api=await readKingAdminSession(f.auth,f.headers,'owner@example.test',true);assert(api.session);assert(api.session.session.expiresAt>Date.now()+399*86400000);
 const response=withKingSessionCookies(Response.json({ok:true},{headers:{'X-Existing':'kept'}}),api.headers);assert.equal(response.headers.get('X-Existing'),'kept');assert.equal(response.headers.get('Cache-Control'),'no-store');assert(response.headers.getSetCookie().some(value=>/session_token=.*Max-Age=34560000/i.test(value)));assert.deepEqual(await response.json(),{ok:true});
});

test('daily usage renews both server expiry and cookie; immediate repeated requests do not write another cookie',async()=>{
 const f=await fixture();f.tables.king_auth_session[0].expiresAt=new Date(Date.now()+398*86400000);
 const renewed=await readKingAdminSession(f.auth,f.headers,'owner@example.test',true);assert(renewed.session.session.expiresAt>Date.now()+399*86400000);assert(renewed.headers.getSetCookie().length>0);
 const next=await readKingAdminSession(f.auth,f.headers,'owner@example.test',true);assert(next.session);assert.equal(next.headers.getSetCookie().length,0);
});

test('signed-out or expired sessions cannot be revived with their old cookie',async()=>{
 const f=await fixture();const response=await f.auth.handler(new Request(f.base+'/api/king/auth/sign-out',{method:'POST',headers:{cookie:f.headers.get('cookie'),'Content-Type':'application/json',origin:f.base},body:'{}'}));
 assert.equal(response.status,200);assert(response.headers.getSetCookie().some(value=>/session_token=;.*Max-Age=0/i.test(value)));
 assert.equal((await readKingAdminSession(f.auth,f.headers,'owner@example.test',true)).session,null);
 const expired=await fixture();expired.tables.king_auth_session[0].expiresAt=new Date(Date.now()-1000);assert.equal((await readKingAdminSession(expired.auth,expired.headers,'owner@example.test',true)).session,null);
});

test('missing, unverified and non-owner sessions never gain admin access or forwarded cookies',async()=>{
 for(const setup of [{email:'other@example.test'},{verified:false}]){const f=await fixture(setup),result=await readKingAdminSession(f.auth,f.headers,'owner@example.test',true);assert.equal(result.session,null);assert.equal(result.headers.getSetCookie().length,0);}
 const f=await fixture();assert.equal((await readKingAdminSession(f.auth,new Headers(),'owner@example.test',true)).session,null);assert.equal((await readKingAdminSession(f.auth,f.headers,undefined,true)).session,null);
});
