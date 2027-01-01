// GRASS, in the areas a person has drawn for it (js/wild/dress/*.js: grass), round him only: the card itself says in every picture where each tuft stands (wgsl/wild-grass-cull.wgsl) and draws its blades (wgsl/wild-grass.wgsl). Nothing of it is kept anywhere, and toward its rim it gets thinner and is gone.
import {frame} from '../frame.js';import {N as PTS,CELL} from './sea.js';
export const FILES=['wild-tuft','wild-grass-cull','wild-grass'];
/* by quality: how far, metres between two tufts, drawn finely to here, how thick, how many there can be */const LAWN={High:[30,.145,24,1],Medium:[27,.18,20,1],Low:[23,.25,14,1]},ROOM=120000;
export class Grass{
 // masks: js/wild/dresser.js, mask; D: the plan's picture of distances; land: js/wild/land.js
 constructor(w,masks,D,land){const g=this.g=w.g,U=GPUBufferUsage;this.w=w;this.D=D;this.land=land;this.L=g.buf('lawn',new Float32Array(28),U.UNIFORM);this.f=new Float32Array(28);const ix=[];for(let b=0;b<6;b++)for(const i of[0,1,2,2,1,3,2,3,4,4,3,5,4,5,6])ix.push(b*7+i);this.ix=g.buf('blades',new Uint16Array(ix),U.INDEX);
  this.a0=new Uint32Array([ix.length,0,0,0,0,15,0,0,0,0]);this.A=g.buf('grass calls',this.a0,U.STORAGE|U.INDIRECT);this.T=g.storage('tufts',ROOM*48);this.masks=masks.map(m=>{const t=g.tex('where grass grows',m.w,m.h,'rgba8unorm',{usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});g.d.queue.writeTexture({texture:t},m.data,{bytesPerRow:m.w*4,rowsPerImage:m.h},[m.w,m.h]);return{box:m.box,t}});
  const H='rgba16float',to={targets:['rgba8unorm',H,H,H,'rgba8unorm'],depth:'depth32float'};this.k=g.kernel('grass cull',['wild-grass-cull']);this.d=g.draw('grass',['wild-grass'],to);this.d2=g.draw('grass far',['wild-grass'],{...to,vs:'vf'})}
 cull(e){const p=this.w.subject?.p,at=this.w.own.sea.at.near;this.m=p&&at?this.masks.find(m=>p.x>m.box[0]-50&&p.x<m.box[2]+50&&p.z>m.box[1]-50&&p.z<m.box[3]+50):null;if(!this.m)return;const [R,cell,fine,thick]=LAWN[this.w.tier.name]||LAWN.High,b=this.m.box,d=frame.uWd.value,o=frame.uWo.value,n=Math.ceil(R*2/cell/8)*8,f=this.f;
  f.set([R,cell,fine,thick,b[0],b[1],1/(b[2]-b[0]),1/(b[3]-b[1]),at[0],at[1],1/CELL,PTS,p.x,p.z,p.y,frame.uTime.value,d.x,d.y,o.y,o.w,Math.round(p.x/cell)-n/2,Math.round(p.z/cell)-n/2,n,this.land.O[0],this.land.O[1],this.land.half,1,frame.uDt.value]);
  this.g.d.queue.writeBuffer(this.L,0,f);this.g.d.queue.writeBuffer(this.A,0,this.a0);this.k.run(e,{Lw:this.L,A:this.A,Tu:this.T,tGust:frame.tNoise.value,tGrows:this.m.t,tPlan:this.D,tLand:this.w.own.sea.tex.tLand},n/8,n/8)}
 draw(p){if(!this.m)return;const r={Lw:this.L,Tu:this.T,tGust:frame.tNoise.value};this.d.use(p,r);p.setIndexBuffer(this.ix,'uint16');p.drawIndexedIndirect(this.A,0);this.d2.use(p,r);p.drawIndirect(this.A,20)}
}
