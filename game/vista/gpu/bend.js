// The enemies' bodies, bent on the card. Every enemy brings a Bend of his own (js/bellwraith.js, brokenwheel.js, scythecrow.js, bottledhand.js, lastdoor.js, lady.js) that moves some ten thousand points on the processor each frame.
// It keeps working out what the joints do; only the loop over the points is taken from it and done by wgsl/bend.wgsl. When a formula in one of those loops changes, bend.wgsl has to follow: tools/vista/gpu/bend.mjs compares the two, point by point.
import * as THREE from 'three';
const KIND={plain:0,bell:1,wheel:2,crow:3},STRIDE=[12,20,16,32],cl=(x,a,b)=>Math.max(a,Math.min(b,x)),BONES=128;
export const bendsOf=a=>[...new Set([a.bend,...(a.softs||[]),...(a.bends||[]).map(m=>m.userData.bend)])].filter(b=>b?.run&&b.pos&&b.M);
export class Soft{
 // spots: points whose place somebody goes on reading from b.pos.array
 constructor(g,b,spots=[]){this.g=g;this.b=b;const n=this.n=b.pos.count,k=this.kind=b.heaps?KIND.crow:b.air&&b.L?KIND.bell:b.S&&b.L?KIND.wheel:KIND.plain,s=STRIDE[k],F=new Float32Array(n*s),I=new Uint32Array(F.buffer);
  const put=(i,J,W)=>{let j=0;const o=i*s;for(let q=0;q<4;q++){j|=((J[q]??0)/12)<<(q*8);F[o+7+q]=W[q]??0}I[o+6]=j>>>0};
  if(k===KIND.crow)for(const h of b.heaps)for(let q=0;q<h.n;q++){const i=h.ids[q]/3,o=i*s,e=q*20;F.set(h.kind===2?[h.S[e],h.S[e+1],h.S[e+2],h.S[e+3],h.S[e+4],h.S[e+5]]:h.S.subarray(e,e+6),o);put(i,h.j>=0?[h.j]:h.J.subarray(h.at[q],h.at[q+1]),h.j>=0?[1]:h.W.subarray(h.at[q],h.at[q+1]));F[o+11]=h.kind;F.set(h.S.subarray(e+6,e+19),o+12);I[o+25]=h.I[q]*2}
  else for(let i=0;i<n;i++){const o=i*s,W=b.W||b.w;F.set(b.P.subarray(i*3,i*3+3),o);F.set(b.N.subarray(i*3,i*3+3),o+3);put(i,b.Jn.subarray(b.at[i],b.at[i+1]),W.subarray(b.at[i],b.at[i+1]));if(b.L)F[o+11]=b.L[i];if(k===KIND.bell)F.set(b.S.subarray(i*8,i*8+8),o+12);if(k===KIND.wheel)F.set(b.S.subarray(i*2,i*2+2),o+12)}
  if(b.twin)for(let i=0;i<b.twin.length;i+=2)I.copyWithin(b.twin[i]/3*s,b.twin[i+1]/3*s,b.twin[i+1]/3*s+s);
  /* whose points these are, and what they hang on: casters.js */this.F=F;this.s=s;b.pos.soft=this;this.rest=g.storage('soft rest',F);this.f=new Float32Array(16+4+40+232+BONES*12);this.u=new Uint32Array(this.f.buffer);this.U=g.buf('soft now',this.f.byteLength,GPUBufferUsage.UNIFORM);this.was=new Float32Array(16);this.k=(g.soft??=[])[k]??=g.kernel('bend',['bend'],'main',{KIND:k,STRIDE:s});
  for(const a of [b.pos,b.nor,b.prev]){a.setUsage(THREE.StaticDrawUsage);if(!g.b.get(a).buffer)g.b.createStorageAttribute(a)}
  // from here on his own loop has no points left, but for the few somebody reads
  const own=this.own={n:b.n,heaps:b.heaps,twin:b.twin,back:b.back,before:b.before,run:b.run},A=[b.pos,b.nor,b.prev],few=new Set(spots);if(b.heaps){b.heaps=b.heaps.map(h=>{const q=[...h.ids.keys()].filter(q=>few.has(h.ids[q]/3)),at=[0],J=[],W=[],S=new Float32Array(q.length*20);q.forEach((x,i)=>{S.set(h.S.subarray(x*20,x*20+20),i*20);if(h.j<0){J.push(...h.J.subarray(h.at[x],h.at[x+1]));W.push(...h.W.subarray(h.at[x],h.at[x+1]));at.push(J.length)}});return{...h,n:q.length,S,I:h.I.map?Uint16Array.from(q,x=>h.I[x]):h.I,ids:Uint32Array.from(q,x=>h.ids[x]),J:Uint16Array.from(J),W:Float32Array.from(W),at:Uint32Array.from(at)}}).filter(h=>h.n);b.twin=[]}b.n=0;if(own.back)b.back=()=>{};if(own.before)b.before=()=>{};
  b.run=(...a)=>{const v=A.map(x=>x.version);own.run.apply(b,a);A.forEach((x,i)=>x.version=v[i]);this.args=a;this.first=this.first||!!a[k===KIND.wheel?6:k===KIND.plain&&b.joint?2:3];this.due=true};this.first=true}
 // before the picture is drawn, once: into the encoder that also draws the shadow maps
 step(e){if(!this.due)return;const {b,f,u,kind:k,args:a}=this;f.set(this.first?b.last:this.was,0);u.set([this.n,this.first?1:0,b.local?1:0,0],16);const o=20;
  if(k===KIND.bell){const t=b.air[3];f.set([b.air[0],b.air[1],b.air[2],b.air[4],b.floor??.025,0,0,0,Math.sin(t*2.7),Math.cos(t*2.7),Math.sin(t*6.1),Math.cos(t*6.1),Math.sin(t*3.9),Math.cos(t*3.9),Math.sin(t*2.3),Math.cos(t*2.3)],o)}
  else if(k===KIND.wheel){const [,,,air,t,g]=a;f.set([air.x,air.y,air.z,.012+.040*g,Math.sin(t*6.3),Math.cos(t*6.3),Math.sin(t*10.7+1),Math.cos(t*10.7+1)],o)}
  else if(k===KIND.crow){const q=a[4],h=q.H,t=q.clock,g=q.gust,wx=cl(q.wx,-14,14),wy=cl(q.wy,-14,14),wz=cl(q.wz,-14,14),ww=Math.hypot(wx,wz),L=q.low,tf=t*(9+7*g)+400;f.set([tf,tf*1.7+1,g,ww, wx,wy,wz,.18*3/(ww+.1), q.off,h.flare,h.lag*.49,h.flare/1.3, ...b.c,L?L[0]:0, q.cx,q.cz,!L||L.every(x=>Math.abs(x-L[0])<.004)?1:0,0, ...(L||new Array(9).fill(0))],o);f.set(b.grid,o+40)}
  f.set(b.M,o+272);const c=this.g,B=x=>c.b.get(x).buffer;c.d.queue.writeBuffer(this.U,0,f);this.k.run(e,{A:this.U,rest:this.rest,oP:B(b.pos),oN:B(b.nor),oW:B(b.prev)},this.n/64);this.was.set(b.last);this.due=this.first=false;this.told=true}
}
