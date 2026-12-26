// Full-detail export for Unreal: node full.mjs <node_modules> <raw folder> <pre-remesh folder> <out folder> <name>
// Untouched Meshy textures; only scale, pivot and orientation change (same measures as finish.mjs, so both versions are interchangeable).
// Statue and alcove: Meshy's mesh from before its polygon reduction has no UVs, so they are carried over from the textured mesh, island by island.
import {createRequire} from 'module';import path from 'path';import fs from 'fs';import {pathToFileURL} from 'url';
const [nm,raw,pre,out,name]=process.argv.slice(2);const rq=createRequire(path.resolve(nm,'x.js')),im=n=>import(pathToFileURL(rq.resolve(n)));const {Document,NodeIO}=await im('@gltf-transform/core');const io=new NodeIO();fs.mkdirSync(out,{recursive:true});
// the hand-made back wall is its own file here; it shares the alcove's pivot, so both go to the same transform
if(name=='alcove_back_wall'){const d=await io.read(path.join(pre,'wall.glb')),p=d.getRoot().listMeshes()[0].listPrimitives()[0].getAttribute('POSITION'),a=p.getArray().slice();for(let i=0;i<a.length;i+=3){a[i+1]+=.17;a[i+2]-=1}p.setArray(a);for(const n of[...d.getRoot().listNodes(),...d.getRoot().listMeshes()])n.setName(name);await io.write(path.join(out,name+'.glb'),d);process.exit()}
const C={statue:{size:[0,2.6,0]},alcove:{size:[4,3.9,2.5],open:.4,at:.5},brazier:{size:[1.03,.9,1.03]},waymarker:{size:[0,1.6,.31]}},c=C[name];
const src=await io.read(path.join(raw,name,name+'.glb')),lp=src.getRoot().listMeshes()[0].listPrimitives()[0],mat=lp.getMaterial();
const LP=lp.getAttribute('POSITION').getArray(),LN=lp.getAttribute('NORMAL').getArray(),LU=lp.getAttribute('TEXCOORD_0').getArray(),LI=lp.getIndices().getArray();
let P,N,U,I;const hf=path.join(pre,name,name+'.glb');
if(!fs.existsSync(hf)){P=LP.slice();N=LN.slice();U=LU.slice();I=Array.from(LI)}else{
 const hp=(await io.read(hf)).getRoot().listMeshes()[0].listPrimitives()[0],HP=hp.getAttribute('POSITION').getArray(),HI=hp.getIndices().getArray(),nh=HP.length/3,nt=LI.length/3;
 // smooth normals of the dense mesh
 const HN=new Float32Array(HP.length);for(let t=0;t<HI.length;t+=3){const [a,b,d]=[HI[t]*3,HI[t+1]*3,HI[t+2]*3],e=[0,1,2].map(k=>HP[b+k]-HP[a+k]),f=[0,1,2].map(k=>HP[d+k]-HP[a+k]),n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];for(const v of[a,b,d])for(let k=0;k<3;k++)HN[v+k]+=n[k]}
 for(let i=0;i<HN.length;i+=3){const l=Math.hypot(HN[i],HN[i+1],HN[i+2])||1;HN[i]/=l;HN[i+1]/=l;HN[i+2]/=l}
 // UV islands of the textured mesh, and triangles around each vertex
 const f=Int32Array.from({length:LP.length/3},(_,i)=>i),g=x=>{while(f[x]!=x)x=f[x]=f[f[x]];return x};for(let t=0;t<LI.length;t+=3){const a=g(LI[t]);f[g(LI[t+1])]=a;f[g(LI[t+2])]=g(a)}
 const isl=new Int32Array(nt),FN=new Float32Array(nt*3),ring=Array.from({length:LP.length/3},()=>[]);for(let t=0;t<nt;t++){isl[t]=g(LI[t*3]);const [a,b,d]=[0,1,2].map(k=>LI[t*3+k]*3),e=[0,1,2].map(k=>LP[b+k]-LP[a+k]),q=[0,1,2].map(k=>LP[d+k]-LP[a+k]),n=[e[1]*q[2]-e[2]*q[1],e[2]*q[0]-e[0]*q[2],e[0]*q[1]-e[1]*q[0]],l=Math.hypot(...n)||1;for(let k=0;k<3;k++){FN[t*3+k]=n[k]/l;ring[LI[t*3+k]].push(t)}}
 // grid of triangles
 const S=.014,key=(x,y,z)=>(x+512)+1024*((y+512)+1024*(z+512)),G=new Map(),fl=v=>Math.floor(v/S);for(let t=0;t<nt;t++){const lo=[9,9,9],hi=[-9,-9,-9];for(let k=0;k<3;k++)for(let a=0;a<3;a++){const v=LP[LI[t*3+k]*3+a];lo[a]=Math.min(lo[a],v);hi[a]=Math.max(hi[a],v)}for(let x=fl(lo[0]);x<=fl(hi[0]);x++)for(let y=fl(lo[1]);y<=fl(hi[1]);y++)for(let z=fl(lo[2]);z<=fl(hi[2]);z++){const q=key(x,y,z);let L=G.get(q);if(!L)G.set(q,L=[]);L.push(t)}}
 // closest point on triangle -> squared distance and barycentrics in W
 const W=[0,0,0];const cp=(px,py,pz,t)=>{const A=LI[t*3]*3,B=LI[t*3+1]*3,D=LI[t*3+2]*3;const ax=LP[A],ay=LP[A+1],az=LP[A+2],bx=LP[B]-ax,by=LP[B+1]-ay,bz=LP[B+2]-az,cx=LP[D]-ax,cy=LP[D+1]-ay,cz=LP[D+2]-az,x=px-ax,y=py-ay,z=pz-az;
  const d1=bx*x+by*y+bz*z,d2=cx*x+cy*y+cz*z,bb=bx*bx+by*by+bz*bz,bc=bx*cx+by*cy+bz*cz,cc=cx*cx+cy*cy+cz*cz,D0=bb*cc-bc*bc;let v=(cc*d1-bc*d2)/D0,w=(bb*d2-bc*d1)/D0;
  if(!(v>=0&&w>=0&&v+w<=1)){const cl=q=>q<0?0:q>1?1:q;let best=1e9,V=0,Q=0;const tr=(a,b)=>{const ex=x-a*bx-b*cx,ey=y-a*by-b*cy,ez=z-a*bz-b*cz,d=ex*ex+ey*ey+ez*ez;if(d<best){best=d;V=a;Q=b}};tr(cl(d1/bb),0);tr(0,cl(d2/cc));const ux=cx-bx,uy=cy-by,uz=cz-bz,s=cl(((x-bx)*ux+(y-by)*uy+(z-bz)*uz)/(ux*ux+uy*uy+uz*uz));tr(1-s,s);W[1]=V;W[2]=Q;W[0]=1-V-Q;return best}
  W[1]=v;W[2]=w;W[0]=1-v-w;const ex=x-v*bx-w*cx,ey=y-v*by-w*cy,ez=z-v*bz-w*cz;return ex*ex+ey*ey+ez*ez};
 const p=[],n=[],u=[],mp=new Map();I=new Uint32Array(HI.length);let far=0,mx=0;const nHi=nh;
 for(let t=0;t<HI.length;t+=3){const [a,b,d]=[HI[t]*3,HI[t+1]*3,HI[t+2]*3],x=(HP[a]+HP[b]+HP[d])/3,y=(HP[a+1]+HP[b+1]+HP[d+1])/3,z=(HP[a+2]+HP[b+2]+HP[d+2])/3,nx=HN[a]+HN[b]+HN[d],ny=HN[a+1]+HN[b+1]+HN[d+1],nz=HN[a+2]+HN[b+2]+HN[d+2],X=fl(x),Y=fl(y),Z=fl(z);
  let best=1e9,bt=-1;for(let r=1;r<9&&bt<0;r*=2){for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)for(let k=-r;k<=r;k++){const L=G.get(key(X+i,Y+j,Z+k));if(L)for(const q of L){const s=FN[q*3]*nx+FN[q*3+1]*ny+FN[q*3+2]*nz;if(s<.3&&r<8)continue;const e=cp(x,y,z,q);if(e<best){best=e;bt=q}}}}
  if(best>4e-5)far++;mx=Math.max(mx,best);const is=isl[bt];
  for(let k=0;k<3;k++){const v=HI[t+k],kk=v*1e6+is;let m=mp.get(kk);if(m===undefined){m=p.length/3;mp.set(kk,m);const q=v*3;let bd=1e9,bq=bt,w0=0,w1=0,w2=0;const test=T=>{const e=cp(HP[q],HP[q+1],HP[q+2],T);if(e<bd){bd=e;bq=T;w0=W[0];w1=W[1];w2=W[2]}};test(bt);for(let o=0;o<3;o++)for(const T of ring[LI[bt*3+o]])if(T!=bt)test(T);
     const A=LI[bq*3],B=LI[bq*3+1],D=LI[bq*3+2];p.push(HP[q],HP[q+1],HP[q+2]);
     // own normals of the dense mesh; LOWN=1 takes the textured mesh's softer ones instead
     if(!process.env.LOWN){n.push(HN[q],HN[q+1],HN[q+2])}else{const M=[0,1,2].map(o=>LN[A*3+o]*w0+LN[B*3+o]*w1+LN[D*3+o]*w2),l=Math.hypot(...M)||1;n.push(M[0]/l,M[1]/l,M[2]/l)}
     u.push(LU[A*2]*w0+LU[B*2]*w1+LU[D*2]*w2,LU[A*2+1]*w0+LU[B*2+1]*w1+LU[D*2+1]*w2)}I[t+k]=m}}
 console.log(name,'dense verts',nHi,'->',p.length/3,'far triangles',far,'max gap',Math.sqrt(mx).toFixed(4));P=new Float32Array(p);N=new Float32Array(n);U=new Float32Array(u)}
