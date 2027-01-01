/* The land of the Lost Shore, worked out from plan.mjs on a grid of 20 cm. compute() gives, for every point of it:
   H height of the ground | L height of the still water (0 the sea, more in the river and the pools; under the ground where it is dry) | S metres inland from where the still sea ends, minus: out to sea | W metres one can still walk before thicket or deep water, minus: beyond
   R how much of it is rock | J how much is floor of the forest | P how much is pebble of the river's bed | X metres one who swims can still go: over the shallows and the sand as W, and out into the troughs (plan.mjs: MOUTHS) */
import * as P from './plan.mjs';import {dunes as heaped} from '../../../game/vista/js/shore-ground.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const hash=(i,j)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export const noise=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*u*(u*(u*6-15)+10),b=v*v*v*(v*(v*6-15)+10);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)};
// a soft line through given points, any numbers after the first two go along
export const line=(p,step=.45)=>{const o=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)],n=Math.max(1,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/step));for(let k=0;k<n;k++){const t=k/n;o.push(b.map((_,j)=>j<2?.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t):mix(b[j],c[j],t)))}}o.push([...p.at(-1)]);return o};
// nearest point of a line: distance and the numbers that go along there
const near=(L,x,z,out)=>{let m=1e9,at=0,f=0;for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],dx=b[0]-a[0],dz=b[1]-a[1],t=cl(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)),ex=a[0]+dx*t-x,ez=a[1]+dz*t-z,d=ex*ex+ez*ez;if(d<m){m=d;at=i;f=t}}if(out){out.d=Math.sqrt(m);const a=L[at],b=L[at+1];for(let j=2;j<a.length;j++)out[j]=mix(a[j],b[j],f);out.t=(at+f)/(L.length-1)}return Math.sqrt(m)};
// how far inside of a clearing one is that is given as a line of rounds: the best of all of them, for a wide one may lie beside a narrow
const wide=(L,x,z)=>{let m=-99;for(const p of L){const d=p[2]-Math.hypot(x-p[0],z-p[1]);if(d>m)m=d}return m},ROUND=new Set(['glade','lair','nests','headland','cave','bar']);
// z of a line at x, for the lines that run along the shore
const atX=(L,x)=>{let i=0;while(i<L.length-2&&L[i+1][0]<x)i++;const a=L[i],b=L[i+1];return mix(a[1],b[1],cl((x-a[0])/(b[0]-a[0]||1)))};
const step=(T,x)=>{let i=0;while(i<T.length-2&&T[i+1][0]<x)i++;const [a,p]=T[i],[b,q]=T[i+1],s=(q-p)/(b-a),k=j=>{const u=T[Math.max(0,j-1)],v=T[Math.min(T.length-1,j+1)];return(v[1]-u[1])/(v[0]-u[0])},t=cl((x-a)/(b-a)),h=b-a,m0=Math.sign(s)*Math.min(Math.abs(k(i)),3*Math.abs(s)),m1=Math.sign(s)*Math.min(Math.abs(k(i+1)),3*Math.abs(s));return(2*t*t*t-3*t*t+1)*p+(t*t*t-2*t*t+t)*h*m0+(3*t*t-2*t*t*t)*q+(t*t*t-t*t)*h*m1};
// how the beach climbs: metres inland, height
const BEACH=[[-60,-6],[-32,-4.2],[-22,-2.8],[-15,-1.6],[-11,-.92],[-8.5,-.56],[-6,-.38],[-3,-.20],[0,0],[2,.17],[4,.36],[6,.55],[8,.70],[10,.80],[13,.88],[17,.95],[22,1.08],[28,1.28],[40,1.6],[60,2.4]];
// the same where the stalkers fight him: an almost level strip the waves keep wet, then shallows of one height, and their end
const SHALLOW=[[-60,-6],[-32,-4.2],[-22,-2.8],[-15,-1.6],[-11,-1.1],[-9,-.84],[-7.6,-.50],[-6.6,-.385],[-5,-.33],[-3,-.22],[-1.5,-.12],[0,0],[1.5,.07],[3,.15],[5,.32],[8,.60],[10,.74],[13,.86],[17,.95],[22,1.08],[28,1.28],[40,1.6],[60,2.4]];
export const WL=line(P.WATER),JL=line(P.JUNGLE),RL=line(P.RIVER),SL=line(P.SPIT),WAYS=Object.fromEntries(Object.entries(P.WAYS).map(([k,v])=>[k,line(v)]));
// the troughs: their middle, and the same a little nearer to the land, for there one who swims comes out onto the shallows
const LEAN=2.6;export const MOUTHS=P.MOUTHS.map(m=>({...m,mid:line(m.trough.line),in_:line(m.trough.line.map(([x,z])=>[x,z-LEAN])),x0:Math.min(...m.trough.line.map(q=>q[0]),m.x[0])-9,x1:Math.max(...m.trough.line.map(q=>q[0]),m.x[3])+9}));
const smax=(a,b,k)=>{const h=cl(.5+.5*(a-b)/k);return mix(b,a,h)+k*h*(1-h)};
// the low dunes (plan.mjs: DUNES)
const dunes=heaped(P.DUNES,P.WIND);
const HT=line(P.HEAD.top),T=P.TEMPLE,ta=T.turn*Math.PI/180,tc=Math.cos(ta),ts=Math.sin(ta);
export const inTemple=(x,z)=>{const dx=x-T.foot[0],dz=z-T.foot[1];return[dx*tc-dz*ts,-dx*ts-dz*tc]};// e to the right, u toward the gate
export function at(x,z){const o={};
 let S=near(WL,x,z);if(z>atX(WL,x))S=-S;S+=(noise(x*.105+3,1.5)-.5)*1.3+(noise(x*.37+9,4.5)-.5)*.5;
 let dj=near(JL,x,z);if(z<atX(JL,x))dj=-dj;
 const wade=step(P.WADE,x),open=dj+(noise(x*.38,z*.38)-.5)*.9,here=MOUTHS.filter(m=>x>m.x0&&x<m.x1);let walk=Math.min(open,S+wade),km=0,out=S+wade,pit=0,deep=0;
 /* before the river and the cave: how much of the shallows is here, how far to the trough, and where those who swim may be */for(const m of here){const q=m.trough;m.d=near(m.mid,x,z);km=Math.max(km,ss(m.x[0],m.x[1],x)*ss(m.x[3],m.x[2],x));out=smax(out,q.half+LEAN+.3-near(m.in_,x,z),1);const k=ss(q.half+1.5,q.half-.1,m.d);if(k>pit){pit=k;deep=q.depth}}
 let swim=here.length?Math.min(open,out):walk;const ways={};for(const k in WAYS){if(ROUND.has(k))ways[k]=wide(WAYS[k],x,z);else{const d=near(WAYS[k],x,z,o);ways[k]=o[2]-d}const rough=k==='stair'||k==='bar'?0:(noise(x*.42+5,z*.42)-.5)*.7;walk=smax(walk,ways[k]+rough,.9);swim=smax(swim,ways[k]+rough,.9)}
 for(const m of here)walk=Math.min(walk,m.d-m.trough.half-1.45);if(x>P.EAST.from){walk=Math.min(walk,P.EAST.z-z);swim=Math.min(swim,P.EAST.z+2-z)}
 // height
 const west=ss(-91.5,-96,x+(noise(z*.3,8)-.5)*4),hn=noise(x*.17+2,z*.17)-.5,hm=noise(x*.55,z*.55+7)-.5,shelf=x>60?ss(67.5,73,x+hn*7)*ss(88.6,86,x+hn*3)*ss(-20,-16,z):0,/* toward the land alone, the sea does not count: behind the bay and round the cave stands the cliff */inl=x>78?smax(smax(open,ways.cave,.9),ways.headland,.9):9,cliff=ss(84.5,88,x)*ss(.25,-.8,inl),rock=cl(west+shelf+cliff);
 let y=(km>0?mix(step(BEACH,S),step(SHALLOW,S),km):step(BEACH,S))+(noise(x*.112+4,z*.112)-.5)*.17*ss(1.5,8,S)+(noise(x*.31,z*.31+9)-.5)*.055*ss(1,5,S)+(noise(x*.16+40,z*.16)-.5)*.16*ss(-2,-7,S)*(1-.85*km);
 /* the wind's work on it: dunes, and between them long low swells across the wind; toward the sea the ridge the last storm has left, and the shallow bays between the tongues of the waves */
 {const s=P.WIND[0]*x+P.WIND[1]*z,c=P.WIND[0]*z-P.WIND[1]*x,dry=ss(6.5,10,S),off=1-Math.max(ss(60,68,x)*ss(-1,2,z)/* the rock before the pools */,rock);y+=off*(ss(4.2,6.4,S)*dunes(x,z)+dry*.16*(noise(s*.31+(noise(c*.13,3.3)-.5)*2.4,c*.09+5)-.5)+.09*Math.exp(-Math.pow((S-7.3-(noise(x*.12+6,2.2)-.5)*1.6)/1.05,2))*(.35+.85*noise(x*.1,8.8))+.055*Math.sin(x*.88+1.4*Math.sin(x*.19))*ss(2.1,3.5,S)*ss(7,5.2,S))}
 const e=Math.max(0,-walk)*ss(-3,2,S);y+=.42*ss(0,2.6,e)+.10*Math.max(0,e-2.6)+(noise(x*.2,z*.2)-.5)*.5*ss(1,6,e);
 // the lair, trampled flat
 {const k=ss(-2.5,1.5,ways.lair)*ss(-14,-19,z);y=mix(y,1.32+(noise(x*.22,z*.22)-.5)*.12,k)}
 // and the bed it has dug in there: a floor, a slope as steep as sand that has been lain on, a rim pushed up all round but before it, where it steps in
 {const B=P.BED,t=B.turn*Math.PI/180,c=Math.cos(t),s=Math.sin(t),dx=x-B.at[0],dz=z-B.at[1],u=(dx*c-dz*s)/B.half[0],v=(dx*s+dz*c)/B.half[1],e=Math.hypot(u,v);if(e<2.2){const a=Math.atan2(u,v),q=e*(1+.045*Math.sin(2*a+1)+.035*Math.sin(3*a+.4)+(noise(x*.75+4,z*.75)-.5)*.13),step=ss(.75,-.15,Math.cos(a)),n=mix(.62,1.25,noise(x*.9,z*.9+6));y+=q<1?mix(-B.deep,B.rim*n*mix(.22,1,step),ss(.72,1,q)):B.rim*n*mix(.22,1,step)*Math.exp(-Math.pow((q-1)/.15,2))}}
 // rock at the west end: a platform with steps
 if(west>0){const k=ss(-4,1,S+wade*.6),n=noise(x*.21+2,z*.21),m=noise(x*.55,z*.55+7);const plat=.50+.30*ss(6,-6,z)+.55*ss(-3,-12,z)+(Math.round(n*4)/4-.5)*.34+(m-.5)*.10;y=mix(y,mix(y,plat,k)+Math.min(6,Math.max(0,e-1)*.45),west)}
 // the headland: its flat top, and the ledges by which one comes down from it to the pools and to the beach. Behind it the rock goes on up
 if(x>P.HEAD.ramp[0]-4&&x<92){const Q=P.HEAD,down=cl((z+hn*6+hm*1.2-Q.down[0])/(Q.down[1]-Q.down[0])),raw=Q.foot+(Q.y-Q.foot)*(1-down),q=raw/Q.step,f=Math.floor(q),led=(f+ss(.26,.74,q-f))*Q.step,top=ss(Q.round+1.6,Q.round-1.2,near(HT,x,z)),plat=mix(led,Q.y,top)+hm*.07,k=ss(-3.4,.8,S+wade*.6);y=mix(y,mix(y,plat,k),ss(...Q.ramp,x+hn*2.4)*ss(88.4,85.8,x+hn*2)*ss(-20,-15.5,z))+Math.min(4,Math.max(0,e-1)*.42)*shelf*(1-cliff)}
 // and the cliff behind the bay, round the cave and down into the sea
 /* what one sees of it is sculpted (things.mjs: cliff, arch). This is the hill behind: it begins after their faces and stays below their tops */if(cliff>0)y+=cliff*(4.9*ss(.7,3.0,-inl)+(noise(x*.36,z*.36)-.5)*1.1*ss(1.6,4.5,-inl));
 // sandbar and the way to it. For the waves and the wet sand (O) it has a shore of its own
 let O=S;{const b=near(WAYS.bar,x,z,o),B=P.BAR,r=o[2],c=Math.cos(B.turn),s=Math.sin(B.turn),u=((x-B.at[0])*c+(z-B.at[1])*s)/B.half[0],v=((z-B.at[1])*c-(x-B.at[0])*s)/B.half[1],q=Math.hypot(u,v)+(noise(x*.31+4,z*.31)-.5)*.34;if(b<r+9)y=smax(y,-.35+(noise(x*.4,z*.4)-.5)*.05-2.2*ss(r*.72,r+4.4,b),.12);if(q<3)y=smax(y,q<1?mix(B.y,0,q*q):-.62*(q-1)-.25*(q-1)*(q-1),.12);if(q<5)O=smax(S,(1-q)*4,1.5)}
 // beyond the bay the cliff goes straight down into deep water
 if(x>84&&z>14&&S<1)y=mix(y,Math.min(y,Math.max(-5,S*1.7-.5)),ss(15,18,z)*ss(93,97,x)*ss(-.3,-1.6,walk));
 // the troughs, dug in over all that
 if(pit>0)y=mix(y,-deep+(noise(x*.5,z*.5)-.5)*.07,pit);
 let L=0,peb=0;
 {const d0=near(RL,x,z,o),w=o[2],h=o[3];if(d0<w+6){/* its edge wanders: long bends, small bites; at the beach wider than in the wood */const up=ss(.02,.30,h),d=d0+(noise(x*.33+7,z*.33)-.5)*1.7+(noise(x*.17+3,z*.17+8)-.5)*3.4*(1-up)+(noise(x*.95,z*.95+3)-.5)*.75+(noise(x*2.3,z*2.3)-.5)*.22,q=d/w,/* long shoals of sand lie in it along its run, between them it is deeper and the stones are bare */shoal=ss(.46,.66,noise(x*.46+21,z*.15+5+x*.03)*.70+noise(x*1.15+3,z*.62)*.20+noise(x*3.1,z*2.4+7)*.10)*ss(w*1.05,w*.72,d),bed=h-(.36-.15*shoal)*Math.pow(Math.max(0,1-q*q),.6)*(1-.30*ss(.18,0,h))+(noise(x*.8,z*.8)-.5)*.09,k=ss(w+mix(2.2,1.7,up),w*.84,d);y=mix(y,Math.min(y,Math.max(bed,h-.40)+.10*ss(w*.9,w+.8,d)),k);if(h>.10)y=mix(y,Math.max(h+.10,Math.min(y,h+.45)),ss(w*.98,w+.7,d)*ss(w+2.6,w+1.2,d)*ss(.10,.40,h));
   /* the island */let isle=0;{const I=P.ISLE,t=I.turn*Math.PI/180,dx=x-I.at[0],dz=z-I.at[1],u=dx*Math.cos(t)-dz*Math.sin(t),v=dx*Math.sin(t)+dz*Math.cos(t),e=Math.hypot(u/I.half[0],v/I.half[1])+(noise(x*.9+2,z*.9)-.5)*.42+(noise(x*2.1,z*2.1+4)-.5)*.16;if(e<2.1){isle=ss(1.5,.9,e);y=Math.max(y,h+(e<1?I.over*(1-e*e*.75):I.over*.25-.42*(e-1)))}}
   /* still water stands as far as the bank may be damp from it (gpu/shore-paint.js); there the ground is higher than it */if(d<w+.9||d<w+5&&y>h+.02)L=h;
   /* pebbles: the whole bed, the foot of the bank, and here and there a bank of them that the last flood has left */peb=Math.max(ss(w*1.04,w*.66,d)*mix(1,.10+.30*noise(x*.9+4,z*.7),shoal),ss(w+2.0,w-.2,d+(noise(x*1.25+5,z*1.25)-.5)*1.5)*ss(.47,.74,noise(x*.23+31,z*.23)),isle*mix(.62,1,noise(x*.7+9,z*.7)))*ss(-.005,.11,h+(noise(x*.6+13,z*.6)-.5)*.05)}}
 /* behind the fall the ground lies as high as the top of its rock, and runs out to both sides under the trees */{const F=P.FALL,t=F.turn*Math.PI/180,dx=x-F.at[0],dz=z-F.at[1],u=Math.abs(dx*Math.cos(t)-dz*Math.sin(t)),v=dx*Math.sin(t)+dz*Math.cos(t);if(v<0&&u<F.half+5)y=mix(y,Math.max(y,F.top+(noise(x*.5,z*.5)-.5)*.3+Math.max(0,-v-4)*.06),ss(-.7,-2.2,v)*ss(F.half+4.6,F.half-.8,u))}
 {/* the spit: it wins over the river where the two meet */const d=near(SL,x,z,o),w=o[2],g=o[3];if(d<w+2){const q=(d+(noise(x*.8+6,z*.8)-.5)*.7)/w,t=q<1?g*(1-q*q*.72):g*.28-.34*(q-1);if(t>y){y=t;if(t>L)peb*=.25}}}
 for(const [px,pz,r,dp,h] of P.POOLS){const dx=x-px,dz=z-pz,e=Math.hypot(dx,dz);if(e>r*1.5+3)continue;const a=Math.atan2(dz,dx),d=e-r*(1+.17*Math.sin(2*a+px)+.13*Math.sin(3*a+pz*1.7)+.07*Math.sin(5*a+px*2.3))-(noise(x*1.7+px,z*1.7)-.5)*.5;/* below nought: in the pool */if(d<2.6){/* its bank climbs away from the water, no wall stands round it */y=mix(y,Math.max(Math.min(y,h+.07+.42*ss(-.1,1.5,d)),h+.07+.05*ss(0,.8,d)+(noise(x*1.3,z*1.3)-.5)*.08),ss(2.6,1.0,d));if(d<.06)y=Math.min(y,h+.07-(dp*.5+.07)*ss(.06,-.26,d)-dp*.5*ss(-.2,-r*.8,d)+(noise(x*2.1,z*2.1)-.5)*.07*ss(0,-.5,d));if(d<.5)L=h}}
 for(const [nx,nz,r] of P.NESTS){const d=Math.hypot(x-nx,z-nz)*(1+(noise(x*.9+nx,z*.9)-.5)*.16);if(d<r+2.2){y+=.46*Math.exp(-Math.pow((d-r)/(d<r?.42:.62),2))-.10*ss(r,r*.5,d)}}
 // the temple stands on the level of the sand before its lowest step; under the masonry the ground stays below it, well inside its walls, which lean back a little
 let bank=0;const [te,tu]=inTemple(x,z);{const inside=Math.min(T.width/2-.2-Math.abs(te),tu-.25,(T.steps-1)*T.run+T.landing+T.gate[2]-.9-tu),pl=T.plinth,ip=Math.min(pl.size[0]/2-.15-Math.abs(te-pl.at[0]),pl.size[2]/2-.15-Math.abs(tu-pl.at[1]));const lev=.84;y=mix(y,lev,ss(4.5,.6,Math.max(Math.abs(te)-6,Math.abs(tu)-1.2,0)));
  /* the house stands as high as the stair leads: earth lies against its walls and against the upper half of the stair, and runs out between the trees */{const d=Math.hypot(Math.max(Math.abs(te)-5.15,0),Math.max(tu-12,0)),f=bank=ss(3.5,0,d)*ss(2.2,7,tu);y=mix(y,Math.max(y,T.steps*T.rise+lev-.02),f)+(noise(x*.9,z*.9)-.5)*.5*f*(1-f)}
  /* the wind has heaped sand against what stands in its way: the west cheek of the stair, and the front and the west side of the plinth. The steps themselves stay clear */
  {const n=.55+.9*noise(x*.9+3,z*.9),w=T.width/2+T.flank,heap=(d,wide)=>Math.exp(-Math.pow(Math.max(d,0)/(wide*(.75+.5*noise(x*1.7,z*1.7+5))),2)),px=pl.at[0]-pl.size[0]/2,pw=pl.at[0]+pl.size[0]/2,pu=pl.at[1]-pl.size[2]/2,pn=pl.at[1]+pl.size[2]/2;
   y+=n*Math.max(.24*heap(-w-te,.80)*ss(-1.1,.5,tu)*ss(-3.2,-4.6,te)*(1-bank),.15*heap(pu-tu,.62)*ss(px-.9,px+.4,te)*ss(pw+.7,pw-.9,te)*ss(pn,pu,tu),.20*heap(px-te,.70)*ss(pu-.8,pu+.3,tu)*ss(pn+1.2,pn-.4,tu)*ss(pw,px,te))}
  y=mix(y,lev-.25,ss(0,.35,Math.max(inside,ip)))}
 // the floor of the forest. It runs on into the ways under the trees: leaves lie along both sides of them, trodden thin in the middle
 const trod=(d,k)=>k*ss(-2,-.2,d)*mix(.92,.24,ss(.1,2.4,d)),forest=Math.max(ss(.3,-1.6,walk)*ss(1,6,S)*(1-rock),ss(.10,.55,bank),trod(ways.glade,ss(-13,-17,z)),trod(ways.passage,ss(-11.5,-15,z)*/* where it opens into the lair there is trampled sand */ss(.4,-2.2,ways.lair)),trod(ways.climb,ss(1,-1,ways.nests)*ss(-.2,-2,ways.gorge)),trod(ways.gorge,ss(-13,-19,z)*.8)*ss(.2,1.1,y-L));
 return{H:y,L,S:O,W:walk,R:rock,J:cl(forest),P:peb,X:Math.max(swim,walk)}}
