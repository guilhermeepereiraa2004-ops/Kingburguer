'use client';
import {useContext,useEffect} from 'react';
import {KingEntranceReady} from './king-entrance-ready';

export function KingPWARegistration(){
  const ready=useContext(KingEntranceReady);
  useEffect(()=>{
    if(!window.isSecureContext||!('serviceWorker' in navigator))return;
    let stopped=false,timer:ReturnType<typeof setTimeout>|undefined,idle:number|undefined;
    async function register(){
      if(stopped)return;
      try{await navigator.serviceWorker.register('/king-storefront-sw.js',{scope:'/',updateViaCache:'none'});}catch{/* Installation remains available through the browser menu. */}
    }
    void Promise.resolve(ready).then(()=>{
      if(stopped)return;
      if('requestIdleCallback' in window)idle=window.requestIdleCallback(()=>void register(),{timeout:2500});
      else timer=setTimeout(()=>void register(),1000);
    });
    return()=>{stopped=true;clearTimeout(timer);if(idle!==undefined)window.cancelIdleCallback(idle);};
  },[ready]);
  return null;
}
