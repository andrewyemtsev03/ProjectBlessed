// The Frog Medusa's gaze and leap as one sees them. What is where are the plain numbers of js/medusa-tells.js, handed over by her rules (js/fight-medusa.js) step by step; nothing here decides anything, and nothing here moves without step(dt), so a pause, a held blow and a reset are those of the fight.
//  world.medusaFx=new MedusaFX(world);(world.wait??=[]).push(world.medusaFx.load())
//  each step: gaze(q|null), leap(q|null), stone(q|null), step(dt)     once: launch({x,z}), land({x,z,r,power})     clear()
//  crust, ring of sand   in the G-buffer, before the light (wgsl/medusa-stone.wgsl; how far each spot has turned: medusa-map.wgsl)
//  her light             on the lit picture (medusa-light.wgsl), her eyes after it (medusa-eyes.wgsl)
//  flying sand, chips    grains of the fight like any other (gpu/fight-fx.js); without a fight none fly
// The renderer is not changed: the pass over the G-buffer hangs itself behind fx.seen of this one fight. While there is nothing to show no pass runs.
import {Tells,SIDE} from '../../js/medusa-tells.js';
export const FILES=['medusa-at','medusa-map','medusa-stone','medusa-light','medusa-eyes'];
const N=352,H='rgba16float',R=Math.random,pn=()=>R()*2-1,TAU=Math.PI*2,SAND=.3/* kinds of grains (grain.wgsl): dust of dry earth */,GRIT=2,CLOD=4,some=n=>{const m=n|0;return m+(R()<n-m?1:0)};
export class MedusaFX extends Tells{
 constructor(w,o){super(o);this.w=w;this.g=w.g}
 async load(){const g=this.g,U=globalThis.GPUBufferUsage;await g.load(FILES.filter(f=>!g.files[f]));this.M=g.buf('medusa',this.f.byteLength,U.UNIFORM);this.map=[0,1].map(i=>g.tex('medusa crust '+i,N,N,H));
  this.kM=g.kernel('medusa crust',['medusa-map']);this.dS=g.draw('medusa stone',['medusa-stone'],{targets:['rgba8unorm',H]});this.dL=g.draw('medusa light',['medusa-light'],{targets:[H],blend:'over'});this.dE=g.draw('medusa eyes',['medusa-eyes'],{vs:'vEye',fs:'fEye',targets:[H],blend:'add'});
  await g.ready();this.w.lays.push(p=>this.light(p));this.w.shine.push((p,tD)=>this.eyes(p,tD));this.ok=true;return this}
 /* ---- the fight ---- */
 get grains(){return this.w.fx?.g}
 y(x,z){return this.w.ground(x,z)??0}
 // a cloud never stands before the hero: whatever is born within a step of him stays small and thin
 puff(x,z,h,vx,vy,vz,T,s,a){const p=this.w.subject?.p,d=p?Math.hypot(x-p.x,z-p.z):9,k=d<1.6?.35:1;this.grains?.puff(x,this.y(x,z)+h,z,vx,vy,vz,T,s*(.6+.4*k),a*k,SAND)}
 bit(x,z,h,vx,vy,vz,T,s,k=GRIT){this.grains?.bit(x,this.y(x,z)+h,z,vx,vy,vz,T,s,k,1.6)}
 launch({x,z}){for(let i=0;i<16;i++){const a=i/16*TAU+pn()*.2,s=Math.sin(a),c=Math.cos(a);this.puff(x+s*.8,z+c*.8,.08,s*(1.6+R()),.5+R()*.8,c*(1.6+R()),.8+R()*.5,.26+R()*.2,.6)}for(let i=0;i<60;i++){const a=R()*TAU,s=Math.sin(a),c=Math.cos(a),v=1+R()*3;this.bit(x+s*.7,z+c*.7,.05,s*v,1.5+R()*3.5,c*v,.6+R()*.5,.007+R()*.010)}}
 // the ring of dust runs along the ground to the edge of the blow and is braked there; clods go up inside it. Nothing of it hangs where the hero has to see her next move
 land(q){super.land(q);const {x,z,r,power:k}=this.hits[0],n=Math.round(64+34*k);for(let i=0;i<n;i++){const a=(i+R()*.6)/n*TAU,s=Math.sin(a),c=Math.cos(a),v=r*(1.9+.45*pn());this.puff(x+s*r*.35,z+c*r*.35,.07+R()*.08,s*v,.45+R()*.7,c*v,.7+R()*.55,.20+R()*.20,.80*(.6+.4*k))}
  for(let i=0,m=110+90*k;i<m;i++){const a=R()*TAU,s=Math.sin(a),c=Math.cos(a),l=r*(.3+.6*R()),v=1.2+R()*3.2;this.bit(x+s*l,z+c*l,.04,s*v,1.4+R()*R()*5*(.5+.5*k),c*v,.55+R()*.6,.010+R()*R()*.026,R()<.12?CLOD:GRIT)}}
 stone(q){const was=this.S;super.stone(q);if(!q)return;const y=q.y??this.y(q.x,q.z);/* chips off him: few while it climbs, all at once when it breaks */const n=q.broken?46:this.S&&(!was||this.S.k>was.k+.0005)?some(1.1*this.S.k):0;for(let i=0;i<n;i++){const a=R()*TAU,v=q.broken?1.2+R()*2.6:.3+R()*.6;this.grains?.bit(q.x+Math.sin(a)*.24,y+.1+R()*(q.broken?1.5:.2+1.2*q.k),q.z+Math.cos(a)*.24,Math.sin(a)*v,q.broken?.6+R()*2.2:.3+R()*.5,Math.cos(a)*v,.5+R()*.5,.006+R()*.009,GRIT,2.4)}
  if(q.broken)for(let i=0;i<7;i++){const a=i/7*TAU;this.grains?.puff(q.x+Math.sin(a)*.3,y+.08,q.z+Math.cos(a)*.3,Math.sin(a)*1.3,.2,Math.cos(a)*1.3,.5,.13,.12,SAND)}}
 clear(){super.clear()}
 step(dt){super.step(dt);const F=this.w.fx;if(this.ok&&F&&F!==this.hung){this.hung=F;const seen=F.seen;F.seen=e=>{seen?.call(F,e);if(this.w.fx===F)this.stoneAt(e)}}if(!(dt>0))return;const J=this.J,G=this.G;
  /* sand jumps along the edge she will come down on, more and higher the nearer she is, and is drawn inward: her air goes before her */if(J?.on){const p=J.p,n=some(dt*(J.air?150+170*p:70));for(let i=0;i<n;i++){const a=R()*TAU,s=Math.sin(a),c=Math.cos(a),l=J.r*(.97+.10*R()),v=J.air?1.2+1.6*p:.5;this.bit(J.x+s*l,J.z+c*l,.03,-s*v+c*1.3,.7+R()*(.8+2.2*p),-c*v-s*1.3,.35+R()*.35,.009+R()*.012)}
   if(J.air)for(let i=some(dt*60);i--;){const a=R()*TAU,s=Math.sin(a),c=Math.cos(a);this.puff(J.x+s*J.r,J.z+c*J.r,.06,-s*.9+c*1.1,.18,-c*.9-s*1.1,.55,.16,.42)}}
  /* flakes lift where the living edge of her light runs over the stone */if(G?.on&&G.live>.05)for(const e of [-1,1])for(let i=some(dt*34*G.live);i--;){const l=G.near+.8+R()*Math.max(0,this.reach(e*G.half)-G.near-.8),a=G.yaw+e*G.half;this.bit(G.x+Math.sin(a)*l,G.z+Math.cos(a)*l,.02,pn()*.3,.4+R()*.9,pn()*.3,.4+R()*.4,.005+R()*.007)}}
 /* ---- in the picture ---- */
 get res(){const F=this.w.fight;return{M:this.M,tGo:F.go,R:F.R}}
 get shows(){return this.ok&&!!this.w.fight?.go&&this.any}
 room(P){const s=P.iw+'x'+P.ih;if(this.sz===s)return;this.sz=s;for(const t of this.cp||[])t.destroy();this.cp=[this.g.tex('medusa c0',P.iw,P.ih,'rgba8unorm'),this.g.tex('medusa c1',P.iw,P.ih,H)]}
 stoneAt(e){if(!this.shows)return;const g=this.g,P=this.w.pipe,r=this.res;this.room(P);g.d.queue.writeBuffer(this.M,0,this.numbers());
  if(this.crust&&(this.owed>0||this.wipe)){this.kM.run(e,{...r,tO:this.map[0],oN:this.map[1]},N/8,N/8);this.map.reverse();this.owed=0;this.wipe=false}
  e.copyTextureToTexture({texture:P.g0},{texture:this.cp[0]},[P.iw,P.ih]);e.copyTextureToTexture({texture:P.g1},{texture:this.cp[1]},[P.iw,P.ih]);const s=g.pass(e,'medusa stone',[P.g0,P.g1]);this.dS.use(s,{...r,tD:P.gD,c0:this.cp[0],c1:this.cp[1],tC:this.map[0]});s.draw(3);s.end()}
 light(p){if(!this.shows||!this.G)return;this.dL.use(p,{...this.res,tD:this.w.pipe.gD});p.draw(3)}
 eyes(p,tD){if(!this.shows||!this.G)return;this.dE.use(p,{...this.res,tD});p.draw(6,2)}
}
