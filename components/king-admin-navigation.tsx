'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Bell, BellRing, BookOpen, ClipboardList, LayoutDashboard, MoreHorizontal, Settings2, TrendingUp, Users } from 'lucide-react';
import { BrandLogo } from './brand-logo';
import { KingDialog } from './king-dialog';
import '@/app/king-admin-navigation.css';
export const adminSections={mesas:{label:'Mesas e chamados',icon:Bell,description:'QR Codes permanentes e atendimento no salão.'},dashboard:{label:'Visão geral',icon:LayoutDashboard,description:'O movimento da King Burger, em um só lugar.'},pedidos:{label:'Pedidos',icon:ClipboardList,description:'Da chegada do pedido até a entrega.'},cardapio:{label:'Cardápio',icon:BookOpen,description:'Receitas, acompanhamentos e disponibilidade.'},financeiro:{label:'Financeiro',icon:TrendingUp,description:'Vendas concluídas e movimentações do caixa.'},clientes:{label:'Clientes',icon:Users,description:'Contatos e histórico completo dos pedidos.'},precos:{label:'Preços e entrega',icon:Settings2,description:'Preços individuais e taxa de entrega.'},notificacoes:{label:'Notificações',icon:Bell,description:'Sineta e avisos de pedidos nos seus aparelhos.'}};
export type AdminSection=keyof typeof adminSections;
const groups:{label:string;ids:AdminSection[]}[]=[{label:'Visão geral',ids:['dashboard']},{label:'Operação',ids:['pedidos','mesas','cardapio']},{label:'Gestão',ids:['financeiro','clientes','precos','notificacoes']}];
const shortcuts:AdminSection[]=['dashboard','pedidos','mesas','financeiro'];
export function KingAdminNavigation({active,pendingOrders,waitingTables,connected,onNavigate}:{active:AdminSection;pendingOrders:number;waitingTables:number;connected:boolean;onNavigate:(section:AdminSection)=>void}) {
 const [more,setMore]=useState(false);
 useEffect(()=>{const desktop=matchMedia('(min-width:901px)');const close=()=>{if(desktop.matches)setMore(false);};desktop.addEventListener('change',close);return()=>desktop.removeEventListener('change',close);},[]);
 function link(id:AdminSection,compact=false){
  const {label,icon}=adminSections[id],calling=id==='mesas'&&waitingTables>0,Icon=calling?BellRing:icon;
  const count=id==='pedidos'?pendingOrders:id==='mesas'?waitingTables:0;
  const countLabel=id==='mesas'?`${count} ${count===1?'mesa aguardando':'mesas aguardando'} atendimento`:`${count} ${count===1?'pedido em andamento':'pedidos em andamento'}`;
  return <button key={id} type="button" data-section={id} className={calling?'is-calling':undefined} aria-current={active===id?'page':undefined} onClick={()=>{setMore(false);onNavigate(id);}}><Icon size={20}/><span>{compact&&id==='mesas'?'Mesas':label}</span>{count>0&&<b title={countLabel} aria-label={countLabel}>{count>99?'99+':count}</b>}</button>;
 }
 return <><aside className="ba-sidebar"><Link className="ba-brand" href="/" aria-label="King Burger, ver site"><BrandLogo/></Link><nav aria-label="Navegação do admin">{groups.map(group=><div className="ba-nav-group" key={group.label}><span className="ba-sidebar-label">{group.label}</span>{group.ids.map(id=>link(id))}</div>)}</nav><Link className="ba-store-link" href="/">Ver cardápio <ArrowUpRight size={16}/></Link><small>King Burger · gestão local</small></aside><nav className="ba-mobile-nav" aria-label="Atalhos do admin">{shortcuts.map(id=>link(id,true))}<button type="button" onClick={()=>setMore(true)} aria-haspopup="dialog" aria-expanded={more} aria-current={!shortcuts.includes(active)?'page':undefined}><MoreHorizontal size={20}/><span>Mais</span></button></nav>{more&&<KingDialog titleId="ba-more-title" label="Fechar navegação" className="bb-management-dialog ba-more-sheet" onClose={()=>setMore(false)}><h2 id="ba-more-title">Painel da King</h2><p className="ba-muted">{connected?'Atualizado ao vivo':'Aguardando conexão'}</p><nav aria-label="Todas as áreas do admin">{groups.map(group=><div className="ba-nav-group" key={group.label}><span className="ba-sidebar-label">{group.label}</span>{group.ids.map(id=>link(id))}</div>)}</nav><Link className="ba-store-link" href="/">Ver cardápio <ArrowUpRight size={16}/></Link></KingDialog>}</>;
}
