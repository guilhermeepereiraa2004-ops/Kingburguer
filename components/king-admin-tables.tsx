'use client';
import {useState,type FormEvent} from 'react';
import {BellRing,Check,Plus,Printer,Trash2,Pencil} from 'lucide-react';
import {KingDialog} from './king-dialog';
import type {KingTable,KingWaiterCall} from '@/domain/king-tables';
import {tablePath} from '@/domain/king-tables';
import {orderDate} from '@/domain/king-admin';
import {KingSendError,postKingMutation,type KingSubmission} from '@/domain/king-submission';
import type {AdminMutation} from './king-admin';
import '@/app/king-tables.css';

export type TableDraft={name:string};
export function KingAdminTables({tables,calls,busy,mutate,submission,onRefresh}:{
 tables:KingTable[];calls:KingWaiterCall[];busy:boolean;mutate:AdminMutation;
 submission:KingSubmission<TableDraft,{id:string}>;onRefresh:()=>Promise<void>;
}) {
 const [name,setName]=useState(''),[error,setError]=useState(''),[sending,setSending]=useState(false);
 const [editing,setEditing]=useState<KingTable|null>(null),[renamed,setRenamed]=useState('');
 const [removing,setRemoving]=useState<KingTable|null>(null);
 async function create(event:FormEvent){
  event.preventDefault();if(sending||busy)return;
  setSending(true);setError('');
  try{
   await submission.send({name},async({id,input})=>{
    const result=await postKingMutation<{id:string}>('/api/king/admin/tables',{action:'create',id,...input});
    if(result.id!==id)throw new Error('Cadastro não confirmado.');
    return result;
   });
   setName('');await onRefresh();
  }catch(reason){setError(reason instanceof KingSendError?reason.message:'Confirme o cadastro anterior para evitar criar outra mesa.');}
  finally{setSending(false);}
 }
 const locked=busy||sending;
 return <div className="ba-tables">
  <form className="ba-panel ba-table-create" onSubmit={create}>
   <label htmlFor="king-table-name">Nome da mesa<input id="king-table-name" required maxLength={40} value={submission.pending?.input.name??name} onChange={e=>setName(e.target.value)} placeholder="Ex.: Mesa 1" disabled={locked||!!submission.pending}/></label>
   <button className="ba-primary" disabled={locked}><Plus size={17}/>{sending?'Salvando…':submission.pending?'Confirmar cadastro':'Cadastrar mesa'}</button>
   {error&&<p role="alert">{error}</p>}
  </form>
  <p className="ba-muted">O QR Code é permanente. Renomear a mesa mantém o mesmo código. A exclusão desativa o QR impresso.</p>
  {calls.length>0&&<section className="ba-panel"><h2>Chamados aguardando</h2>{calls.map(call=><div className="ba-waiter-call" key={call.id}><BellRing size={24}/><div><strong>{call.tableName}</strong><small>{orderDate(call.createdAt)}</small></div><button className="ba-primary" disabled={locked} onClick={()=>void mutate({action:'acknowledge',id:call.id})}><Check size={16}/>Estou ciente</button></div>)}</section>}
  <div className="ba-grid">{tables.map(table=><article className={`ba-panel ba-table-card${calls.some(call=>call.tableId===table.id)?' is-calling':''}`} key={table.id}>
   <header className="ba-table-card-header"><h2>{table.name}</h2>{calls.some(call=>call.tableId===table.id)&&<span className="ba-table-status" role="status"><BellRing size={15}/>Chamando</span>}</header>
   {/* eslint-disable-next-line @next/next/no-img-element */}
   <img src={'/api/king/admin/tables/qr?id='+table.id} width="190" height="190" alt={'QR Code de atendimento da '+table.name}/>
   <a className="ba-table-link" href={tablePath(table.token)} target="_blank" rel="noreferrer">Abrir página da mesa ↗</a>
   <div className="ba-table-actions">
    <a className="ba-primary" href={'/admin/mesas/'+table.id+'/imprimir'} target="_blank" rel="noreferrer"><Printer size={17}/>Imprimir QR Code</a>
    <button className="ba-secondary" disabled={locked} onClick={()=>{setEditing(table);setRenamed(table.name);}}><Pencil size={16}/>Renomear</button>
    <button className="ba-secondary" disabled={locked} onClick={()=>setRemoving(table)}><Trash2 size={16}/>Excluir</button>
   </div>
  </article>)}</div>
  {!tables.length&&<p className="ba-empty">Cadastre a primeira mesa para gerar o QR Code de atendimento.</p>}
  {editing&&<KingDialog className="bb-management-dialog" titleId="rename-table" label="Fechar edição" closeDisabled={busy} onClose={()=>setEditing(null)}><h2 id="rename-table">Renomear mesa</h2><form className="ba-form" onSubmit={async e=>{e.preventDefault();if(await mutate({action:'rename',id:editing.id,name:renamed}))setEditing(null);}}><label>Nome da mesa<input required maxLength={40} value={renamed} onChange={e=>setRenamed(e.target.value)} disabled={busy}/></label><button className="ba-primary" disabled={busy}>Salvar nome</button></form></KingDialog>}
  {removing&&<KingDialog className="bb-management-dialog" titleId="delete-table" label="Fechar exclusão" closeDisabled={busy} onClose={()=>setRemoving(null)}><h2 id="delete-table">Excluir {removing.name}?</h2><p>O QR Code impresso deixará de funcionar. Os chamados pendentes desta mesa serão encerrados.</p><button className="ba-primary" disabled={busy} onClick={async()=>{if(await mutate({action:'delete',id:removing.id}))setRemoving(null);}}>Excluir mesa</button></KingDialog>}
 </div>;
}
