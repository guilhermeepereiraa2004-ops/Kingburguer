import Image from 'next/image';
import { ArrowUpRight, MapPin } from 'lucide-react';
import '@/app/king-about.css';

const scenes = [
  { id: 'king-duplo', name: 'King Duplo', number: '01', title: 'CAPRICHO', caption: 'Em cada camada.' },
  { id: 'king-bacon', name: 'King Bacon', number: '02', title: 'SABOR', caption: 'Do primeiro olhar à última mordida.' },
  { id: 'king-classico', name: 'King Clássico', number: '03', title: 'ENCONTRO', caption: 'Seu lugar é aqui.' },
];

export function KingAbout() {
  return <section id="sobre" className="kg-about-cinema" aria-labelledby="kg-about-title">
    <div className="kac-inner">
      <div className="kac-header">
        <p className="kac-eyebrow">MUITO PRAZER, SOMOS A KING.</p>
        <Image className="kac-logo" src="/king-burguer/hero-royal/logo-transparent.webp" alt="King Burger Petiscaria" width={1328} height={1174} sizes="(max-width:760px) 70px, 88px"/>
        <span className="kac-eyebrow">URUÇUCA · BAHIA</span>
      </div>
      <div className="kac-heading">
        <h2 id="kg-about-title">Tem encontro que <br/><em>já começa com sabor.</em></h2>
        <p>Burger caprichado. Boa companhia. <br/>A King é o ponto onde os dois se encontram.</p>
      </div>
      <div className="kac-scenes">
        {scenes.map(scene => <figure className="kac-scene" key={scene.id}>
          <Image src={`/king-burguer/produtos/${scene.id}-juicy-v2-lossless.webp`} alt={scene.name} width={1254} height={1254} quality={90} sizes="(max-width:760px) calc(100vw - 46px), (max-width:1440px) 30vw, 430px"/>
          <figcaption><span aria-hidden="true">{scene.number}</span><strong>{scene.title}</strong><small>{scene.caption}</small></figcaption>
        </figure>)}
      </div>
      <div className="kac-contact" id="contato">
        <p><MapPin size={17} aria-hidden="true"/><span>Rua Rui Barbosa, Centro · Uruçuca, BA</span></p>
        <a href="https://www.instagram.com/kingburguer07/" target="_blank" rel="noopener noreferrer" aria-label="Acompanhe a King no Instagram">Acompanhe a King <ArrowUpRight size={18} aria-hidden="true"/></a>
      </div>
    </div>
  </section>;
}
