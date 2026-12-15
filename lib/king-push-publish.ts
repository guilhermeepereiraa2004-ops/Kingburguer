import type {KingPushEvent} from '../domain/king-push.ts';
type Message={eventId:string}|{recover:true};
type Options={idempotencyKey:string;retentionSeconds:number;delaySeconds?:number};
type Dependencies={send:(message:Message,options:Options)=>Promise<unknown>;deliver:(id:string)=>Promise<void>;sleep?:(ms:number)=>Promise<void>;now?:()=>number};
/** A delayed, durable recovery message exists before publishing individual events. */
export async function publishKingPush(events:KingPushEvent[],dependencies:Dependencies){
 const {send,deliver,sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms)),now=Date.now}=dependencies;
 async function retry(message:Message,options:Options){
  for(let attempt=0;attempt<3;attempt++){
   try{await send(message,options);return true;}catch{if(attempt<2)await sleep(200*4**attempt);}
  }
  return false;
 }
 if(!events.length)return {recoveryScheduled:false,pending:0};
 const recoveryScheduled=await retry({recover:true},{idempotencyKey:'recovery:'+Math.floor(now()/30000),delaySeconds:30,retentionSeconds:86400});
 let pending=0;
 for(const event of events){
  if(await retry({eventId:event.id},{idempotencyKey:event.id,retentionSeconds:86400}))continue;
  // If the broker is unavailable, the existing provider delivery path still works.
  try{await deliver(event.id);}catch{pending++;}
 }
 return {recoveryScheduled,pending};
}
