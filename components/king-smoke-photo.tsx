'use client';
import {useEffect,useRef,useState} from 'react';

const vertexSource=`attribute vec2 position;varying vec2 uv;void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}`;
const fragmentSource=`
precision highp float;
varying vec2 uv;
uniform sampler2D photo;
uniform sampler2D vapor;
uniform sampler2D mask;
uniform sampler2D flow;
uniform vec2 texel;
uniform float phase;
uniform vec2 drift;
uniform float amount;
vec3 risingSmoke(float progress,vec2 ripple){
 vec2 travel=vec2(progress*16.+ripple.x,-progress*112.+ripple.y)*amount;
 // The stems are anchored behind the upper bun, rather than on the outer backdrop.
 vec2 sampleUV=(uv+travel*texel-vec2(.5,.628))/vec2(.55,.45)+vec2(.5,.214);
 // Only isolated vapor is sampled at moving coordinates. The photograph never moves.
 return texture2D(vapor,sampleUV).rgb;
}
void main(){
 vec2 ripple=(texture2D(flow,uv*vec2(2.5,3.)+drift).rg-.5)*48.;
 vec3 original=texture2D(photo,uv).rgb;
 float region=texture2D(mask,uv).r;
 float first=fract(phase),second=fract(phase+.5);
 // Two overlapping journeys reset invisibly, so the vapor never reverses or stops rising.
 float blend=.5-.5*cos(first*6.2831853);
 vec3 smokeA=risingSmoke(first,ripple);
 vec3 smokeB=risingSmoke(second,ripple);
 vec3 movingVapor=mix(smokeB,smokeA,blend);
 // The matte contains vapor only; black contributes nothing to the clean static plate.
 float ink=max(original.r,max(original.g,original.b));
 float coverage=region*(1.-smoothstep(.68,.94,ink));
 gl_FragColor=vec4(original+movingVapor*coverage*.95,1.);
}`;

function loadImage(source:string){
 return new Promise<HTMLImageElement>((resolve,reject)=>{
  const image=new Image();image.decoding='async';image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('Não foi possível carregar a cena.'));image.src=source;
 });
}

function makeMask(region:HTMLImageElement){
 const width=836,height=471;
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
 const context=canvas.getContext('2d',{willReadFrequently:true})!;
 context.drawImage(region,0,0,width,height);
 const matte=context.getImageData(0,0,width,height);
 for(let i=0;i<matte.data.length;i+=4){
  const coverage=matte.data[i+3];
  matte.data[i]=coverage;matte.data[i+1]=coverage;matte.data[i+2]=coverage;matte.data[i+3]=255;
 }
 context.putImageData(matte,0,0);return canvas;
}

function makeFlow(){
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;
 const context=canvas.getContext('2d')!,pixels=context.createImageData(128,128);
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
  const a=x/128*Math.PI*2,b=y/128*Math.PI*2,i=(y*128+x)*4;
  pixels.data[i]=255*(.5+.18*Math.sin(a+2*b)+.14*Math.cos(2*a-b));
  pixels.data[i+1]=255*(.5+.18*Math.cos(2*a+b)+.14*Math.sin(a-3*b));
  pixels.data[i+2]=128;pixels.data[i+3]=255;
 }
 context.putImageData(pixels,0,0);return canvas;
}

