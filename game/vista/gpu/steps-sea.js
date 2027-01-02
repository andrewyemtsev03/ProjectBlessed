// The sea at the Drowned Steps: one pass over the lit picture, as the Lost Shore's (gpu/shore-sea.js), with the tide and the breath of the Last Step in it (js/steps-tide.js; wgsl/steps-sea.wgsl, steps-tide.wgsl). Who wades in it stirs it as there: gpu/shore-wake.js, with the level of the tide (wgsl/steps-wake.wgsl).
// level(x,z): how high the water stands there now, in the world: js/hero-wade.js and whoever else has to know how deep somebody stands. Without the waves, which are flat here
// into: it is not a picture of its own but lies over another sea's, within the rim of the place: draw(.., out) says over which (js/steps-patch.js)
import {Wake,FILES as WAKE} from './shore-wake.js';
export const FILES=['steps-sea','steps-tide','steps-wake','shore-waves',...WAKE.filter(f=>f!=='shore-wake')];
export class Sea{
 constructor(w,{into=false}={}){this.w=w;const g=this.g=w.g,m=w.place.maps,r=m.rect,U=GPUBufferUsage.UNIFORM;this.f=new Float32Array(16);this.f.set([r[0],r[1],1/(r[2]+m.cell),1/(r[3]+m.cell)]);this.f[12]=m.cell/2;this.A=g.buf('sea',this.f,U);this.m=new Float32Array(24);this.M=g.buf('tide',this.m,U);
  const s=g.module('sea',['steps-sea']),{g1,pl}=g.layouts(s,GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT),k=this.k={label:'sea',g1,binds:s.binds,shared:s.shared},over={srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'};
  /* two pictures at once: the lit one, and in the one of motion only what moves here (its first two numbers) */g.jobs.push(g.d.createRenderPipelineAsync({label:'sea',layout:pl,vertex:{module:s.m,entryPoint:'vs'},fragment:{module:s.m,entryPoint:'fs',targets:[{format:'rgba16float',...into?{writeMask:7,blend:{color:over,alpha:over}}:{}},{format:'rgba16float',writeMask:3,blend:{color:over,alpha:over}}]},primitive:{topology:'triangle-list'}}).then(p=>k.p=p));
  this.tex={tLand:g.of(m.land),tFoam:g.of(m.foam),tSwell:g.of(m.swell)};/* the eye looks south-east: more of what it sees lies there */this.wake=new Wake(w,{step:'steps-wake',ahead:[4,4],more:{M:this.M}});this.on=true}
 level(x,z){return this.w.place.land.pick('L',x,z)}
 tier(){}
 start(){}
 step(dt){const o=this.w.own,p=this.w.subject?.p;this.f.set([p?.x||0,p?.y||0,p?.z||0,Math.min(1,(o.speed||0)/4.6)],8);this.g.d.queue.writeBuffer(this.M,0,this.w.place.tides.numbers(this.m));this.wake.step(dt)}
 before(e){if(this.on)this.wake.run(e)}
 resize(w,h){this.out?.destroy();this.out=this.g.tex('sea',w,h,'rgba16float',{draw:true})}
 draw(e,t,tD,moves,was,who,out=this.out){if(!this.on||!this.k.p)return null;const g=this.g,k=this.k,W=this.wake;this.f.set(W.at,4);g.d.queue.writeBuffer(this.A,0,this.f);const s=g.pass(e,'sea',[out,moves]);s.setPipeline(k.p);s.setBindGroup(0,g.shared);s.setBindGroup(1,g.group(k,{A:this.A,M:this.M,tNow:t.lit,tD,tWake:W.S,tFroth:W.H[0],T:W.T,tWho:who,tWas:was,...this.tex}));s.draw(3);s.end();return out}
}
