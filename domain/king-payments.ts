import { financeRows, periodIncludes, businessDay, normalizePhone, type KingDashboard } from './king-admin.ts';
import { paymentLabels, type PaymentMethod } from './king-checkout.ts';

export function paymentMethod(value:unknown):PaymentMethod|undefined {
  return typeof value==='string' && Object.hasOwn(paymentLabels,value) ? value as PaymentMethod : undefined;
}
export function customerWhatsApp(phone:string) {
  const national=normalizePhone(phone);
  return /^\d{10,11}$/.test(national)?`https://wa.me/55${national}`:null;
}
/** Sales only. Cash includes the sale value, never the amount tendered or change. */
export function paymentReport(data:Pick<KingDashboard,'orders'|'finance'>,period='month',today=businessDay()) {
  const sales=financeRows(data.orders,data.finance).filter(row=>row.type==='income' && row.origin!=='Lançamento manual' && periodIncludes(row.date,period,today));
  const groups=[{id:'cash',label:'Dinheiro'},{id:'pix',label:'Pix'},{id:'card',label:'Cartão'}].map(group=>{
    const rows=sales.filter(row=>group.id==='card'?['credit','debit'].includes(row.paymentMethod??''):row.paymentMethod===group.id);
    return {...group,value:rows.reduce((sum,row)=>sum+row.value,0),count:rows.length};
  }).sort((a,b)=>b.value-a.value||a.label.localeCompare(b.label,'pt-BR'));
  const unknown=sales.filter(row=>!paymentMethod(row.paymentMethod)),total=sales.reduce((sum,row)=>sum+row.value,0);
  return {total,count:sales.length,groups:groups.map(group=>({...group,rank:1+groups.filter(other=>other.value>group.value).length,share:total?group.value/total*100:0})),
    unknown:{count:unknown.length,value:unknown.reduce((sum,row)=>sum+row.value,0)},
    credit:sales.filter(row=>row.paymentMethod==='credit').reduce((sum,row)=>sum+row.value,0),
    debit:sales.filter(row=>row.paymentMethod==='debit').reduce((sum,row)=>sum+row.value,0),
    most:groups.filter(group=>group.value>0&&group.value===groups[0].value),
    least:groups.some(group=>group.value>0)?groups.filter(group=>group.value===groups.at(-1)!.value):[]};
}
