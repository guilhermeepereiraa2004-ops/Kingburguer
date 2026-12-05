import {readFile,writeFile} from 'node:fs/promises';
import {Pool} from 'pg';
import {getMigrations} from 'better-auth/db/migration';
import {createKingPool,createKingPostgresStore,importKingState} from '../lib/king-postgres-store.ts';
import {createKingAuth,kingAuthOptions} from '../lib/king-auth-config.ts';
import {initialKingState} from '../lib/king-store.ts';
process.loadEnvFile('.env.local');
const work=new URL('../../../work/deploy-guilhermee/',import.meta.url);
if(process.env.NEON_PROJECT_ID!=='hidden-wildflower-32054710'||process.env.KING_ADMIN_EMAIL!=='guilhermee.p2004@gmail.com')throw new Error('Destino não corresponde ao projeto provisionado.');
const secrets=JSON.parse(await readFile(new URL('secrets.json',work),'utf8'));
const original=new URL(process.env.DATABASE_URL_UNPOOLED);
if(!original.hostname.endsWith('.neon.tech')||!original.hostname.includes('ep-weathered-dust-bch8kzop'))throw new Error('Endpoint inesperado.');
const admin=new Pool({host:original.hostname,database:'neondb',user:decodeURIComponent(original.username),password:decodeURIComponent(original.password),ssl:{rejectUnauthorized:true},max:1});
for(const name of ['king_burguer','king_burguer_test']){
 const exists=await admin.query('SELECT 1 FROM pg_database WHERE datname=$1',[name]);
 if(!exists.rowCount)await admin.query(`CREATE DATABASE "${name}"`);
}
await admin.end();
const sql=await readFile(new URL('../db/king/001-initial.sql',import.meta.url),'utf8');
const menu=JSON.parse(await readFile(new URL('../data/king-menu.json',import.meta.url),'utf8'));
// Production starts with the approved public catalog only; no local customer/order data is read or uploaded.
const source=initialKingState(menu);
const report=[];
for(const database of ['king_burguer','king_burguer_test']){
 const connection=new URL(process.env.KING_DATABASE_URL);connection.pathname='/'+database;
 const pool=createKingPool(connection.href,{host:connection.hostname,database});
 try{
  await pool.query(sql);
  const target=database==='king_burguer'?source:initialKingState(menu);
  const exists=await pool.query("SELECT 1 FROM king_burguer.documents WHERE key='store'");
  if(!exists.rowCount)await importKingState(pool,target);
  const options=kingAuthOptions(pool,secrets[database==='king_burguer'?'production':'preview'],{provision:true,secure:false,baseURL:'http://127.0.0.1:5192'});
  const migration=await getMigrations(options);
  if(migration.schemaProblems.length||migration.unsafeChanges.length)throw new Error('Revisar migração de autenticação.');
  const compiled=await migration.compileMigrations();
  if(compiled.trim())await writeFile(new URL('../db/king/002-admin-auth.sql',import.meta.url),'-- Generated from Better Auth1.7.12 and the King config.\n'+compiled+'\n');
  await migration.runMigrations();
  const existing=await pool.query('SELECT id FROM king_auth_user WHERE email=$1',[process.env.KING_ADMIN_EMAIL]);
  if(!existing.rowCount){
   const auth=createKingAuth(pool,secrets[database==='king_burguer'?'production':'preview'],{provision:true,secure:false,baseURL:'http://127.0.0.1:5192'});
   await auth.api.signUpEmail({body:{email:process.env.KING_ADMIN_EMAIL,password:secrets.password,name:'Guilherme Pereira',username:'guilhermee.p2004'}});
   await pool.query('UPDATE king_auth_user SET "emailVerified"=true WHERE email=$1',[process.env.KING_ADMIN_EMAIL]);
  }
  const saved=await createKingPostgresStore(pool).read();
  if(database==='king_burguer'&&JSON.stringify(saved)!==JSON.stringify(target)){
   const {isDeepStrictEqual}=await import('node:util');if(!isDeepStrictEqual(saved,target))throw new Error('O estado importado diverge do snapshot.');
  }
  report.push({database,products:saved.products.length,orders:saved.orders.length,authReady:true});
 }finally{await pool.end();}
}
await writeFile(new URL('database-setup-check.json',work),JSON.stringify({account:'guilhermee.p2004@gmail.com',project:'hidden-wildflower-32054710',databases:report},null,2));
console.log('Bancos e administrador preparados:',report);
