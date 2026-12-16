import {mkdir,readFile,writeFile} from 'node:fs/promises';
import sharp from 'sharp';
import {kingPWABackground,kingAppleScreens} from '../domain/king-pwa.ts';

// Code-native icon layout: reuse the existing artwork byte-for-byte inside a
// circular SVG badge. Never redraw the brand or alter the source asset.
const output=new URL('../public/king-burguer/pwa/',import.meta.url);
await mkdir(output,{recursive:true});
const artwork=await readFile(new URL('../public/king-burguer/admin-icon-512.png',import.meta.url));
const picture=`data:image/png;base64,${artwork.toString('base64')}`;
const badge=`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><defs><clipPath id="round"><circle cx="256" cy="256" r="256"/></clipPath></defs><g clip-path="url(#round)"><circle cx="256" cy="256" r="256" fill="#191916"/><image href="${picture}" width="512" height="512"/></g></svg>`;
await writeFile(new URL('icon-v1.svg',output),badge);
for(const size of [192,512])await writeFile(new URL(`icon-${size}-v1.png`,output),await sharp(Buffer.from(badge)).resize(size,size).png().toBuffer());
const icon=await sharp(Buffer.from(badge)).resize(384,384).png().toBuffer();
const adaptive=await sharp({create:{width:512,height:512,channels:4,background:kingPWABackground}}).composite([{input:icon,left:64,top:64}]).png().toBuffer();
await writeFile(new URL('maskable-512-v1.png',output),adaptive);
await writeFile(new URL('apple-touch-180-v1.png',output),await sharp(adaptive).resize(180,180).png().toBuffer());
for(const [width,height,scale] of kingAppleScreens){
  for(const [w,h] of [[width,height],[height,width]]){
    const size=Math.round(Math.min(128,Math.max(96,Math.min(w,h)*.28))*scale);
    const logo=await sharp(Buffer.from(badge)).resize(size,size).png().toBuffer();
    const png=await sharp({create:{width:w*scale,height:h*scale,channels:3,background:kingPWABackground}})
      .composite([{input:logo,gravity:'centre'}]).png().toBuffer();
    await writeFile(new URL(`launch-${w*scale}x${h*scale}-v1.png`,output),png);
  }
}
console.log('PWA icons and '+kingAppleScreens.length*2+' native Apple launch layouts generated from the existing logo.');
