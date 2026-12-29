// The pavement of the sundial, drawn from above into three pictures (4096 points for 27.4 m, 6.7 mm each):  node tools/vista/sundial/floor.mjs   (NODE_PATH or a node_modules beside it with sharp)
// art/ holds what was painted for it: two carved bands, the sun, the paving, all without shadows. Here they are laid out by hand (LAYOUT), cracked, worn and filled with sand, and become
//  floor.webp    colour             floor_n.webp   the way it looks up (OpenGL, +y toward the top of the picture, which is -z)
//  floor_p.webp  r light that reaches the pits, g roughness, b how high it stands (0 .. 1 is -40 .. +40 mm, for the shadow the carving throws on itself), and
//  storm.webp    the sky plate
import {createRequire} from 'node:module';import {mkdirSync} from 'node:fs';import {fileURLToPath as F} from 'node:url';
const R=createRequire(process.env.SHARP||import.meta.url),sharp=R('sharp'),ART=F(new URL('./art/',import.meta.url)),OUT=F(new URL('../../../game/vista/assets/sundial/',import.meta.url));mkdirSync(OUT,{recursive:true});
const N=+process.env.N||4096,HALF=13.7,PX=2*HALF/N,TAU=Math.PI*2;
const LAYOUT={sun:2.72,spokes:{n:12,turn:15,half:.47,to:13.15},rings:[{r0:6.15,r1:7.45,art:'beasts',n:10,seed:0},{r0:11.35,r1:12.85,art:'beasts',n:15,seed:.37},{r0:9.02,r1:9.36,plain:true},{r0:4.30,r1:4.52,plain:true}],signs:{r:10.32,size:.66,every:2}};
const cl=x=>x<0?0:x>1?1:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
let q=1246;const rnd=()=>(q=(Math.imul(q,1664525)+1013904223)>>>0)/2**32,hash=(i,j)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const noise=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)},fbm=(x,z,o=4)=>{let s=0,k=.5,t=0;for(let i=0;i<o;i++){s+=k*noise(x,z);t+=k;x=x*2.03+17.1;z=z*2.01-9.7;k*=.5}return s/t};
const load=async(n,ch)=>{const s=sharp(ART+n);const {data,info}=await (ch===1?s.greyscale().blur(.8):s.removeAlpha()).raw().toBuffer({resolveWithObject:true});return{d:data,w:info.width,h:info.height,c:info.channels}};
const [beasts,braid,sun,paving]=await Promise.all([load('frieze-beasts.png',1),load('braid.png',1),load('sun-medallion.png',1),load('paving.png',3)]);
const at=(I,x,y,k=0,wrap=true)=>{const {d,w,h,c}=I;if(wrap){x=((x%w)+w)%w}else x=Math.min(w-1.001,Math.max(0,x));y=Math.min(h-1.001,Math.max(0,y));const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,i1=wrap?(i+1)%w:Math.min(w-1,i+1),j1=Math.min(h-1,j+1);return((d[(j*w+i)*c+k]*(1-u)+d[(j*w+i1)*c+k]*u)*(1-v)+(d[(j1*w+i)*c+k]*(1-u)+d[(j1*w+i1)*c+k]*u)*v)/255};
/* a strip that should run on without a seam: its two ends are blended over a little of its length */const strip=(I,u,v,top,bot)=>{const L=I.w*.955,x=((u%1)+1)%1*L,y=top+v*(bot-top),k=x<I.w*.045?ss(0,I.w*.045,x):1;return k<1?mix(at(I,x+L,y),at(I,x,y),k):at(I,x,y)};
const lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4,srgb=v=>v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055;

