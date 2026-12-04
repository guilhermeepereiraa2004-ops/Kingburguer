'use client';
import {ArrowDown,ArrowRight} from 'lucide-react';
import {KingReferenceArt,kingHeroPhoto,kingHeroForeground} from './king-reference-art';
export function KingHeroMain(){
 return <section className="ka-hero" aria-labelledby="kg-hero-title">
  <link rel="preload" as="image" href={kingHeroPhoto}/>
  <link rel="preload" as="image" href={kingHeroForeground}/>
  <div className="ka-scene-bleed" aria-hidden="true"><div className="ka-scene-origin">
   <svg className="ka-scene-edge ka-scene-edge--left" viewBox="0 0 48 941" preserveAspectRatio="none"><image href={kingHeroPhoto} width="1672" height="941"/></svg>
   <svg className="ka-scene-edge ka-scene-edge--right" viewBox="1624 0 48 941" preserveAspectRatio="none"><image href={kingHeroPhoto} width="1672" height="941"/></svg>
   <svg className="ka-scene-edge ka-scene-edge--top" viewBox="0 0 1672 8" preserveAspectRatio="none"><image href={kingHeroPhoto} width="1672" height="941"/></svg>
   <svg className="ka-scene-edge ka-scene-edge--bottom" viewBox="0 933 1672 8" preserveAspectRatio="none"><image href={kingHeroPhoto} width="1672" height="941"/></svg>
   <svg className="ka-floor-edge ka-floor-edge--left" viewBox="0 720 400 145" preserveAspectRatio="none"><image href={kingHeroPhoto} width="1672" height="941"/></svg>
   <svg className="ka-floor-edge ka-floor-edge--right" viewBox="1272 720 400 145" preserveAspectRatio="none"><image href={kingHeroPhoto} width="1672" height="941"/></svg>
  </div></div>
  <h1 className="ka-sr" id="kg-hero-title">Aqui na King Burguer, o rei é você.</h1>
  <div className="ka-desktop"><KingReferenceArt/>
   <div className="ka-royal-left" aria-hidden="true"><p className="ka-royal-eyebrow">AQUI NA KING BURGUER,</p><p className="ka-royal-title">O REI</p><div className="ka-royal-rule"/><p className="ka-royal-copy">A fome é sua.<br/>O capricho é nosso.</p></div>
   <div className="ka-royal-right" aria-hidden="true"><p className="ka-royal-title"><span>É</span><br/><strong>VOCÊ.</strong></p><p className="ka-royal-copy">Sabor de rei<br/>em cada mordida.</p></div>
   <div className="ka-desktop-action"><a className="ka-cta-hit" href="#cardapio"><span>Quero meu King</span><span className="ka-cta-arrow" aria-hidden="true"><ArrowRight/></span></a><a className="ka-explore-hit" href="#cardapio"><span>Explorar cardápio</span><ArrowDown aria-hidden="true"/></a></div>
  </div>
  <div className="ka-mobile">
   <p className="ka-mobile-title" aria-hidden="true"><span className="ka-mobile-intro">AQUI NA KING BURGUER,</span><strong>O REI</strong></p>
   <div className="ka-mobile-stage">
    <div className="ka-mobile-food"><KingReferenceArt foodOnly/></div>
   </div>
   <p className="ka-mobile-tagline" aria-hidden="true"><strong>É VOCÊ.</strong></p>
   <div className="ka-mobile-action"><a href="#cardapio"><span>Quero meu King</span><span className="ka-cta-arrow" aria-hidden="true"><ArrowRight/></span></a><a href="#cardapio"><span>Explorar cardápio</span><ArrowDown aria-hidden="true"/></a></div>
  </div>
 </section>;
}
