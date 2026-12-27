// The armour of the two-headed serpent between her two necks: big overlapping plates laid by hand-set rules round a tube, a ridge of raised spikes down her back, broad shields under her belly, icicles at the ice end.
// Everything is made once, in her "rest space": x to her right, y up, z (called s) along her from the ice snout to the fire snout, as if she lay straight. gpu/foes/serpent-gl.js bends it. Plain numbers, no three.js.
import {girth,LONG,SEAT,ss,mix,cl} from './serpent-spine.js';
export const KIND={plate:0,ice:1,fire:2,hang:3};// how the card bends a corner: with the body, as part of a skull, or hanging down from it
/* COVER: where the plates begin over the sculpted necks, metres from the seat of a skull. They grow out of the neck, its cut end lies beneath them */
export const COVER=[3.02,3.02],CHUNK=2.6;
/* how thick the sculpted necks are where the plates begin, every 45 degrees from the top round her right side (measured, tools/vista/serpent/README.md). The first plates are rooted in them */
const CUT=[[.68,.63,.625,.74,.75,.74,.625,.63],[.685,.67,.755,.77,.745,.77,.755,.67]];
export const hull=(s,phi)=>{const e=s<LONG/2?0:1,d=(e?LONG-SEAT[1]-0*s:SEAT[0]),o=e?SEAT[1]-s:s-d,a=((phi/(Math.PI/4))%8+8)%8,i=Math.floor(a),t=a-i,c=CUT[e];return mix(mix(c[i],c[(i+1)%8],t)-.035,girth(s),ss(COVER[e]+.25,COVER[e]+2.4,o))};
const rng=q=>()=>{q=q+0x6D2B79F5|0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const B8=(a,b,c,d)=>((Math.round(cl(a)*255)|Math.round(cl(b)*255)<<8|Math.round(cl(c)*255)<<16|d<<24)>>>0);

export class Net{// corners by the thousand, in lists that grow. rest: eight numbers a corner: x y s, the s she is held at | normal, four weights in one (goes with the jaw, out on the tongue, how far it can bristle, KIND)
 constructor(){this.n=0;this.p=[];this.uv=[];this.bit=[];this.w=[]}
 add(x,y,s,root,nx,ny,nz,u,v,rnd,ao,edge,what,w){this.p.push(x,y,s,root,nx,ny,nz);this.w.push(w);this.uv.push(u,v);this.bit.push(rnd,ao,edge,what);return this.n++}
 rest(more=0){const F=new Float32Array((this.n+more)*8),I=new Uint32Array(F.buffer);for(let i=0;i<this.n;i++){for(let k=0;k<7;k++)F[i*8+k]=this.p[i*7+k];I[i*8+7]=this.w[i]}return{F,I}}}

/* the plates. info: what tools/vista/serpent/scales.py measured on the two sculpted scales (outline and heights as a net) */
export function armour(info,seed=7){const N=new Net(),R=rng(seed),{rows,cols,kinds}=info,near=[],far=[],cast=[],mid=LONG/2;
 const plate=o=>{const K=kinds[o.kind],{phi,s,d,len,wid,raise=0,yaw=0,lift=.10,sink=.05,curl=.05,tall=1,what=0,stand=1,rnd=R(),thick=.055}=o,first=N.n,G=[],r0=hull(s+d*len*.3,phi)+(o.up||0)-sink,skew=(R()-.5)*(what?.1:.42),hook=(R()-.5)*(what?.3:.34),cy=Math.cos(yaw),sy=Math.sin(yaw),cr=Math.cos(raise),sr=Math.sin(raise);
  /* the char scale is a boat, so deep that two of them side by side would leave a gap: its sides are bent up */const rise=(j,i)=>(K.height[j][i]*(1-.52*Math.abs(2*i/(cols-1)-1)**1.5)+.012)*len*(o.kind?.80:.62)*tall;const spot=(u,v,h)=>{/* its ridge is never quite in the middle, its tip leans */let a=(u-.5+skew*(1-(2*u-1)**2)*.5*(1-v*.4)+hook*v*v*.5)*wid,b=v*len;[a,b]=[a*cy-b*sy,a*sy+b*cy];h+=lift*v+sink*ss(0,.35,v)-curl*(2*u-1)**2*(1-.3*v);const b1=b*cr-h*sr,h1=b*sr+h*cr,r=r0+h1,f=phi+a/(r0+.03);return[Math.sin(f)*r,Math.cos(f)*r,s+d*b1]};
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const v=j/(rows-1),t=i/(cols-1),u=mix(K.left[j],K.right[j],t);G.push([...spot(u,v,rise(j,i)),u,v,t])}
  // what way each corner looks, from its neighbours
  const at=(j,i)=>G[cl(j,0,rows-1)*cols+cl(i,0,cols-1)],nor=(j,i)=>{const a=at(j,i+1),b=at(j,i-1),c=at(j+1,i),e=at(j-1,i),x=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],y=[c[0]-e[0],c[1]-e[1],c[2]-e[2]];let n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]].map(v=>-v*d);const l=Math.hypot(...n)||1;n=n.map(v=>v/l);return n};
  const root=s+d*len*.25,U=u=>(cl(u,.004,.996)+o.kind)*.5,W=v=>B8(0,0,stand*v*v,KIND.plate);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const g=at(j,i),n=nor(j,i),v=g[4],e=Math.min(1,Math.max(Math.abs(g[5]*2-1)**4,ss(.72,1,v)));N.add(g[0],g[1],g[2],root,...n,U(g[3]),cl(v,.004,.996),rnd,what===1?mix(.35,1,ss(.0,.45,v)):1,e,what,W(v))}
  const T=near,q=(L,a,b,c)=>{const [x,y,z]=d>0?[a,c,b]:[a,b,c];L.push(x,y,z)},I=(j,i)=>first+j*cols+i;for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){q(T,I(j,i),I(j,i+1),I(j+1,i));q(T,I(j+1,i),I(j,i+1),I(j+1,i+1))}
  for(let j=0;j<rows-1;j+=2)for(let i=0;i<cols-1;i+=3){q(far,I(j,i),I(j,i+3),I(j+2,i));q(far,I(j+2,i),I(j,i+3),I(j+2,i+3))}
  if(o.cast)for(let j=0;j<rows-1;j+=4)for(let i=0;i<cols-1;i+=3){q(cast,I(j,i),I(j,i+3),I(j+4,i));q(cast,I(j+4,i),I(j,i+3),I(j+4,i+3))}
  // the rim: it has a thickness, which is what one sees of it from the side
  for(const e of[0,1]){const c=e?cols-1:0;let last=-1;for(let j=1;j<rows;j++){const g=at(j,c),p=spot(g[3]+(e?-.02:.02),g[4]-.012,rise(j,c)-thick*Math.min(1,(1-Math.abs(g[4]-.55)*.7))),n=[Math.cos(phi)*(e?1:-1),-Math.sin(phi)*(e?1:-1),d*.5*g[4]],l=Math.hypot(...n);const top=N.add(g[0],g[1],g[2],root,n[0]/l,n[1]/l,n[2]/l,U(g[3]),cl(g[4],.004,.996),rnd,.95,1,what,W(g[4])),low=N.add(...p,root,n[0]/l,n[1]/l,n[2]/l,U(g[3]),cl(g[4],.004,.996),rnd,.30,1,what,W(g[4]));if(last>=0){const a=last,b=last+1;if(e){q(T,a,b,top);q(T,top,b,low)}else{q(T,a,top,b);q(T,top,low,b)}}last=top}}
  return first};
 // whose sculpt a plate wears: ice until the middle, char beyond it, both mixed where the two meet
 const char=s=>{const k=s/LONG;return R()<ss(.32,.52,k)?1:0};const L=[];let mark=[0,0,0];const cut=()=>{L.push({near:[mark[0],near.length],far:[mark[1],far.length],cast:[mark[2],cast.length],s0:cut.s,s1:cut.to});mark=[near.length,far.length,cast.length]};
 const S=[];/* rows from either neck to the middle, tips away from the head */for(const e of[0,1]){let d=COVER[e],i=0;const g=e?-1:1,o=e?LONG-SEAT[1]:SEAT[0];while(o+d<mid-.12){const big=ss(3,11,d),p=mix(.35,.47,big)*(.94+.12*R());S.push({s:e?LONG-o-d:o+d,d:g,i:i++,big,off:d});d+=p}}
 S.sort((a,b)=>a.s-b.s);cut.s=S[0].s;for(const q of S){if(q.s-cut.s>CHUNK){cut.to=q.s;cut();cut.s=q.s}const {s,d,big,off,i}=q,len=mix(.84,1.14,big),C=8,half=2.32,rough=1-ss(1.2,4,Math.abs(s-mid)),wild=1-ss(3.5,11,off);
  for(let c=0;c<C+(i&1);c++){const phi=((c+((i&1)?0:.5))/C*2-1)*half,flank=ss(.5,1.6,Math.abs(phi)),k=char(s);if(Math.abs(phi)<.16&&(i&1))continue;/* where the ridge stands */
   plate({kind:k,phi:phi+(R()-.5)*.05,s:s+(R()-.5)*.07,d,len:len*(.90+.24*R())*(1+.10*flank)*(1-.16*rough*R()),wid:mix(.70,.86,big)*(.93+.18*R())*(1+.10*flank),yaw:(R()-.5)*(.14+.5*rough)-Math.sign(phi)*.10,lift:.085+.075*R()+.10*wild*R(),raise:wild*.26*R()*(1-flank*.6)+(R()<.10?.12:0),tall:.8+.5*R(),curl:.05+.03*R(),what:0})}
  // the belly: broad shields, smooth, close
  plate({kind:char(s),phi:Math.PI,s,d,len:mix(.62,.80,big),wid:2.5,lift:.055,sink:.055,curl:.02,tall:.55,what:.5,stand:.15,thick:.04});
  // the ridge: spikes that lean back, wild behind the heads, worn down in the middle
  for(let c=0;c<(wild>.25?2:1);c++){const w=(.45+.55*R()),z=mix(.42,1.10,wild)*w*(1-.3*rough);plate({kind:char(s),phi:(R()-.5)*mix(.16,.46,wild)+(c?(R()<.5?-1:1)*.34:0),s:s+(R()-.3)*.3,d,len:z,wid:z*mix(.72,.46,wild)*(.8+.4*R()),raise:mix(.30,.62,wild)*(.6+.7*R()),yaw:(R()-.5)*.5,lift:.05,sink:.06,curl:.16*z,tall:1.2,what:1,cast:true,up:.02})}
  // and at both sides of the ridge, for the first metres: a mane
  if(wild>.05)for(let c=0;c<4;c++)if(R()<wild*.9){const z=(.45+.55*R())*mix(.6,1.0,wild),f=(R()<.5?-1:1)*(.45+R()*1.15);plate({kind:char(s),phi:f,s:s+R()*.35,d,len:z,wid:z*(.36+.2*R()),raise:.22+.40*R(),yaw:(R()-.5)*.5-Math.sign(f)*.12,lift:.05,sink:.05,curl:.14*z,tall:1.2,what:1,cast:R()<.5,up:.03})}}
 cut.to=S.at(-1).s;cut();
 // THE TUBE beneath: dark hide, and at her burning end the glow the gaps show. It is also what throws her shadow
 const tube=[],Q=20,T0=SEAT[0]+COVER[0]-.1,T1=SEAT[1]-COVER[1]+.1,n=Math.round((T1-T0)/.26);let prev=-1;for(let j=0;j<=n;j++){const s=mix(T0,T1,j/n),r=girth(s)-.15,first=N.n;for(let i=0;i<=Q;i++){const f=i/Q*Math.PI*2;N.add(Math.sin(f)*r,Math.cos(f)*r,s,s,Math.sin(f),Math.cos(f),0,i/Q*3,s*.6,.5,1,0,2,B8(0,0,0,KIND.plate))}if(prev>=0)for(let i=0;i<Q;i++){const a=prev+i,b=first+i;tube.push(a,b,a+1,a+1,b,b+1)}prev=first}
 // cut to the same lengths as the plates
 const per=Q*6,rowOf=s=>cl(Math.round((s-T0)/(T1-T0)*n),0,n);L.forEach((c,i)=>{const a=i?rowOf(c.s0):0,b=i<L.length-1?rowOf(c.s1):n;c.tube=[a*per,b*per]});
 return{net:N,near,far,cast,tube,chunks:L}}

