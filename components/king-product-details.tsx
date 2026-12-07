import { useState } from 'react';
import { acceptsExtras, burgerExtras } from '@/domain/king-extras';
import { KingProductImage } from "./king-product-image";
import { ArrowRight, ArrowUpRight, Check, Minus, Plus, ShoppingBag, Star } from "lucide-react";
import { KingDialog } from "./king-dialog";
import { kingMoney, type KingProduct } from "@/domain/king-cart";

type ProductDetailsProps = {
  product: KingProduct;
  quantity: number;
  limit: number;
  locked: boolean;
  storeOpen: boolean;
  onQuantity: (delta: number) => void;
  onAdd: (extras:string[]) => void;
  onClose: () => void;
};

export function KingProductDetails({ product, quantity, limit, locked, storeOpen, onQuantity, onAdd, onClose }: ProductDetailsProps) {
  const [extras,setExtras] = useState<string[]>([]);
  const extraCost = burgerExtras.reduce((sum,extra)=>extras.includes(extra.id)?sum+extra.price:sum,0);
  const isSide = ["Batatas","Bebidas","Outros","Petiscos","Drinks","Doses"].includes(product.category) || !!product.extraType;
  const isDrink = ["Bebidas","Drinks","Doses"].includes(product.category);
  const isBurger = ["Hambúrgueres","Artesanais","Clássicos","Combos"].includes(product.category);
  const ingredients = product.ingredients.replace(/\.\s*$/, "").split(/[,;]\s*|\s+e\s+/).map(ingredient => ingredient.trim()).filter(Boolean);
  const unavailable = limit === 0;
  const status = product.priceOnRequest ? "Valor a consultar. Fale com a King para confirmar o preço." : locked ? "Confirme o envio anterior na sacola para adicionar mais itens." : !storeOpen ? "A loja está fechada para novos pedidos." : unavailable ? "Quantidade indisponível para adicionar no momento." : null;

  return <KingDialog titleId="br-product-title" label="Fechar detalhes do produto" className="bb-product-details" onClose={onClose}>
    <div className="bb-detail-art">
      <div className="bb-detail-light" aria-hidden="true"/>
      <div className="bb-detail-atmosphere" aria-hidden="true"><i/><i/><i/><i/><i/></div>
      <div className="bb-detail-art-heading" aria-hidden="true"><span>KING BURGER</span><span>Sabor de respeito.</span></div>
      <span className="bb-detail-watermark" aria-hidden="true">{isDrink?"SEU BRINDE":isSide ? "CROCANTE" : "DEU FOME?"}</span>
      <div className="bb-detail-orbit" aria-hidden="true"/>
      <div className="bb-detail-photo">{!isDrink&&<div className="bb-detail-steam" aria-hidden="true"><i/><i/><i/></div>}<KingProductImage product={product} width={1254} height={1254} quality={90} sizes="(max-width: 700px) 95vw, 600px" alt={product.name} loading="eager"/></div>
      <div className="bb-detail-art-foot" aria-hidden="true"><span>{[0,1,2,3,4].map(star => <Star key={star} size={12} fill="currentColor"/>)}</span><span>{isDrink?"Para acompanhar seu momento.":isSide ? "A companhia perfeita." : "Capricho em cada camada."}<ArrowUpRight size={18}/></span></div>
    </div>
    <div className="bb-detail-info">
      <div className="bb-detail-story">
        <span className="bb-detail-category"><span aria-hidden="true"/>{product.category}</span>
        <h2 id="br-product-title">{product.name}</h2>
        <div className="bb-detail-price"><strong>{product.priceOnRequest?"A consultar":kingMoney(product.price)}</strong><span>{product.priceOnRequest?"Confirme com a loja":"por unidade"}</span></div>
        <section className="bb-detail-recipe" aria-labelledby="bb-detail-ingredients-title">
          <div className="bb-detail-recipe-heading"><h3 id="bb-detail-ingredients-title">{isBurger?"O que vem no seu burger":"Sobre este produto"}</h3><span aria-hidden="true"/></div>
          <ul className="bb-detail-ingredients" role="list" aria-label={isBurger?"Ingredientes":"Descrição do produto"}>{ingredients.map((ingredient, index) => <li key={`${index}-${ingredient}`}><span aria-hidden="true"><Check size={11} strokeWidth={2.5}/></span><span>{ingredient}</span></li>)}</ul>
        </section>
        {acceptsExtras(product) && <details className="bb-extra-picker"><summary>Escolher adicionais {extras.length>0 && <b>({extras.length})</b>}</summary>
          <fieldset><legend>Por hambúrguer</legend>{burgerExtras.map(extra=><label key={extra.id}>
            <input type="checkbox" checked={extras.includes(extra.id)} onChange={()=>setExtras(current=>current.includes(extra.id)?current.filter(id=>id!==extra.id):[...current,extra.id])}/>
            <span>{extra.name}</span><strong>{extra.price?kingMoney(extra.price):'Grátis'}</strong></label>)}</fieldset>
        </details>}
      </div>
      <div className="bb-detail-order">
        {status ? <p className="bb-detail-status" role="status">{status}</p> : null}
        {product.priceOnRequest?<a className="bb-detail-add bb-consult-price" href="https://www.instagram.com/kingburguer07/" target="_blank" rel="noopener noreferrer"><span>Consultar com a King</span><ArrowUpRight size={19}/></a>:<><div className="bb-detail-actions">
          <div className="bb-detail-quantity-wrap"><span>Quantidade</span>
          <div className="bb-detail-quantity" role="group" aria-label="Quantidade para adicionar">
            <button type="button" aria-label="Diminuir quantidade" disabled={locked || quantity <= 1} onClick={() => onQuantity(-1)}><Minus size={17}/></button>
            <output aria-live="polite">{quantity}</output>
            <button type="button" aria-label="Aumentar quantidade" disabled={locked || quantity >= limit} onClick={() => onQuantity(1)}><Plus size={17}/></button>
          </div>
          </div>
          <div className="bb-detail-total" id="bb-detail-total"><span>Total dos itens</span><strong aria-live="polite">{product.priceOnRequest?"A consultar":kingMoney((product.price + extraCost) * quantity)}</strong></div>
        </div>
        <button type="button" className="bb-detail-add" aria-describedby="bb-detail-total" disabled={locked || !storeOpen || unavailable} onClick={()=>onAdd(extras)}><ShoppingBag size={19} aria-hidden="true"/><span>Adicionar à sacola</span><span className="bb-detail-add-arrow" aria-hidden="true"><ArrowRight size={19}/></span></button></>}
      </div>
    </div>
  </KingDialog>;
}
