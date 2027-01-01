// THE BRIDGE the town stands on (js/place-town.js): the round square, five arms of stone, the middle pier and the piers of the arms. Numbers from design/world/town.json; y 0 is the paving of the square (56 m above the sea there).
// Everything is even: five arms 72 degrees apart, all alike, a square that is round all the way, every row of houses on the same footprints.
import * as THREE from 'three';import {open,half} from '../js/town-streets.js';import {Heap,turned,polar,dir,RAD,TAU} from './town-shapes.js';
export const ARMS=[{id:'north',b:6,half:6.6,tall:-1},{id:'east',b:78,half:6.6,tall:1},{id:'south',b:150,half:6.6,tall:1},{id:'shore',b:222,half:6.6,tall:0},{id:'west',b:294,half:6.6,tall:-1}];// tall: the side (looking out) whose houses stand on the paving and show their fronts: 1 right, -1 left, 0 both. On the other, the eye's side, they hang lower
export const PIER=17,RIM=22.4,FAR=97,COLLAR=7.56,WALK=36.8,GATE=100,END=118,WELL=60;
// the houses: two to a piece, from and to, metres from the middle. The same on both sides of every arm; between the pieces there is a parapet and the drop. CLEAR: the middle of an arm to a front
export const ROWS=[[29,41],[43,55],[64,76],[78,90]],CLEAR=6.0,HALL=6.0;
export const BED=-46,PIERS=[[42.5,51.5],[70.5,79.5]],SPANS=[[16,42.5],[51.5,70.5],[79.5,100]];
const sm=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};
// how high the paving of an arm lies, t metres from the middle: four metres down to the rim
export const fall=t=>{const k=Math.min(1,Math.max(0,t-25)/72);return -4*k*sm(-.15,.25,k)};
// a point t metres out along an arm and s metres to its right
export const on=(a,t,s=0,y=0)=>{const [dx,dz]=dir(a.b);return[dx*t-dz*s,y+fall(t),dz*t+dx*s]};
const arch=t=>{for(const [a,b] of SPANS)if(t>a&&t<b){const m=(a+b)/2,h=(b-a)/2,rise=h>12?12.5:9;return fall(t)-3.9-rise*(1-Math.sqrt(Math.max(0,1-((t-m)/h)**2)))}return null};
/* the five edges, each from the far end of one arm round to the far end of the next: points [x,y,z], the way out [nx,nz], metres so far, t: how far out on its arm (the curve: null) */
export function edges(){return ARMS.map((a,i)=>{const c=ARMS[(i+1)%5],R=RIM,b1=c.b<a.b?c.b+360:c.b,t0=Math.sqrt(R*R-a.half**2),t1=Math.sqrt(R*R-c.half**2),L=[],put=(p,n,t,arm)=>{const q=L[L.length-1];if(q&&Math.hypot(p[0]-q.p[0],p[2]-q.p[2])<.05)return;L.push({p,n,t,arm,d:q?q.d+Math.hypot(p[0]-q.p[0],p[2]-q.p[2]):0})};
  const steps=(from,to,l)=>{const n=Math.max(1,Math.round(Math.abs(to-from)/l));return Array.from({length:n+1},(_,k)=>from+(to-from)*k/n)},da=dir(a.b),dc=dir(c.b);const way=t=>[FAR,...ROWS.flat().reverse(),t].flatMap((v,k,l)=>k?steps(l[k-1],v,1.5).slice(k>1?1:0):[]);for(const t of way(t0))put(on(a,t,a.half),[-da[1],da[0]],t,a);
  const b0=a.b+Math.asin(a.half/R)/RAD,b2=b1-Math.asin(c.half/R)/RAD;const mid=(a.b+b1)/2,w=Math.asin((HALL+.05)/R)/RAD;for(const b of [...steps(b0,mid-w,4),...steps(mid-w,mid+w,4),...steps(mid+w,b2,4)])put([...polar(R,b).slice(0,1),0,polar(R,b)[1]],dir(b),null,null);for(const t of way(t1).reverse())put(on(c,t,-c.half),[dc[1],-dc[0]],t,c);return{L,R,a,c,b0,b2}})}
