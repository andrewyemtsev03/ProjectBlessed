// The Ember step as one sees it: the way he went goes up in a short lick of real fire and thin smoke (wgsl/ember-step.wgsl), out in under a second. Its light is the lamp of the fight's own fires (pair-fx.js).
// The rules are js/weapons.json's and js/relics.js's, and nothing here changes them: the ground goes on burning whoever stands in it for as long as they say, and those who burn show it on their own bodies.
//   lit(fire)   a new fire of the rules (js/weapons-skills.js: 'flame' {fire}): asked every moment, answered once
import {frame} from './frame.js';
export const FILES=['ember-step'],LASTS=.95;
export class EmberStep{
 constructor(w){this.w=w;this.g=w.g;this.seen=new WeakSet();this.f=new Float32Array(12);this.t0=-99}
 async load(){const g=this.g;await g.load(FILES.filter(f=>!g.files[f]));this.A=g.buf('ember step',48,GPUBufferUsage.UNIFORM);this.k=g.draw('ember step',FILES,{targets:['rgba16float'],blend:'over',cull:'front'});this.w.shine.push((p,tD)=>this.draw(p,tD))}
 lit(fire,pair){if(this.seen.has(fire))return;this.seen.add(fire);const {a,b,e}=fire,x=b.x-a.x,z=b.z-a.z,L=Math.hypot(x,z);if(L<.2)return;const s=x/L,c=z/L,W=this.w.wind,g=W?.gust?W.gust(a.x,a.z):0,wx=(W?.x||0)*g,wz=(W?.z||0)*g;this.t0=this.w.t;this.f.set([a.x,a.y,a.z,L,s,c,0,Math.random()*9,b.y-a.y,(e.wide||.4)*.5,wx*s+wz*c,wx*c-wz*s]);
  pair?.light([a.x+x*.55,a.y+(b.y-a.y)*.55+.55,a.z+z*.55],[1,.36,.075],30,.62,.07)}
 clear(){this.t0=-99}
 draw(p,tD){const t=this.w.t-this.t0;if(!(t>=0&&t<LASTS)||!this.k?.p)return;this.f[6]=t;this.g.d.queue.writeBuffer(this.A,0,this.f);this.k.use(p,{A:this.A,tD});p.draw(36)}
}
