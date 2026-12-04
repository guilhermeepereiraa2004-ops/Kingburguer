"use client";
import { useEffect, useState } from "react";
import Image from 'next/image';
import { ArrowRight, ArrowUpRight, Check, Crown, GlassWater, Search, ShoppingBag, X } from "lucide-react";
import { BrandLogo } from "./brand-logo";
import type { IntroFont } from "./intro-fonts";
import { KingProductCard } from "./king-product-card";
import { KingProductDetails } from "./king-product-details";
import { KingBag } from "./king-bag";
import { kingCartLines, kingMoney, kingProductLimit, kingRemaining, changeKingQuantity, type KingCart, type KingProduct } from "@/domain/king-cart";
import menu from "@/data/king-menu.json";
import { emptyCheckout, type KingOrder } from "@/domain/king-checkout";
import { createKingSubmission, type OrderDraft } from '@/domain/king-submission';
import "@/app/storefront.css";
import "@/app/king-burguer.css";
import "@/app/king-identity.css";
import "@/app/king-hero-polish.css";
import "@/app/king-hero-cinematic.css";
import "@/app/king-navbar.css";
import "@/app/king-menu-refinement.css";
import "@/app/king-wide.css";
import { KingHeroMain } from "./king-hero-main";
import "@/app/king-theme.css";
import "@/app/king-product-details.css";
import "@/app/king-royal-hero.css";
import "@/app/king-exact-hero.css";
import "@/app/king-flavor-ribbon.css";


