"use client";

import Image from "next/image";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { kingMoney, type KingProduct } from "@/domain/king-cart";
import { KingHeroSmoke } from "./king-hero-smoke";
import { useKingHeroViewport } from "./use-king-hero-viewport";

export function KingHero({ product, onFilter, onDetails }: { product: KingProduct; onFilter: (category: string) => void; onDetails: () => void }) {
  const { heroRef, compositionRef } = useKingHeroViewport();
  return <section ref={heroRef} className="bb-hero bb-hero--cinematic" aria-labelledby="br-hero-title">
    <div className="bb-cinema-light" aria-hidden="true"/>
    <div className="bb-cinema-viewport">
    <div ref={compositionRef} className="container bb-cinema-inner">
      <div className="bb-cinema-copy">
        <h1 id="br-hero-title" tabIndex={-1}><span className="bb-cinema-title-line">DEU FOME?</span>{" "}<span className="bb-cinema-title-ending"><span>DEU</span> <span className="bb-cinema-title-gold">KING.</span></span></h1>
        <p className="bb-cinema-description">Do clássico ao duplo.<br className="bb-cinema-mobile-break"/> Capricho em cada camada.</p>
        <a href="#cardapio" className="bb-cinema-cta" onClick={() => onFilter("Todos")}>Escolher meu burger <ArrowRight size={24} aria-hidden="true"/></a>
        <a className="bb-cinema-secondary" href="#cardapio" onClick={() => onFilter("Artesanais")}>Explorar artesanais <ArrowUpRight size={15} aria-hidden="true"/></a>
      </div>
      <div className="bb-cinema-product">
        <div className="bb-cinema-stage">
          <div className="bb-cinema-floor" aria-hidden="true"/>
          <KingHeroSmoke/>
          <div className="bb-hero-photo"><Image src={product.image} width={1254} height={1254} sizes="(min-width:600px) and (max-width:760px) and (orientation:landscape) 54vw, (max-width:760px) 96vw, (max-width:1100px) 54vw, 760px" alt="Rio de Janeiro Duplo com dois blends, queijo, calabresa, bacon, presunto, ovo e salada" preload/></div>
        </div>
        <button type="button" className="bb-cinema-feature" onClick={onDetails} aria-label="Conhecer este burger"><span>{product.name}</span><strong><small>R$</small> {kingMoney(product.price).replace("R$", "").trim()}</strong><ArrowUpRight size={19} aria-hidden="true"/></button>
      </div>
      <div className="bb-cinema-footer"><span>O KING EM CADA MORDIDA.</span><div><a href="#cardapio">Conheça o cardápio <ArrowDown size={14} aria-hidden="true"/></a></div></div>
    </div>
    </div>
  </section>;
}

const choices = [
  { name: "Clássicos", caption: "OS DE SEMPRE. COM CAPRICHO.", image: "x-bacon" },
  { name: "Artesanais", caption: "CAMADAS DE PERSONALIDADE.", image: "alagoas-duplo" },
  { name: "Batatas", caption: "BOA COMPANHIA PRO SEU BURGER.", image: "batata-media-cheddar-bacon" },
];

export function KingCategories({ products, onFilter }: { products: readonly KingProduct[]; onFilter: (category: string) => void }) {
  return <nav className="container bb-category-doors" aria-label="Explore as categorias">{choices.map(({ name, caption, image }, index) => <a href="#cardapio" key={name} onClick={() => onFilter(name)}><div><span className="bb-category-index">0{index + 1} / {String(products.filter(product => product.category === name).length).padStart(2, "0")} OPÇÕES</span><h2>{name}</h2><small>{caption}</small></div><Image src={`/king-burguer/produtos/${image}.png`} width={1254} height={1254} sizes="140px" alt=""/><ArrowUpRight size={21} aria-hidden="true"/></a>)}</nav>;
}
