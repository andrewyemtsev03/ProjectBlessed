/* THE GROUND OF THE DROWNED STEPS out of plan.mjs: at(x,z) gives {V how high the ground lies that one sees, H how high he stands there, W metres he can still walk (minus: beyond), J how much of it is the floor of the wood, K what he stands on: 0 ground, 1 a carved slab, 2 a tread or paving, 3 rock}.
   And slabs(), treads(): the same stones as shapes, for the walk mesh, the anchors and the map */
import fs from 'node:fs';import * as P from './plan.mjs';
export const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,len=Math.hypot;
const hash=(i,j)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};export const noise=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)};
const smin=(a,b,k)=>{const h=cl(.5+.5*(b-a)/k);return b+(a-b)*h-k*h*(1-h)};
// the country, a soft sheet through the plan's heights (Catmull and Rom)
const CR=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
export const country=(x,z)=>{const C=P.COUNTRY,u=cl((x-C.x0)/C.c,0,C.nx-1.001),v=cl((z-C.z0)/C.c,0,C.h.length/C.nx-1.001),i=Math.floor(u),j=Math.floor(v),n=C.h.length/C.nx,g=(a,b)=>C.h[cl(b,0,n-1)*C.nx+cl(a,0,C.nx-1)],r=[-1,0,1,2].map(k=>CR(g(i-1,j+k),g(i,j+k),g(i+1,j+k),g(i+2,j+k),u-i));return CR(...r,v-j)};
// how far from the edge of a ring, minus inside; at which side of it, and how far along that
const ring=(R,x,z)=>{let d=1e9,k=0,s=0,inn=false;for(let i=0,j=R.length-1;i<R.length;j=i++){const [ax,az]=R[j],[bx,bz]=R[i],ex=bx-ax,ez=bz-az,t=cl(((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez)),q=len(x-ax-ex*t,z-az-ez*t);if(q<d){d=q;k=j;s=t}if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)inn=!inn}return{d:inn?-d:d,k,s}};
const curve=(L,x)=>{let i=0;while(i<L.length-2&&L[i+1][0]<x)i++;const a=L[i],b=L[i+1],p=L[Math.max(0,i-1)],q=L[Math.min(L.length-1,i+2)],h=b[0]-a[0],t=cl((x-a[0])/h),m=(u,v)=>v[0]===u[0]?0:(v[1]-u[1])/(v[0]-u[0])*h,m0=i?m(p,b):0,m1=i<L.length-2?m(a,q):0,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*a[1]+(t3-2*t2+t)*m0+(3*t2-2*t3)*b[1]+(t3-t2)*m1};
export const sand=x=>curve(P.SAND,x);
/* A LEG OF THE STAIR in its own measure: u metres from its lowest riser on, v to its side (left of whoever climbs is minus) */
export const LEG=P.LEGS.map(L=>{const [dx,dz]=(l=>L.to.map(v=>v/l))(len(...L.to)),F=P.FLIGHT,parts=[];let u=0,y=L.y;for(let i=0;i<3;i++){parts.push({kind:'flight',u0:u,u1:u+F.long,y0:y,y1:y+F.up});u+=F.long;y+=F.up;if(i<2){parts.push({kind:'flat',u0:u,u1:u+L.flats[i],y0:y,y1:y});u+=L.flats[i]}}
 return{...L,d:[dx,dz],long:u,top:y,parts,into:(x,z)=>{const a=x-L.foot[0],b=z-L.foot[1];return[a*dx+b*dz,-a*dz+b*dx]},out:(u,v)=>[L.foot[0]+dx*u-dz*v,L.foot[1]+dz*u+dx*v],
 /* the line through the middle of the steps */line:u=>{for(const p of parts)if(u<p.u1)return mix(p.y0,p.y1,cl((u-p.u0)/(p.u1-p.u0)));return y},
 /* the tread itself */tread:u=>{for(const p of parts)if(u<p.u1)return p.kind==='flat'?p.y0:p.y0+Math.min(F.steps,Math.floor((u-p.u0)/F.run+1e-6)+1)*F.rise;return y}}});
