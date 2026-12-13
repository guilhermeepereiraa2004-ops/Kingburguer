import 'server-only';
import QRCode from 'qrcode';
import { headers } from 'next/headers';
import { tablePath } from '@/domain/king-tables';
export async function kingTableURL(token:string) {
 const host=(await headers()).get('host')??'';
 const local=!process.env.VERCEL && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
 const origin=local?'http://'+host:process.env.KING_APP_URL||'https://'+process.env.VERCEL_PROJECT_PRODUCTION_URL;
 const url=new URL(tablePath(token),origin);
 if(!local && url.protocol!=='https:') throw new Error('Configure o endereço público da King.');
 return url.href;
}
export const tableQRCode=(url:string)=>QRCode.toString(url,{
 type:'svg',errorCorrectionLevel:'H',margin:4,width:320,
 color:{dark:'#18140c',light:'#ffffff'},
});
