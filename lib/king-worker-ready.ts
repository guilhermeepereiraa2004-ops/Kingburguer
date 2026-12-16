/** Wait for this registration, never an unrelated worker controlling the page. */
export function kingWorkerReady(registration:ServiceWorkerRegistration,timeoutMs=20000):Promise<void>{
  if(registration.active?.state==='activated')return Promise.resolve();
  return new Promise((resolve,reject)=>{
    const watched=new Set<ServiceWorker>();
    function cleanup(){clearTimeout(timer);registration.removeEventListener('updatefound',check);for(const worker of watched)worker.removeEventListener('statechange',check);}
    function check(){
      for(const worker of [registration.installing,registration.waiting,registration.active]){
        if(worker&&!watched.has(worker)){watched.add(worker);worker.addEventListener('statechange',check);}
      }
      if(registration.active?.state==='activated'){cleanup();resolve();}
    }
    const timer=setTimeout(()=>{cleanup();reject(new Error('A preparação dos avisos demorou. Tente novamente.'));},timeoutMs);
    registration.addEventListener('updatefound',check);check();
  });
}
