// WHAT FEET, WEATHER AND TRADE HAVE DONE TO THE PAVING of the town (js/place-town.js), seen from above as one picture of the whole bridge: for the surface in gpu/town-paint.js, paving().
// r: where thousands walk, pale and smooth: down the middle of every arm, round the lift, over to the stalls. g: dirt: where stalls and carts stand, and under the walls. b: where it stays damp and nobody goes: along the parapets, and more and more towards Shore Gate, where the jungle begins. a: old blots, of oil, wine and rain
import * as THREE from 'three';import {fbm} from '../js/noise.js';import {ARMS,RIM} from './town-bridge.js';import {dir} from './town-shapes.js';
export const SPAN=240;
const sm=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)},bell=(d,w)=>Math.exp(-d*d/(w*w));
// spots: [x, z, how wide] of everything that stands about for good
export function feet(spots,N=1280){const d=new Uint8Array(N*N*4),D=ARMS.map(a=>[...dir(a.b),a.half,a.id==='shore']),m=SPAN/N,chance=i=>{const q=Math.sin(i*91.7)*43758.5;return q-Math.floor(q)},G=new Float32Array(N*N),A=new Float32Array(N*N);
 const blot=(M,x,z,r,k)=>{const i0=Math.max(0,Math.floor((x-r)/m+N/2)),i1=Math.min(N-1,Math.ceil((x+r)/m+N/2)),j0=Math.max(0,Math.floor((z-r)/m+N/2)),j1=Math.min(N-1,Math.ceil((z+r)/m+N/2));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const X=(i+.5-N/2)*m-x,Z=(j+.5-N/2)*m-z,l=Math.hypot(X,Z)/r;if(l<1)M[j*N+i]=Math.max(M[j*N+i],k*sm(1,.35,l))}};
 for(const [x,z,r] of spots)blot(G,x,z,r,1);
 for(let i=0;i<300;i++){const a=ARMS[i%5],t=i<110?0:20+chance(i)*80,[dx,dz]=dir(a.b);let x,z;if(i<110){const r=8+14*Math.sqrt(chance(i+900)),b=chance(i+400)*Math.PI*2;x=Math.sin(b)*r;z=Math.cos(b)*r}else{const s=(chance(i+700)-.5)*11;x=dx*t-dz*s;z=dz*t+dx*s}blot(A,x,z,.35+1.5*chance(i+300)**2.5,.45+.55*chance(i+500))}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5-N/2)*m,z=(j+.5-N/2)*m,r=Math.hypot(x,z);if(r>134)continue;let near=null,nt=0,ns=99;for(const q of D){const t=x*q[0]+z*q[1],s=-x*q[1]+z*q[0];if(t>0&&Math.abs(s)<Math.abs(ns)){near=q;nt=t;ns=s}}if(r>RIM+1&&Math.abs(ns)>8)continue;
  const n=fbm(x*.19+5,1,z*.19,6,3),f=fbm(x*.7,2,z*.7+3,7,2),on=sm(8,11,nt),s=ns+(n-.5)*3.2;/* the way down an arm is not a straight one; it opens where it meets the square */const wide=1.55+1.1*sm(24,13,nt);
  let way=bell(s,wide)*on;way=Math.max(way,bell(r-10.2+(n-.5)*2.4,1.25)*.92*sm(6,9,r));way=Math.max(way,bell(r-17.2+(n-.5)*2,1.0)*.55*sm(23,20,r));way*=.55+.9*f;
  const out=Math.abs(ns)<near[2]&&nt>RIM-3?near[2]-Math.abs(ns):r<RIM?Math.min(RIM-r,99):0,edge=sm(1.9,.25,out+(f-.5)*1.4),gate=near[3]?sm(58,104,nt):0,wild=near[3]?sm(101,108,nt):0;
  const k=(j*N+i)*4;d[k]=255*Math.min(1,way*(1-wild*.3));d[k+1]=255*Math.min(1,Math.max(G[j*N+i],edge*.55)*(.6+.8*f));d[k+2]=255*Math.min(1,Math.max(edge*(.55+.45*n),gate*(.18+.75*sm(.42,.62,n))*(1-way*.6),wild*.75*(1-way*.55)));d[k+3]=255*Math.min(1,A[j*N+i]*(.5+1*f))}
 const T=new THREE.DataTexture(d,N,N);T.minFilter=THREE.LinearMipmapLinearFilter;T.magFilter=THREE.LinearFilter;T.generateMipmaps=true;T.needsUpdate=true;return T}
