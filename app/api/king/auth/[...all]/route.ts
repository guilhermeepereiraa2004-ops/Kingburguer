import {toNextJsHandler} from 'better-auth/next-js';
import {getKingAuth} from '@/lib/king-auth';
import {kingRequestPolicy} from '@/lib/king-request-policy';
export const runtime='nodejs';
export const dynamic='force-dynamic';
async function handle(request:Request){
 const policy=kingRequestPolicy(request);
 if(!policy.allowed)return Response.json({error:'Origem não permitida.'},{status:403});
 if(!process.env.VERCEL&&process.env.KING_REQUIRE_AUTH!=='1')return Response.json({error:'Login não necessário no modo local.'},{status:404});
 const handlers=toNextJsHandler(getKingAuth());
 return request.method==='GET'?handlers.GET(request):handlers.POST(request);
}
export const GET=handle;
export const POST=handle;
