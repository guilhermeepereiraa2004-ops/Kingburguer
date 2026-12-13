import { KingOrderError } from './king-checkout.ts';
export type KingPushTarget={endpoint:string;keys:{p256dh:string;auth:string}};
export type KingPushDevice={id:string;label:string;updatedAt:number};
export type KingPushEvent={kind?:'waiter'|'waiter-ack';callId?:string;id:string;code:string;createdAt:number;delivered:string[];attempts:number;nextAttemptAt:number};
export const KING_PUSH_TTL=24*60*60*1000;
export function pushDeviceName(value:unknown){
 if(typeof value!=='string'||!value.trim()||value.trim().length>60||/[\u0000-\u001f\u007f]/.test(value))throw new KingOrderError('Use um nome de aparelho entre 1 e 60 caracteres.');
 return value.trim();
}
export function pushDeviceLabel(agent:string){
 const browser=/SamsungBrowser/.test(agent)?'Samsung':/OPR\//.test(agent)?'Opera':/Edg/.test(agent)?'Edge':/Chrome|CriOS/.test(agent)?'Chrome':/Firefox|FxiOS/.test(agent)?'Firefox':/Safari/.test(agent)?'Safari':'Navegador';
 const system=/iPhone/.test(agent)?'iPhone':/iPad/.test(agent)?'iPad':/Android/.test(agent)?'Android':/Windows/.test(agent)?'Windows':/Mac/.test(agent)?'Mac':/Linux/.test(agent)?'Linux':'aparelho';
 return `${browser} · ${system}`;
}
export function validateKingPushTarget(input:unknown):KingPushTarget{
 if(!input||typeof input!=='object')throw new KingOrderError('Inscrição de notificações inválida.');
 const value=input as Partial<KingPushTarget>;
 if(typeof value.endpoint!=='string'||value.endpoint.length>4096||!value.keys||!/^[A-Za-z0-9_-]{87}$/.test(value.keys.p256dh)||!/^[A-Za-z0-9_-]{22}$/.test(value.keys.auth))throw new KingOrderError('Inscrição de notificações inválida.');
 let url:URL;try{url=new URL(value.endpoint);}catch{throw new KingOrderError('Endereço de notificações inválido.');}
 const trusted=['fcm.googleapis.com','updates.push.services.mozilla.com','web.push.apple.com'].includes(url.hostname)||url.hostname.endsWith('.notify.windows.com');
 if(!trusted||url.protocol!=='https:'||url.username||url.password||url.hash||url.port)throw new KingOrderError('Provedor de notificações não permitido.');
 return {endpoint:value.endpoint,keys:{p256dh:value.keys.p256dh,auth:value.keys.auth}};
}
