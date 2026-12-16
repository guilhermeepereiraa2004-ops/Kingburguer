import "server-only";
import { join } from "node:path";
import products from "@/data/king-menu.json";
import { createKingLocalStore } from "./king-local-store";
import {createKingPostgresStore} from './king-postgres-store';
import {getKingPool,kingUsesNeon} from './king-cloud';
import {kingAdminAuthorization} from './king-auth';
import {withKingSessionCookies} from './king-admin-session';

import { KingOrderError } from "@/domain/king-checkout";
import { kingRequestPolicy } from './king-request-policy';


// A single queue shared by the route bundles of this localhost Node process.
const localProcess = globalThis as typeof globalThis & { kingOrderStore?: ReturnType<typeof createKingLocalStore> };
function configuredStore(){
  if(kingUsesNeon())return createKingPostgresStore(getKingPool());
  return createKingLocalStore(process.env.KING_DATA_DIR || join(process.cwd(),'.king-local'),products);
}
export const kingLocalOrders = localProcess.kingOrderStore ??= configuredStore();
export const orderJson = (data: unknown, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
export async function orderBody(request: Request): Promise<unknown> {
  const text = await request.text();
  if (text.length > 16_384) throw new KingOrderError("O pedido excede o tamanho permitido.", 413);
  try { return JSON.parse(text); } catch { throw new KingOrderError("Dados do pedido inválidos."); }
}
export async function localOrderRequest(request: Request, action: () => Promise<Response>) {
  const policy=kingRequestPolicy(request);
  if(!policy.allowed)return orderJson({error:'Origem não permitida.'},403);
  let sessionHeaders=new Headers();
  const respond=(response:Response)=>withKingSessionCookies(response,sessionHeaders);
  try {
    if(policy.admin&&!policy.local){
      const authorization=await kingAdminAuthorization(request.headers);
      if(!authorization.session)return orderJson({error:'Entre no painel para continuar.'},401);
      sessionHeaders=authorization.headers;
    }
    return respond(await action());
  }
  catch (error) {
    if (error instanceof KingOrderError) return respond(orderJson({ error: error.message, fields: error.fields, deliveryFee: error.deliveryFee }, error.status));
    console.error('Falha no armazenamento da King Burger.', error && typeof error==='object' && 'code' in error ? String(error.code) : 'falha interna');
    return respond(orderJson({ error: "Não foi possível acessar os pedidos. Tente novamente." }, 500));
  }
}
