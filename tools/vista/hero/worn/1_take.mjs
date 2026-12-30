// The sculpts as Tripo gave them (source/*.glb), made plain and thinned to what can be fitted: W/<piece>_p,n,uv,i.bin, still in Tripo's own box, and W/<piece>_color|orm|normal.png.
//   HERO_MODULES=<folder with node_modules> node 1_take.mjs W [piece ..]
import '../modules.mjs';import fs from 'node:fs';import {fileURLToPath as F} from 'node:url';
const {NodeIO}=await import('@gltf-transform/core'),{ALL_EXTENSIONS}=await import('@gltf-transform/extensions'),{MeshoptDecoder,MeshoptSimplifier:S}=await import('meshoptimizer'),{dequantize}=await import('@gltf-transform/functions'),{default:sharp}=await import('sharp');await MeshoptDecoder.ready;await S.ready;
// how many triangles each keeps in the game
export const KEEP={helm:9000,torso:8000,pauldron:5000,fist:7000,leg:5000,boot:6500};
const [,,W,...ask]=process.argv;fs.mkdirSync(W,{recursive:true});
for(const k of ask.length?ask:Object.keys(KEEP)){const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder}),d=await io.read(F(new URL((process.env.SOURCE||'source/').replace(/^([a-z]):/i,'file:///$1:')+k+'.glb',import.meta.url)));await d.transform(dequantize());
 const p=d.getRoot().listMeshes()[0].listPrimitives()[0],get=n=>new Float32Array(p.getAttribute(n).getArray()),P=get('POSITION'),U=get('TEXCOORD_0'),I=new Uint32Array(p.getIndices().getArray()),n=P.length/3;
 // normals of the full sculpture: smooth over seams, so that the thin mesh still turns the light like the thick one
 const key=new Map(),to=new Uint32Array(n);for(let i=0;i<n;i++){const q=P[i*3]+','+P[i*3+1]+','+P[i*3+2];let j=key.get(q);if(j===undefined)key.set(q,j=i);to[i]=j}
 const N=new Float32Array(n*3);for(let t=0;t<I.length;t+=3){const [a,b,c]=[I[t]*3,I[t+1]*3,I[t+2]*3],e=[0,1,2].map(q=>P[b+q]-P[a+q]),f=[0,1,2].map(q=>P[c+q]-P[a+q]),x=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];for(const v of [I[t],I[t+1],I[t+2]])for(let q=0;q<3;q++)N[to[v]*3+q]+=x[q]}
 for(let i=0;i<n;i++)if(to[i]!==i)N.copyWithin(i*3,to[i]*3,to[i]*3+3);for(let i=0;i<n;i++){const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;for(let q=0;q<3;q++)N[i*3+q]/=l}
 const A=new Float32Array(n*5);for(let i=0;i<n;i++)A.set([N[i*3],N[i*3+1],N[i*3+2],U[i*2],U[i*2+1]],i*5);
 let [J,err]=S.simplifyWithAttributes(I,P,3,A,5,[.15,.15,.15,.6,.6],null,KEEP[k]*3,.05,['Prune']);if(J.length>KEEP[k]*3.6)[J,err]=S.simplifyWithAttributes(I,P,3,A,5,[.15,.15,.15,.6,.6],null,KEEP[k]*3,.05,['Prune','Permissive']);
 const use=new Map(),L=[],i=Uint32Array.from(J,v=>{if(!use.has(v)){use.set(v,L.length);L.push(v)}return use.get(v)}),pick=(a,c)=>{const o=new Float32Array(L.length*c);L.forEach((v,j)=>{for(let q=0;q<c;q++)o[j*c+q]=a[v*c+q]});return o},out=(q,a)=>fs.writeFileSync(`${W}/${k}_${q}.bin`,Buffer.from(a.buffer));out('p',pick(P,3));out('n',pick(N,3));out('uv',pick(U,2));out('i',i);
 const M=p.getMaterial();for(const [q,t] of [['color',M.getBaseColorTexture()],['orm',M.getMetallicRoughnessTexture()],['normal',M.getNormalTexture()]])if(t)await sharp(t.getImage(),{limitInputPixels:false}).removeAlpha().resize(2048,2048).png({compressionLevel:1}).toFile(`${W}/${k}_${q}.png`);
 const lo=[9,9,9],hi=[-9,-9,-9];P.forEach((v,j)=>{lo[j%3]=Math.min(lo[j%3],v);hi[j%3]=Math.max(hi[j%3],v)});console.log(k,'triangles',I.length/3,'->',i.length/3,'corners',L.length,'off',err.toFixed(5),'box',lo.map(v=>v.toFixed(3)).join(' '),hi.map(v=>v.toFixed(3)).join(' '),'nodes',JSON.stringify(d.getRoot().listNodes().map(q=>[q.getTranslation(),q.getRotation(),q.getScale()])))}
