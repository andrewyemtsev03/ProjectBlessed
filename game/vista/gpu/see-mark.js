// The body of a great beast opens over a mark on the ground that lies under it or behind it, as it opens round the hero: the player sees through it what is about to be struck. Only bodies that say surface({see:'foe',over:[from,to]}) do (js/tyrant.js, js/clubtail.js).
// The shape is written once, here: a small picture of the mark seen from above, in the mark's own frame, says how far a body is open over each spot of it. material.js (over) and wgsl/see-join.wgsl (overAt) both look it up where the look through a point of the picture meets the ground. Widest along the furrow, which is what one has to read, less in the middle, so that the beast stays one beast; soft everywhere. What stands on the ground there, its feet, stays whole.
import * as THREE from 'three';import {frame} from './frame.js';
export const OVER={n:64,most:.66/* open at most: thinner, never gone */,mid:.26/* the middle of it against the furrow */,spot:.66/* the same where a foot or a club comes down: it is small, and the cracks in its middle are the place to be out of */,out:.55/* so far beside it, metres, it is closed again */,in:12,off:9};
const N=OVER.n,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const map=frame.tOver.value=new THREE.DataTexture(new Uint8Array(N*N),N,N,THREE.RedFormat);map.minFilter=map.magFilter=THREE.LinearFilter;map.needsUpdate=true;
// metres inside the edge of what mark() was told, x to its left, y ahead, as within() in ground-mark.wgsl
const ring=(a,r,q)=>Math.min((q.b-q.a>6.2?9:Math.min(a-q.a,q.b-a)*r),Math.min(r-q.r,q.R-r));
export const within=(q,x,y)=>{if(q.half!==undefined)return Math.min(q.half-Math.abs(x),y-q.r,q.R-y);const r=Math.hypot(x,y);if(q.spot)return q.R-r;const a=Math.atan2(x,y);return q.parts?.length?Math.max(...q.parts.map(p=>ring(a,r,p))):ring(a,r,q)};
export const open=(q,x,y)=>{const m=within(q,x,y),r=q.half!==undefined?y:Math.hypot(x,y);return ss(-OVER.out,-.12,m)*(1-(1-(q.spot?OVER.spot:OVER.mid))*ss(.18,.75,m))*(q.spot||q.parts?.length?1:/* it begins somewhere under the beast (ground-mark.wgsl), not at a line */ss(q.r-.1,q.r+1,r))};
export class Over{
 constructor(w){this.w=w;this.px=new Uint8Array(N*N);this.k=0}
 // every moment, with what mark() was told last, or null
 step(raw,q){const A=frame.uOver.value,B=frame.uOverA.value,C=frame.uOverB.value;if(q?.out!==undefined)q=null;/* it has landed: what runs on outward from it (ring) lies mostly clear of the beast */this.k=q?Math.min(1,this.k+raw*OVER.in):Math.max(0,this.k-raw*OVER.off);A.w=this.off?0:this.k*this.k*(3-2*this.k)*OVER.most*(q?.k??1);if(!q)return;
  A.x=q.x;A.y=q.y;A.z=q.z;const f=q.spot?0:q.face;B.set(Math.sin(f),Math.cos(f),0,0);const key=[q.half,q.a,q.b,q.r,q.R,q.spot,...(q.parts||[]).flatMap(p=>[p.a,p.b,p.r,p.R])].join();if(key===this.key)return;this.key=key;
  const e=OVER.out+.3,lane=q.half!==undefined,x0=lane?-q.half-e:-q.R-e,x1=-x0,y0=lane?q.r-e:-q.R-e,y1=q.R+e,p=this.px;C.set(x0,y0,1/(x1-x0),1/(y1-y0));for(let j=0;j<N;j++)for(let i=0;i<N;i++)p[j*N+i]=Math.round(255*open(q,x0+(i+.5)/N*(x1-x0),y0+(j+.5)/N*(y1-y0)));
  const g=this.w.g;g.d.queue.writeTexture({texture:g.of(map)},p,{bytesPerRow:N},[N,N])}
}
