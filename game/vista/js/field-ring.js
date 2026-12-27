/* WHERE THE BURNING FIELD BURNS, as plain numbers: no shader, no renderer. js/place-field.js lays its ground after it, gpu/field-fire.js sets it alight, and whoever fights there can ask it.
   place.fire:
     inner, outer      the ring lies between these two distances from the middle of the circle (metres). One can walk as far as 12.0
     hot(x,z)          the heat: 0 cold ground .. 1 in the flames where they stand highest, falling off over 2.4 m
     burns(x,z,r)      is a body of radius r (.25) in the flames themselves? 0 no, else how hard it burns there, .1 .. 1
                       Mind: one can only walk as far as 12.0 (walk.glb), a metre and a half before the line. There it never burns and hot is 0 to .12. To let somebody get into the fire, let him go or be thrown as far as edge()
     near(x,z)         {d: metres to the line of the fire, k: how hard it burns there, .2 smouldering .. 1.1 the great hearts, x, z: the nearest place on it}
     edge(angle)       how far from the middle the ring burns in a direction (atan2(x,-z), radians), its tongues left out
     spots             [{x,z,k,ring}] a third of a metre apart; ring: 1 the ring itself, 0 one of its five tongues out into the wheat
     segments          [{from:[x,z],to:[x,z],k,ring}] the same as some 125 straight stretches of up to a metre
   It stands still; how high it licks just now is a matter of the wind (gust) and looks only */
import {n3} from './noise.js';
/* WHERE IT BURNS HARD, read off the approved picture: which way from the middle (degrees, 0 far, 90 right), how hard, how wide (degrees). Between them it only smoulders */
const HEARTS=[[338,1.0,13],[4,.72,8],[22,.36,6],[41,.74,8],[58,.52,7],[76,.95,11],[95,1.0,8],[119,.82,10],[143,1.0,12],[163,.74,8],[187,.36,8],[212,.50,9],[236,.92,11],[262,1.0,10],[288,.86,10],[314,.66,9]],LOW=.17;
const hard=b=>{let k=0;for(const [a,s,w] of HEARTS){const d=Math.abs(((b-a)%360+540)%360-180)/w;k=Math.max(k,s*Math.exp(-d*d*1.1))}return k};
const walk=(L,pts,k,ring,closed)=>{let rest=0;const n=pts.length-(closed?0:1);for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%pts.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let s=rest;s<l;s+=.33){const t=s/l,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,q=(i+t)/n;L.push({x,z,k:Math.max(.05,k(x,z,q)),ring})}rest=(rest-l)%.33;if(rest<0)rest+=.33}};
export const SPAN=19.2,FAR=2.4;// the map reaches this far to all sides; farther from the line than FAR it says FAR
export function ring(A){const R=A.fire_ring,spots=[];
 walk(spots,R.eaten_to,(x,z)=>{const b=Math.atan2(x,-z)*180/Math.PI;/* it finds straw here and starves there */return LOW*(.35+1.3*n3(x*.55,z*.55,3,1))+(1-LOW)*hard(b)*(.62+.76*n3(x*.42,z*.42,8,2))},1,true);
 R.tongues.forEach((T,j)=>walk(spots,T.line,(x,z,q)=>(.30+.62*q*q)*(.55+.9*n3(x*.6,z*.6,20+j,4)),0,false));
 const segments=[];for(let i=0;i<spots.length;){let n=1;while(n<4&&spots[i+n]&&spots[i+n].ring===spots[i].ring&&Math.hypot(spots[i+n].x-spots[i+n-1].x,spots[i+n].z-spots[i+n-1].z)<.6)n++;const l=spots.slice(i,i+n);if(n>1)segments.push({from:[l[0].x,l[0].z],to:[l[n-1].x,l[n-1].z],k:l.reduce((s,q)=>s+q.k,0)/n,ring:l[0].ring});i+=Math.max(1,n-1);if(n<4)i++}
 /* the map: how far to the line, how hard it burns there. 512 x 512, seven and a half centimetres each */const N=512,c=2*SPAN/N,D=new Float32Array(N*N).fill(FAR),K=new Float32Array(N*N),W=new Float32Array(N*N),r=Math.ceil(FAR/c);
 for(const q of spots){const cx=(q.x+SPAN)/c,cz=(q.z+SPAN)/c;for(let j=Math.max(0,cz-r|0);j<=Math.min(N-1,cz+r|0);j++)for(let i=Math.max(0,cx-r|0);i<=Math.min(N-1,cx+r|0);i++){const d=Math.hypot(i+.5-cx,j+.5-cz)*c,o=j*N+i;if(d>FAR)continue;D[o]=Math.min(D[o],d);const w=Math.exp(-d*d/.20)+1e-4/(1+d*d*d*d);K[o]+=w*q.k;W[o]+=w}}
 for(let i=0;i<N*N;i++)if(W[i])K[i]/=W[i];
 const at=(M,x,z)=>{const u=(x+SPAN)/c-.5,v=(z+SPAN)/c-.5,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>N-2||j>N-2)return null;const f=u-i,g=v-j,o=j*N+i;return(M[o]*(1-f)+M[o+1]*f)*(1-g)+(M[o+N]*(1-f)+M[o+N+1]*f)*g};
 const edges=new Float32Array(360);{const l=spots.filter(q=>q.ring).map(q=>[(Math.atan2(q.x,-q.z)*180/Math.PI+360)%360,Math.hypot(q.x,q.z)]).sort((a,b)=>a[0]-b[0]);for(let a=0,i=0;a<360;a++){while(i<l.length&&l[i][0]<a)i++;const p=l[(i+l.length-1)%l.length],q=l[i%l.length],s=(q[0]-p[0]+360)%360||1;edges[a]=p[1]+(q[1]-p[1])*((a-p[0]+360)%360)/s}}
 return{spots,list:spots,segments,span:SPAN,far:FAR,size:N,D,K,inner:Math.min(...edges),outer:Math.max(...edges),
  hot(x,z){const d=at(D,x,z);if(d===null||d>=FAR)return 0;const k=Math.min(1,at(K,x,z)),w=.12+.33*k,q=Math.max(0,d-w)/(FAR-w);return(.25+.75*Math.sqrt(k))*(1-q)**2.4},
  burns(x,z,r=.25){const d=at(D,x,z);if(d===null)return 0;const k=Math.min(1,at(K,x,z));return d<.12+.33*k+r?Math.max(.1,k):0},
  near(x,z){let b=null,m=1e9;for(const q of spots){const d=(q.x-x)**2+(q.z-z)**2;if(d<m){m=d;b=q}}return{d:Math.sqrt(m),k:b.k,x:b.x,z:b.z}},
  edge(a){const q=((a*180/Math.PI)%360+360)%360,i=Math.floor(q);return edges[i%360]*(1-q+i)+edges[(i+1)%360]*(q-i)}}}
