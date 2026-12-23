// the street end of town and its wall, out of the model the painting was made from -> painted/wild/edge.json (positions and a surface number, nothing else)
import {MeshoptSimplifier as M} from 'meshoptimizer';import fs from 'fs';await M.ready;
const rd=(n,T)=>{const b=fs.readFileSync('wild/'+n);return new T(b.buffer,b.byteOffset,b.byteLength/T.BYTES_PER_ELEMENT)},b64=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64');
const MAP={0:0,1:1,8:1,13:1,2:1,3:2,4:3,5:4,11:5,6:6};const V=[],I=[];let kept=0;const S=76;
const add=(n,f,err,minA)=>{const P=rd(n+'_p.bin',Float32Array),X=rd(n+'_x.bin',Uint8Array),C=rd(n+'_c.bin',Uint8Array),by={};for(let t=0;t<P.length/9;t++){const o=t*9,l=MAP[X[t*12+1]];if(l===undefined)continue;const c=[0,1,2].map(a=>(P[o+a]+P[o+3+a]+P[o+6+a])/3);
  const e=[P[o+3]-P[o],P[o+4]-P[o+1],P[o+5]-P[o+2]],g=[P[o+6]-P[o],P[o+7]-P[o+1],P[o+8]-P[o+2]],A=Math.hypot(e[1]*g[2]-e[2]*g[1],e[2]*g[0]-e[0]*g[2],e[0]*g[1]-e[1]*g[0])/2;const k=f(c,l,A);if(!k||A<minA[l])continue;const lay=l===5&&C[t*12+3]<40?7:l;(by[lay+':'+k]??=[]).push(t)}
 for(const [q,L] of Object.entries(by)){const [l,k]=q.split(':').map(Number),mp=new Map(),v=[],ix=[];for(const t of L)for(let e=0;e<3;e++){const a=[0,1,2].map(j=>P[t*9+e*3+j]),h=a.map(x=>Math.round(x*200)).join();let i=mp.get(h);if(i===undefined){i=v.length/3;mp.set(h,i);v.push(...a)}ix.push(i)}
  const vv=Float32Array.from(v);let o=Uint32Array.from(ix).filter(()=>1);const [r]=M.simplify(o,vv,3,Math.max(3,Math.floor(o.length*(k===2?.25:.4)/3)*3),(k===2?.12:err[l]??.03),['ErrorAbsolute']);const m2=new Map();for(const i of r){let j=m2.get(i);if(j===undefined){j=V.length/4;m2.set(i,j);for(let a=0;a<3;a++)V.push(Math.round(vv[i*3+a]/S*32767));V.push(l)}I.push(j)}console.log(n,'surface',l,'far'.repeat(k===2),L.length,'->',r.length/3)}};
const near=c=>c[2]>-19&&c[2]<19&&c[0]>-47;
add('solid',(c,l,A)=>{const [x,y,z]=c;if(x>-13)return 0;if(Math.abs(x+43.6)<1.9&&Math.abs(z-3.5)<2.35&&y<4.6)return 0; /* the bars are up */ if(x<-47)return 0;return near(c)?1:2},{0:.02,1:.04,2:.03,3:.09,4:.03,5:.02,6:.02},{0:.02,1:.03,2:.03,3:.04,4:.02,5:.03,6:.01});
// the cathedral, only as a shape on the skyline
add('church',(c,l,A)=>c[1]>8?2:0,{},{0:.1,1:.3,2:.3,3:.3,4:.3,5:.05,6:.3});
const g={s:S,p:b64(Int16Array.from(V)),i:b64(Uint32Array.from(I))};fs.writeFileSync('painted/wild/edge.json',JSON.stringify(g));console.log('verts',V.length/4,'tris',I.length/3,'bytes',fs.statSync('painted/wild/edge.json').size);
