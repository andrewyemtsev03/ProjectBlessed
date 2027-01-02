// WATER OVER A LANDING that rises and falls: for the Hermit's trial floor (js/place-sundial-hermit.js) until he stands on the Drowned Steps. One pass over the lit picture (wgsl/hermit-water.wgsl) and the small waves of the Lost Shore (shore-wake.js), which are used as they are.
//   watered(Own)   the class of a place (gpu/sundial.js) with this water in it. The place says: land.pick('L'|'H'|'W',x,z) (level, ground, metres one can still walk), maps {rect,foam,swell,reach,land0: beyond that z there is no water}, landing {tide,mouth} both 0..1, hole [x,z,r]
//   place.own.sea: level(x,z), wake (drop, hump, swell, froth), surge(x,z,face,half,k,run): the white water is there now
import * as THREE from 'three';import {Wake,FILES as WAKE} from './shore-wake.js';import {wade} from '../js/shore-wade.js';
const N=128;
export class Landing{
 constructor(w){this.w=w;const g=this.g=w.g,m=w.place.maps;this.f=new Float32Array(20);this.A=g.buf('landing water',this.f,GPUBufferUsage.UNIFORM);this.land=g.tex('the landing',N,N,'rgba16float');this.px=new Uint16Array(N*N*4);this.wake={drop(){},hump(){},swell(){},froth(){},step(){},joins(){},who:[]};this.last=-9;this.white=0;this.load();void m}
 async load(){const g=this.g,w=this.w,m=w.place.maps;await g.load(['hermit-water','shore-waves',...WAKE]);const who=this.wake.who;this.p=g.draw('landing water',['hermit-water'],{targets:['rgba16float']});this.tex={tFoam:g.of(m.foam),tSwell:g.of(m.swell)};const k=new Wake(w);k.land=this.land;k.who.push(...who);await g.ready();this.wake=k;this.map();this.on=true}
 // the ground as the small waves want it: its height and how high the water stands. They take all under 9 cm for the open sea
 map(){const P=this.w.place,r=P.maps.rect,h=THREE.DataUtils.toHalfFloat,L=P.land.pick('L',0,0);if(Math.abs(L-this.last)<.008)return;this.last=L;const X=this.px,l=h(L);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const o=(j*N+i)*4;X[o]=h(P.land.pick('H',r[0]+(i+.5)/N*r[2],r[1]+(j+.5)/N*r[3]));X[o+1]=l}this.g.d.queue.writeTexture({texture:this.land},X,{bytesPerRow:N*8},[N,N])}
 level(x,z){return this.w.place.land.pick('L',x,z)}
 surge(x,z,face,half,k,run){this.f.set([x,z,Math.sin(face),Math.cos(face),half,k,run,this.w.place.maps.land0],8);this.white=k}
 step(dt,t){this.t=t;this.white=Math.max(0,this.white-dt*1.1);this.f[13]=Math.min(this.f[13],this.white);this.wake.step(dt)}
 before(e){if(this.on){this.map();this.wake.run(e)}}
 resize(w,h){this.out?.destroy();this.out=this.g.tex('landing water',w,h,'rgba16float',{draw:true})}
 draw(e,t){if(!this.on||!this.p.p||!this.out)return null;const g=this.g,P=this.w.place,W=this.wake,o=P.hole;this.f.set([this.level(0,0),P.maps.reach,this.t||0,P.landing.tide,...W.at],0);this.f[15]=P.maps.land0;this.f.set([o[0],o[1],o[2],P.landing.mouth],16);g.d.queue.writeBuffer(this.A,0,this.f);const s=g.pass(e,'landing water',[this.out]);this.p.use(s,{A:this.A,tNow:t.lit,tD:this.w.pipe.gD,...this.tex,tWake:W.S,tFroth:W.H[0],tWho:this.w.pipe.g3,T:W.T});s.draw(3);s.end();return this.out}
}
export const watered=Own=>class extends Own{
 constructor(w){super(w);this.sea=new Landing(w)}
 known(root,k){super.known(root,k);this.sea?.wake.joins(root)}
 step(dt,t){if(!this.wades&&globalThis.FIGHT?.ready){this.wades=true;const P=this.w.place;wade(FIGHT,P.depth,P.land.pick)}super.step(dt,t);this.sea.step(dt,t)}
 before(e){super.before(e);this.sea.before(e)}
 resize(w,h){super.resize(w,h);this.sea.resize(w,h)}
 water(e,t){return this.sea.draw(e,t)}
};
