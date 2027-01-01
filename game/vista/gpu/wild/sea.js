/* THE WATER OF THE OPEN COUNTRY, and the sky beyond it: with the waves, foam, clear shallows and wet sand of the Lost Shore, where it began. Class and shaders are this page's own (wgsl/wild-sea.wgsl, wild-sky, wild-waves, gpu/wild/wake.js): nothing is taken out of the shore's files, so those may change as they like. The shore knows its beach from one picture of a place that ends. Here the picture goes along with him, and everything that was said of x and z is asked of it instead.
     near   N x N points, every CELL metres round him: how high the ground lies | how high still water stands (sea 0, river, lake) | metres inland from the sea's edge | how far along that edge. The waves come in across that line wherever it runs (assets/world/coast.bin)
     wide   the same number of points every WIDE metres: only how high rivers and lakes stand, so that from a hill they are water too
   Both are made aside (js/wild/worker.js) and go to the card when he has gone STEP metres. Foam and waves are drawn in `near` alone and run out toward its rim (136 m from him); beyond it the water has its colour, its sky and the streaks of the wind */
import * as THREE from 'three';import {Wake,FILES as WAKE} from './wake.js';
export const FILES=['wild-sea','wild-sky','wild-waves',...WAKE];
export const N=384,CELL=.75,WIDE=6,STEP=24,FAR=192;
export class Water{
 constructor(w){this.w=w;const g=this.g=w.g,m=w.place.maps,U=GPUBufferUsage.UNIFORM,pic=(format,type)=>{const t=new THREE.DataTexture(new Float32Array(N*N*(format===THREE.RGBAFormat?4:1)),N,N,format,type);t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t};
  m.land=pic(THREE.RGBAFormat,THREE.FloatType);m.wide=pic(THREE.RedFormat,THREE.FloatType);/* where the picture begins. What asks it counts from the middle of a point that is .2 m wide */m.rect=[0,0,N*CELL-.2,N*CELL-.2];
  /* struct Sea: the near picture | the small waves | the hero | the wide picture. struct Heaven: above, below, clouds */this.f=new Float32Array(16);this.f.set([0,0,1/(N*CELL),1/(N*CELL)]);this.A=g.buf('open sea',this.f,U);this.y=new Float32Array(12);this.Y=g.buf('open sky',this.y,U);
  const s=g.module('open sea',['wild-sea']),{g1,pl}=g.layouts(s,GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT),k=this.k={label:'open sea',g1,binds:s.binds,shared:s.shared},over={srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'};
  /* two pictures at once: the lit one, and in the one of motion only what moves here (its first two numbers) */g.jobs.push(g.d.createRenderPipelineAsync({label:'open sea',layout:pl,vertex:{module:s.m,entryPoint:'vs'},fragment:{module:s.m,entryPoint:'fs',targets:[{format:'rgba16float'},{format:'rgba16float',writeMask:3,blend:{color:over,alpha:over}}]},primitive:{topology:'triangle-list'}}).then(p=>k.p=p));
  this.tex={tLand:g.of(m.land),tWide:g.of(m.wide),tFoam:g.of(m.foam),tSwell:g.of(m.swell)};this.wake=new Wake(w);this.on=true;this.t=0;this.ask=w.place.wild.water;this.O=w.place.wild.land.O;this.got={};this.at={near:null,wide:null};this.busy=false}
 level(x,z){return this.w.place.land.pick('L',x,z)}
 write(t,a,bytes){this.g.d.queue.writeTexture({texture:t},a,{bytesPerRow:N*bytes,rowsPerImage:N},[N,N])}
 // once in every picture: has he gone so far that new ones are needed, and are they here
 go(p){const g=this.got;if(g.near){const [x,z]=this.at.near=g.nearAt;this.write(this.tex.tLand,g.near,16);g.near=null;const c=[x-CELL/2+.1,z-CELL/2+.1];this.f.set(c,0);for(const I of this.wake.I)new Float32Array(I.buffer).set(c,8)}if(g.wide){const [x,z]=this.at.wide=g.wideAt;this.write(this.tex.tWide,g.wide,4);g.wide=null;this.f.set([x-WIDE/2,z-WIDE/2,1/(N*WIDE),0],12)}
  if(this.busy)return null;const r=(v,s,c)=>Math.round(v/s)*s-N/2*c,off=(k,s,c)=>!this.at[k]||Math.hypot(this.at[k][0]+N/2*c-p.x,this.at[k][1]+N/2*c-p.z)>s*.8,k=off('near',STEP,CELL)?'near':off('wide',FAR,WIDE)?'wide':null;if(!k)return null;this.busy=true;const c=k==='near'?CELL:WIDE,s=k==='near'?STEP:FAR,at=[r(p.x,s,c),r(p.z,s,c)];return this.ask({[k]:[at[0]+this.O[0],at[1]+this.O[1],N,c]}).then(d=>{g[k]=d[k];g[k+'At']=at;this.busy=false})}
 async ready(){const p=this.w.subject.p;for(let i=0;i<2;i++)await this.go(p);this.go(p)}
 step(dt,t){this.t=t;const p=this.w.subject?.p;if(p)this.go(p);this.f.set([p?.x||0,p?.y||0,p?.z||0,Math.min(1,(this.w.own.speed||0)/4.6)],8);this.wake.step(dt)}
 // col: the sun's or the moon's light just now
 before(e,col){const s=this.w.own.sky,o=s.now;if(o){this.y.set([...o.top,-s.turn%1,...o.low,o.shade,col.x*o.sun,col.y*o.sun,col.z*o.sun,0]);this.g.d.queue.writeBuffer(this.Y,0,this.y)}if(this.on)this.wake.run(e)}
 resize(w,h){this.out?.destroy();this.out=this.g.tex('open sea',w,h,'rgba16float',{draw:true})}
 draw(e,t,tD,moves,was,who){if(!this.on)return null;const g=this.g,k=this.k,W=this.wake;this.f.set(W.at,4);g.d.queue.writeBuffer(this.A,0,this.f);const s=g.pass(e,'open sea',[this.out,moves]);s.setPipeline(k.p);s.setBindGroup(0,g.shared);s.setBindGroup(1,g.group(k,{A:this.A,Y:this.Y,tCloud:this.w.own.sky.cloud,tNow:t.lit,tD,tWake:W.S,tFroth:W.H[0],T:W.T,tWho:who,tWas:was,...this.tex}));s.draw(3);s.end();return this.out}
}
