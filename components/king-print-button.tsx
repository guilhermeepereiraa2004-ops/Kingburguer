'use client';
export function KingPrintButton({label="Imprimir comanda"}:{label?:string}) {
  return <button type="button" onClick={()=>window.print()}>{label}</button>;
}
