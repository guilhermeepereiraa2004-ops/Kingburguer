'use client';
import {useId} from 'react';

export const kingHeroPhoto='/king-burguer/hero-royal/burger-crown-juicy-v4-2x.webp';
export const kingMobilePhoto='/king-burguer/hero-royal/burger-crown-v5-2400.webp';
export const kingMobileMedia='(max-width: 1024px)';
export const kingHeroSources=[
 '/king-burguer/hero-royal/burger-crown-v5-1672.webp 1672w',
 '/king-burguer/hero-royal/burger-crown-v5-2400.webp 2400w',
 kingHeroPhoto+' 3344w',
].join(', ');
export const kingHeroSizes='(max-width: 760px) and (orientation: portrait) and (min-height: 431px) 236vw, min(100vw, 178vh)';
export const kingSceneLayers='/king-burguer/hero-royal/layers-v1';
export const kingBunContact=kingSceneLayers+'/bun-contact.webp';

export const kingCrownBackdrop=kingSceneLayers+'/crown-backdrop.webp';
const bunRim='M633.3 304.2C674 274.2 729.3 258.2 806 258.8C883.3 258.2 987.3 276.8 1033.3 331.5';

export function KingReferenceArt({foodOnly=false}:{foodOnly?:boolean}){
 const id=useId().replace(/[^a-zA-Z0-9]/g,'');
 return <div className={`ka-art-shell${foodOnly?' ka-art-shell--food':''}`} data-photo="juicy-photo-v4-2x">
  <div className="ka-photo-plane" aria-hidden="true"><div className="ka-photo-fit">
   <picture><source media={kingMobileMedia} srcSet={kingMobilePhoto}/>
   {/* eslint-disable-next-line @next/next/no-img-element */}
   <img className="ka-photo-source" src={kingHeroPhoto} srcSet={kingHeroSources} sizes={kingHeroSizes}
    width="1672" height="941" alt="" decoding="async" fetchPriority="high"/>
   </picture>
  </div></div>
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
   <g mask={foodOnly?`url(#${id}scene-mask)`:undefined}>
    <image className="ka-crown-backdrop" href={kingCrownBackdrop} x="600" y="67.5" width="480" height="275" aria-hidden="true"/>
   </g>
  </svg>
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
   </defs>
   <g mask={foodOnly?`url(#${id}scene-mask)`:undefined}>
    <g className="ka-bun-contact" clipPath={`url(#${id}bun-top)`}>
     <g clipPath={`url(#${id}bun)`}>
      <image href={kingBunContact} x="500" y="220" width="670" height="200"/>
      <path className="ka-rim-shadow" d={bunRim} stroke={`url(#${id}rim-ink)`} strokeWidth="12" filter={`url(#${id}rim-soft)`} fill="none"/>
     </g>
    </g>
   </g>
  </svg>
 </div>;
}
