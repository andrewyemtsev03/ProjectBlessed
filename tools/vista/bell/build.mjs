// node build.mjs [raw|web|all]     raw: bones and moves only, for bake.mjs   web: game/vista/assets/bell/bellwraith.glb
// Order from nothing: record.mjs, build.mjs raw, bake.mjs, build.mjs web. (all.sh does it)
import {Document,NodeIO,VertexLayout} from '@gltf-transform/core';import {EXTTextureWebP} from '@gltf-transform/extensions';import sharp from 'sharp';import fs from 'node:fs';import * as T from 'three';
import {J,BIG,ROOT,part} from './source.mjs';import * as S from './shape.mjs';import * as P from './paint.mjs';
import {dress,tailor} from './ropebound.mjs';
const what=process.argv[2]||'web';
if(!['raw','web','all'].includes(what)||process.argv.length>3)throw Error('Usage: node build.mjs [raw|web|all]');
const RAW=ROOT+'tools/vista/raw/bell/',moves=JSON.parse(fs.readFileSync(RAW+'moves.json')),live=what==='raw'?null:JSON.parse(fs.readFileSync(RAW+'live.json')),V=(...a)=>new T.Vector3(...a),Q=()=>new T.Quaternion(),r5=x=>+x.toFixed(6);
// ---- the skeleton: his 28 bones, a root between his feet, and bones for everything that swings or that somebody may want to hold on to
const JO=[{n:'root',p:null,t:[0,0,0],q:[0,0,0,1]},...J.bones.map(b=>({n:b.n,p:b.p<0?'root':J.bones[b.p].n,t:b.t.map(x=>x*BIG),q:b.q}))],at=Object.fromEntries(JO.map(j=>[j.n,j]));
const world=n=>{const j=at[n];if(j.w)return j.w;const m=new T.Matrix4().compose(V(...j.t),Q().fromArray(j.q),V(1,1,1));return j.w=j.p?new T.Matrix4().multiplyMatrices(world(j.p),m):m};
// a bone at a place of the bind pose, turned as asked in the world
const bone=(n,p,pos,rot=Q())=>{const m=new T.Matrix4().compose(V(...pos).multiplyScalar(BIG),rot,V(1,1,1)),l=new T.Matrix4().copy(world(p)).invert().multiply(m),t=V(),q=Q(),s=V();l.decompose(t,q,s);const j={n,p,t:t.toArray(),q:q.toArray(),w:m};JO.push(j);at[n]=j};
const PIV=[S.CX,1.665,S.CZ],hand=V().setFromMatrixPosition(world('RightHand')).divideScalar(BIG),gq=Q().setFromUnitVectors(V(0,1,0),V(0,.06,1).normalize()),gp=hand.clone().add(V(...J.grip)),up=y=>V(0,y*1.22,0).applyQuaternion(gq).add(gp).toArray();
bone('Bell','Spine2',J.axle);bone('Clapper','Bell',PIV);bone('Mallet','RightHand',gp.toArray(),gq);
bone('mallet_head','Mallet',up(.305),gq);bone('bell_rim','Bell',[S.CX,1.5005,S.CZ]);bone('bell_center','Bell',[S.CX,1.60,S.CZ]);bone('bell_strike','Bell',S.STRIKE.p,Q().setFromUnitVectors(V(0,0,1),V(...S.STRIKE.n)));bone('chest','Spine2',[S.CX,1.33,.095]);
const ID=n=>JO.findIndex(j=>j.n===n);
// how far the clapper may lean before its ball meets the wall
const LIMIT=(()=>{for(let a=.1;a<1;a+=.002)for(const [r,y] of S.BALL){const c=Math.cos(a),s=Math.sin(a),Y=1.665+(y-1.665)*c+r*s,X=(1.665-y)*s+r*c;if(Y>1.5025&&X>=S.inner(Y))return a}return .6})();
const about={height:0,radius:.55,scale:BIG,strike:{point:S.STRIKE.p.map(x=>x*BIG),normal:S.STRIKE.n,angle:S.STRIKE.a},axle:J.axle.map(x=>x*BIG),clapper:{pivot:PIV.map(x=>x*BIG),limit:r5(LIMIT)},mallet:{face:S.FACE*BIG},rim:S.radius(1.505)*BIG,inside:r5(S.LIPV),clips:{}};
for(const [n,c] of Object.entries(moves.clips)){about.clips[n]={duration:r5(c.duration),loop:c.loop,events:c.events};for(const k of ['speed','winds','open','from'])if(c[k])about.clips[n][k]=c[k]}
// ---- the parts
const scaled=g=>({...g,P:g.P.map?Float32Array.from(g.P,x=>x*BIG):g.P}),rigid=(g,b)=>({...g,rig:b}),inHand=g=>{const m=new T.Matrix4().compose(V(...gp),gq,V(1,1,1)),v=V(),P=[],N=[];for(let i=0;i<g.P.length;i+=3){P.push(...v.fromArray(g.P,i).applyMatrix4(m).toArray());N.push(...v.fromArray(g.N,i).applyQuaternion(gq).toArray())}return{...g,P,N}};
const parts=()=>{const st=S.stock();const body=(()=>{const b=part('body'),y=st.yoke,n=b.n;for(let i=0;i<n;i++)if(b.P[i*3+1]>1.5)b.L[i]=0;/* the tips of the axle are no rags */const cat=(A,B,T)=>{const o=new T(A.length+B.length);o.set(A);o.set(B,A.length);return o};const j=new Uint8Array(y.n*4),w=new Uint8Array(y.n*4);for(let i=0;i<y.n;i++){j[i*4]=3;w[i*4]=255}return{n:n+y.n,P:cat(b.P,y.P,Float32Array),N:cat(b.N,y.N,Float32Array),U:cat(b.U,y.U,Float32Array),L:cat(b.L,new Float32Array(y.n),Float32Array),J:cat(b.J,j,Uint8Array),W:cat(b.W,w,Uint8Array),I:cat(b.I,y.I.map(i=>i+n),Uint32Array)}})();const b=S.round(body,{ang:17,min:.012}),k=S.round(st.g,{ang:16,min:.008});
 dress(b,k);
 return{body:[['body',b]],bell:[['bronze',rigid(S.cup(104),'Bell')],['body',rigid(k,'Bell')],['iron',rigid(S.axle(st.r),'Bell')]],clapper:[['iron',rigid(S.clapper(),'Clapper')]],mallet:[['iron',rigid(inHand(S.mallet()),'Mallet')]]}};
