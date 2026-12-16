'use client';
import { useState } from 'react';
import { Banknote, CreditCard, QrCode } from 'lucide-react';
import { kingMoney } from '@/domain/king-cart';
import { paymentReport } from '@/domain/king-payments';
import type { KingDashboard } from '@/domain/king-admin';

export function KingPaymentReport({data,period:fixedPeriod}:{data:KingDashboard;period?:string}) {
  const [selected,setSelected]=useState('month'),period=fixedPeriod??selected,report=paymentReport(data,period);
  const description=(groups:typeof report.most)=>groups.map(group=>`${group.label} (${kingMoney(group.value)})`).join(' · ');
  return <section className="ba-payment-report ba-panel" aria-label="Vendas por pagamento">
    <header><div><span className="ba-eyebrow">Vendas concluídas</span><h2>Como seus clientes pagam</h2><p>Delivery e vendas avulsas · {report.count} vendas · {kingMoney(report.total)}</p></div>{!fixedPeriod&&<label>Período<select aria-label="Período" value={period} onChange={e=>setSelected(e.target.value)}><option value="month">Mês atual</option><option value="today">Hoje</option><option value="week">Últimos 7 dias</option><option value="all">Todo o período</option></select></label>}</header>
    <div className="ba-payment-grid">{report.groups.map(group=>{const Icon=group.id==='cash'?Banknote:group.id==='pix'?QrCode:CreditCard;return <article key={group.id} data-payment={group.id}><div><Icon size={20}/><span>{group.label}</span><b>{group.rank}º</b></div><strong>{kingMoney(group.value)}</strong><p>{group.count} vendas · {group.share.toLocaleString('pt-BR',{maximumFractionDigits:1})}% do total</p><div className="ba-payment-meter"><i style={{width:`${group.share}%`}}/></div>{group.id==='card'&&<small>Crédito {kingMoney(report.credit)} · Débito {kingMoney(report.debit)}</small>}</article>;})}</div>
    {report.most.length>0?<div className="ba-payment-extremes"><p><b>Maior valor vendido{report.most.length>1?' (empate)':''}</b>{description(report.most)}</p><p><b>Menor valor vendido{report.least.length>1?' (empate)':''}</b>{description(report.least)}</p></div>:<p>Ainda não há vendas com pagamento identificado neste período.</p>}
    {report.unknown.count>0&&<p className="ba-payment-unknown">Não informado: {kingMoney(report.unknown.value)} em {report.unknown.count} vendas antigas. Sem atribuição a uma forma de pagamento.</p>}
    <small>Valores das vendas, incluindo entrega. Entradas manuais e pedidos em andamento ou cancelados ficam fora deste ranking.</small>
  </section>;
}
