import type { Metadata, Viewport } from 'next';
import './globals.css';
import './king-theme.css';
export const metadata:Metadata={title:'King Burger Petiscaria | Sabor de respeito',description:'Burgers caprichados e muito sabor em Uruçuca. Escolha seu favorito na King Burger Petiscaria.',icons:{icon:'/king-burguer/logo-instagram-lossless.webp'},robots:{index:false,follow:false}};
export const viewport:Viewport={themeColor:'#121210'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="pt-BR"><body>{children}</body></html>;}
