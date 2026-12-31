// The sea of the Lost Shore, and its river and pools: one pass over the lit picture (wgsl/shore-sea.wgsl), right after the light and before the air. Nothing of it is a mesh. How deep the ground lies, how far it is to the land and how high still water stands comes from the picture of the ground (js/shore-land.js: maps),
// and every wave is worked out from the time alone, so that each place knows when the last one was there and how long ago it left.
import {Wake,FILES as WAKE} from './shore-wake.js';
export const FILES=['shore-sea',...WAKE];
export class Sea{
 constructor(w){this.w=w;const g=this.g=w.g,m=w.place.maps,r=m.rect;this.f=new Float32Array(12);this.f.set([r[0],r[1],1/(r[2]+.2),1/(r[3]+.2)]);this.A=g.buf('sea',this.f,GPUBufferUsage.UNIFORM);const s=g.module('sea',['shore-sea']),{g1,pl}=g.layouts(s,GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT),k=this.k={label:'sea',g1,binds:s.binds,shared:s.shared},over={srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'};
  /* two pictures at once: the lit one, and in the one of motion only what moves here (its first two numbers) */g.jobs.push(g.d.createRenderPipelineAsync({label:'sea',layout:pl,vertex:{module:s.m,entryPoint:'vs'},fragment:{module:s.m,entryPoint:'fs',targets:[{format:'rgba16float'},{format:'rgba16float',writeMask:3,blend:{color:over,alpha:over}}]},primitive:{topology:'triangle-list'}}).then(p=>k.p=p));this.tex={tLand:g.of(m.land),tFoam:g.of(m.foam),tSwell:g.of(m.swell)};this.wake=new Wake(w);this.on=true}
 tier(){}
 start(){}
 step(dt,t){const o=this.w.own,p=this.w.subject?.p;this.f.set([p?.x||0,p?.y||0,p?.z||0,Math.min(1,(o.speed||0)/4.6)],8);this.wake.step(dt)}
 before(e){if(this.on)this.wake.run(e)}
 resize(w,h){this.out?.destroy();this.out=this.g.tex('sea',w,h,'rgba16float',{draw:true});this.size=[w,h]}
 draw(e,t,tD,moves,was){if(!this.on)return null;const g=this.g,k=this.k,W=this.wake;this.f.set(W.at,4);g.d.queue.writeBuffer(this.A,0,this.f);const s=g.pass(e,'sea',[this.out,moves]);s.setPipeline(k.p);s.setBindGroup(0,g.shared);s.setBindGroup(1,g.group(k,{A:this.A,tNow:t.lit,tD,tWake:W.S,tFroth:W.H[0],tWas:was,...this.tex}));s.draw(3);s.end();return this.out}
}
