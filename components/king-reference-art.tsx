'use client';
import {useId, type CSSProperties} from 'react';
import {KingVaporVideo} from './king-vapor-video';

export const kingHeroPhoto='/king-burguer/hero-royal/burger-crown-juicy-v4-2x.webp';
export const kingHeroForeground='/king-burguer/hero-royal/burger-crown-juicy-matte-v4-2x.webp';

export const kingCrownBackdrop='/king-burguer/loader/crown-backdrop.webp';
const bunRim='M633.3 304.2C674 274.2 729.3 258.2 806 258.8C883.3 258.2 987.3 276.8 1033.3 331.5';

export function KingReferenceArt({foodOnly=false}:{foodOnly?:boolean}){
 const id=useId().replace(/[^a-zA-Z0-9]/g,'');
 return <div className={`ka-art-shell${foodOnly?' ka-art-shell--food':''}`} data-motion="selected-video" data-photo="juicy-photo-v4-2x">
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
   <g mask={foodOnly?`url(#${id}scene-mask)`:undefined}>
    <image className="ka-crown-backdrop" href={kingCrownBackdrop} x="600" y="67.5" width="480" height="275" aria-hidden="true"/>
   </g>
  </svg>
  <KingVaporVideo/>
  <svg className="ka-art ka-foreground" viewBox={foodOnly?'480 0 710 860':'0 0 1672 941'} fill="none" aria-hidden="true">
   <defs>
    <clipPath id={`${id}bun`} clipPathUnits="userSpaceOnUse">
     <path d={`${bunRim}L1080 350H1672V941H0V334H600Z`}/>
    </clipPath>
    <clipPath id={`${id}bun-top`}><rect x="500" y="220" width="670" height="200"/></clipPath>
    <linearGradient id={`${id}rim-ink`}>
     <stop stopColor="#391804" stopOpacity="0"/><stop offset=".13" stopColor="#391804"/>
     <stop offset=".88" stopColor="#391804"/><stop offset="1" stopColor="#391804" stopOpacity="0"/>
    </linearGradient>
    <filter id={`${id}rim-soft`} filterUnits="userSpaceOnUse" x="600" y="230" width="475" height="145">
     <feGaussianBlur stdDeviation="2.8"/>
    </filter>
    <filter id={`${id}foreground-alpha`}><feComponentTransfer><feFuncA type="linear" slope="1.02"/></feComponentTransfer></filter>
    <mask id={`${id}foreground-mask`} maskUnits="userSpaceOnUse" x="0" y="0" width="1672" height="941" style={{maskType:'alpha'}}>
     <image href={kingHeroForeground} width="1672" height="941" filter={`url(#${id}foreground-alpha)`}/>
    </mask>
   </defs>
   <g mask={foodOnly?`url(#${id}scene-mask)`:undefined}>
    {/* Use only the generated alpha; all visible food/crown pixels come from the original photo. */}
    <g className="ka-burger-foreground" style={{'--ka-bun-shape': `url(#${id}bun)`} as CSSProperties}>
     <image id={`${id}food`} href={kingHeroPhoto} width="1672" height="941" mask={`url(#${id}foreground-mask)`}/>
    </g>
    <g className="ka-bun-contact" clipPath={`url(#${id}bun-top)`}>
     <g clipPath={`url(#${id}bun)`}>
      <use href={`#${id}food`}/>
      <path className="ka-rim-shadow" d={bunRim} stroke={`url(#${id}rim-ink)`} filter={`url(#${id}rim-soft)`} fill="none"/>
     </g>
    </g>
   </g>
  </svg>
 </div>;
}
