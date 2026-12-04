'use client';
import Image from 'next/image';
import {Pause,Play} from 'lucide-react';
import {useEffect,useRef,useState,type CSSProperties} from 'react';
import type {KingProduct} from '@/domain/king-cart';

// All six crops reference the same transparent photograph: one download and decode.
// Pixel ranges fall in transparent gaps; image edges are never painted or reconstructed.
const source={width:1086,height:1448,assembledHeight:840};
const layers=[
 {id:'brioche',from:0,to:405,y:0,lift:-380,angle:1.1},
 {id:'cebola-picles',from:405,to:590,y:250,lift:-230,angle:-1.2},
 {id:'bacon',from:590,to:754,y:315,lift:-110,angle:1.3},
 {id:'blend-cheddar-1',from:754,to:961,y:370,lift:0,angle:-.7},
 {id:'blend-cheddar-2',from:961,to:1180,y:485,lift:85,angle:.6},
 {id:'base',from:1180,to:1448,y:590,lift:180,angle:0},
];

export function KingBurgerLayers({product}:{product:KingProduct}){
 const element=useRef<HTMLDivElement>(null);
 const [running,setRunning]=useState(true);
 const [enabled,setEnabled]=useState(true);
 useEffect(()=>{
  let visible=true;
  const update=()=>setRunning(visible&&document.visibilityState==='visible');
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update();},{threshold:0});
  if(element.current)observer.observe(element.current);
  document.addEventListener('visibilitychange',update);
  update();
  return()=>{observer.disconnect();document.removeEventListener('visibilitychange',update);};
 },[]);
 const customPhoto=product.image!=='/king-burguer/produtos/king-duplo.png';
 return <div ref={element} className="kr-layer-stage" data-running={running&&enabled?'true':'false'}>
  {customPhoto?<Image className="kr-custom-product" src={product.image} alt={product.name} fill sizes="(max-width:760px) 100vw, 48vw" preload/>:
  <div className="kr-stack-motion" role="img" aria-label={`${product.name}: pão brioche, cheddar, duas carnes e bacon em camadas`}>{layers.map((layer,index)=><div key={layer.id} className="kr-slice" data-ingredient={layer.id} style={{top:`${layer.y/source.assembledHeight*100}%`,height:`${(layer.to-layer.from)/source.assembledHeight*100}%`,zIndex:layers.length-index,'--lift':`${layer.lift/source.width*100}cqw`,'--turn':`${layer.angle}deg`} as CSSProperties}>
   <div className="kr-slice-motion"><div className="kr-slice-window"><Image className="kr-slice-photo" src="/king-burguer/hero-royal/layers.webp" alt="" width={source.width} height={source.height} sizes="(max-width:760px) 115vw, (min-width:1800px) 820px, 48vw" preload={index===0} loading={index===0?undefined:'eager'} draggable={false} style={{transform:`translateY(-${layer.from/source.height*100}%)`}}/></div></div>
  </div>)}</div>}
  {!customPhoto&&<button type="button" className="kr-motion-toggle" onClick={()=>setEnabled(value=>!value)} aria-label={enabled?'Pausar animação dos ingredientes':'Animar ingredientes'} title={enabled?'Pausar animação':'Animar ingredientes'} aria-pressed={enabled}>{enabled?<Pause size={12}/>:<Play size={12}/>}</button>}
 </div>;
}