const tangents=(P,N,U,I)=>{const n=P.length/3,A=new Float64Array(n*3),B=new Float64Array(n*3),o=new Float32Array(n*4);for(let t=0;t<I.length;t+=3){const [a,b,c]=[I[t],I[t+1],I[t+2]],e=[0,1,2].map(k=>P[b*3+k]-P[a*3+k]),f=[0,1,2].map(k=>P[c*3+k]-P[a*3+k]),u1=U[b*2]-U[a*2],v1=U[b*2+1]-U[a*2+1],u2=U[c*2]-U[a*2],v2=U[c*2+1]-U[a*2+1],d=u1*v2-u2*v1;if(Math.abs(d)<1e-14)continue;for(const i of [a,b,c])for(let k=0;k<3;k++){A[i*3+k]+=(e[k]*v2-f[k]*v1)*Math.sign(d);B[i*3+k]-=(f[k]*u1-e[k]*u2)*Math.sign(d)}}
 const t=V(),m=V(),b=V();for(let i=0;i<n;i++){m.fromArray(N,i*3);t.fromArray(A,i*3);t.addScaledVector(m,-t.dot(m));if(t.lengthSq()<1e-18)t.set(Math.abs(m.x)<.9?1:0,Math.abs(m.x)<.9?0:1,0).addScaledVector(m,-(Math.abs(m.x)<.9?m.x:m.y));t.normalize();b.crossVectors(m,t);o.set([t.x,t.y,t.z,b.dot(V().fromArray(B,i*3))<0?-1:1],i*4)}return o};
