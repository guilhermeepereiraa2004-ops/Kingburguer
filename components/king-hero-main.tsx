'use client';
import {ArrowDown,ArrowRight} from 'lucide-react';
import {useId} from 'react';
import {KingReferenceArt,kingHeroPhoto,kingSceneLayers} from './king-reference-art';
export function KingHeroMain(){
 const photoId=useId();
 return <section className="ka-hero" aria-labelledby="kg-hero-title">
  <link rel="preload" as="image" href={kingHeroPhoto}/>
  <svg width="0" height="0" aria-hidden="true" style={{position:'absolute'}}><defs>
   <image id={photoId} href={kingHeroPhoto} width="1672" height="941"/>
  </defs></svg>
  <div className="ka-scene-bleed" aria-hidden="true"><div className="ka-scene-origin">
   {['left','right','top','bottom','floor-left','floor-right'].map(edge=>{
    const floor=edge.startsWith('floor-');
    const layer=floor?'ka-floor-edge':'ka-scene-edge';
    return <span key={edge} className={layer+' '+layer+'--'+edge.replace('floor-','')}
     style={{backgroundImage:`url(${kingSceneLayers}/${edge}.webp)`,backgroundSize:'100% 100%'}}/>;
   })}
  </div></div>
  <h1 className="ka-sr" id="kg-hero-title">Aqui na King Burguer, o rei é você.</h1>
  <div className="ka-desktop"><KingReferenceArt photoId={photoId}/>
   <div className="ka-royal-left" aria-hidden="true"><p className="ka-royal-eyebrow">AQUI NA KING BURGUER,</p><p className="ka-royal-title">O REI</p><div className="ka-royal-rule"/><p className="ka-royal-copy">A fome é sua.<br/>O capricho é nosso.</p></div>
   <div className="ka-royal-right" aria-hidden="true"><p className="ka-royal-title"><span>É</span><br/><strong>VOCÊ.</strong></p><p className="ka-royal-copy">Sabor de rei<br/>em cada mordida.</p></div>
   <div className="ka-desktop-action"><a className="ka-cta-hit" href="#cardapio"><span>Quero meu King</span><span className="ka-cta-arrow" aria-hidden="true"><ArrowRight/></span></a><a className="ka-explore-hit" href="#cardapio"><span>Explorar cardápio</span><ArrowDown aria-hidden="true"/></a></div>
  </div>
  <div className="ka-mobile">
   <p className="ka-mobile-title" aria-hidden="true"><span className="ka-mobile-intro">AQUI NA KING BURGUER,</span><strong>O REI</strong></p>
   <div className="ka-mobile-stage">
    <div className="ka-mobile-food"><KingReferenceArt photoId={photoId} foodOnly/></div>
   </div>
   <p className="ka-mobile-tagline" aria-hidden="true"><strong>É VOCÊ.</strong></p>
   <div className="ka-mobile-action"><a href="#cardapio"><span>Quero meu King</span><span className="ka-cta-arrow" aria-hidden="true"><ArrowRight/></span></a><a href="#cardapio"><span>Explorar cardápio</span><ArrowDown aria-hidden="true"/></a></div>
  </div>
 </section>;
}
