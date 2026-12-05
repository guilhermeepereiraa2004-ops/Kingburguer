import type { Metadata } from 'next';
export const metadata:Metadata={title:'Admin | King Burger',manifest:'/admin/manifest.webmanifest',appleWebApp:{capable:true,title:'King Admin'},robots:{index:false,follow:false}};
import {KingAdmin} from '@/components/king-admin';
import {headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {kingAdminSession} from '@/lib/king-auth';
export const dynamic='force-dynamic';
export default async function AdminPage(){
 const protectedAdmin=!!process.env.VERCEL||process.env.KING_REQUIRE_AUTH==='1';
 if(protectedAdmin&&!await kingAdminSession(await headers()))redirect('/admin/login');
 return <KingAdmin canLogout={protectedAdmin}/>;
}
