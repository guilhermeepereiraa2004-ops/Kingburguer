import type {Metadata} from 'next';
import KingStorefront from '@/components/king-storefront';
import {KingLoaderPreview} from '@/components/king-loader-preview';
export const metadata:Metadata={title:'Prévia do loader | King Burguer',robots:{index:false,follow:false}};
export default function LoaderPreview(){return <KingLoaderPreview><KingStorefront/></KingLoaderPreview>;}
