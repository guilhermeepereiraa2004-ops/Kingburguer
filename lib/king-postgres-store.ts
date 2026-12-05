import {Pool,type PoolClient} from 'pg';
import {createKingStore,type KingPersistence,type KingState} from './king-store.ts';

const schema='king_burguer';
type Identity={host:string;database:'king_burguer'|'king_burguer_test'};
export function createKingPool(connection: string, expected: Identity) {
  const url = new URL(connection);
  const database = decodeURIComponent(url.pathname.slice(1));
  if (!['postgresql:', 'postgres:'].includes(url.protocol) || !url.hostname.endsWith('.neon.tech') ||
      url.hostname !== expected.host || database !== expected.database || !url.username || !url.password) {
    throw new Error('A conexão não corresponde ao banco exclusivo da King Burger.');
  }
  const pool = new Pool({host:url.hostname,port:Number(url.port||5432),database,
    user:decodeURIComponent(url.username),password:decodeURIComponent(url.password),
    ssl:{rejectUnauthorized:true},max:5,connectionTimeoutMillis:10000,idleTimeoutMillis:10000,
    allowExitOnIdle:true,application_name:'king-burguer'});
  pool.on('error',()=>console.error('Conexão ociosa do banco King Burger interrompida.'));
  return pool;
}


export type KingDocumentSession<T>={read:()=>Promise<T|null>;write:(value:T)=>Promise<void>};
export type KingDocumentPersistence<T>={transaction:<R>(action:(session:KingDocumentSession<T>)=>Promise<R>)=>Promise<R>};
async function transaction<R>(pool:Pool,readonly:boolean,action:(client:PoolClient)=>Promise<R>):Promise<R>{
 const client=await pool.connect();let broken=false;
 try{
  await client.query(readonly?'BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY':'BEGIN');
  await client.query("SET LOCAL statement_timeout='15s'");await client.query("SET LOCAL lock_timeout='10s'");await client.query("SET LOCAL idle_in_transaction_session_timeout='120s'");
  const identity=await client.query(`SELECT application,schema_version FROM ${schema}.identity WHERE singleton=1`);
  if(identity.rows[0]?.application!=='king-burguer'||identity.rows[0]?.schema_version!==1)throw new Error('Identidade do banco King Burger inválida.');
  const result=await action(client);await client.query('COMMIT');return result;
 }catch(error){try{await client.query('ROLLBACK');}catch{broken=true;}throw error;}finally{client.release(broken);}
}
/** One document per bounded application state; advisory locks serialize writers across instances. */
export function createKingDocument<T>(pool:Pool,key:'store'|'notifications'){
 const read=async(client:PoolClient):Promise<T|null>=>{const result=await client.query(`SELECT value FROM ${schema}.documents WHERE key=$1`,[key]);return result.rows[0]?.value??null;};
 return {
  read:()=>transaction(pool,true,read),
  transaction:<R>(action:(session:KingDocumentSession<T>)=>Promise<R>)=>transaction(pool,false,async client=>{
   await client.query('SELECT pg_advisory_xact_lock(616171,$1)',[key==='store'?1:2]);
   return action({read:()=>read(client),write:async value=>{await client.query(`INSERT INTO ${schema}.documents(key,value) VALUES($1,$2::jsonb) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value,updated_at=now()`,[key,JSON.stringify(value)]);}});
  }),
 };
}
const required=(state:KingState|null)=>{if(!state||state.version!==1||!Array.isArray(state.products)||!Array.isArray(state.orders))throw new Error('Importe os dados da King Burger antes de ativar o banco.');return state;};
export function createKingPostgresStore(pool:Pool){
 const document=createKingDocument<KingState>(pool,'store');
 const persistence:KingPersistence={read:async()=>required(await document.read()),transaction:action=>document.transaction(session=>action({read:async()=>required(await session.read()),write:session.write}))};
 return createKingStore(persistence);
}
/** Explicit import into an empty destination, never a startup reset. */
export async function importKingState(pool:Pool,state:KingState){
 return createKingDocument<KingState>(pool,'store').transaction(async session=>{if(await session.read())throw new Error('Destino já possui dados; importação cancelada.');required(state);await session.write(state);return state;});
}
