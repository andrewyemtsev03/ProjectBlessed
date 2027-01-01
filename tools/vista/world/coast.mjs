// THE LINE OF THE SEA in the walkable world, for the waves of the open country (game/vista/js/wild/worker.js: shallows). Walks over the same sum of the ground as the page does (game/vista/js/wild/soil.js) and follows where it is nought.
//   node tools/vista/world/coast.mjs          after every new bake of grey.bin (grey.mjs)
// Writes game/vista/assets/world/coast.bin: Float32, x z pairs in metres of the plan every five metres, lines apart by a pair of NaN. The closed ones begin where they are farthest from the first slice, for where a line closes the waves have a seam
import {readFileSync,writeFileSync} from 'node:fs';import {fileURLToPath as F} from 'node:url';
const A=F(new URL('../../../game/vista/assets/world/',import.meta.url)),{Soil}=await import(new URL("../../../game/vista/js/wild/soil.js",import.meta.url)),{LAY}=await import(new URL("../../../game/vista/js/grey/ground.js",import.meta.url)),J=JSON.parse(readFileSync(A+'grey.json')),b=readFileSync(A+'grey.bin'),G=new Soil(J,new Uint16Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),1);
const c=LAY.cell,K=8,N=Math.ceil(G.half/c/K),near=[-560,1140],t0=Date.now(),seg=new Map(),pt=new Map();
// first roughly, every twenty metres; then the fields that lie near nought
const R=new Map(),r=(i,j)=>{const k=i*65536+j;let h=R.get(k);if(h===undefined)R.set(k,h=G.height(i*c*K,j*c*K));return h};
const cut=(i,j,I,Jj)=>{/* where the edge from one corner to another is nought */const a=G.corner(i,j),d=G.corner(I,Jj),t=a/(a-d),k=i+','+j+','+I+','+Jj;if(!pt.has(k))pt.set(k,[(i+(I-i)*t)*c,(j+(Jj-j)*t)*c]);return k};
for(let Jr=-N;Jr<N;Jr++)for(let I=-N;I<N;I++){const q=[r(I,Jr),r(I+1,Jr),r(I,Jr+1),r(I+1,Jr+1)];if(Math.min(...q)>5||Math.max(...q)<-7)continue;
 for(let j=Jr*K;j<Jr*K+K;j++)for(let i=I*K;i<I*K+K;i++)for(const [p,q,s] of[[[i,j],[i,j+1],[i+1,j]],[[i+1,j],[i,j+1],[i+1,j+1]]]){/* the same two triangles as are drawn */const E=[];for(const [u,v] of[[p,q],[q,s],[p,s]]){const [a,d]=u[0]<v[0]||u[0]===v[0]&&u[1]<v[1]?[u,v]:[v,u];if(G.corner(...a)<0!==G.corner(...d)<0)E.push(cut(...a,...d))}if(E.length===2)for(const [a,d] of[E,[E[1],E[0]]]){if(!seg.has(a))seg.set(a,[]);seg.get(a).push(d)}}}
const seen=new Set(),out=[];let L=0,n=0;
const walk=s=>{const P=[s];seen.add(s);for(let k=s;;){const t=seg.get(k).find(x=>!seen.has(x));if(!t)break;seen.add(t);P.push(t);k=t}return P};
for(const pass of[1,2])for(const [k,l] of seg){if(seen.has(k)||pass===1&&l.length>1)continue;let P=walk(k).map(q=>pt.get(q));/* a rock of some twelve metres round has surf of its own */if(P.length<9)continue;const shut=pass===2;
 if(shut){let m=0,far=0;P.forEach((p,i)=>{const d=Math.hypot(p[0]-near[0],p[1]-near[1]);if(d>far){far=d;m=i}});P=[...P.slice(m),...P.slice(0,m),P[m]]}
 /* soft, and a point every five metres */for(let s=0;s<6;s++)P=P.map((p,i)=>i&&i<P.length-1?[(P[i-1][0]+p[0]*2+P[i+1][0])/4,(P[i-1][1]+p[1]*2+P[i+1][1])/4]:p);let last=P[0],d=0;out.push(...last);for(let i=1;i<P.length;i++){const e=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);d+=e;L+=e;if(d>=5||i===P.length-1){out.push(...P[i]);d=0}}out.push(NaN,NaN);n++}
writeFileSync(A+'coast.bin',Buffer.from(Float32Array.from(out).buffer));console.log(n+' lines, '+(L/1000).toFixed(1)+' km, '+(out.length*4/1024).toFixed(0)+' kB, '+(Date.now()-t0)+' ms');