export function compute(cell=P.CELL){const {min,max}=P.BOUNDS,nx=Math.round((max[0]-min[0])/cell)+1,nz=Math.round((max[1]-min[1])/cell)+1,n=nx*nz,G={nx,nz,cell,min,max};for(const k of 'HLSWRJPX')G[k]=new Float32Array(n);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const q=at(min[0]+i*cell,min[1]+j*cell),o=j*nx+i;for(const k of 'HLSWRJPX')G[k][o]=q[k]}return G}
export const pick=(G,k,x,z)=>{const u=cl((x-G.min[0])/G.cell,0,G.nx-1.001),v=cl((z-G.min[1])/G.cell,0,G.nz-1.001),i=u|0,j=v|0,a=u-i,b=v-j,o=j*G.nx+i,A=G[k];return mix(mix(A[o],A[o+1],a),mix(A[o+G.nx],A[o+G.nx+1],a),b)};
// the prints of the great foot along the ways given in the plan: place, heading, left or right, how fresh
/* what it has raked with its claws (plan.mjs: SCRAPES) */export const scrapes=()=>P.SCRAPES.map(([x,z,turn,long,fresh])=>({at:[x,z],turn:turn*Math.PI/180,long,fresh}));
export function prints(){const o=[];for(const t of P.TRAIL){const L=line(t.way,.1);let run=0,next=0,side=1,gone=t.gone||0;for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);run+=d;if(run>=next){const h=Math.atan2(b[0]-a[0],b[1]-a[1]),r=[Math.cos(h),-Math.sin(h)];if(gone-->0);else o.push({way:t.id,at:[b[0]-r[0]*.62*side,b[1]-r[1]*.62*side],turn:h+side*-.09,left:side<0,fresh:b[2]});side=-side;next+=t.step}}}return o}
