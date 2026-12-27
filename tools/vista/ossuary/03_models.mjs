// Takes the raw generated models, turns their front to +Z, gives them their size in metres and a pivot, thins each to several levels, and writes plain numbers for the other scripts: node 03_models.mjs [name ..]
//   in:  W/tripo/<name>.glb      out: W/models/<name>.json + .bin (levels: P N UV I), W/models/<name>_col|orm|nor.png
// UV already points into the shared picture (atlas) the piece belongs to; 04_atlas.py lays the pictures out with the same table (W/models/atlas.json).
import {createRequire} from 'node:module';import fs from 'node:fs';import {pathToFileURL} from 'node:url';
const W=process.env.W,req=createRequire(W+'/node/x.js'),imp=n=>import(pathToFileURL(req.resolve(n)).href);
const {NodeIO}=await imp('@gltf-transform/core'),{ALL_EXTENSIONS}=await imp('@gltf-transform/extensions'),{MeshoptDecoder,MeshoptSimplifier:S}=await imp('meshoptimizer');await MeshoptDecoder.ready;await S.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
// atlas: [width, height] in cells, px per cell. [column, row, span]
export const ATLAS={bone:{grid:[3,2],px:1024,cells:{skull_a:[0,0],skull_b:[1,0],skull_c:[2,0],femur:[0,1],tibia:[1,1],humerus:[2,1]}},hand:{grid:[3,2],px:1024,cells:{hand_claw:[0,0],hand_open:[1,0],hand_crook:[2,0],hand_droop:[0,1],hand_bless:[1,1],hand_broken:[2,1]}},
 metal:{grid:[4,4],px:1024,cells:{centre:[0,0,2],base_quatre:[2,0],base_octagon:[3,0],base_bead:[2,1],base_chalice:[3,1],lid_dome:[0,2],lid_leaf:[1,2],lid_crown:[2,2],lamp_cup:[3,2],lamp_bowl:[0,3],lamp_ring:[1,3]}},
 carved:{grid:[2,2],px:2048,cells:{ped_tall:[0,0],ped_octagon:[1,0],ped_block:[0,1],pier:[1,1]}},root:{grid:[3,1],px:1024,cells:{root_claw:[0,0],root_hang:[1,0],root_long:[2,0]}}};
// size: metres along the axis named by `by` (after turning); levels: triangles
const M={skull_a:{by:'z',size:.205,levels:[6000,1500,600,260]},skull_b:{by:'z',size:.205,levels:[6000,1600,700,300]},skull_c:{by:'z',size:.205,levels:[6000,1600,700,300]},femur:{by:'y',size:.47,levels:[2400,700,300,140]},tibia:{by:'y',size:.40,levels:[2000,600,260,120]},humerus:{by:'y',size:.35,levels:[2000,600,260,120]},
 ...Object.fromEntries(['claw','open','crook','droop','bless','broken'].map(k=>['hand_'+k,{by:'y',size:1,levels:[9000,3500,1300]}])),
 base_quatre:{by:'x',size:1,levels:[14000,5000,1600]},base_octagon:{by:'x',size:1,levels:[12000,4500,1400]},base_bead:{by:'x',size:1,levels:[10000,3500,1100]},base_chalice:{by:'x',size:1,levels:[10000,3500,1200]},
 lid_dome:{by:'x',size:1,levels:[9000,3200,1000]},lid_leaf:{by:'x',size:1,levels:[8000,2800,900]},lid_crown:{by:'x',size:1,levels:[10000,4000,1300]},lamp_cup:{by:'y',size:1,levels:[4000,1200,400]},lamp_bowl:{by:'x',size:1,levels:[4000,1200,400]},lamp_ring:{by:'x',size:1,levels:[4500,1500,500]},
 centre:{by:'x',size:2.45,levels:[42000,20000]},ped_tall:{by:'y',size:1,levels:[16000,7000,2600]},ped_octagon:{by:'y',size:1,levels:[12000,5000,1900]},ped_block:{by:'y',size:1,levels:[12000,5000,1900]},pier:{by:'y',size:1,levels:[24000,9000]},
 root_claw:{by:'y',size:1,levels:[24000,9000,3500]},root_hang:{by:'y',size:1,levels:[24000,9000,3500]},root_long:{by:'x',size:1,levels:[22000,8000,3000]}};
