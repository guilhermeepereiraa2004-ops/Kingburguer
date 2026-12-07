'use client';
import {useContext,useEffect,useRef,useState} from 'react';
import {KingEntranceReady} from './king-entrance-ready';

const source='/king-burguer/hero-royal/vapor-fino-natural.mp4';

export function KingVaporVideo(){
 const layer=useRef<HTMLDivElement>(null),video=useRef<HTMLVideoElement>(null);
 const [visible,setVisible]=useState(false);
 const [requested,setRequested]=useState(false);
 const [ready,setReady]=useState(false),[failed,setFailed]=useState(false);
 const playing=visible&&!failed;
 const entranceReady=useContext(KingEntranceReady);
 useEffect(()=>{
  let intersects=false;
  const update=()=>{
   const inView=intersects&&document.visibilityState==='visible';
   if(inView)setRequested(true);
   setVisible(inView);
  };
  const observer=new IntersectionObserver(([entry])=>{intersects=entry.isIntersecting;update();});
  let mounted=true;
  void Promise.resolve(entranceReady).then(()=>{
   if(!mounted || !layer.current)return;
   observer.observe(layer.current);
   document.addEventListener('visibilitychange',update);
  });
  return()=>{mounted=false;observer.disconnect();document.removeEventListener('visibilitychange',update);};
 },[entranceReady]);
 useEffect(()=>{
  const media=video.current;if(!media)return;
  if(media.readyState>=2)setReady(true);
  let active=true;
  if(playing){void media.play().catch((error:DOMException)=>{if(active){media.dataset.playError=error.name;setFailed(true);}});}
  else media.pause();
  return()=>{active=false;media.pause();};
 },[playing]);
 return <div ref={layer} className="ka-vapor-layer" data-playing={playing?'true':'false'} data-ready={ready?'true':'false'} aria-hidden="true">
   <div className="ka-vapor-fit"><div className="ka-vapor-source">
    <video ref={video} className="ka-vapor-video" src={requested?source:undefined} muted loop playsInline preload="metadata" disablePictureInPicture tabIndex={-1} onLoadedData={()=>setReady(true)} onCanPlay={()=>setReady(true)} onPlaying={()=>setReady(true)} onError={()=>setFailed(true)}>
     Seu navegador não suporta este vídeo decorativo.
    </video>
   </div></div>
  </div>;
}
