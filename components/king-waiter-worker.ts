'use client';
/** Pages may be uncontrolled immediately after installation; use their registration. */
export function kingWaiterWorkerMessage(message:{type:'KING_RETRY_WAITER_ACKS'}|{type:'KING_WAITER_CONFIRMED';callId:string}){
 if(!('serviceWorker' in navigator))return;
 try{if(navigator.serviceWorker.controller){navigator.serviceWorker.controller.postMessage(message);return;}}catch{/* A replacement worker may be taking control. */}
 void navigator.serviceWorker.getRegistration('/admin').then(worker=>worker?.active?.postMessage(message)).catch(()=>{});
}
