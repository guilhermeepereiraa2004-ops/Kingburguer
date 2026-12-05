import 'server-only';
import {attachDatabasePool} from '@vercel/functions';
import {createKingPool} from './king-postgres-store';
const runtime=globalThis as typeof globalThis&{kingCloudPool?:ReturnType<typeof createKingPool>};
export const kingUsesNeon=()=>process.env.KING_STORAGE==='neon'||!!process.env.VERCEL;
export function getKingPool(){
 if(runtime.kingCloudPool)return runtime.kingCloudPool;
 const connection=process.env.KING_DATABASE_URL,host=process.env.KING_DATABASE_EXPECTED_HOST;
 if(!connection||!host)throw new Error('Configure o banco Neon exclusivo da King Burger.');
 const database=process.env.KING_DATABASE_NAME==='king_burguer_test'?'king_burguer_test':'king_burguer';
 const pool=createKingPool(connection,{host,database});
 if(process.env.VERCEL)attachDatabasePool(pool);
 return runtime.kingCloudPool=pool;
}