const lo=[9,9,9],hi=[-9,-9,-9];for(let i=0;i<LP.length;i++){lo[i%3]=Math.min(lo[i%3],LP[i]);hi[i%3]=Math.max(hi[i%3],LP[i])}
const uy=c.size[1]/(hi[1]-lo[1]),S=c.size.map((v,k)=>v?v/(hi[k]-lo[k]):uy);
for(let i=0;i<P.length;i+=3){const x=P[i]-(lo[0]+hi[0])/2;let sx=S[0],X=x*sx;if(c.open){const t=Math.max(-1,Math.min(1,x/c.at));X+=t*c.open/2;if(Math.abs(t)<1)sx+=c.open/2/c.at}
 P[i]=X;P[i+1]=(P[i+1]-lo[1])*S[1];P[i+2]=(P[i+2]-(lo[2]+hi[2])/2)*S[2];const n=[N[i]/sx,N[i+1]/S[1],N[i+2]/S[2]],l=Math.hypot(...n)||1;for(let k=0;k<3;k++)N[i+k]=n[k]/l}
if(name=='brazier'){const K=[];for(let t=0;t<I.length;t+=3){const v=[0,1,2].map(k=>I[t+k]*3),y=v.reduce((a,q)=>a+P[q+1],0)/3;if(y>.4&&y<.655&&v.every(q=>Math.hypot(P[q],P[q+2])<.395+(P[q+1]-.55)*.27))continue;K.push(I[t],I[t+1],I[t+2])}I=K}
const d=new Document(),b=d.createBuffer(),tx=(n,t)=>d.createTexture(name+'_'+n).setMimeType(t.getMimeType()).setImage(t.getImage()),acc=(t,a)=>d.createAccessor().setType(t).setArray(a).setBuffer(b);
const m=d.createMaterial(name).setBaseColorTexture(tx('base',mat.getBaseColorTexture())).setNormalTexture(tx('normal',mat.getNormalTexture())).setMetallicRoughnessTexture(tx('orm',mat.getMetallicRoughnessTexture())).setRoughnessFactor(1).setMetallicFactor(1).setDoubleSided(name=='brazier');
d.createScene().addChild(d.createNode(name).setMesh(d.createMesh(name).addPrimitive(d.createPrimitive().setMaterial(m).setIndices(acc('SCALAR',new Uint32Array(I))).setAttribute('POSITION',acc('VEC3',P)).setAttribute('NORMAL',acc('VEC3',N)).setAttribute('TEXCOORD_0',acc('VEC2',U)))));
await io.write(path.join(out,name+'.glb'),d);