export const SIZE={knot:[6.2,5.73],wave:[7.2,3.84],broken:[5.5,6.13],walkers:[6.0,5.43],piece:[3.9,2.89]};
const shapes=JSON.parse(fs.readFileSync(new URL('./props/slab-edges.json',import.meta.url)));
/* every slab: what, where, and the line round its top, in the place's metres. Those that broke have more than one piece */
export const slabs=()=>P.SLABS.split('\n').flatMap(l=>l.split('|')).map(s=>s.trim()).filter(s=>s&&s[0]!=='#').map((s,i)=>{const [kind,x,z,turn,y,k='1']=s.split(/\s+/),a=+turn*Math.PI/180,c=Math.cos(a),n=Math.sin(a);if(!shapes[kind])throw Error('no such slab: '+s);return{id:'slab_'+String(i+1).padStart(2,'0'),kind,x:+x,z:+z,turn:+turn,y:+y,k:+k,rings:shapes[kind].map(R=>R.map(([u,v])=>[+x+(u*c+v*n)*k,+z+(-u*n+v*c)*k]))}});
const S=slabs().map(s=>{const A=s.rings.flat();return{...s,box:[Math.min(...A.map(p=>p[0])),Math.min(...A.map(p=>p[1])),Math.max(...A.map(p=>p[0])),Math.max(...A.map(p=>p[1]))]}});
export const slabAt=(x,z)=>{for(const s of S)if(x>s.box[0]-.3&&z>s.box[1]-.3&&x<s.box[2]+.3&&z<s.box[3]+.3)for(const R of s.rings){const q=ring(R,x,z);if(q.d<=0)return{s,d:q.d}}return null};
/* metres to the edge of the nearest slab, minus on it; 1.28 from there on */export const slabFar=(x,z)=>{let d=1.28;for(const s of S)if(x>s.box[0]-d&&z>s.box[1]-d&&x<s.box[2]+d&&z<s.box[3]+d)for(const R of s.rings)d=Math.min(d,ring(R,x,z).d);return d};
const along=(L,x,z)=>{let best=9,at=null;for(const l of L)for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],ex=b[0]-a[0],ez=b[1]-a[1],t=cl(((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez)),r=mix(a[2],b[2],t),d=len(x-a[0]-ex*t,z-a[1]-ez*t)/r;if(d<best){best=d;at=mix(a[3],b[3],t)}}return[best,at]};
/* the ring of the Last Step in its own measure: 1 at the crest of its hole, 1 at the foot of its rim */
const LT=P.LAST,lc=Math.cos(LT.turn*Math.PI/180),ls=Math.sin(LT.turn*Math.PI/180);export const lastAt=(x,z)=>{const a=x-LT.at[0],b=z-LT.at[1],u=a*lc-b*ls,v=a*ls+b*lc,n=LT.lip.length,t=(Math.atan2(v/LT.half[1],u/LT.half[0])/(2*Math.PI)+1)%1*n,i=Math.floor(t)%n;return{hole:len(u/LT.half[0],v/LT.half[1]),rim:len(u/LT.ring[0],v/LT.ring[1]),/* how high its glass lies at that side */lip:mix(LT.lip[i],LT.lip[(i+1)%n],ss(0,1,t-Math.floor(t)))}};
/* the edge of the floor. A wall of rock is no ruler: where nothing of the carvers stands before it, in the south-east, its foot goes in and out behind the rocks */const edgeOf=(x,z)=>{const f=ring(P.FLOOR,x,z),b=ss(-3.5,2,x)*ss(2,9,z);if(b>0)f.d-=b*((noise(x*.33+4,z*.33)-.5)*1.5+(noise(x*.95+1,z*.95+6)-.5)*.75);f.bay=b;return f};
// the way from the north to the head of the stair
const way=(x,z)=>{let d=99,y=0;for(let i=1;i<P.PATH.length;i++){const a=P.PATH[i-1],b=P.PATH[i],ex=b[0]-a[0],ez=b[1]-a[1],t=cl(((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez)),q=len(x-a[0]-ex*t,z-a[1]-ez*t);if(q<d){d=q;y=mix(a[2],b[2],t)}}return{d,y}};
/* THE GROUND. Whatever was cut into the hill is a floor with a bank that goes up from its edge; the lowest of them all has the say, and where none reaches it is the country */
export function at(x,z){const rough=(noise(x*.31,z*.31)-.5)*.5+(noise(x*.83+7,z*.83)-.5)*.22,N=country(x,z)+(noise(x*.11+3,z*.11)-.5)*1.3+rough*.6;
 // the floor
 const f=edgeOf(x,z),A=P.FLOOR[f.k],[r0,r1]=A[4]||[.35,1.15],B=P.FLOOR[(f.k+1)%P.FLOOR.length],wall=mix(A[2],B[2],f.s),slope=mix(A[3],B[3],f.s);let F=sand(x)+(noise(x*.42,z*.42)-.5)*.09*ss(46,30,x)+(noise(x*.2,z*.2+9)-.5)*.5*ss(40,56,x);
 const up=f.d<0?0:wall*ss(r0,r1,f.d)+Math.max(0,f.d-mix(.25,1.0,cl(wall)))*slope;F+=up*(1+rough*.35)+(wall<.5?ss(0,3,f.d)*rough*.5:0);
 // the legs, and the floors between them
 let cut=F,tread=null,wood=0;const inn=f.d;for(const L of LEG){const [u,v]=L.into(x,z);if(u<-4||u>L.long+6)continue;const side=Math.abs(v)-(P.FLIGHT.width/2+.55),south=L.id==='lower'?v<0:v<0;/* seen from above: for who climbs west, south is at his left */const flat=L.parts.some(p=>p.kind==='flat'&&u>=p.u0&&u<p.u1)||u>L.long,out=Math.abs(v)-P.FLIGHT.width/2;if(u>3&&u<L.long+2&&out<.8)wood=1;/* earth lies up against the sides of the flights */const q=L.line(cl(u,0,L.long))-(flat?.05:.10-.14*ss(-.28,-.03,out)*ss(1.0,.45,out)),e=Math.max(side,0,u-L.long-1.2,u<0?-u*9:0),s=(south?(L.id==='lower'?1.15:.82):.70);cut=smin(cut,q+(e>0?Math.max(0,e-.15)*s*(1+rough*.5):0),.35);if(u>=-.02&&u<=L.long&&Math.abs(v)<P.FLIGHT.width/2-.03)tread=L.tread(u)}
 {const q=ring(P.TERRACE.ring,x,z),e=q.d-.55;cut=smin(cut,P.TERRACE.y-.05+(e>0?e*(z>-5?1.25:.70)*(1+rough*.4):0),.12);if(q.d<-.05)tread=Math.max(tread??-9,P.TERRACE.y)}
 {const d=len(x-P.HEAD.at[0],z-P.HEAD.at[1])-P.HEAD.r;cut=smin(cut,P.HEAD.y+.01+(d>0?d*.72*(1+rough*.4):0),.12);const w=way(x,z);cut=smin(cut,w.y+(w.d>P.PATHHALF?(w.d-P.PATHHALF)*.62*(1+rough*.5):-.05*ss(P.PATHHALF,0,w.d)),.16)}
 let V=Math.min(cut,N);if(cut<N+1)V=smin(cut,N,1.1);
 /* toward its northern and its southern rim the floor of the sea becomes the country's: so the shoreline and the shallows go on beyond it and no edge shows in the water (js/steps-patch.js) */{const w=ss(34,50,x)*ss(P.EVEN,0,P.HALF[1]-Math.abs(z));if(w>0)V=mix(V,country(x,z)+rough*.3,w)}
 // what stays wet
 const [l,bed]=along(P.LANE,x,z);if(l<1.5&&inn<1)V=mix(V,Math.min(V,bed+(noise(x*.9,z*.9)-.5)*.05),ss(1.34,.50,l));
 // and sand that has run up over an edge
 const k=slabAt(x,z);for(const [dx,dz,r,h] of P.DRIFTS){const d=len(x-dx,z-dz)/r*(1+(noise(x*1.3+dx,z*1.3)-.5)*.5);if(d<1){const top=k?k.s.y:sand(x);V=Math.max(V,mix(V,sand(x)+.02+h*(k?1:.9)+(k?0:0),(1-d*d)**1.5))}}
 /* from the edge of the floor on the wood begins; by the sea the sand goes on */const J=Math.max(wood,ss(.15,1.7,inn)*ss(.45,1.1,V+rough*.4));let H=V,K=0;if(k&&k.s.y>V){H=k.s.y;K=1}if(tread!==null&&tread>H-.5){H=tread;K=2}
 /* down the hole. Up to a hand's breadth from its crest the sand lies over the foot of the glass, and dips under it there: so the edge one sees is the one they make with each other */
 const q=lastAt(x,z);if(q.hole<2.5&&inn<1){V=mix(q.lip+.035-.05*ss(1.2,1.7,q.hole)-.28*ss(1.12,1.00,q.hole),V,ss(1.45,2.5,q.hole));V=mix(-4.6,V,ss(.96,1.05,q.hole))}
 return{V,H:Math.max(H,q.rim<1?-9:V),J,K,N,inn,hole:q}}
/* how far he can walk, as a number of metres: inside the floor, on the stair, its floors and the way. Things take their own share of it (lay.mjs) */
const flank=x=>{const L=P.REACH.flank;let i=1;while(i<L.length-1&&x<L[i][0])i++;const a=L[i-1],b=L[i];return mix(a[1],b[1],cl((x-a[0])/(b[0]-a[0])))};
export function free(x,z){let w=-9;const f=edgeOf(x,z);w=Math.max(w,Math.min(-f.d-.12-1.2*f.bay/* behind the rocks there is ground, but not for him */,P.REACH.x-x,x-P.REACH.west,x<-26.3&&z>-.9?z-flank(x):9));for(const L of LEG){const [u,v]=L.into(x,z);w=Math.max(w,Math.min(P.FLIGHT.width/2-.12-Math.abs(v),u+1.2,L.long+1.2-u))}w=Math.max(w,-ring(P.TERRACE.ring,x,z).d-.1);w=Math.max(w,P.HEAD.r-len(x-P.HEAD.at[0],z-P.HEAD.at[1]));const q=way(x,z);w=Math.max(w,Math.min(P.PATHHALF+.35-q.d,z+38.2));const r=lastAt(x,z);/* the rim of the Last Step: nobody steps over it */w=Math.min(w,(r.rim-1.03)*4.2);/* nor over the ropes before it */for(let i=1;i<P.ROPES.length;i++){const [ax,az]=P.ROPES[i-1],[bx,bz]=P.ROPES[i],ex=bx-ax,ez=bz-az,t=cl(((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez));w=Math.min(w,len(x-ax-ex*t,z-az-ez*t)-.30)}return w}
