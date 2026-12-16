import type { Metadata, Viewport } from 'next';
import './globals.css';
import './king-theme.css';
import {kingAppleStartupImages,kingPWABackground} from '@/domain/king-pwa';
export const metadata:Metadata={title:'King Burger Petiscaria | Sabor de respeito',description:'Burgers caprichados e muito sabor em Uruçuca. Escolha seu favorito na King Burger Petiscaria.',manifest:'/manifest.webmanifest',applicationName:'King Burguer',appleWebApp:{capable:true,title:'King Burguer',statusBarStyle:'black',startupImage:kingAppleStartupImages},icons:{icon:'/king-burguer/logo-instagram-lossless.webp',apple:[{url:'/king-burguer/pwa/apple-touch-180-v1.png',sizes:'180x180',type:'image/png'}]},robots:{index:false,follow:false}};
export const viewport:Viewport={themeColor:kingPWABackground};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="pt-BR"><body>{children}</body></html>;}
