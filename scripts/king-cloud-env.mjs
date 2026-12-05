import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {randomBytes} from 'node:crypto';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
process.loadEnvFile('.env.local');
const work=new URL('../../../work/deploy-guilhermee/',import.meta.url);
await mkdir(work,{recursive:true});
const cli=join(homedir(),'AppData/Roaming/npm/node_modules/vercel/dist/vc.js');
const scope='guilhermeep2004-9036s-projects',profile=fileURLToPath(new URL('vercel/',work));
const run=(args,input)=>{const result=spawnSync(process.execPath,[cli,...args,'--scope',scope,'--global-config',profile],{input,encoding:'utf8'});if(result.status!==0)throw new Error(`Vercel falhou: ${args.slice(0,3).join(' ')}`);return result.stdout;};
const user=JSON.parse(run(['whoami','--format','json']));
if(user.email!=='guilhermee.p2004@gmail.com'||user.team.id!=='team_Nc0ZGY5LzE0lSUncNH5rw4Wx')throw new Error('Conta incorreta.');
const store=JSON.parse(run(['api','/storage/stores/store_BAqB85g50cHAUssj','--raw']));
await writeFile(new URL('resource-metadata.json',work),JSON.stringify(store,null,2),{mode:0o600});
console.log('Metadados Neon:',Object.keys(store));
const resource=store.store??store;
console.log('Recurso:',JSON.stringify({id:resource.id,name:resource.name,owner:resource.ownerId,billingPlan:resource.billingPlan,plan:resource.billingPlanId,status:resource.status}));
const source=new URL(process.env.DATABASE_URL),test=new URL(source),production=new URL(source);production.pathname='/king_burguer';test.pathname='/king_burguer_test';
let secrets;try{secrets=JSON.parse(await readFile(new URL('secrets.json',work),'utf8'));}catch{secrets={production:randomBytes(48).toString('base64url'),preview:randomBytes(48).toString('base64url'),password:randomBytes(24).toString('base64url')};await writeFile(new URL('secrets.json',work),JSON.stringify(secrets),{flag:'wx',mode:0o600});}
const shared={KING_DATABASE_EXPECTED_HOST:source.hostname,KING_ADMIN_EMAIL:'guilhermee.p2004@gmail.com',KING_STORAGE:'neon',KING_REQUIRE_AUTH:'1'};
for(const target of ['production','preview']){
 const values={...shared,KING_DATABASE_URL:target==='production'?production.href:test.href,KING_DATABASE_NAME:target==='production'?'king_burguer':'king_burguer_test',KING_AUTH_SECRET:secrets[target]};
 for(const[key,value]of Object.entries(values)){run(['env','add',key,target,'--type',/URL|SECRET/.test(key)?'secret':'config','--yes','--force'],value);console.log(`Configurado ${target}: ${key}`);}
}
const local={...shared,KING_STORAGE:'local',KING_REQUIRE_AUTH:'0',KING_DATABASE_URL:production.href,KING_DATABASE_NAME:'king_burguer',KING_AUTH_SECRET:secrets.production};
let env=await readFile('.env.local','utf8');env+='\n# King Burger: dedicated resource, local mode remains local.\n'+Object.entries(local).map(([key,value])=>`${key}=${JSON.stringify(value)}`).join('\n')+'\n';await writeFile('.env.local',env,{mode:0o600});
await writeFile(new URL('admin-access.txt',work),`King Burger — acesso administrativo\nConta proprietária: guilhermee.p2004@gmail.com\nUsuário: guilhermee.p2004\nSenha: ${secrets.password}\n\nEndereço: /admin\nNão compartilhe este arquivo.\n`,{mode:0o600});
console.log('Variáveis configuradas; credenciais administrativas salvas em arquivo privado. Nenhum segredo exibido.');
