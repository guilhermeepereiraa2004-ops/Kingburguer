import type {createKingAuth} from './king-auth-config';

/** Server pages only read; API responses must deliver renewed cookies too. */
export async function readKingAdminSession(auth:ReturnType<typeof createKingAuth>,headers:Headers,ownerEmail:string|undefined,refresh=false){
  const result=await auth.api.getSession({headers,query:{disableRefresh:!refresh},returnHeaders:true});
  const session=result.response;
  if(!session||!ownerEmail||session.user.email.toLowerCase()!==ownerEmail.toLowerCase()||!session.user.emailVerified)
    return {session:null,headers:new Headers()};
  return {session,headers:result.headers};
}

export function withKingSessionCookies(response:Response,sessionHeaders:Headers){
  const cookies=sessionHeaders.getSetCookie();
  if(!cookies.length)return response;
  const headers=new Headers(response.headers);
  for(const cookie of cookies)headers.append('Set-Cookie',cookie);
  headers.set('Cache-Control','no-store');
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
