// Shared by every builder here: carving with colour, pieces kept as files between steps, and writing the glb.
// Shapes come from the shrine's modelling kit (../../props/kit.mjs): {p,n,u,c,i}.
import {createRequire} from 'module';import path from 'path';import fs from 'fs';import v8 from 'v8';import {pathToFileURL} from 'url';import * as K from '../../props/kit.mjs';
export * from '../../props/kit.mjs';
export const NM=process.env.NM,TMP=process.env.OUT||'A:/ProjectBlessed/tmp/mila/choir';if(!NM)throw Error('set NM to a folder with node_modules (three, sharp, meshoptimizer, @gltf-transform/*)');
const rq=createRequire(path.resolve(NM,'x.js'));export const im=n=>import(pathToFileURL(rq.resolve(n)));
const {MeshoptSimplifier:MS}=await im('meshoptimizer');await MS.ready;K.setSimplifier(MS);export const simplifier=MS;
const {noise,fbm,mix,cl,ss,rng,nz,sub,cross,dot,newG}=K;export const PI=Math.PI,V=(x,y,z)=>[x,y,z],valley=(t,p=.6)=>1-Math.pow(Math.abs(Math.sin(t)),p);
/* carve f<0 inside lo..hi. o: h cell, err metres, tex metres per texture, ao reach, seed, col([p],[n],open 0..1)=>[r,g,b], cw weight of colour, keep(centroid) */
export function carve(f,lo,hi,o){const h=o.h,pad=2,B=6,nx=Math.ceil((hi[0]-lo[0])/h)+2*pad,ny=Math.ceil((hi[1]-lo[1])/h)+2*pad,nq=Math.ceil((hi[2]-lo[2])/h)+2*pad,ox=lo[0]-h*(pad-.47),oy=lo[1]-h*(pad-.47),oz=lo[2]-h*(pad-.47),D=new Float32Array(nx*ny*nq),at=(i,j,k)=>i+nx*(j+ny*k),far=B*h*.87*(o.lip||1.7)+(o.pad||0);
 for(let K0=0;K0<nq;K0+=B)for(let J=0;J<ny;J+=B)for(let I=0;I<nx;I+=B){const d=f(ox+(I+B/2-.5)*h,oy+(J+B/2-.5)*h,oz+(K0+B/2-.5)*h),skip=Math.abs(d)>far;for(let k=K0;k<Math.min(nq,K0+B);k++)for(let j=J;j<Math.min(ny,J+B);j++)for(let i=I;i<Math.min(nx,I+B);i++)D[at(i,j,k)]=skip?d:f(ox+i*h,oy+j*h,oz+k*h)}
 const id=new Int32Array(nx*ny*nq).fill(-1),pos=[],v=new Float32Array(8);
 for(let k=0;k<nq-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let s=0;for(let e=0;e<8;e++){v[e]=D[at(i+(e&1),j+(e>>1&1),k+(e>>2))];if(v[e]<0)s++}if(!s||s==8)continue;let X=0,Y=0,Z=0,c=0;for(let a=0;a<8;a++)for(let bit=1;bit<8;bit*=2){const b=a|bit;if(b==a||(v[a]<0)==(v[b]<0))continue;const t=v[a]/(v[a]-v[b]);X+=(a&1)+(bit==1?t:0);Y+=(a>>1&1)+(bit==2?t:0);Z+=(a>>2)+(bit==4?t:0);c++}id[at(i,j,k)]=pos.length/3;pos.push(ox+(i+X/c)*h,oy+(j+Y/c)*h,oz+(k+Z/c)*h)}
 let I=[];const quad=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
 for(let k=1;k<nq-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=D[at(i,j,k)]<0;if(s!=D[at(i+1,j,k)]<0)quad(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)],s);if(s!=D[at(i,j+1,k)]<0)quad(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)],s);if(s!=D[at(i,j,k+1)]<0)quad(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)],s)}
 // loose crumbs go: only parts with at least o.crumb triangles stay
 {const n=pos.length/3,P=new Int32Array(n).map((_,i)=>i),find=a=>{while(P[a]!=a)a=P[a]=P[P[a]];return a};for(let t=0;t<I.length;t+=3){const a=find(I[t]);P[find(I[t+1])]=a;P[find(I[t+2])]=a}const cnt=new Int32Array(n);for(let t=0;t<I.length;t+=3)cnt[find(I[t])]++;const min=o.crumb??120;I=I.filter((_,t)=>cnt[find(I[t-t%3])]>=min)}
 if(o.keep){const J=[];for(let t=0;t<I.length;t+=3){const c=[0,1,2].map(a=>(pos[I[t]*3+a]+pos[I[t+1]*3+a]+pos[I[t+2]*3+a])/3);if(o.keep(c))J.push(I[t],I[t+1],I[t+2])}I=J}
 const n=pos.length/3,A=new Float32Array(n*6),e=h*.6,dq=o.ao||h*8,col=o.col||(()=>[1,1,1]),C=new Float32Array(n*3);
 for(let i=0;i<n;i++){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],N=nz([f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)]);let oc=0;for(const [d,q] of[[.12,.40],[.4,.33],[1,.27]]){const s=d*dq;oc+=q*cl(1-f(x+N[0]*s,y+N[1]*s,z+N[2]*s)/s)}const open=1-cl(oc),c=col([x,y,z],N,open),m=.30+.70*open;A.set(N,i*6);for(let a=0;a<3;a++){C[i*3+a]=cl(c[a]*m);A[i*6+3+a]=C[i*3+a]}}
 const w=o.err*(o.nw||1.3),cw=o.err*(o.cw??2),[si]=MS.simplifyWithAttributes(new Uint32Array(I),new Float32Array(pos),3,A,6,[w,w,w,cw,cw,cw],null,0,o.err,['ErrorAbsolute']);
 const T=o.tex||.5,R=rng(o.seed||1),ou=[R(),R(),R(),R(),R(),R()],g=newG(),mp=new Map();
 for(let t=0;t<si.length;t+=3){const a=[0,1,2].map(k=>[pos[si[t+k]*3],pos[si[t+k]*3+1],pos[si[t+k]*3+2]]),fn=cross(sub(a[1],a[0]),sub(a[2],a[0])),W=fn.map(Math.abs),ax=W[0]>W[1]&&W[0]>W[2]?0:W[1]>W[2]?1:2,sg=fn[ax]<0?1:0;
  for(let k=0;k<3;k++){const s=si[t+k],key=s*8+ax*2+sg;let m=mp.get(key);if(m===undefined){m=g.p.length/3;mp.set(key,m);const p=a[k];g.p.push(...p);g.n.push(A[s*6],A[s*6+1],A[s*6+2]);let U=p[ax==0?2:0];const Q=p[ax==1?2:1];if(sg!=(ax==2?1:0))U=-U;g.u.push(U/T+ou[ax*2],-Q/T+ou[ax*2+1]);g.c.push(Math.round(C[s*3]*255),Math.round(C[s*3+1]*255),Math.round(C[s*3+2]*255),255)}g.i.push(m)}}
 return g}
/* colour any kit shape: f(p,n)=>[r,g,b], times what it has */
export const paint=(g,f)=>K.tint(g,(p,n)=>f(p,n));
/* pieces between steps: {name, parts:[[material,shape]], json} */
export const put=(name,parts,json={})=>{fs.mkdirSync(TMP+'/parts',{recursive:true});fs.writeFileSync(TMP+'/parts/'+name+'.bin',v8.serialize({name,json,parts:parts.map(([m,g])=>[m,{p:Float32Array.from(g.p),n:Float32Array.from(g.n),u:Float32Array.from(g.u),c:g.c.length?Uint8Array.from(g.c):new Uint8Array(g.p.length/3*4).fill(255),i:Uint32Array.from(g.i)}])}));console.log(name,parts.reduce((s,[,g])=>s+g.i.length/3,0),'tris')};
export const get=name=>v8.deserialize(fs.readFileSync(TMP+'/parts/'+name+'.bin'));