// THE GREAT CRACKS, which take no notice of the pattern: they wander, fork and thin out
const crack=new Float32Array(N*N),pt=(x,z,w,k)=>{const cx=(x+HALF)/PX,cy=(z+HALF)/PX,r=w/PX+1.6,R2=Math.ceil(r);for(let j=Math.max(0,cy-R2|0);j<=Math.min(N-1,cy+R2|0);j++)for(let i=Math.max(0,cx-R2|0);i<=Math.min(N-1,cx+R2|0);i++){const d=Math.hypot(i-cx,j-cy)*PX,v=k*cl((w-d)/PX*.7+.5);if(v>crack[j*N+i])crack[j*N+i]=v}};
const walk=(x,z,a,len,w,deep=0)=>{const a0=a;let s=0;while(s<len){const k=1-s/len,st=.012;if(rnd()<.055)a+=(rnd()-.5)*1.7;a+=(a0-a)*.03+(rnd()-.5)*.16;x+=Math.cos(a)*st;z+=Math.sin(a)*st;s+=st;if(Math.hypot(x,z)>13.6)return;pt(x,z,w*(.35+.65*k)*(.6+.8*noise(s*4,deep*7+a0*9)),.55+.45*k);if(deep<3&&rnd()<.0062)walk(x,z,a+(rnd()<.5?-1:1)*(.5+rnd()*.7),len*k*(.25+rnd()*.35),w*.62*k,deep+1)}};
for(const [x,z,a,l,w] of [[-1.4,5.0,1.1,7.6,.030],[3.0,8.4,-2.5,6.0,.026],[-9.6,1.2,.35,6.8,.024],[6.2,-6.8,2.2,6.0,.024],[9.8,2.8,2.6,5.6,.026],[-5.4,-8.0,.9,5.2,.020],[-6.6,9.0,-.7,5.4,.026],[1.8,-10.6,1.9,5.2,.018],[11.2,-3.8,2.8,4.4,.022],[-11.0,-4.6,.6,4.4,.022],[4.4,3.6,.4,5.2,.020],[-3.6,-3.2,3.6,4.6,.018],[7.0,10.2,-2.0,4.4,.024],[-2.6,11.8,-.9,4.8,.024],[2.2,-4.8,-.6,4.4,.017],[-8.4,5.6,2.0,3.4,.018]])walk(x,z,a,l,w);
console.log('cracks');

