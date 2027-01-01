/* A DRESSED STRETCH AS WRITTEN (carved-road.js) TURNED INTO PLACES. No three in here; the workers ask it. How such a file is written: js/wild/README.md.
   Where something lies is said in one of two ways:
     m, off    metres along the stretch's road from its beginning, and metres beside its middle: + to the right of who walks it that way, - to the left
     x, z      metres of the plan, after the word 'at'
   An area is a ring of plan points, {band:[m0,m1,off0,off1]} along the road, or {spot:[m,off,r]} a round one */
import road from './carved-road.js';import {SHEET} from './sheet.js';import {group} from './groups.js';
export const STRETCHES=[road];
/* metres, the squares the dressing comes and goes in: those of the ground (js/wild/squares.js) */export const TILE=160;
const mix=(a,b,t)=>a+(b-a)*t;
export class Stretch{
 constructor(def,J){this.def=def;const w=this.way=J.ways.find(w=>w.name===def.way);if(!w)throw Error(def.id+': no way is called '+def.way);const D=this.D=[0];for(let i=1;i<w.line.length;i++)D.push(D[i-1]+Math.hypot(w.line[i][0]-w.line[i-1][0],w.line[i][1]-w.line[i-1][1]));this.long=Math.min(def.long,D[D.length-1])}
 // the spot m metres along and off metres to the right, and which way the road goes there (yaw as three has it: 0 is +z)
 at(m,off=0){const L=this.way.line,D=this.D,at=v=>{let a=0,b=D.length-1;while(b-a>1){const c=a+b>>1;D[c]<=v?a=c:b=c}const t=(v-D[a])/(D[b]-D[a]||1);return[mix(L[a][0],L[b][0],t),mix(L[a][1],L[b][1],t)]},p=at(m),q=at(m-5),r=at(m+5),tx=r[0]-q[0],tz=r[1]-q[1],l=Math.hypot(tx,tz)||1;return[p[0]-tz/l*off,p[1]+tx/l*off,Math.atan2(tx,tz)]}
 ring(a){if(Array.isArray(a))return a;if(a.ring)return a.ring;if(a.spot){const [m,o,r]=a.spot,[x,z]=this.at(m,o);return Array.from({length:14},(_,i)=>{const t=i/14*Math.PI*2,k=r*(1+.13*Math.sin(t*3+m)+.09*Math.sin(t*5+o));return[x+Math.cos(t)*k,z+Math.sin(t)*k]})}
  const [m0,m1,a0,a1]=a.band,A=[],B=[],n=Math.max(1,Math.round((m1-m0)/8));for(let i=0;i<=n;i++){const m=mix(m0,m1,i/n);A.push(this.at(m,a0).slice(0,2));B.push(this.at(m,a1).slice(0,2))}return[...A,...B.reverse()]}
 // [kind, m, off, {}] or [kind, 'at', x, z, {}] => {kind, x, z, road: which way the road goes there, o}
 thing(t){if(t[1]==='at')return{kind:t[0],x:t[2],z:t[3],road:0,o:t[4]||{}};const [x,z,y]=this.at(t[1],t[2]);return{kind:t[0],x,z,road:y,o:t[3]||{}}}
 /* ALL that stands on it: the lines written by hand, the groups it adds itself (more: [group, x, z, {how}], the sheet's own form), and what the build sheet sets there (sheet: which of its stretches): its groups of plants (groups.js; the stretch's own `groups` may say how one is laid, or null for not at all) and its landmarks, each of the pieces the stretch's `marks` names, [kind, metres east, metres south, {how}] from the landmark's middle */
 get all(){if(this.all_)return this.all_;const d=this.def,L=[...d.things];for(const id of d.sheet||[]){const s=SHEET[id];for(const [k,x,z] of s.stands){const how=d.groups?.[k+' '+x+','+z];if(how!==null)L.push(...this.clear(group(k,x,z,how)))}for(const m of s.marks)for(const [k,x,z,o] of d.marks?.[m.id]||[])L.push([k,'at',m.at[0]+x,m.at[1]+z,o])}for(const [k,x,z,how] of d.more||[])L.push(...this.clear(group(k,x,z,how)));return this.all_=L}
 /* a group set close to the road leaves out what would grow on its slabs, and what would grow on a raised walk */
 clear(L){const on=(l,x,z,r)=>{for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],X=b[0]-a[0],Z=b[1]-a[1],t=Math.min(1,Math.max(0,((x-a[0])*X+(z-a[1])*Z)/(X*X+Z*Z||1)));if(Math.hypot(x-a[0]-X*t,z-a[1]-Z*t)<r)return true}return false},r=this.way.w/2+.9;return L.filter(t=>!on(this.way.line,t[2],t[3],r)&&!(this.def.raised||[]).some(w=>!w.along&&(on(w.line,t[2],t[3],w.half+1)||Math.hypot(t[2]-w.end.at[0],t[3]-w.end.at[1])<w.end.r+1)))}
 // how whole the paving is, m metres along
 whole(m){const W=this.def.paving;if(!W||m<W[0][0]||m>this.long)return 0;for(let i=1;i<W.length;i++)if(m<=W[i][0])return mix(W[i-1][1],W[i][1],(m-W[i-1][0])/(W[i][0]-W[i-1][0]));return W[W.length-1][1]}
 // the paved line in pieces some four metres long: [[x,z],[x,z],how whole]
 /* metres of the road that a bridge carries: nothing is painted there, its model has its own slabs */
 bridged(m){return(this.def.raised||[]).some(w=>w.along&&w.open&&m>w.open.from&&m<w.open.to)}
 paved(){const o=[];if(this.def.paving)for(let m=this.def.paving[0][0];m<this.long;m+=4)if(!this.bridged(m+.5)||!this.bridged(m+3.5))o.push([this.at(m).slice(0,2),this.at(Math.min(m+4,this.long)).slice(0,2),this.whole(m+2),m]);return o}
 /* THE PICTURE OF ITS SLABS, for gpu/wild/ground.js: every two metres how far along the road (r), how far beside its middle (g, + right) and how whole the slabs are there (b), so that they lie in the road's own direction. A raised walk counts from 5000 on */
 slabs(){const c=2,P=[],road=this.paved();for(const [a,b] of road)P.push(a,b);const R=(this.def.raised||[]).filter(w=>!w.along);for(const w of R){for(const p of w.line)P.push(p);const [x,z]=w.end.at,r=w.end.r;P.push([x-r,z-r],[x+r,z+r])}const X=P.map(p=>p[0]),Z=P.map(p=>p[1]),x0=Math.floor((Math.min(...X)-12)/c)*c,z0=Math.floor((Math.min(...Z)-12)/c)*c,w=Math.ceil((Math.max(...X)+12-x0)/c),h=Math.ceil((Math.max(...Z)+12-z0)/c),D=new Float32Array(w*h*4),near=new Float32Array(w*h).fill(1e9);for(let i=0;i<w*h;i++)D[i*4+2]=-1;
  const run=(a,b,s0,s1,k,r,keep)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz||1,l=Math.sqrt(L);for(let j=Math.max(0,Math.floor((Math.min(a[1],b[1])-r-z0)/c));j<Math.min(h,Math.ceil((Math.max(a[1],b[1])+r-z0)/c));j++)for(let i=Math.max(0,Math.floor((Math.min(a[0],b[0])-r-x0)/c));i<Math.min(w,Math.ceil((Math.max(a[0],b[0])+r-x0)/c));i++){const x=x0+(i+.5)*c-a[0],z=z0+(j+.5)*c-a[1],t=Math.min(1,Math.max(0,(x*dx+z*dz)/L)),d=Math.hypot(x-dx*t,z-dz*t),q=j*w+i;if(d>r||d>=near[q]||keep?.(q))continue;near[q]=d;const t1=(x*dx+z*dz)/L;D[q*4]=s0+(s1-s0)*t1;D[q*4+1]=(dx*z-dz*x)/l;D[q*4+2]=k}};
  road.forEach(([a,b,k,m])=>run(a,b,m,m+4,k,9));const way=near.slice();near.fill(1e9);for(const q of R){let s=5000;for(let i=1;i<q.line.length;i++){const a=q.line[i-1],b=q.line[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!q.open||s-5000+l/2<q.open.from||s-5000+l/2>q.open.to)run(a,b,s,s+l,q.whole??.9,9,i=>way[i]<5.2);s+=l}}
  for(let i=0;i<w*h;i++)if(D[i*4]>=5000){D[i*4+2]*=Math.min(1,Math.max(0,(D[i*4]-5004)/1))}return{x0,z0,c,w,h,D,ends:R.map(q=>[...q.end.at,/* a floor that is a model is not painted as well */q.end.painted??q.end.r])}}
 // the box round everything it has, in whole metres
 get box(){if(this.box_)return this.box_;const b=[1e9,1e9,-1e9,-1e9];for(const g of this.def.grass||[])for(const [x,z] of this.ring(g)){b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],z);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],z)}return this.box_=b.map((v,i)=>i<2?Math.floor(v)-4:Math.ceil(v)+4)}
}
