import Image from 'next/image';
import {headers} from 'next/headers';
import {notFound,redirect} from 'next/navigation';
import {kingAdminSession} from '@/lib/king-auth';
import {kingLocalOrders} from '@/lib/king-order-service';
import {kingTableURL,tableQRCode} from '@/lib/king-table-qr';
import {KingPrintButton} from '@/components/king-print-button';
import '@/app/king-tables.css';
export const dynamic='force-dynamic';
export default async function PrintTable({params}:{params:Promise<{id:string}>}) {
 if((process.env.VERCEL||process.env.KING_REQUIRE_AUTH==='1')&&!await kingAdminSession(await headers()))redirect('/admin/login');
 const {id}=await params;
 const selected=(await kingLocalOrders.read()).tables?.find(item=>item.id===id);
 if(!selected)notFound();
 const url=await kingTableURL(selected.token);
 const svg=await tableQRCode(url);
 return <main className="kw-print-page">
  <nav><a href="/admin?section=mesas">Voltar às mesas</a><KingPrintButton label="Imprimir QR Code"/></nav>
  <article className="kw-print-card">
   <Image src="/king-burguer/hero-royal/logo-transparent.webp" alt="King Burguer" width={110} height={98} loading="eager"/>
   <strong className="kw-table">{selected.name}</strong>
   <h1>Precisa de<br/>atendimento?</h1><p className="kw-print-invite">Nos chame.</p>
   <div className="kw-qr" dangerouslySetInnerHTML={{__html:svg}}/>
   <p>Aponte a câmera para o QR Code<br/>e toque em <b>Chamar garçom</b>.</p>
   <span className="kw-print-brand">KING BURGUER</span>
  </article>
 </main>;
}
