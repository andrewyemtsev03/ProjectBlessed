/* The land of the Lost Shore, worked out from plan.mjs on a grid of 20 cm. compute() gives, for every point of it:
   H height of the ground | L height of the still water (0 the sea, more in the river and the pools; under the ground where it is dry) | S metres inland from where the still sea ends, minus: out to sea | W metres one can still walk before thicket or deep water, minus: beyond
   R how much of it is rock | J how much is floor of the forest | P how much is pebble of the river's bed */
import * as P from './plan.mjs';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const hash=(i,j)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export const noise=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*u*(u*(u*6-15)+10),b=v*v*v*(v*(v*6-15)+10);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)};
// a soft line through given points, any numbers after the first two go along
export const line=(p,step=.45)=>{const o=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)],n=Math.max(1,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/step));for(let k=0;k<n;k++){const t=k/n;o.push(b.map((_,j)=>j<2?.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t):mix(b[j],c[j],t)))}}o.push([...p.at(-1)]);return o};
// nearest point of a line: distance and the numbers that go along there
const near=(L,x,z,out)=>{let m=1e9,at=0,f=0;for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],dx=b[0]-a[0],dz=b[1]-a[1],t=cl(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)),ex=a[0]+dx*t-x,ez=a[1]+dz*t-z,d=ex*ex+ez*ez;if(d<m){m=d;at=i;f=t}}if(out){out.d=Math.sqrt(m);const a=L[at],b=L[at+1];for(let j=2;j<a.length;j++)out[j]=mix(a[j],b[j],f);out.t=(at+f)/(L.length-1)}return Math.sqrt(m)};
// z of a line at x, for the lines that run along the shore
const atX=(L,x)=>{let i=0;while(i<L.length-2&&L[i+1][0]<x)i++;const a=L[i],b=L[i+1];return mix(a[1],b[1],cl((x-a[0])/(b[0]-a[0]||1)))};
const step=(T,x)=>{let i=0;while(i<T.length-2&&T[i+1][0]<x)i++;const [a,p]=T[i],[b,q]=T[i+1],s=(q-p)/(b-a),k=j=>{const u=T[Math.max(0,j-1)],v=T[Math.min(T.length-1,j+1)];return(v[1]-u[1])/(v[0]-u[0])},t=cl((x-a)/(b-a)),h=b-a,m0=Math.sign(s)*Math.min(Math.abs(k(i)),3*Math.abs(s)),m1=Math.sign(s)*Math.min(Math.abs(k(i+1)),3*Math.abs(s));return(2*t*t*t-3*t*t+1)*p+(t*t*t-2*t*t+t)*h*m0+(3*t*t-2*t*t*t)*q+(t*t*t-t*t)*h*m1};
// how the beach climbs: metres inland, height
const BEACH=[[-60,-6],[-32,-4.2],[-22,-2.8],[-15,-1.6],[-11,-.92],[-8.5,-.56],[-6,-.38],[-3,-.20],[0,0],[2,.17],[4,.36],[6,.55],[8,.70],[10,.80],[13,.88],[17,.95],[22,1.08],[28,1.28],[40,1.6],[60,2.4]];
export const WL=line(P.WATER),JL=line(P.JUNGLE),RL=line(P.RIVER),WAYS=Object.fromEntries(Object.entries(P.WAYS).map(([k,v])=>[k,line(v)]));
const smax=(a,b,k)=>{const h=cl(.5+.5*(a-b)/k);return mix(b,a,h)+k*h*(1-h)};
const T=P.TEMPLE,ta=T.turn*Math.PI/180,tc=Math.cos(ta),ts=Math.sin(ta);
export const inTemple=(x,z)=>{const dx=x-T.foot[0],dz=z-T.foot[1];return[dx*tc-dz*ts,-dx*ts-dz*tc]};// e to the right, u toward the gate
export function at(x,z){const o={};
 let S=near(WL,x,z);if(z>atX(WL,x))S=-S;S+=(noise(x*.105+3,1.5)-.5)*1.3+(noise(x*.37+9,4.5)-.5)*.5;
 let dj=near(JL,x,z);if(z<atX(JL,x))dj=-dj;
 const wade=step(P.WADE,x);let walk=Math.min(dj+(noise(x*.38,z*.38)-.5)*.9,S+wade);const ways={};for(const k in WAYS){const d=near(WAYS[k],x,z,o);ways[k]=o[2]-d;const rough=k==='stair'||k==='bar'?0:(noise(x*.42+5,z*.42)-.5)*.7;walk=smax(walk,ways[k]+rough,.9)}
 // height
 const rock=cl(ss(68.5,75,x+(noise(x*.2,z*.2)-.5)*6)*ss(-13,-8,z-(noise(x*.15,3)-.5)*3)+ss(-91.5,-96,x+(noise(z*.3,8)-.5)*4));
 let y=step(BEACH,S)+(noise(x*.112+4,z*.112)-.5)*.17*ss(1.5,8,S)+(noise(x*.31,z*.31+9)-.5)*.055*ss(1,5,S)+(noise(x*.16+40,z*.16)-.5)*.16*ss(-2,-7,S);
 const e=Math.max(0,-walk)*ss(-3,2,S);y+=.42*ss(0,2.6,e)+.10*Math.max(0,e-2.6)+(noise(x*.2,z*.2)-.5)*.5*ss(1,6,e);
 // the lair, trampled flat
 {const k=ss(-2.5,1.5,ways.lair)*ss(-14,-19,z);y=mix(y,1.32+(noise(x*.22,z*.22)-.5)*.12,k)}
 // rock of the headland and the west end: a platform with steps
 if(rock>0){const k=ss(-4,1,S+wade*.6),n=noise(x*.21+2,z*.21),m=noise(x*.55,z*.55+7);const plat=.50+.30*ss(6,-6,z)+.55*ss(-3,-12,z)+(Math.round(n*4)/4-.5)*.34+(m-.5)*.10;y=mix(y,mix(y,plat,k)+Math.min(6,Math.max(0,e-1)*.45),rock)}
 // sandbar and the way to it
 {const b=near(WAYS.bar,x,z,o),t=o.t,r=o[2],top=mix(-.38,.40,ss(.42,.66,t))-.9*Math.pow(b/(r+.8),2)*.62;if(b<r+5)y=Math.max(y,mix(y,top,ss(r+5,r*.6,b)))}
 let L=0,peb=0;
 {const d=near(RL,x,z,o),w=o[2],h=o[3];if(d<w+4){const q=d/w,bed=h-.34*Math.pow(Math.max(0,1-q*q),.6)*(1-.35*ss(.8,1,o.t))+(noise(x*.8,z*.8)-.5)*.10,k=ss(w+2.2,w*.86,d);const y0=y;y=mix(y,Math.min(y,Math.max(bed,h-.40)+.0+.10*ss(w*.9,w+1.2,d)),k);if(o.t<.62)y=mix(y,Math.max(h+.10,Math.min(y,h+.45)),ss(w*.98,w+1.0,d)*ss(w+3,w+1.5,d));if(d<w+1.4)L=h;peb=ss(w+.6,w*.5,d)*ss(.95,.60,o.t)}}
 for(const [px,pz,r,dp,h] of P.POOLS){const d=Math.hypot(x-px,(z-pz)*1.15)+(noise(x*.9,z*.9)-.5)*.7;if(d<r+1.2){y=mix(y,h+.10+(noise(x*1.3,z*1.3)-.5)*.08,ss(r+1.2,r+.1,d));if(d<r)y=h+.06-(dp+.06)*Math.pow(1-(d/r)*(d/r),.7);L=h}}
 for(const [nx,nz,r] of P.NESTS){const d=Math.hypot(x-nx,z-nz)*(1+(noise(x*.9+nx,z*.9)-.5)*.16);if(d<r+2.2){y+=.46*Math.exp(-Math.pow((d-r)/(d<r?.42:.62),2))-.10*ss(r,r*.5,d)}}
 // the temple stands on the level of the sand before its lowest step; under the masonry the ground stays below it, well inside its walls, which lean back a little
 let bank=0;const [te,tu]=inTemple(x,z);{const inside=Math.min(T.width/2-.2-Math.abs(te),tu-.25,(T.steps-1)*T.run+T.landing+T.gate[2]-.9-tu),pl=T.plinth,ip=Math.min(pl.size[0]/2-.15-Math.abs(te-pl.at[0]),pl.size[2]/2-.15-Math.abs(tu-pl.at[1]));const lev=.84;y=mix(y,lev,ss(4.5,.6,Math.max(Math.abs(te)-6,Math.abs(tu)-1.2,0)));
  /* the house stands as high as the stair leads: earth lies against its walls and against the upper half of the stair, and runs out between the trees */{const d=Math.hypot(Math.max(Math.abs(te)-5.15,0),Math.max(tu-12,0)),f=bank=ss(3.5,0,d)*ss(2.2,7,tu);y=mix(y,Math.max(y,T.steps*T.rise+lev-.02),f)+(noise(x*.9,z*.9)-.5)*.5*f*(1-f)}
  y=mix(y,lev-.25,ss(0,.35,Math.max(inside,ip)))}
 // the floor of the forest. It runs on into the ways under the trees: leaves lie along both sides of them, trodden thin in the middle
 const trod=(d,k)=>k*ss(-2,-.2,d)*mix(.92,.40,ss(.1,1.3,d)),forest=Math.max(ss(.3,-1.6,walk)*ss(1,6,S)*(1-rock),ss(.10,.55,bank),ss(-1,1.6,ways.lair)*ss(-15,-22,z)*.55,trod(ways.glade,ss(-13,-17,z)),trod(ways.passage,ss(-11.5,-15,z)),trod(ways.climb,1),trod(ways.gorge,ss(-13,-19,z)*.8));
 return{H:y,L,S,W:walk,R:rock,J:cl(forest),P:peb}}