const searchable = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function KingStorefront({ introPreview = false, introFont = "anton" }: { introPreview?: boolean; introFont?: IntroFont }) {
  const [products,setProducts] = useState<KingProduct[]>(menu), [storeOpen,setStoreOpen] = useState(true);
  const categories = ['Todos', ...new Set(products.map(p => p.category))];
  useEffect(() => { const controller = new AbortController(); let pending = false;
    async function refresh() { if(pending)return;pending=true;try { const response=await fetch('/api/catalog',{cache:'no-store',signal:controller.signal}); if(!response.ok)return;const data=await response.json() as {products:KingProduct[];orderingEnabled:boolean}; if(!controller.signal.aborted){setProducts(data.products);setStoreOpen(data.orderingEnabled);} } catch {} finally { pending=false; } }
    void refresh();const timer=setInterval(()=>void refresh(),5000);const focus=()=>void refresh();window.addEventListener('focus',focus);return()=>{controller.abort();clearInterval(timer);window.removeEventListener('focus',focus);};
  },[]);
  const [category, setCategory] = useState("Todos"), [search, setSearch] = useState("");
  const [cart, setCart] = useState<KingCart>({}), [notes, setNotes] = useState("");
  const [checkout, setCheckout] = useState(emptyCheckout);
  const [bagOpen, setBagOpen] = useState(false), [selectedId, setSelectedId] = useState<string | null>(null);
  const [desiredDetailsQuantity, setDetailsQuantity] = useState(1), [announcement, setAnnouncement] = useState("");
  const [submission]=useState(()=>createKingSubmission<OrderDraft,KingOrder>()),[orderPending,setOrderPending]=useState(false);
  const selected=products.find(product=>product.id===selectedId)??null;
  const detailsLimit=selected?kingRemaining(selected,cart[selected.id]??0):0;
  const detailsQuantity=Math.min(desiredDetailsQuantity,detailsLimit);
  useEffect(() => { if (!announcement) return; const timer = window.setTimeout(() => setAnnouncement(""), 2800); return () => window.clearTimeout(timer); }, [announcement]);
  const lines = kingCartLines(cart, products), count = lines.reduce((sum, line) => sum + line.quantity, 0), subtotal = lines.reduce((sum, line) => sum + line.total, 0);
  const visible = products.filter(product => (category === "Todos" || product.category === category) && searchable(`${product.name} ${product.ingredients}`).includes(searchable(search.trim())));
  function change(id: string, delta: number) {
    if(submission.pending){setAnnouncement('Confirme o envio anterior na sacola antes de alterar os itens.');return;}
    const product=products.find(p=>p.id===id);if(!product)return;
    if(delta>0&&(!storeOpen||kingProductLimit(product)===0)){setAnnouncement(storeOpen?'Produto indisponível no momento.':'A loja está fechada para novos pedidos.');return;}
    if(delta>0&&delta>kingRemaining(product,cart[id]??0)){setAnnouncement('A quantidade disponível mudou. Confira o limite do produto.');return;}
    setCart(current=>changeKingQuantity(current,id,delta));if(delta>0)setAnnouncement(`${product.name} adicionado ao pedido.`);
  }
  function filter(next: string) { setCategory(next); setSearch(""); }
  function showDetails(product: KingProduct) { setSelectedId(product.id); setDetailsQuantity(1); }
  return <div className="storefront king-storefront kg-site kg-site--royal kg-site--exact">
    <a className="br-skip" href="#cardapio">Pular para o cardápio</a>
    <header className="kg-header"><div className="kg-container kg-header-inner"><a href="#inicio" className="kg-brand" aria-label="King Burger, início"><Image className="king-logo" src="/king-burguer/hero-royal/logo-transparent.webp" alt="" width={1328} height={1174} sizes="(max-width:760px) 80px, 190px" preload/></a><nav aria-label="Navegação principal"><a href="#cardapio" onClick={()=>filter('Todos')}>Cardápio</a><a href="#sobre">A King</a><a href="#contato">Contato</a></nav><button type="button" className="kg-bag" data-count={count} aria-label={`Ver seu pedido, ${count} ${count===1?'item':'itens'}`} onClick={()=>setBagOpen(true)}><ShoppingBag size={19}/><span>Meu pedido</span><b>{count}</b></button></div></header>
    <main id="inicio">
      <KingHeroMain/>
      <div className="kg-flavor-ribbon" aria-hidden="true"><div className="kg-flavor-ribbon-inner"><span className="kg-ribbon-solid">BURGER DE RESPEITO</span><Crown strokeWidth={1.6}/><span className="kg-ribbon-outline">SABOR QUE REINA</span><span className="kg-ribbon-star">✦</span></div></div>
      <section id="cardapio" className="kg-menu" aria-labelledby="kg-menu-title"><div className="kg-container">
        <div className="kg-menu-heading"><div><span className="kg-eyebrow">A FOME ESCOLHE. A KING CAPRICHA.</span><h2 id="kg-menu-title">Pode vir com fome.<br/><em>Tem King pra você.</em></h2></div><p>Do primeiro olhar à última mordida.<br/>Escolha seu favorito e deixe com a gente.</p></div>
        <p className="kg-demo-note">Cardápio de demonstração · nomes, receitas e valores ilustrativos.</p>
        {!storeOpen&&<p className="bb-store-closed" role="status">A loja está fechada para novos pedidos no momento. Você pode continuar conhecendo o cardápio.</p>}
        <div className="kg-menu-toolbar"><div className="kg-filters" role="group" aria-label="Filtrar cardápio">{categories.map(name=><button type="button" key={name} aria-pressed={category===name} onClick={()=>setCategory(name)}>{name}<small>{name==='Todos'?products.length:products.filter(p=>p.category===name).length}</small></button>)}</div><div className="br-search"><Search size={18} aria-hidden="true"/><label className="br-sr-only" htmlFor="br-product-search">Buscar no cardápio</label><input id="br-product-search" type="search" placeholder="Qual é a sua vontade?" value={search} onChange={event=>setSearch(event.target.value)}/>{search&&<button type="button" aria-label="Limpar busca" onClick={()=>setSearch('')}><X size={17}/></button>}</div></div>
        <p className="kg-results" role="status">{visible.length} {visible.length===1?'opção para sua fome':'opções para sua fome'}</p>
        {visible.length?<div className="br-product-grid">{visible.map(product=><KingProductCard key={product.id} product={product} locked={orderPending||!storeOpen} quantity={cart[product.id]||0} onChange={delta=>change(product.id,delta)} onDetails={()=>showDetails(product)}/>)}</div>:<div className="br-no-results"><Search size={33}/><h3>Ainda não encontramos esse sabor.</h3><p>Tente outro nome ou ingrediente.</p><button type="button" className="kg-primary" onClick={()=>filter('Todos')}>Ver todo o cardápio <ArrowRight size={18}/></button></div>}
        <p className="kg-photo-note">Fotos ilustrativas geradas para esta versão de desenvolvimento.</p>
      </div></section>
      <section id="sobre" className="kg-about"><div className="kg-container kg-about-inner"><div className="kg-about-brand"><BrandLogo decorative/><span>DE URUÇUCA.<br/><strong>COM MUITO SABOR.</strong></span></div><div id="contato"><span className="kg-eyebrow">MUITO PRAZER, SOMOS A KING.</span><h2>Seu ponto de encontro.<br/><em>Sua próxima mordida.</em></h2><p>Na King Burger Petiscaria, a boa companhia encontra um burger caprichado. Conheça a casa e acompanhe as novidades.</p><a href="https://www.instagram.com/kingburguer07/" target="_blank" rel="noopener noreferrer">@kingburguer07 <ArrowUpRight size={17}/></a><small>Rua Rui Barbosa, Centro · Uruçuca, BA</small></div></div></section>
    </main>
    <footer className="kg-footer"><div className="kg-container"><span>© {new Date().getFullYear()} King Burger Petiscaria.</span><nav aria-label="Links do rodapé"><a href="#cardapio">Voltar ao cardápio <ArrowUpRight size={14}/></a><a href="/admin">Admin <ArrowUpRight size={14}/></a></nav></div></footer>
    {count ? <button type="button" className="br-floating-bag" onClick={() => setBagOpen(true)} aria-label={`Abrir seu pedido com ${count} itens, subtotal ${kingMoney(subtotal)}`}><span className="br-floating-icon"><ShoppingBag size={23}/><b>{count}</b></span><span>Seu pedido<strong>{kingMoney(subtotal)}</strong></span><ArrowRight size={21}/></button> : null}
    <div className={`br-toast${announcement ? " is-visible" : ""}`} role="status" aria-live="polite">{announcement ? <><Check size={17}/>{announcement}</> : null}</div>
    {selected ? <KingProductDetails product={selected} quantity={detailsQuantity} limit={detailsLimit} locked={orderPending} storeOpen={storeOpen} onQuantity={delta => setDetailsQuantity(value => value + delta)} onClose={() => setSelectedId(null)} onAdd={() => { change(selected.id, detailsQuantity); setSelectedId(null); }}/> : null}
    {bagOpen ? <KingBag submission={submission} onPending={setOrderPending} storeOpen={storeOpen} lines={lines} notes={notes} onNotes={setNotes} checkout={checkout} onCheckout={setCheckout} onPlaced={() => { setCart({}); setNotes(""); setCheckout(value => ({ ...value, needsChange: "", cashAmount: "" })); }} onChange={change} onRemove={id => setCart(current => { const next = { ...current }; delete next[id]; return next; })} onClose={() => setBagOpen(false)}/> : null}
  </div>;
}