/* icicles. spots: where on the ice head and its neck one may hang ([x,y,s,weight of the jaw, longest]); the plates of the first metres get theirs here. Returns triangles; corners go into the net.
   A corner that hangs: x y s is the root, the normal's place holds [across, down, along] from there */
export function icicles(N,spots,seed=3){const R=rng(seed),I=[],hang=(x,y,s,jaw,len,r)=>{const Q=5,H=[0,.12,.45,.8,1],W=[.75,1,.62,.30,0],first=N.n,rnd=R(),a0=R()*6.28,bow=(R()-.5)*.10*len;H.forEach((h,j)=>{for(let i=0;i<Q;i++){const f=a0+i/Q*Math.PI*2,k=r*W[j]*(.8+.4*R());N.add(x,y,s,s,Math.cos(f)*k+bow*h*h,h*len,Math.sin(f)*k,i/Q,h,rnd,1-.5*(1-h)**3,h,3,B8(jaw,0,0,KIND.hang))}});for(let j=0;j<H.length-1;j++)for(let i=0;i<Q;i++){const a=first+j*Q+i,b=first+j*Q+(i+1)%Q,c=a+Q,d=b+Q;I.push(a,b,c);if(j<H.length-2)I.push(c,b,d)}};
 for(const [x,y,s,j,m] of spots){const l=m*(.35+.65*R()*R()+.12);hang(x,y,s,j,l,.012+l*.050)}
 for(let s=SEAT[0]+COVER[0]+.4;s<LONG*.40;s+=.16){const k=1-ss(6,LONG*.40,s);if(R()>k*.85+.1)continue;const f=(R()<.5?-1:1)*(1.55+.75*R()),r=girth(s)+.10,l=(.12+.42*R()*R())*(.4+.6*k);hang(Math.sin(f)*r,Math.cos(f)*r,s,0,l,.012+l*.050)}
 return I}
