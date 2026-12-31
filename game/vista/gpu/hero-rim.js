// The hero where no lamp reaches the side of him that is seen: the little light of the night sky that every place has, and what the lit ground round him gives back, on him alone, so that his outline and the red of his cloak can still be told. The place itself is not touched.
// First it is measured how much light really falls on him (wgsl/hero-meter.wgsl); the sky (wgsl/hero-rim.wgsl) comes in only where that is next to nothing, and is exactly nothing, not even drawn, as soon as a lantern, a fire or the moon is on him.
// He is known by a mark on his surfaces (material.js: hero, set by world.js when he enters).
import * as THREE from 'three';import {frame} from './frame.js';
export const FILES=['hero-meter','hero-rim'];
const V=new THREE.Vector3();
export class Rim{
 // edge: along what turns away from the eye, on the side of the sky; fill: what falls on him from above; dark, lit: so much light on him (as the picture shows it) and it is there wholly, not at all; color of the sky
 // most: no spot of him counts for more light than this; back, brim: what is lit round him gives back to him, over all of him and along his outline
 constructor(g){this.g=g;this.edge=2.8;this.fill=.78;this.dark=.10;this.lit=.23;this.color=[.70,.84,1.12];this.most=.45;this.back=7;this.brim=14;this.meter=g.kernel('light on the hero',['hero-meter']);this.sky=g.draw('sky on the hero',['hero-rim'],{targets:['rgba16float'],blend:'add',mask:7});this.f=new Float32Array(16);this.A=g.buf('hero in the dark',64,GPUBufferUsage.UNIFORM);this.o=g.storage('light on the hero',new Float32Array(8),GPUBufferUsage.COPY_SRC);this.new=true}
 // onto the lit picture, before water, glass and air are laid over it
 run(e,pipe,p,exp,dt){if(!p)return;const f=this.f,E=frame.uV.value.elements;let x0=1,y0=1,x1=0,y1=0;for(const s of [-1.1,1.1])for(const y of [-.7,2.15]){V.set(p.x+E[0]*s,p.y+y,p.z+E[8]*s).applyMatrix4(frame.uVPn.value);if(!(V.z>0&&V.z<1))return;x0=Math.min(x0,V.x*.5+.5);x1=Math.max(x1,V.x*.5+.5);y0=Math.min(y0,.5-V.y*.5);y1=Math.max(y1,.5-V.y*.5)}
  if(x1<=0||y1<=0||x0>=1||y0>=1)return;f.set([Math.max(0,x0),Math.max(0,y0),Math.min(1,x1),Math.min(1,y1),...this.color,exp,this.dark,this.lit,this.edge,this.fill,this.most,this.back,this.brim,0]);/* how fast it follows: as an eye does */const k=this.new?1:1-Math.exp(-Math.max(dt,0)*2.5);this.new=false;const g=this.g,q=g.d.queue;q.writeBuffer(this.A,0,f);q.writeBuffer(this.K??=g.buf('hero in the dark, pace',16,GPUBufferUsage.UNIFORM),0,new Float32Array([k,0,0,0]));
  const {gD:tD,g0,g1,g2,g3,t}=pipe;this.meter.run(e,{g0,g3,tNow:t.lit,A:this.A,K:this.K,oM:this.o});const s=g.pass(e,'sky on the hero',[t.lit]);this.sky.use(s,{tD,g0,g1,g2,g3,A:this.A,M:this.o});s.draw(6);s.end()}
}