export function compute(cell=P.CELL){const {min,max}=P.BOUNDS,nx=Math.round((max[0]-min[0])/cell)+1,nz=Math.round((max[1]-min[1])/cell)+1,n=nx*nz,G={nx,nz,cell,min,max};for(const k of 'HLSWRJP')G[k]=new Float32Array(n);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const q=at(min[0]+i*cell,min[1]+j*cell),o=j*nx+i;for(const k of 'HLSWRJP')G[k][o]=q[k]}return G}
export const pick=(G,k,x,z)=>{const u=cl((x-G.min[0])/G.cell,0,G.nx-1.001),v=cl((z-G.min[1])/G.cell,0,G.nz-1.001),i=u|0,j=v|0,a=u-i,b=v-j,o=j*G.nx+i,A=G[k];return mix(mix(A[o],A[o+1],a),mix(A[o+G.nx],A[o+G.nx+1],a),b)};
// the prints of the great foot along the ways given in the plan: place, heading, left or right, how fresh
export function prints(){const o=[];for(const t of P.TRAIL){const L=line(t.way,.1);let run=0,next=0,side=1;for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);run+=d;if(run>=next){const h=Math.atan2(b[0]-a[0],b[1]-a[1]),r=[Math.cos(h),-Math.sin(h)];o.push({way:t.id,at:[b[0]-r[0]*.62*side,b[1]-r[1]*.62*side],turn:h+side*-.09,left:side<0,fresh:b[2]});side=-side;next+=t.step}}}return o}
