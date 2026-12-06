'use client';
import Link from 'next/link';
import {useState, type ReactNode} from 'react';
import {KingRoyalEntrance} from './king-royal-loader';

/** A review surface: full motion starts only after an explicit click. */
export function KingLoaderPreview({children}: {children: ReactNode}) {
 const [run,setRun]=useState(0);
 return <><KingRoyalEntrance key={run} motion={run ? 'full' : 'system'}>{children}</KingRoyalEntrance><aside className="kr-preview-controls" aria-label="Prévia do loader"><span>PRÉVIA DA ABERTURA</span><button onClick={()=>setRun(value=>value+1)}>Reproduzir animação completa <span aria-hidden="true">↻</span></button><Link href="/">Ver site ↗</Link></aside></>;
}
