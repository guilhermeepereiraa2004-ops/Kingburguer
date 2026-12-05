import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {readFile,writeFile,readdir,mkdir,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const sharp=createRequire(import.meta.url)('sharp');
const app=new URL('../',import.meta.url),work=new URL('../../../work/webp-photos/',import.meta.url);
await mkdir(work,{recursive:true});sharp.concurrency(2);
const menu=JSON.parse(await readFile(new URL('data/king-menu.json',app),'utf8'));
const active=new Set(menu.map(p=>p.image));
const files=(await readdir(new URL('public/king-burguer/produtos/',app))).filter(n=>n.endsWith('.png')).sort().map(n=>'/king-burguer/produtos/'+n);
files.push('/king-burguer/logo-instagram.jpg');
const entries=[];let cursor=0;
const digest=b=>createHash('sha256').update(b).digest('hex');
async function rgba(path){const {data,info}=await sharp(path).toColourspace('srgb').ensureAlpha().raw().toBuffer({resolveWithObject:true});for(let i=0;i<data.length;i+=4)if(data[i+3]===0)data.fill(0,i,i+3);return {data,info};}
async function worker(){while(cursor<files.length){const source=files[cursor++],target=source.replace(/\.(png|jpg)$/,'-lossless.webp');
 const from=fileURLToPath(new URL('public'+source,app)),to=fileURLToPath(new URL('public'+target,app));
 await sharp(from).keepIccProfile().webp({lossless:true,effort:4,alphaQuality:100}).toFile(to);
 const [a,b]=await Promise.all([rgba(from),rgba(to)]);assert.equal(a.info.width,b.info.width,source);assert.equal(a.info.height,b.info.height,source);assert.equal(a.info.channels,b.info.channels,source);assert.ok(a.data.equals(b.data),'Pixels diferentes: '+source);
 const [oldSize,newSize]=await Promise.all([stat(from),stat(to)]);
 entries.push({source,target,width:a.info.width,height:a.info.height,sourceBytes:oldSize.size,targetBytes:newSize.size,rgbaSha256:digest(a.data),pixelsIdentical:true,activeMenu:active.has(source)});
 if(entries.length%10===0)console.log(`${entries.length}/${files.length} fotos convertidas e verificadas`);
}}
await Promise.all([worker(),worker()]);entries.sort((a,b)=>a.source.localeCompare(b.source));
const report={format:'WebP',mode:'lossless',resized:false,pixelComparison:'decoded sRGB RGBA; RGB under zero alpha normalized',images:entries.length,menuImages:entries.filter(e=>e.activeMenu).length,sourceBytes:entries.reduce((n,e)=>n+e.sourceBytes,0),targetBytes:entries.reduce((n,e)=>n+e.targetBytes,0),entries};
assert.equal(report.menuImages,76);
await writeFile(new URL('data/king-photo-formats.json',app),JSON.stringify(report,null,2)+'\n');
await writeFile(new URL('conversion.json',work),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({images:report.images,menuImages:report.menuImages,sourceBytes:report.sourceBytes,targetBytes:report.targetBytes,savedPercent:Math.round((1-report.targetBytes/report.sourceBytes)*100),pixelsIdentical:true}));
