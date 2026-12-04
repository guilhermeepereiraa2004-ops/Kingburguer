import 'server-only';
import {createKingPool} from './king-postgres-store';
import {createKingAuth} from './king-auth-config';
import {kingAllowedHosts,kingHostConfig} from './king-request-policy';
const runtime=globalThis as typeof globalThis&{kingAdminAuth?:ReturnType<typeof createKingAuth>};
export function getKingAuth(){
  if(runtime.kingAdminAuth)return runtime.kingAdminAuth;
  const secret=process.env.KING_AUTH_SECRET,url=process.env.KING_DATABASE_URL,host=process.env.KING_DATABASE_EXPECTED_HOST;
  if(!secret||secret.length<32||!url||!host||!process.env.KING_ADMIN_EMAIL)throw new Error('Configure o acesso administrativo da King Burger.');
  const origins=[...kingAllowedHosts(kingHostConfig())].map(h=>`https://${h}`);
  if(!process.env.VERCEL)origins.push('http://127.0.0.1:5184','http://localhost:5184');
  return runtime.kingAdminAuth=createKingAuth(createKingPool(url,{host,database:'king_burguer'}),secret,{baseURL:process.env.KING_APP_URL,trustedOrigins:origins,secure:!!process.env.VERCEL});
}
export async function kingAdminSession(headers:Headers){
  const session=await getKingAuth().api.getSession({headers});
  if(!session||session.user.email.toLowerCase()!==process.env.KING_ADMIN_EMAIL?.toLowerCase()||!session.user.emailVerified)return null;
  return session;
}
