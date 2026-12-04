import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import type { KingProduct } from '../domain/king-cart.ts';
import { createKingStore, initialKingState, type KingState, type KingSession } from './king-store.ts';

/** Private local fallback. Cloud mode is explicitly configured separately. */
export function createKingLocalStore(directory: string, products: readonly KingProduct[]) {
  const filename=join(directory,'orders.json');
  let pending:Promise<unknown>=Promise.resolve();
  function serialize<T>(action:()=>Promise<T>):Promise<T>{const next=pending.then(action,action);pending=next.catch(()=>undefined);return next;}
  async function read():Promise<KingState>{
    try {
      const state=JSON.parse(await readFile(filename,'utf8')) as KingState;
      if(state.version!==1||!Array.isArray(state.orders)||!Number.isSafeInteger(state.deliveryFee)||!Number.isSafeInteger(state.nextNumber))throw new Error('Arquivo de pedidos inválido.');
      const seed=initialKingState(products);
      return {...seed,...state,products:state.products??seed.products,storeOpen:state.storeOpen??true,finance:state.finance??[],movements:state.movements??[]};
    } catch(error){if((error as NodeJS.ErrnoException).code==='ENOENT')return initialKingState(products);throw error;}
  }
  async function write(state:KingState){
    await mkdir(directory,{recursive:true});const temporary=join(directory,`orders-${randomUUID()}.tmp`);
    try{await writeFile(temporary,JSON.stringify(state,null,2),{flag:'wx',mode:0o600});await rename(temporary,filename);}finally{await rm(temporary,{force:true});}
  }
  return createKingStore({read,transaction:<T>(action:(session:KingSession)=>Promise<T>)=>serialize(()=>action({read,write}))});
}