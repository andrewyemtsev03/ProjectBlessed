// Tripo's angel (one closed skin of millions of triangles) thinned twice: high to bake from, low for the game. Written bare: float positions and indices.
//   HERO_MODULES=<folder with node_modules> node 1_angel.mjs export.glb workfolder [low triangles]
import '../../hero/modules.mjs';import fs from 'node:fs';
const {NodeIO}=await import('@gltf-transform/core'),{ALL_EXTENSIONS}=await import('@gltf-transform/extensions'),{MeshoptDecoder:D,MeshoptSimplifier:S}=await import('meshoptimizer');await D.ready;await S.ready;
const [,,f,W,low=8600]=process.argv,d=await new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':D}).read(f);
const p=d.getRoot().listMeshes()[0].listPrimitives()[0],A=p.getAttribute('POSITION'),n=A.getCount(),M=d.getRoot().listNodes().find(q=>q.getMesh()).getWorldMatrix(),raw=new Float32Array(n*3),e=[0,0,0];
for(let i=0;i<n;i++){A.getElement(i,e);for(let k=0;k<3;k++)raw[i*3+k]=M[k]*e[0]+M[4+k]*e[1]+M[8+k]*e[2]+M[12+k]}
// corners with the same place are one
const at=new Map(),to=new Uint32Array(n);for(let i=0;i<n;i++){const k=raw[i*3]+','+raw[i*3+1]+','+raw[i*3+2];if(!at.has(k))at.set(k,i);to[i]=at.get(k)}
const I=Uint32Array.from(p.getIndices().getArray(),i=>to[i]);console.log(n,'corners',I.length/3,'triangles');
for(const [name,t] of [['high',500000],['low',+low]]){const [s,err]=S.simplify(I,raw,3,t*3,.05,[]),use=new Map(),L=[];const i=Uint32Array.from(s,v=>{if(!use.has(v)){use.set(v,L.length);L.push(v)}return use.get(v)}),P=new Float32Array(L.length*3);L.forEach((v,j)=>P.set(raw.subarray(v*3,v*3+3),j*3));
 fs.writeFileSync(`${W}/angel_${name}_p.bin`,Buffer.from(P.buffer));fs.writeFileSync(`${W}/angel_${name}_i.bin`,Buffer.from(i.buffer));const b=[0,1,2].map(k=>{let a=9,b=-9;for(let j=k;j<P.length;j+=3){a=Math.min(a,P[j]);b=Math.max(b,P[j])}return[+a.toFixed(3),+b.toFixed(3)]});console.log(name,i.length/3,err.toFixed(5),JSON.stringify(b))}
