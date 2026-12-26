// Raw Meshy downloads -> game-ready .glb: real size, pivot at the bottom centre, WebP textures, alcove back wall.
// node finish.mjs <node_modules> <raw folder> <hand folder (build-stone output)> <out folder> [names]
import {createRequire} from 'module';import path from 'path';import fs from 'fs';import {pathToFileURL} from 'url';
const [nm,raw,hand,out,...want]=process.argv.slice(2);const rq=createRequire(path.resolve(nm,'x.js')),im=n=>import(pathToFileURL(rq.resolve(n)));const sharp=rq('sharp');
const {Document,NodeIO}=await im('@gltf-transform/core');const {EXTTextureWebP}=await im('@gltf-transform/extensions');const io=new NodeIO().registerExtensions([EXTTextureWebP]);fs.mkdirSync(out,{recursive:true});
// size: target metres [x,y,z]; open: extra metres added to the middle (|x|<at) of the piece; tint: base colour balance; px: base/normal/orm sizes
const C={statue:{size:[0,2.6,0],px:[4096,4096,2048],tint:[.86,.885,.93]},
 alcove:{size:[4,3.9,2.5],open:.4,at:.5,px:[4096,4096,2048],tint:[.97,1,1.07],wall:-1.0},
 brazier:{size:[1.03,.9,1.03],px:[2048,2048,1024],tint:[1,1,1]},
 waymarker:{size:[0,1.6,.31],px:[2048,2048,1024],tint:[.93,.96,1.02]}};
