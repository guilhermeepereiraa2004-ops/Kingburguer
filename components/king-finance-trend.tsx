'use client';
import { useState } from 'react';
import { financeTrend, type KingDashboard } from '@/domain/king-admin';
import { kingMoney } from '@/domain/king-cart';
export function KingFinanceTrend({data}:{data:KingDashboard}){
 const [metric,setMetric]=useState<'income'|'balance'>('income'),[window,setWindow]=useState('history');
 const months=financeTrend(data).filter(m=>window==='history'?m.status!=='upcoming':m.status!=='closed');
 const maximum=Math.max(1,...months.map(m=>Math.abs(m[metric]??0)));
 return <section className="ba-panel"><div className="ba-row"><div><h2>Evolução do caixa</h2><p>Meses seguintes ficam sem valores até começarem.</p></div><label className="ba-search">Janela<select value={window} onChange={event=>setWindow(event.target.value)}><option value="history">Atual e 6 anteriores</option><option value="forward">Mês atual e próximos</option></select></label></div><div className="ba-pills" aria-label="Métrica do gráfico"><button aria-pressed={metric==='income'} onClick={()=>setMetric('income')}>Faturamento</button><button aria-pressed={metric==='balance'} onClick={()=>setMetric('balance')}>Saldo</button></div><div className="ba-cash-chart" role="list" aria-label={`Evolução mensal de ${metric==='income'?'faturamento':'saldo'}`}>{months.map(m=>{const value=m[metric];return <div className={`ba-cash-month ${m.status}`} role="listitem" key={m.key}><strong>{value===null?'—':kingMoney(value)}</strong><div className="ba-cash-track" aria-hidden="true"><span className="ba-cash-zero"/>{value!==null&&value!==0&&<i className={value<0?'negative':''} style={{height:`${Math.abs(value)/maximum*46}%`}}/>}</div><b>{m.label}</b><small>{m.status==='upcoming'?'Ainda não iniciado':m.status==='current'?'Em andamento':'Mês encerrado'}</small></div>;})}</div></section>;
}
