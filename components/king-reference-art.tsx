'use client';
import {useId} from 'react';
import {KingVaporVideo} from './king-vapor-video';

export const kingHeroPhoto='/king-burguer/hero-royal/burger-crown-integrated-v2.webp';
export const kingHeroForeground='/king-burguer/hero-royal/burger-crown-foreground-matte-v1.webp';

export function KingReferenceArt({foodOnly=false}:{foodOnly?:boolean}){
 const id=useId().replace(/[^a-zA-Z0-9]/g,'');
 return <div className={`ka-art-shell${foodOnly?' ka-art-shell--food':''}`} data-motion="selected-video" data-photo="integrated-crown-v2">
  <svg className="ka-art" viewBox={foodOnly?'480 0 710 860':'0 0 1672 941'} fill="none" aria-hidden="true">
   {foodOnly&&<defs>
    <linearGradient id={`${id}scene-fade`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="860">
     <stop offset="0" stopColor="white" stopOpacity="0"/><stop offset=".08" stopColor="white"/>
     <stop offset=".9" stopColor="white"/><stop offset="1" stopColor="white" stopOpacity="0"/>
    </linearGradient>
    <mask id={`${id}scene-mask`} maskUnits="userSpaceOnUse" x="0" y="0" width="1672" height="941" style={{maskType:'alpha'}}>
     <rect width="1672" height="941" fill={`url(#${id}scene-fade)`}/>
    </mask>
   </defs>}
   <image href={kingHeroPhoto} width="1672" height="941" mask={foodOnly?`url(#${id}scene-mask)`:undefined}/>
  </svg>
  <KingVaporVideo/>
  <svg className="ka-art ka-foreground" viewBox={foodOnly?'480 0 710 860':'0 0 1672 941'} fill="none" aria-hidden="true">
   <defs>
    <filter id={`${id}foreground-alpha`}><feComponentTransfer><feFuncA type="linear" slope="1.02"/></feComponentTransfer></filter>
    <mask id={`${id}foreground-mask`} maskUnits="userSpaceOnUse" x="0" y="0" width="1672" height="941" style={{maskType:'alpha'}}>
     <image href={kingHeroForeground} width="1672" height="941" filter={`url(#${id}foreground-alpha)`}/>
    </mask>
   </defs>
   <g mask={foodOnly?`url(#${id}scene-mask)`:undefined}>
    {/* Use only the generated alpha; all visible food/crown pixels come from the original photo. */}
    <image href={kingHeroPhoto} width="1672" height="941" mask={`url(#${id}foreground-mask)`}/>
   </g>
  </svg>
 </div>;
}