const one=async name=>{if(!C[name])return;const c=C[name],s=await io.read(path.join(raw,name,name+'.glb')),p=s.getRoot().listMeshes()[0].listPrimitives()[0],m=p.getMaterial();
 const P=p.getAttribute('POSITION').getArray().slice(),N=p.getAttribute('NORMAL').getArray().slice(),U=p.getAttribute('TEXCOORD_0').getArray().slice();let I=Array.from(p.getIndices().getArray());
 const lo=[9,9,9],hi=[-9,-9,-9];for(let i=0;i<P.length;i++){lo[i%3]=Math.min(lo[i%3],P[i]);hi[i%3]=Math.max(hi[i%3],P[i])}
 const u=c.size[1]/(hi[1]-lo[1]),S=c.size.map((v,k)=>v?v/(hi[k]-lo[k]):u);
 for(let i=0;i<P.length;i+=3){let x=P[i]-(lo[0]+hi[0])/2,sx=S[0];const y=P[i+1]-lo[1],z=P[i+2]-(lo[2]+hi[2])/2;let X=x*sx;if(c.open){const t=Math.max(-1,Math.min(1,x/c.at));X+=t*c.open/2;if(Math.abs(t)<1)sx+=c.open/2/c.at}
  P[i]=X;P[i+1]=y*S[1];P[i+2]=z*S[2];const n=[N[i]/sx,N[i+1]/S[1],N[i+2]/S[2]],l=Math.hypot(...n)||1;for(let k=0;k<3;k++)N[i+k]=n[k]/l}
 if(c.wall!=null){// the carved rear face stands inside the cliff behind the back wall: drop it
  const K=[];for(let t=0;t<I.length;t+=3){const v=[0,1,2].map(k=>I[t+k]*3),z=v.reduce((a,q)=>a+P[q+2],0)/3,a=[0,1,2].map(k=>P[v[1]+k]-P[v[0]+k]),b=[0,1,2].map(k=>P[v[2]+k]-P[v[0]+k]);let n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];const l=Math.hypot(...n)||1;n=n.map(q=>q/l);if(z<c.wall-.1&&n[2]<.2&&Math.abs(n[0])<.75&&n[1]<.5)continue;K.push(I[t],I[t+1],I[t+2])}I=K}
 if(name=='brazier'){// Meshy left an inner liner 3 cm behind the cut-outs: remove it below the coal bed so the holes are open
  const K=[];for(let t=0;t<I.length;t+=3){const v=[0,1,2].map(k=>I[t+k]*3),y=v.reduce((a,q)=>a+P[q+1],0)/3,liner=v.every(q=>Math.hypot(P[q],P[q+2])<.395+(P[q+1]-.55)*.27);if(liner&&y>.4&&y<.655)continue;K.push(I[t],I[t+1],I[t+2])}console.log('brazier liner triangles removed',(I.length-K.length)/3);I=K}
 // drop unused vertices
 const mp=new Int32Array(P.length/3).fill(-1),p2=[],n2=[],u2=[];I=I.map(i=>{if(mp[i]<0){mp[i]=p2.length/3;p2.push(P[i*3],P[i*3+1],P[i*3+2]);n2.push(N[i*3],N[i*3+1],N[i*3+2]);u2.push(U[i*2],U[i*2+1])}return mp[i]});
 const d=new Document(),b=d.createBuffer();d.createExtension(EXTTextureWebP).setRequired(true);const tx=async(n,img,px,q,f=x=>x)=>d.createTexture(n).setMimeType('image/webp').setImage(await f(sharp(img).removeAlpha().resize(px,px,{kernel:'lanczos3'})).webp({quality:q,smartSubsample:true}).toBuffer());
 const [B,Nr,O]=await Promise.all([tx('base',m.getBaseColorTexture().getImage(),c.px[0],81,x=>x.linear(c.tint,[0,0,0])),tx('normal',m.getNormalTexture().getImage(),c.px[1],83),tx('orm',m.getMetallicRoughnessTexture().getImage(),c.px[2],85)]);
 const mat=d.createMaterial(name).setBaseColorTexture(B).setNormalTexture(Nr).setMetallicRoughnessTexture(O).setRoughnessFactor(1).setMetallicFactor(1).setDoubleSided(name=='brazier');
 const acc=(t,a)=>d.createAccessor().setType(t).setArray(a).setBuffer(b),mesh=d.createMesh(name).addPrimitive(d.createPrimitive().setMaterial(mat).setIndices(acc('SCALAR',new Uint32Array(I))).setAttribute('POSITION',acc('VEC3',new Float32Array(p2))).setAttribute('NORMAL',acc('VEC3',new Float32Array(n2))).setAttribute('TEXCOORD_0',acc('VEC2',new Float32Array(u2))));
 const sc=d.createScene().addChild(d.createNode(name).setMesh(mesh));
 if(c.wall!=null){const w=await io.read(path.join(hand,'wall.glb')),q=w.getRoot().listMeshes()[0].listPrimitives()[0],wm=q.getMaterial(),t=(n,x)=>tx('stone_'+n,x.getImage(),1024,86);const o=await t('orm',wm.getMetallicRoughnessTexture());
  const M=d.createMaterial('stone').setBaseColorTexture(await t('base',wm.getBaseColorTexture())).setNormalTexture(await t('normal',wm.getNormalTexture())).setMetallicRoughnessTexture(o).setOcclusionTexture(o).setRoughnessFactor(1).setMetallicFactor(1),pr=d.createPrimitive().setMaterial(M).setIndices(acc('SCALAR',q.getIndices().getArray().slice()));
  for(const k of q.listSemantics()){const a=q.getAttribute(k),r=a.getArray().slice();pr.setAttribute(k,acc(a.getType(),r).setNormalized(a.getNormalized()))}
  sc.addChild(d.createNode('back_wall').setMesh(d.createMesh('back_wall').addPrimitive(pr)).setTranslation([0,.17,c.wall]))}
 await io.write(path.join(out,name+'.glb'),d)};
await Promise.all((want.length?want:Object.keys(C)).map(one));
if(!want.length||want.includes('bridge'))fs.copyFileSync(path.join(hand,'bridge.glb'),path.join(out,'bridge.glb'));
if(!want.length||want.includes('post')){const d=await io.read(path.join(hand,'post.glb'));for(const t of d.getRoot().listTextures())if(t.getSize()[0]>1024)t.setImage(await sharp(t.getImage()).resize(1024,1024,{kernel:'lanczos3'}).webp({quality:88,smartSubsample:true}).toBuffer());await io.write(path.join(out,'post.glb'),d)}