type Renderer={draw:(time:number,amount:number)=>void;resize:()=>void;destroy:()=>void};
function makeRenderer(canvas:HTMLCanvasElement,image:HTMLImageElement,region:HTMLImageElement,vapor:HTMLImageElement):Renderer{
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false});
 if(!gl)throw new Error('WebGL indisponível');
 const shaders:WebGLShader[]=[],textures:WebGLTexture[]=[];
 const compile=(type:number,source:string)=>{
  const shader=gl.createShader(type)!;gl.shaderSource(shader,source);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader)||'Shader inválido');
  shaders.push(shader);return shader;
 };
 const program=gl.createProgram()!;gl.attachShader(program,compile(gl.VERTEX_SHADER,vertexSource));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragmentSource));gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)||'Programa inválido');
 gl.useProgram(program);
 const buffer=gl.createBuffer()!;gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const position=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
 const texture=(unit:number,name:string,pixels:TexImageSource,repeat=false)=>{
  const value=gl.createTexture()!;textures.push(value);gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,value);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pixels);gl.uniform1i(gl.getUniformLocation(program,name),unit);
 };
 const protection=makeMask(region);
 texture(0,'photo',image);texture(1,'mask',protection);texture(2,'flow',makeFlow(),true);
 texture(3,'vapor',vapor);
 const phase=gl.getUniformLocation(program,'phase'),drift=gl.getUniformLocation(program,'drift'),amount=gl.getUniformLocation(program,'amount');
 gl.uniform2f(gl.getUniformLocation(program,'texel'),1/1672,1/941);
 let lastTime=0,lastAmount=0;
 const draw=(time:number,motion:number)=>{
  lastTime=time;lastAmount=motion;
  gl.uniform1f(phase,time/2.8);gl.uniform2f(drift,time*.11,time*.15);gl.uniform1f(amount,motion);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 };
 const resize=()=>{
  const rect=canvas.getBoundingClientRect();if(rect.width<1||rect.height<1)return;
  const ratio=Math.min(window.devicePixelRatio||1,1.5,1672/rect.width,941/rect.height);
  const width=Math.max(1,Math.round(rect.width*ratio)),height=Math.max(1,Math.round(rect.height*ratio));
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);draw(lastTime,lastAmount);}
 };
 resize();draw(0,0);
 return {draw,resize,destroy:()=>{textures.forEach(t=>gl.deleteTexture(t));shaders.forEach(s=>gl.deleteShader(s));gl.deleteBuffer(buffer);gl.deleteProgram(program);}};
}

export function KingSmokePhoto({source,region,running}:{source:string;region:string;running:boolean}){
 const canvas=useRef<HTMLCanvasElement>(null),renderer=useRef<Renderer|null>(null),elapsed=useRef(0);
 const [ready,setReady]=useState(false),[generation,setGeneration]=useState(0);
 useEffect(()=>{
  let active=true,observer:ResizeObserver|undefined;
  const target=canvas.current!;
  const lost=(event:Event)=>{event.preventDefault();setReady(false);};
  const restored=()=>setGeneration(value=>value+1);
  target.addEventListener('webglcontextlost',lost);target.addEventListener('webglcontextrestored',restored);
  setReady(false);
  void Promise.all([loadImage(source),loadImage(region),loadImage('/king-burguer/hero-royal/vapor-v2.webp')]).then(([image,mask,vapor])=>{
   if(!active)return;
   const next=makeRenderer(target,image,mask,vapor);renderer.current=next;
   observer=new ResizeObserver(next.resize);observer.observe(target);window.addEventListener('resize',next.resize);
   target.dataset.renderer='webgl';target.dataset.composition='intact-photo-bun-steam';setReady(true);
  }).catch(()=>{if(active)target.dataset.renderer='fallback';});
  return()=>{
   active=false;observer?.disconnect();target.removeEventListener('webglcontextlost',lost);target.removeEventListener('webglcontextrestored',restored);
   const current=renderer.current;if(current){window.removeEventListener('resize',current.resize);current.destroy();renderer.current=null;}
  };
 },[source,region,generation]);
 useEffect(()=>{
  const engine=renderer.current,target=canvas.current;if(!ready||!engine||!target)return;
  if(!running){engine.draw(elapsed.current,0);return;}
  let frame=0,last=0,ramp=0,count=0,total=0,sampleStart=0;let gaps:number[]=[];
  const animate=(now:number)=>{
   if(last){const delta=now-last;elapsed.current+=delta/1000;ramp=Math.min(1,ramp+delta/400);gaps.push(delta);}
   last=now;engine.draw(elapsed.current,ramp);count++;total++;
   if(!sampleStart)sampleStart=now;
   if(now-sampleStart>=1000){
    target.dataset.fps=(count*1000/(now-sampleStart)).toFixed(1);
    const sorted=gaps.sort((a,b)=>a-b);target.dataset.frameP95Ms=(sorted[Math.min(sorted.length-1,Math.floor(sorted.length*.95))]||0).toFixed(1);
    target.dataset.frameCount=String(total);count=0;sampleStart=now;gaps=[];
   }
   frame=requestAnimationFrame(animate);
  };
  frame=requestAnimationFrame(animate);return()=>cancelAnimationFrame(frame);
 },[ready,running]);
 return <canvas ref={canvas} className="ka-smoke-canvas" data-ready={ready?'true':'false'} data-running={running?'true':'false'} aria-hidden="true"/>;
}
