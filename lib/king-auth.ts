import 'server-only';
import {getKingPool} from './king-cloud';
import {createKingAuth} from './king-auth-config';
import {readKingAdminSession} from './king-admin-session';
import {kingAllowedHosts,kingHostConfig} from './king-request-policy';
const runtime=globalThis as typeof globalThis&{kingAdminAuth?:ReturnType<typeof createKingAuth>};
export function getKingAuth(){
  if(runtime.kingAdminAuth)return runtime.kingAdminAuth;
  const secret=process.env.KING_AUTH_SECRET,url=process.env.KING_DATABASE_URL,host=process.env.KING_DATABASE_EXPECTED_HOST;
  if(!secret||secret.length<32||!url||!host||!process.env.KING_ADMIN_EMAIL)throw new Error('Configure o acesso administrativo da King Burger.');
  const origins=[...kingAllowedHosts(kingHostConfig())].map(h=>`https://${h}`);
  if(!process.env.VERCEL)origins.push('http://127.0.0.1:5190','http://127.0.0.1:5192','http://localhost:5190');
  return runtime.kingAdminAuth=createKingAuth(getKingPool(),secret,{baseURL:process.env.KING_APP_URL||undefined,trustedOrigins:origins,secure:!!process.env.VERCEL});
}
export async function kingAdminSession(headers:Headers){
  return (await readKingAdminSession(getKingAuth(),headers,process.env.KING_ADMIN_EMAIL)).session;
}
export function kingAdminAuthorization(headers:Headers){return readKingAdminSession(getKingAuth(),headers,process.env.KING_ADMIN_EMAIL,true);}
