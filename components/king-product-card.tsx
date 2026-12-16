import { acceptsExtras } from '@/domain/king-extras';
import type {CSSProperties} from 'react';
import photoBackgrounds from '@/data/king-photo-backgrounds.json';
import { KingProductImage } from "./king-product-image";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import { kingMoney, kingProductLimit, type KingProduct } from "@/domain/king-cart";
export function KingProductCard({ product, quantity, onChange, onDetails, locked = false }: { product: KingProduct; quantity: number; locked?:boolean; onChange: (delta: number) => void; onDetails: () => void }) {
  const background=(photoBackgrounds as Record<string,string>)[product.image??''];
  return <article className={`br-product${quantity ? " has-selection" : ""}${product.priceOnRequest?" is-consult":""}`} data-product-kind={["Batatas","Petiscos"].includes(product.category) ? "side" : "burger"}>
    <button type="button" className="br-product-photo" style={background?{'--king-photo-background':background} as CSSProperties:undefined} aria-label={`Ver ingredientes de ${product.name}`} onClick={onDetails}>
      <span className="br-product-category">{product.category === "Batatas" ? "PRA ACOMPANHAR" : product.category === "Artesanais" ? "ARTESANAL" : product.category.toLocaleUpperCase("pt-BR")}</span>
      <KingProductImage product={product} width={1254} height={1254} quality={90} sizes="(max-width: 760px) 220px, (max-width: 1000px) 290px, (max-width: 1800px) 23vw, 420px" alt=""/>
      <span className="br-photo-more" aria-hidden="true"><ArrowUpRight size={19}/></span>
    </button>
    <div className="br-product-copy"><h3>{product.name}</h3><p>{product.ingredients}</p><div className="br-product-bottom"><strong>{product.priceOnRequest?"A consultar":kingMoney(product.price)}</strong>
      {acceptsExtras(product) && !product.priceOnRequest ? <button type="button" className="br-add" disabled={locked||quantity>=kingProductLimit(product)} onClick={onDetails} aria-label={`Adicionar ${product.name} ao pedido`}>{quantity>=kingProductLimit(product)?'Indisponível':'Adicionar'} <Plus size={17}/></button> : quantity ? <div className="br-quantity" role="group" aria-label={`Quantidade de ${product.name}`}><button type="button" aria-label={`Remover uma unidade de ${product.name}`} disabled={locked} onClick={() => onChange(-1)}><Minus size={16}/></button><output aria-label={`Quantidade de ${product.name}`}>{quantity}</output><button type="button" aria-label={`Adicionar uma unidade de ${product.name}`} disabled={locked || quantity >= kingProductLimit(product)} onClick={() => onChange(1)}><Plus size={16}/></button></div> : product.priceOnRequest?<button type="button" className="br-add" onClick={onDetails} aria-label={`Consultar valor de ${product.name}`}>Consultar valor <ArrowUpRight size={17}/></button>:<button type="button" className="br-add" disabled={locked || !kingProductLimit(product)} aria-label={`Adicionar ${product.name} ao pedido`} onClick={() => onChange(1)}>{product.priceOnRequest?'Consultar valor':kingProductLimit(product)?'Adicionar':'Indisponível'} <Plus size={17}/></button>}
    </div></div>
  </article>;
}

