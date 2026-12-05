import Image from 'next/image';
import { GlassWater, Utensils } from 'lucide-react';
import type { KingProduct } from '@/domain/king-cart';

export function KingProductImage({product,alt=product.name,...props}:{product:KingProduct;alt?:string;width:number;height:number;sizes?:string;quality?:number;loading?:'eager'|'lazy'}) {
  if (product.image) return <Image src={product.image} alt={alt} {...props}/>;
  const Icon=product.category==='Bebidas'?GlassWater:Utensils;
  return <span className="king-photo-placeholder" role="img" aria-label={`${product.name}, foto ainda não cadastrada`} style={{display:'grid',placeContent:'center',width:'100%',height:'100%',minHeight:100,color:'#d6a843',background:'radial-gradient(ellipse,#302414,#12120f)'}}><Icon size={64} strokeWidth={1}/><small style={{fontSize:11,textAlign:'center',marginTop:12}}>Sem foto</small></span>;
}
