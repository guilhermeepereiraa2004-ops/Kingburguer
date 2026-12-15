import {kingQueue} from '@/lib/king-queue';
import {deliverKingPush,recoverKingPush} from '@/lib/king-push-service';
export const runtime='nodejs';
export const maxDuration=120;
const callback=kingQueue.handleCallback(async(message:{eventId?:string;recover?:boolean})=>{
 if(message.recover===true){await recoverKingPush();return;}
 if(typeof message?.eventId!=='string'||!/^[a-f0-9-]{36}$/i.test(message.eventId))return;
 await deliverKingPush(message.eventId);
},{retry:(_error,metadata)=>({afterSeconds:Math.min(300,15*2**Math.min(metadata.deliveryCount,5))})});
export async function POST(request:Request){return callback(request);}
