export type KingHostConfig = { vercel?: string; productionHost?: string; deploymentHost?: string; appURL?: string; authRequired?: string };
export function kingHostConfig():KingHostConfig{return {vercel:process.env.VERCEL,productionHost:process.env.VERCEL_PROJECT_PRODUCTION_URL,deploymentHost:process.env.VERCEL_URL,appURL:process.env.KING_APP_URL,authRequired:process.env.KING_REQUIRE_AUTH};}
export function kingAllowedHosts(config:KingHostConfig){
  const hosts=new Set<string>();
  for(const value of [config.productionHost,config.deploymentHost,config.appURL]){
    if(!value)continue;
    try{const url=new URL(value.includes('://')?value:`https://${value}`);if(url.protocol==='https:')hosts.add(url.host.toLowerCase());}catch{}
  }
  return hosts;
}
export function kingRequestPolicy(request:Request,config=kingHostConfig()){
  const host=(request.headers.get('host')??'').toLowerCase(),url=new URL(request.url);
  const local=!config.vercel&&/^(?:localhost|127\.0\.0\.1)(?::\d+)?$/.test(host);
  if(!local&&!kingAllowedHosts(config).has(host))return {allowed:false,local:false,admin:false};
  if(request.headers.get('sec-fetch-site')==='cross-site')return {allowed:false,local,admin:false};
  const origin=request.headers.get('origin');
  if(origin){try{const source=new URL(origin);if(source.host.toLowerCase()!==host||(!local&&source.protocol!=='https:'))return {allowed:false,local,admin:false};}catch{return {allowed:false,local,admin:false};}}
  const tableRoute=/^\/api\/king\/tables\/[a-f0-9]{64}$/.test(url.pathname)&&['GET','POST'].includes(request.method);
  const publicRoute=tableRoute||(request.method==='GET'&&(['/api/catalog','/api/king/settings'].includes(url.pathname)||/^\/api\/king\/tracking\/[a-f0-9]{64}$/.test(url.pathname)))||(request.method==='POST'&&url.pathname==='/api/king/orders');
  return {allowed:true,local:local&&config.authRequired!=='1',admin:!publicRoute};
}
