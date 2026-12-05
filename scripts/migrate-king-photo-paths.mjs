import {readFile,writeFile,rename,mkdir} from 'node:fs/promises';
import {isDeepStrictEqual} from 'node:util';
import assert from 'node:assert/strict';
import {createKingPool,createKingDocument} from '../lib/king-postgres-store.ts';
const app=new URL('../',import.meta.url),work=new URL('../../../work/webp-photos/',import.meta.url);
const mode=process.argv[2];assert.ok(['local','qa','production'].includes(mode),'Use local, qa ou production.');
await mkdir(work,{recursive:true});
const manifest=JSON.parse(await readFile(new URL('data/king-photo-formats.json',app),'utf8'));
const mapping=new Map(manifest.entries.map(e=>[e.source,e.target]));
function update(state){const next=structuredClone(state),changes=[];for(const p of next.products){const target=mapping.get(p.image);if(target){changes.push({id:p.id,from:p.image,to:target});p.image=target;}else if(p.image&&!p.image.endsWith('.webp'))throw Error('Foto não convertida: '+p.image);}
 const withoutImages=s=>({...s,products:s.products.map(({image,...p})=>p)});assert.ok(isDeepStrictEqual(withoutImages(state),withoutImages(next)),'Mudança fora das fotos detectada.');return {next,changes};}
async function backup(state){await writeFile(new URL(mode+'-before-private.json',work),JSON.stringify(state,null,2),{flag:'wx',mode:0o600});}
let result;
if(mode==='local'){
 const path=new URL('.king-local/orders.json',app),text=await readFile(path,'utf8'),state=JSON.parse(text);const{next,changes}=update(state);await backup(state);
 assert.equal(await readFile(path,'utf8'),text,'Os dados locais mudaram durante a migração. Pare a prévia.');
 const temporary=new URL('.king-local/webp-migration.tmp',app);await writeFile(temporary,JSON.stringify(next,null,2),{flag:'wx',mode:0o600});await rename(temporary,path);result={mode,products:next.products.length,changed:changes.length,onlyImagesChanged:true};
}else{
 process.loadEnvFile(new URL('.env.local',app));assert.equal(process.env.KING_ADMIN_EMAIL,'guilhermee.p2004@gmail.com');
 const endpoint=new URL(process.env.KING_DATABASE_URL),database=mode==='production'?'king_burguer':'king_burguer_test';endpoint.pathname='/'+database;
 assert.equal(endpoint.hostname,'ep-weathered-dust-bch8kzop-pooler.c-16.us-east-1.aws.neon.tech');
 if(mode==='production'){
  const images=[...new Set(JSON.parse(await readFile(new URL('data/king-menu.json',app),'utf8')).map(p=>p.image))];let cursor=0;
  async function verify(){while(cursor<images.length){const path=images[cursor++];const r=await fetch('https://kingburguer-ebon.vercel.app'+path,{method:'HEAD',signal:AbortSignal.timeout(20000)});assert.equal(r.status,200,'Asset não publicado: '+path);assert.ok(r.headers.get('content-type')?.includes('image/webp'),'Formato do asset inesperado.');}}
  await Promise.all([verify(),verify(),verify(),verify()]);
 }
 const pool=createKingPool(endpoint.href,{host:endpoint.hostname,database});
 try{result=await createKingDocument(pool,'store').transaction(async session=>{const state=await session.read();assert.ok(state?.version===1);const{next,changes}=update(state);await backup(state);await session.write(next);return {mode,database,products:next.products.length,changed:changes.length,onlyImagesChanged:true};});}finally{await pool.end();}
}
await writeFile(new URL(mode+'-migration.json',work),JSON.stringify(result,null,2));console.log(result);
