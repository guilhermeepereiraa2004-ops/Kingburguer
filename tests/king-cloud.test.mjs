import test from 'node:test';
import assert from 'node:assert/strict';
import {createKingPool} from '../lib/king-postgres-store.ts';
import {kingAuthOptions} from '../lib/king-auth-config.ts';
import {kingRequestPolicy} from '../lib/king-request-policy.ts';

test('Neon guard refuses inherited/foreign hosts and databases and always verifies TLS',async()=>{
 const host='ep-exclusive.neon.tech',expected={host,database:'king_burguer'};
 for(const value of ['postgres://a:b@localhost/king_burguer','postgres://a:b@ep-other.neon.tech/king_burguer',`postgres://a:b@${host}/brasil_burguer`,`postgres://a:b@${host}/neondb`,'https://example.com/king_burguer'])assert.throws(()=>createKingPool(value,expected));
 const pool=createKingPool(`postgres://a:b@${host}/king_burguer`,expected);assert.equal(pool.options.ssl.rejectUnauthorized,true);assert.equal(pool.options.database,'king_burguer');await pool.end();
});
test('production requests expose only checkout/catalog/tracking and require sessions for admin',()=>{
 const config={vercel:'1',productionHost:'king.example.com'};
 const policy=(path,method='GET',origin)=>kingRequestPolicy(new Request(`https://king.example.com${path}`,{method,headers:{host:'king.example.com',...(origin?{origin}:{})}}),config);
 assert.deepEqual(policy('/api/king/admin'),{allowed:true,local:false,admin:true});
 for(const path of ['/api/catalog','/api/king/settings',`/api/king/tracking/${'a'.repeat(64)}`])assert.equal(policy(path).admin,false);
 assert.equal(policy('/api/king/orders','POST').admin,false);assert.equal(policy('/api/king/admin','POST','https://evil.example').allowed,false);
 const options=kingAuthOptions({},'s'.repeat(48));assert.equal(options.emailAndPassword.disableSignUp,true);assert.equal(options.emailAndPassword.minPasswordLength,12);assert.equal(options.advanced.useSecureCookies,true);assert.equal(options.session.expiresIn,43200);assert.equal(options.rateLimit.storage,'database');
});