// HEIGHT in metres and what it is made of. gold: 0 paving, 1 carved band
const H=new Float32Array(N*N),G=new Float32Array(N*N),C=new Float32Array(N*N*3),T=TAU/360;
const S=LAYOUT.spokes,SP=1254/4.6;/* points of the paving a metre: slabs of about a metre */
/* where a piece of a band has broken off, and the next one stands a finger higher */const worn=(x,z)=>ss(.66,.80,fbm(x*.55+3.3,z*.55+8.1,4)+.07*ss(9,13,Math.hypot(x,z)));
const relief=v=>{v=cl((v-.10)/.62);return v**.8};
const joint=(s,len,seed)=>{/* the blocks a band is laid of */const k=s/len,i=Math.floor(k+.5),e=Math.abs(k-i+(.5-hash(i,seed))*.5)*len;return{cut:1-ss(.004,.013,e),up:(hash(Math.floor(k+(.5-hash(Math.floor(k),seed))*.0),seed+5)-.5)}};
for(let j=0;j<N;j++){const z=(j+.5)*PX-HALF;for(let i=0;i<N;i++){const x=(i+.5)*PX-HALF,r=Math.hypot(x,z),o=j*N+i;if(r>HALF*1.02)continue;const a=Math.atan2(x,-z);let ang=a/T;if(ang<0)ang+=360;
 // the paving: another piece of the picture, turned, in every field between two spokes and two rings
 const sec=Math.floor(((ang-S.turn+360)%360)/30),zone=r<6.8?0:r<9.2?1:r<12.1?2:3,t=hash(sec,zone+11)*TAU,c=Math.cos(t),s=Math.sin(t),u=(x*c-z*s)*SP+hash(sec,zone)*1254,v=(((x*s+z*c)*SP+hash(sec,zone+3)*1254)%1254+1254)%1254,p=[at(paving,u,v,0),at(paving,u,v,1),at(paving,u,v,2)],lu=.3*p[0]+.55*p[1]+.15*p[2],tone=.80+.42*hash(sec*3+1,zone+21);
 let h=-.013+(ss(.07,.30,lu)-1)*.019+(lu-.28)*.012+(fbm(x*1.3,z*1.3,3)-.5)*.008,gold=0,lum=1;
 // which band lies here: the sun over the spokes, the spokes over the rings
 let b=-1,e=9;const w=worn(x,z);const lay=(v,edge,jo)=>{const k=ss(0,.016,edge);e=edge;b=mix(v,v*.45,w);const top=(-.006+.030*b+.006*jo.up)*(1-w*.55)-.012*w-jo.cut*.018;h=mix(h,top,k);gold=k;lum=(.36+.98*b)*(1-.10*jo.up*2)*(1-jo.cut*.5)};
 for(const q of LAYOUT.rings)if(r>q.r0&&r<q.r1){const edge=Math.min(r-q.r0,q.r1-r),arc=a*(q.r0+q.r1)/2;if(q.plain)lay(.55+.35*ss(0,.06,edge),edge,joint(arc,1.05,q.r0*10|0));else lay(relief(strip(beasts,(a/TAU+.5)*q.n+q.seed,(q.r1-r)/(q.r1-q.r0),44,684)),edge,joint(arc,1.45,q.r0*10|0))}
 {let d=((ang-S.turn)%30+30)%30;if(d>15)d-=30;const n=Math.round((ang-S.turn)/30),off=Math.sin(d*T)*r,al=Math.cos(d*T)*r,edge=S.half-Math.abs(off);if(edge>0&&al<S.to&&al>LAYOUT.sun-.3){lay(relief(strip(braid,al/3.55+hash(n%12,77),off/(2*S.half)+.5,92,634)),Math.min(edge,S.to-al),joint(al,1.2,n%12+40))}}
 if(r<LAYOUT.sun){const I=sun,k=I.w/2/LAYOUT.sun;const v0=at(I,(x*k)+I.w/2,(z*k)+I.h/2,0,false);lay(cl((v0-.22)/.50)**.9*(r<.56?.80+.2*r/.56:1),LAYOUT.sun-r,{cut:0,up:0});h+=.004}
 /* old signs scratched into every other field, nearly gone */if(b<0){const m=Math.floor(((ang-S.turn+360)%360)/30);if(m%2===0){const A=(S.turn+15+m*30)*T,dx=x-Math.sin(A)*LAYOUT.signs.r,dz=z+Math.cos(A)*LAYOUT.signs.r,l=Math.hypot(dx,dz)/LAYOUT.signs.size;if(l<1){const q=a=>Math.exp(-((a)**2)),th=Math.atan2(dx,dz),line=Math.max(q((l-.93)/.035),q((l-.74)/.028),l<.74?q(Math.sin(th*4+m)*l/.045)*ss(.16,.3,l):0,q((l-.16)/.03));const k=line*(1-ss(.45,.66,fbm(x*1.9,z*1.9,3)));h-=k*.007;lum=1-.42*k}}}
 // cracks go through everything
 const cr=crack[o];h-=cr*.030;
 const stain=.70+.60*fbm(x*.42+5,z*.42-3,4),fine=.90+.2*fbm(x*9,z*9,3);
 const pv=p.map(v=>lin(v)*tone*stain*lum*1.08),rough=[lin(p[0])*.34+.300,lin(p[1])*.30+.166,lin(p[2])*.26+.066];
 for(let k=0;k<3;k++)C[o*3+k]=mix(pv[k],rough[k]*lum*mix(.72,1.12,stain-.5)*fine*mix(1,.62,w),gold)*(1-.88*cr);
 H[o]=h;G[o]=gold}if(j%512===0)console.log('row',j)}