// may one stand there: m metres from every edge
export const inside=(x,z,m=0)=>{const r=Math.hypot(x,z);if(r<RIM-m)return true;for(let i=0;i<5;i++){const a=ARMS[i],[dx,dz]=dir(a.b),t=x*dx+z*dz,s=-x*dz+z*dx;if(t>0&&Math.abs(s)<a.half-m&&t<FAR)return true;}return false};
export function bridge({mats}){const root=new THREE.Group(),E=edges(),add=(H,m,n,o)=>{if(H.n){const q=H.mesh(m,n,o);root.add(q);return q}};
 // THE PAVING: rings round the lift, three metres of slabs each, parted by a course of dark stone and a drain
 const pave=new Heap(),course=new Heap(),drain=new Heap();
 const field=()=>[[()=>0,()=>360,320]];
 const slab=(H,r0,r1,y=0,rows=3)=>{const rm=(r0+r1)/2,rep=Math.max(1,Math.round(TAU*rm/3));for(const [f,g,n] of field(r0,r1))H.net(n,rows,(i,j)=>{const r=r0+(r1-r0)*j/rows,b=f(r)+(g(r)-f(r))*i/n,[x,z]=polar(r,b);return[x,y,z,b/360*rep*3,(r-r0)/(r1-r0)*Math.max(1,Math.round((r1-r0)/.6))*.6]},{to:()=>[0,1,0]})};
 const edge=(r,w=.34)=>slab(course,r,r+w,.0,1),gutter=(r,w=.30)=>{/* a shallow channel with iron gratings here and there */for(const [f,g,n] of field(r,r+w))drain.net(n,4,(i,j)=>{const q=r+w*j/4,b=f(q)+(g(q)-f(q))*i/n,[x,z]=polar(q,b);return[x,-[0,.045,.06,.045,0][j],z,b/360*Math.round(TAU*r/1.2)*1.2,j*.09]},{to:()=>[0,1,0]})};
 edge(COLLAR,.34);slab(pave,7.90,10.90);gutter(10.90);slab(pave,11.20,12.40,0,1);edge(12.40);slab(pave,12.74,15.74);edge(15.74);slab(pave,16.08,19.08);gutter(19.08);slab(pave,19.38,22.4);add(pave,mats.paving,'paving');
 for(const a of ARMS){const H=new Heap(),h=a.half,put=(s,t)=>{const p=on(a,t,s);return[p[0],p[1],p[2],s+.7,t]},up={to:()=>[0,1,0]},first=s=>Math.sqrt(RIM*RIM-s*s)-.02,sheet=(s0,s1,t0,t1,n,m)=>H.net(n,m,(i,j)=>{const s=s0+(s1-s0)*i/n,f=t0??first(s);return put(s,f+(t1-f)*j/m)},up);
  if(a.id!=='shore')sheet(-h,h,null,FAR+(open(a)?7:6),12,52);else{/* THE LONG WELL: a round hole in the paving, half way out (its kerb: js/place-town.js), with a shaft as far as one can look into it */const q=2,r=1.42;sheet(-h,h,null,WELL-q,12,24);sheet(-h,-q,WELL-q,WELL+q,4,3);sheet(q,h,WELL-q,WELL+q,4,3);sheet(-h,h,WELL+q,FAR+7,12,28);H.net(48,3,(i,j)=>{const f=i/48*TAU,c=Math.cos(f),s=Math.sin(f),k=q/Math.max(Math.abs(c),Math.abs(s)),l=k+(r-k)*j/3;return put(s*l,WELL+c*l)},up);
   const S=new Heap(),[wx,wy,wz]=on(a,WELL);S.net(40,5,(i,j)=>{const [x,z]=polar(1.46,i*9);return[wx+x,wy+.4-j*1.7,wz+z,i*9*RAD*1.46,j*1.7]},{ring:true,to:(x,y,z)=>[wx-x,0,wz-z]});add(S,mats.shaft,'long well')}
  /* beyond its gate the paving goes on as the head of that land's road */if(open(a)){const R=new Heap();R.net(10,32,(i,j)=>{const t=FAR+6.6+j,e=(i/10-.5)*2,w=half(a,t),p=on(a,t,e*w);return[p[0],p[1]-.05*Math.abs(e)**6,p[2],e*w+.7,t]},up);add(R,mats['paving '+a.id]||mats.paving,'road head '+a.id)}add(H,mats['paving '+a.id]||mats.paving,'paving '+a.id)}
 // THE EDGE: a cornice under the parapet and the wall below it
 const PRO=[[-.62,.035],[.26,.035],[.34,-.04],[.34,-.34],[.20,-.50],[.10,-.58],[.10,-1.25]];
 for(const e of E){const H=new Heap(),L=e.L;let s=0;for(let k=0;k+1<PRO.length;k++){const [o0,y0]=PRO[k],[o1,y1]=PRO[k+1],l=Math.hypot(o1-o0,y1-y0);/* the corner between two stretches: the way out of both, halved */const at=(i,o,y)=>{const q=L[i],w=L[i+1]||q;let [nx,nz]=q.n;if(Math.abs(w.n[0]-nx)+Math.abs(w.n[1]-nz)>.2){nx+=w.n[0];nz+=w.n[1];const c=(nx*nx+nz*nz)/2;nx/=c;nz/=c}return[q.p[0]+nx*o,q.p[1]+y,q.p[2]+nz*o]};
   H.net(L.length-1,1,(i,j)=>{const p=at(i,j?o1:o0,j?y1:y0);return[...p,L[i].d,s+j*l]});s+=l}
  /* which way a side looks is read off the edge itself */const N=H.N,W=L.length;for(let k=0;k<PRO.length-1;k++)for(let i=0;i<W*2;i++){const c=(k*W*2+i)*3,q=L[i%W],nx=PRO[k+1][1]-PRO[k][1],ny=PRO[k+1][0]-PRO[k][0],l=Math.hypot(nx,ny);N[c]=-nx/l*q.n[0];N[c+1]=ny/l;N[c+2]=-nx/l*q.n[1]}add(H,mats.ashlar,'edge')}
 // under each arm: its two sides down to the arches, a ring of voussoirs that stands out a little, the vault, the piers
 for(const a of ARMS){const H=new Heap(),T=[];for(let t=16.1;t<=98;t+=t<42?.75:.65)T.push(t);for(const [p,q] of PIERS)T.push(p+.01,q-.01,p-.02,q+.02);T.sort((x,y)=>x-y);const A=T.map(t=>arch(t)),piece=[];let run=[];T.forEach((t,i)=>{if(A[i]===null){if(run.length>1)piece.push(run);run=[]}else run.push(t)});if(run.length>1)piece.push(run);
  for(const s of [-1,1]){const h=a.half+.10,out=()=>{const [dx,dz]=dir(a.b);return[-dz*s,0,dx*s]};for(const R of piece){H.net(R.length-1,4,(i,j)=>{const t=R[i],top=fall(t)-1.2,bot=arch(t),y=top+(bot-top)*j/4,p=on(a,t,s*h);return[p[0],y,p[2],t,-y]},{to:out});
    /* the voussoirs */const V=(t,o)=>{const e=.4,d=(arch(Math.min(t+e,R[R.length-1]))-arch(Math.max(t-e,R[0])))/(2*e),l=Math.hypot(1,d);return[t-d/l*o,arch(t)+1/l*o]};for(const [o0,o1,h0,h1,to] of [[0,.85,.22,.22,out],[.85,.85,.22,0,()=>[0,1,0]],[0,0,.22,-.2,()=>[0,-1,0]]])H.net(R.length-1,1,(i,j)=>{const [t,y]=V(R[i],j?o1:o0),p=on(a,t,s*(h+(j?h1:h0)));return[p[0],y,p[2],R[i]*1.2,j*.85+.1]},{to})}}
  for(const R of piece)H.net(R.length-1,4,(i,j)=>{const t=R[i],s=(j/2-1)*(a.half+.1),p=on(a,t,s);return[p[0],arch(t),p[2],s,t*1.1]},{to:()=>[0,-1,0]});
  for(const [p,q] of PIERS){const top=fall((p+q)/2)-1.2,[dx,dz]=dir(a.b),rows=12,c=(y,k)=>{const g=(top-y)*.030+k,hs=a.half+.12+g,ht=(q-p)/2+g,m=(p+q)/2;return[[-hs,-ht],[hs,-ht],[hs,ht],[-hs,ht]].map(([s,t])=>{const w=on(a,m+t,s);return[w[0],y,w[2]]})};
   for(let f=0;f<4;f++){const g=(f+1)%4,nn=[[0,-1],[1,0],[0,1],[-1,0]][f],to=()=>[dx*nn[1]-dz*nn[0],0,dz*nn[1]+dx*nn[0]];H.net(4,rows,(i,j)=>{const y=top+(BED-4-top)*j/rows,C=c(y,0),u=i/4,A0=C[f],B0=C[g];return[A0[0]+(B0[0]-A0[0])*u,y,A0[2]+(B0[2]-A0[2])*u,Math.hypot(B0[0]-A0[0],B0[2]-A0[2])*(u-.5),-y]},{to});
    for(const y of [top-4.2,top-16.5,top-29]){const P0=c(y,.28),P1=c(y-.75,.28),Q0=c(y,0),Q1=c(y-.75,0),F=(A,B)=>H.net(1,1,(i,j)=>{const w=(j?B:A)[i?g:f];return[...w,i*10,j*.75]},{to:A===Q0?()=>[0,1,0]:B===Q1?()=>[0,-1,0]:to});F(Q0,P0);F(P0,P1);F(P1,Q1)}}}
  add(H,mats.ashlar,'arm '+a.id)}
 // the middle pier, a round tower with bands of iron, and where the square goes on over it a cone of stone that carries it
 const D=new Heap();turned(D,[[PIER+.02,-.6],[PIER+.1,-16],[PIER+1.5,BED-4]],0,360,120);for(const y of [-3.4,-17,-31])turned(D,[[PIER,y],[PIER+.45+(-y)*.02,y-.1],[PIER+.45+(-y)*.02,y-.8],[PIER,y-1.0]],0,360,120);add(D,mats.ashlar,'middle pier');
 const B=new Heap();for(const y of [-9.5,-24]){const r=PIER+.12+(-y)*.022;turned(B,[[r,y],[r+.16,y-.04],[r+.16,y-.60],[r,y-.64]],0,360,120);for(let b=0;b<360;b+=9){const [x,z]=polar(r+.2,b);B.beam([x,y-.32,z],.30,.9,.22,-b*RAD)}}add(B,mats.iron,'pier bands');
 for(const e of E){const H=new Heap(),b0=e.a.b,b1=e.c.b<b0?e.c.b+360:e.c.b,P=[[RIM+.1,-1.2],[RIM+.1,-3.0]];for(let k=1;k<=7;k++){const q=k/7*Math.PI/2;P.push([RIM+.1-(RIM-PIER)*Math.sin(q),-17+14*Math.cos(q)])}const n=Math.round((b1-b0)/3);H.net(n,P.length-1,(i,j)=>{const b=b0+(b1-b0)*i/n,[x,z]=polar(P[j][0],b);return[x,P[j][1],z,b*RAD*RIM,j*2.1]},{to:(x,y,z)=>[x,-20,z]});
  /* ribs under it */for(let b=e.b0+1;b<e.b2;b+=5){const [dx,dz]=dir(b);for(let j=1;j<P.length-1;j++){const [r0,y0]=P[j],[r1,y1]=P[j+1],l=Math.hypot(r1-r0,y1-y0);H.beam([dx*(r0+r1)/2,(y0+y1)/2-.15,dz*(r0+r1)/2],.7,.7,l+.3,Math.atan2(-dx,-dz),Math.atan2(y1-y0,r0-r1))}}add(H,mats.ashlar,'under the square')}
 // the shaft under the lift: as far as anybody can see it
 const S=new Heap();S.net(72,10,(i,j)=>{const [x,z]=polar(7.3,i*5),y=-.1-j*4.4;return[x,y,z,i*5*RAD*7.3,-y]},{ring:true,to:(x,y,z)=>[-x,0,-z]});add(S,mats.shaft,'shaft');
 add(course,mats.course,'courses');add(drain,mats.drain,'drains');
 // where he may walk: a flat skin, one metre from every edge. It ends where the chains hang: at WALK on an arm that is not open yet, else at END, eighteen metres beyond the middle of its gate
 const W=new Heap(),M=.80;W.net(96,12,(i,j)=>{const [x,z]=polar(.01+(RIM-M-.01)*j/12,i*3.75);return[x,0,z,0,0]},{ring:true,to:()=>[0,1,0]});
 for(const a of ARMS){const to=open(a)?END:WALK,m=open(a)?98:24;W.net(4,m,(i,j)=>{const t=20.6+(to-20.6)*j/m,h=Math.min(a.half-1.35,half(a,t)-(a.id==='shore'?1:.35)),p=on(a,t,-h+2*h*i/4);return[...p,0,0]},{to:()=>[0,1,0]})}
 /* and the floor of the Rest Place, which is open to the square (gpu/town-halls.js) */{const [dx,dz]=dir(258);W.net(6,4,(i,j)=>{const s=-4.9+10*i/6,r=20.9+4.1*j/4;return[dx*r-dz*s,.02*Math.min(1,j),dz*r+dx*s,0,0]},{to:()=>[0,1,0]})}
 return{root,edges:E,walk:W.mesh(mats.ashlar,'walk')}}