async function make(kind){const D=new Document(),buf=D.createBuffer(),raw=kind==='raw';D.getRoot().getAsset().generator='Project Blessed, tools/vista/bell/build.mjs';D.getRoot().getAsset().copyright='Project Blessed. The Bellwraith, made by the studio.';
 const acc=(a,t,norm)=>{const o=D.createAccessor().setBuffer(buf).setType(t).setArray(a);if(norm)o.setNormalized(true);return o},M={};
 if(!raw){D.createExtension(EXTTextureWebP).setRequired(true);
  const big=2048,[bz,cr,ir,bd]=[await P.bronze(2048),await P.cracks(2048),await P.iron(1024),await P.body(big)];
  await tailor(bd);
  const pic=async(n,o,q)=>{const s=sharp(o.data,o.info);const b=await s.webp({quality:q,smartSubsample:true,effort:6}).toBuffer();return D.createTexture(n).setImage(b).setMimeType('image/webp')};
  const mat=async(n,o)=>M[n]=D.createMaterial('bellwraith_'+n).setBaseColorTexture(await pic(n+'_color',o.color,90)).setNormalTexture(await pic(n+'_normal',o.normal,92)).setMetallicRoughnessTexture(await pic(n+'_orm',o.orm,88)).setOcclusionTexture(null).setRoughnessFactor(1).setMetallicFactor(1);
  for(const [n,o] of [['body',bd],['bronze',bz],['iron',ir]]){const m=await mat(n,o);m.setOcclusionTexture(m.getMetallicRoughnessTexture())}M.body.setDoubleSided(true);
  // the crack mask travels in the emissive slot with the light turned off: whoever draws him turns it on
  M.bronze.setEmissiveTexture(await pic('bell_cracks',cr,95)).setEmissiveFactor([0,0,0]);}
 else for(const n of ['body','bronze','iron'])M[n]=D.createMaterial('bellwraith_'+n);
 const scene=D.createScene('bellwraith'),top=D.createNode('bellwraith');scene.addChild(top);D.getRoot().setDefaultScene(scene);const N={};for(const j of JO){const n=N[j.n]=D.createNode(j.n).setTranslation(j.t).setRotation(j.q);(j.p?N[j.p]:top).addChild(n)}
 const skin=D.createSkin('bellwraith').setSkeleton(N.root),inv=[];for(const j of JO){skin.addJoint(N[j.n]);inv.push(...world(j.n).clone().invert().elements)}skin.setInverseBindMatrices(acc(Float32Array.from(inv),'MAT4'));let hi=0,tris=0;
 for(const [name,L] of Object.entries(parts())){const mesh=D.createMesh('bellwraith_'+name);for(const [m,g0] of L){const g=scaled(g0),n=g.P.length/3,used=new Map(),ix=Array.from(g.I,i=>{if(!used.has(i))used.set(i,used.size);return used.get(i)}),K=[...used.keys()],c=K.length;tris+=ix.length/3;
   const pos=new Float32Array(c*3),nor=new Float32Array(c*3),uv=new Float32Array(c*2),j=new Uint8Array(c*4),w=new Uint8Array(c*4),lo=new Float32Array(c*2);void n;K.forEach((i,k)=>{const v=V(...[0,1,2].map(a=>g.N[i*3+a])).normalize();for(let a=0;a<3;a++){pos[k*3+a]=g.P[i*3+a];nor[k*3+a]=v.getComponent(a)}hi=Math.max(hi,g.P[i*3+1]);uv[k*2]=g.U[i*2];uv[k*2+1]=g.U[i*2+1];if(g.rig){j[k*4]=ID(g.rig);w[k*4]=255}else{for(let a=0;a<4;a++){w[k*4+a]=g.W[i*4+a];j[k*4+a]=g.W[i*4+a]?g.J[i*4+a]+1:0}lo[k*2]=g.L[i];lo[k*2+1]=(Math.sin(g.P[i*3]*9)+Math.cos(g.P[i*3+2]*7+g.P[i*3+1]*3))*.25+.5}});
   const tan=tangents(pos,nor,uv,ix);const p=D.createPrimitive().setMaterial(M[m]).setIndices(acc(c>65535?Uint32Array.from(ix):Uint16Array.from(ix),'SCALAR')).setAttribute('POSITION',acc(pos,'VEC3')).setAttribute('NORMAL',acc(nor,'VEC3')).setAttribute('TANGENT',acc(tan,'VEC4')).setAttribute('TEXCOORD_0',acc(uv,'VEC2')).setAttribute('JOINTS_0',acc(j,'VEC4')).setAttribute('WEIGHTS_0',acc(w,'VEC4',true));if(!g.rig)p.setAttribute('TEXCOORD_1',acc(lo,'VEC2'));mesh.addPrimitive(p)}
  scene.addChild(D.createNode('mesh_'+name).setMesh(mesh).setSkin(skin))}
 about.height=r5(hi);top.setExtras({bellwraith:about});
 // ---- the moves
 const names=J.bones.map(b=>b.n);for(const [cn,c] of Object.entries(moves.clips)){const a=D.createAnimation(cn),n=c.frames,time=acc(Float32Array.from({length:n},(_,i)=>i/(n-1)*c.duration),'SCALAR'),add=(b,path,arr,type)=>{const k=type==='VEC4'?4:3,rest=path==='rotation'?at[b].q:at[b].t;let mv=0;for(let i=0;i<arr.length;i++)mv=Math.max(mv,Math.abs(arr[i]-rest[i%k]));if(k===4){let s=1;for(let i=4;i<arr.length;i+=4){let d=0;for(let e=0;e<4;e++)d+=arr[i+e]*arr[i-4+e];if(d<0)for(let e=0;e<4;e++)arr[i+e]*=-1}void s}if(mv<1e-4)return;const s=D.createAnimationSampler().setInput(time).setOutput(acc(arr,type)).setInterpolation('LINEAR');a.addSampler(s).addChannel(D.createAnimationChannel().setSampler(s).setTargetNode(N[b]).setTargetPath(path))};
  const l=live?.[cn];if(l){for(const [b,t] of Object.entries(l.q))add(b,'rotation',Float32Array.from(t),'VEC4');for(const [b,t] of Object.entries(l.t))add(b,'translation',Float32Array.from(t),'VEC3')}
  else{names.forEach((b,k)=>{const o=new Float32Array(n*4);for(let f=0;f<n;f++)for(let e=0;e<4;e++)o[f*4+e]=c.q[(f*names.length+k)*4+e];add(b,'rotation',o,'VEC4')});add('Hips','translation',Float32Array.from(c.h),'VEC3')}}
 const f=raw?RAW+'raw.glb':ROOT+'game/vista/assets/bell/bellwraith.glb';fs.mkdirSync(f.replace(/[^/]+$/,''),{recursive:true});await new NodeIO().registerExtensions([EXTTextureWebP]).setVertexLayout(VertexLayout.SEPARATE).write(f,D);console.log(f,(fs.statSync(f).size/1e6).toFixed(1)+' MB',tris,'triangles, height',hi.toFixed(3),'clapper limit',LIMIT.toFixed(3));
 if(!raw)fs.writeFileSync(f.replace('.glb','.json'),JSON.stringify(about,null,1));}
await make(what==='all'?'web':what);
