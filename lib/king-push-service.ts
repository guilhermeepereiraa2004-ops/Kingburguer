import 'server-only';
import { join } from 'node:path';
import * as webpush from 'web-push';
import { createKingNotifications,createKingNotificationService,type KingNotificationState } from './king-notifications';
import {createKingDocument} from './king-postgres-store';
import {getKingPool,kingUsesNeon} from './king-cloud';
import {kingQueue} from './king-queue';
import { kingLocalOrders } from './king-order-service';
import { KING_PUSH_TTL } from '@/domain/king-push';

const processState=globalThis as typeof globalThis&{kingNotifications?:ReturnType<typeof createKingNotifications>;kingPushRunning?:boolean;kingPushTimer?:ReturnType<typeof setInterval>};
const notificationOptions={
 generateKeys:()=>webpush.generateVAPIDKeys(),
 send:((target,payload,keys)=>webpush.sendNotification(target,JSON.stringify(payload),{TTL:86400,timeout:5000,vapidDetails:{subject:'https://www.instagram.com/kingburguer07/',publicKey:keys.publicKey,privateKey:keys.privateKey}})) as Parameters<typeof createKingNotifications>[1]['send'],
};
export const kingNotifications=processState.kingNotifications??=(kingUsesNeon()?createKingNotificationService(createKingDocument<KingNotificationState>(getKingPool(),'notifications'),notificationOptions):createKingNotifications(process.env.KING_DATA_DIR||join(process.cwd(),'.king-local'),notificationOptions));
/** Called only by the signed/private queue consumer on Vercel. */
export async function deliverKingPush(eventId:string){
 const event=(await kingLocalOrders.read()).pushEvents?.find(event=>event.id===eventId);
 if(!event)return;
 if(Date.now()-event.createdAt>KING_PUSH_TTL){await kingLocalOrders.settlePush(event.id,[],true);return;}
 const result=await kingNotifications.dispatch(event);await kingLocalOrders.settlePush(event.id,result.delivered,result.done);
 if(!result.done)throw new Error('Avisos pendentes; repetir entrega.');
}
/** Durable event queue in the same commit as the order. One dispatcher per local process. */
export async function flushKingPush(){
 if(processState.kingPushRunning)return;
 processState.kingPushRunning=true;
 try{
  const events=await kingLocalOrders.pendingPush();
  if(process.env.VERCEL){
   for(const event of events.slice(0,20))await kingQueue.send('king-push',{eventId:event.id},{idempotencyKey:event.id,retentionSeconds:86400});
   return;
  }
  for(const event of events){
   if(Date.now()-event.createdAt>KING_PUSH_TTL){await kingLocalOrders.settlePush(event.id,[],true);continue;}
   const result=await kingNotifications.dispatch(event);await kingLocalOrders.settlePush(event.id,result.delivered,result.done);
  }
 }catch{console.error('Não foi possível processar os avisos locais da King. A fila será retomada.');}
 finally{
  processState.kingPushRunning=false;
  if(!process.env.VERCEL&&!processState.kingPushTimer){processState.kingPushTimer=setInterval(()=>void flushKingPush(),30000);processState.kingPushTimer.unref();}
 }
}