// SAND. It has a level of its own, higher toward the rim and in long tongues with the wind; what lies below it is full
const blur=(A,r)=>{const B=new Float32Array(N*N),D=new Float32Array(N*N),n=2*r+1;for(let j=0;j<N;j++){let s=0;for(let i=-r;i<=r;i++)s+=A[j*N+Math.min(N-1,Math.max(0,i))];for(let i=0;i<N;i++){B[j*N+i]=s/n;s+=A[j*N+Math.min(N-1,i+r+1)]-A[j*N+Math.max(0,i-r)]}}for(let i=0;i<N;i++){let s=0;for(let j=-r;j<=r;j++)s+=B[Math.min(N-1,Math.max(0,j))*N+i];for(let j=0;j<N;j++){D[j*N+i]=s/n;s+=B[Math.min(N-1,j+r+1)*N+i]-B[Math.max(0,j-r)*N+i]}}return D};
const WIND=[.86,.51],SAND=[.53,.280,.100],K=new Float32Array(N*N);
for(let j=0;j<N;j++){const z=(j+.5)*PX-HALF;for(let i=0;i<N;i++){const x=(i+.5)*PX-HALF,r=Math.hypot(x,z),o=j*N+i;if(r>HALF*1.02){K[o]=1;C.set(SAND,o*3);continue}
 const u=x*WIND[0]+z*WIND[1],v=-x*WIND[1]+z*WIND[0],t=fbm(u*.16+2,v*.62+7,4),f=fbm(x*1.1+20,z*1.1,4),g=fbm(x*5+9,z*5,3),lv=-.049+.034*ss(.56,.84,t*.72+f*.28)+.026*ss(8,12.6,r)+.075*ss(12.0,13.7,r+(t-.5)*2.6+(f-.5)*1.5)+(g-.5)*.007,d=lv-H[o],k=ss(-.0025,.0055,d);K[o]=k;H[o]=mix(H[o],lv+(g-.5)*.002,k);const m=.90+.2*g;/* dust lies thinly round about */const du=.26*ss(-.022,0,d)*(1-k);for(let c=0;c<3;c++)C[o*3+c]=mix(mix(C[o*3+c],SAND[c]*.72,du),SAND[c]*m,k)}}
console.log('sand');
const B1=blur(H,5),B2=blur(H,20),col=Buffer.alloc(N*N*3),nor=Buffer.alloc(N*N*3),pac=Buffer.alloc(N*N*3),b8=v=>Math.round(cl(v)*255);
for(let j=0;j<N;j++)for(let i=0;i<N;i++){const o=j*N+i,g=(x,y)=>H[Math.min(N-1,Math.max(0,y))*N+Math.min(N-1,Math.max(0,x))];let gx=(g(i+1,j)-g(i-1,j))/(2*PX),gz=(g(i,j+1)-g(i,j-1))/(2*PX);const l0=Math.hypot(gx,gz),lim=1.5;if(l0>lim){gx*=lim/l0;gz*=lim/l0}const l=Math.hypot(gx,gz,1),pit=cl(1-Math.max(0,B1[o]-H[o])/.022*.75-Math.max(0,B2[o]-H[o])/.03*.35);
 for(let c=0;c<3;c++)col[o*3+c]=b8(srgb(cl(C[o*3+c]*mix(1,pit,.30))));nor[o*3]=b8(-gx/l*.5+.5);nor[o*3+1]=b8(gz/l*.5+.5);nor[o*3+2]=b8(1/l*.5+.5);pac[o*3]=b8(pit);pac[o*3+1]=b8(mix(mix(.86,.72,G[o]*cl((H[o]+.005)/.03)),.95,K[o]));pac[o*3+2]=b8(H[o]/.08+.5)}
const raw={raw:{width:N,height:N,channels:3},limitInputPixels:false};
await sharp(col,raw).webp({quality:88}).toFile(OUT+'floor.webp');await sharp(nor,raw).webp({quality:90,smartSubsample:true}).toFile(OUT+'floor_n.webp');await sharp(pac,raw).webp({quality:88,smartSubsample:true}).toFile(OUT+'floor_p.webp');
await sharp(ART+'storm.png').removeAlpha().webp({quality:90}).toFile(OUT+'storm.webp');
if(process.env.LOOK)await sharp(col,raw).resize(1600).jpeg().toFile(process.env.LOOK);console.log('done');