fs.mkdirSync(W+'/models',{recursive:true});fs.writeFileSync(W+'/models/atlas.json',JSON.stringify(ATLAS));
const only=process.argv.slice(2);
for(const [name,m] of Object.entries(M)){if(only.length&&!only.includes(name))continue;const d=await io.read(`${W}/tripo/${name}.glb`),r=d.getRoot(),p=r.listMeshes()[0].listPrimitives()[0],n=p.getAttribute('POSITION').getCount();
 const get=(s,k)=>{const a=p.getAttribute(s),o=new Float32Array(n*k),v=[];for(let i=0;i<n;i++){a.getElement(i,v);for(let j=0;j<k;j++)o[i*k+j]=v[j]}return o};const P0=get('POSITION',3),N0=get('NORMAL',3),T=get('TEXCOORD_0',2),P=new Float32Array(n*3),N=new Float32Array(n*3);
 for(let i=0;i<n;i++){P[i*3]=-P0[i*3+2];P[i*3+1]=P0[i*3+1];P[i*3+2]=P0[i*3];N[i*3]=-N0[i*3+2];N[i*3+1]=N0[i*3+1];N[i*3+2]=N0[i*3]}
 const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<n;i++)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],P[i*3+k]);hi[k]=Math.max(hi[k],P[i*3+k])}const s=m.size/(hi['xyz'.indexOf(m.by)]-lo['xyz'.indexOf(m.by)]),c=[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2];for(let i=0;i<n;i++)for(let k=0;k<3;k++)P[i*3+k]=(P[i*3+k]-c[k])*s;
 let umin=9,umax=-9;for(const v of T){umin=Math.min(umin,v);umax=Math.max(umax,v)}
 const [an,A]=Object.entries(ATLAS).find(([,a])=>a.cells[name]),[cx,cy,sp=1]=A.cells[name],pad=3/(A.px*sp),U=new Float32Array(n*2);for(let i=0;i<n;i++){const u=Math.min(1,Math.max(0,T[i*2])),v=Math.min(1,Math.max(0,T[i*2+1]));U[i*2]=(cx+sp*(pad+u*(1-2*pad)))/A.grid[0];U[i*2+1]=(cy+sp*(pad+v*(1-2*pad)))/A.grid[1]}
 const At=new Float32Array(n*5);for(let i=0;i<n;i++){At[i*5]=N[i*3];At[i*5+1]=N[i*3+1];At[i*5+2]=N[i*3+2];At[i*5+3]=T[i*2];At[i*5+4]=T[i*2+1]}
 const I=new Uint32Array(p.getIndices().getArray()),L=[],buf=[];let at=0;const put=a=>{buf.push(Buffer.from(a.buffer,a.byteOffset,a.byteLength));at+=a.byteLength};
 for(const t of m.levels){let [ix,er]=S.simplifyWithAttributes(I,P,3,At,5,[.35,.35,.35,.6,.6],null,t*3,1,t<2000?['Permissive','Prune']:['Prune']);if(!ix.length)[ix,er]=S.simplify(I,P,3,t*3,1);const [re,un]=S.compactMesh(ix),pick=(a,k)=>{const o=new Float32Array(un*k);for(let i=0;i<n;i++)if(re[i]!==0xffffffff)for(let j=0;j<k;j++)o[re[i]*k+j]=a[i*k+j];return o};L.push({nv:un,nf:ix.length/3,at,err:+er.toFixed(4)});put(pick(P,3));put(pick(N,3));put(pick(U,2));put(new Uint32Array(ix))}
 fs.writeFileSync(`${W}/models/${name}.bin`,Buffer.concat(buf));const q=v=>+v.toFixed(4);fs.writeFileSync(`${W}/models/${name}.json`,JSON.stringify({name,atlas:an,size:[0,1,2].map(k=>q((hi[k]-lo[k])*s)),levels:L}));
 for(const t of r.listTextures())fs.writeFileSync(`${W}/models/${name}_${/^Color/.test(t.getName())?'col':/^ORM/.test(t.getName())?'orm':'nor'}.${t.getMimeType().includes('png')?'png':'jpg'}`,t.getImage());
 console.log(name.padEnd(13),[0,1,2].map(k=>((hi[k]-lo[k])*s).toFixed(2)).join(' x '),'uv',umin.toFixed(2),umax.toFixed(2),L.map(l=>l.nf+' ('+l.err+')').join('  '))}
