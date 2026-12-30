// What bake.py wrote becomes the files of the game.   HERO_MODULES=<folder with node_modules> node finish.mjs bakefolder scythe|death [out.glb]
// scythe: one mesh, grip at the origin, haft +Y, points of the blades to +X, front +Z. Black iron, ivory bone, leather.
// death: seven meshes in units of his whole height (tip of the shroud 0, hood 1, looking to +Z): body, and for either arm upper, fore, hand. Each arm piece lies round its own joint (node translation: where that is on him).
//   A hand is closed round a haft that runs along +Y through its origin; extras.wrist: where its wrist is then
import {base} from '../../hero/modules.mjs';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const {Document,NodeIO}=await import('@gltf-transform/core'),{ALL_EXTENSIONS,EXTTextureWebP}=await import('@gltf-transform/extensions'),{default:sharp}=await import('sharp');void base;
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../..'),[,,B,kind,to]=process.argv,out=to||path.join(root,'game/vista/assets/harvester',kind+'.glb'),death=kind==='death';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4,srgb=v=>v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055;
const pic=async n=>{const {data,info}=await sharp(path.join(B,n+'.png')).removeAlpha().toColourspace('srgb').raw().toBuffer({resolveWithObject:true});return{d:data,c:info.channels,S:info.width}};
const [C,RM,AO,NM]=await Promise.all(['base','rm','ao','normal'].map(pic)),S=C.S,n=S*S,at=(p,i,k=0)=>p.d[i*p.c+Math.min(k,p.c-1)]/255;
const col=Buffer.alloc(n*3),orm=Buffer.alloc(n*3),bone=new Float32Array(n);
for(let i=0;i<n;i++){const r=lin(at(C,i,0)),g=lin(at(C,i,1)),b=lin(at(C,i,2)),l=.25*r+.6*g+.15*b,ao=at(AO,i),ro=at(RM,i,1);let c,R,M=0;
 if(death){/* cloth is violet: more blue than green */const k=bone[i]=1-ss(.02,.16,(b-g)/(b+g+.01))*1;const q=cl(l/.055,.15,2.6);/* violet-black, its folds still readable */const cloth=[.026*q,.0105*q,.050*q],B0=[r*.80,g*.76,b*.92];c=cloth.map((v,j)=>mix(v,B0[j],k));R=mix(.86,.55,k)}
 else{/* the iron has no colour of its own, bone and leather are warm */const warm=(r-b)/(r+.02),k=ss(.16,.34,warm),iron=1-k;bone[i]=k;const q=cl(l/.05,.2,3),edge=ss(.10,.32,l);const fe=[mix(.020*q,.42,edge),mix(.018*q,.40,edge),mix(.022*q,.43,edge)];c=[r,g,b].map((v,j)=>mix(v,fe[j],iron));M=iron*mix(.35,1,edge);R=mix(cl(ro,.45,.95),mix(.55,.30,edge),iron)}
 for(let j=0;j<3;j++)col[i*3+j]=Math.round(255*srgb(cl(c[j])));orm[i*3]=Math.round(255*ao);orm[i*3+1]=Math.round(255*R);orm[i*3+2]=Math.round(255*M)}
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS),L=await io.read(path.join(B,'low.glb')),p=L.getRoot().listMeshes()[0].listPrimitives()[0],get=s=>p.getAttribute(s).getArray(),P=get('POSITION'),N=get('NORMAL'),U=get('TEXCOORD_0'),I=p.getIndices().getArray();
const o=new Document(),buf=o.createBuffer(),sc=o.createScene();o.createExtension(EXTTextureWebP).setRequired(true);
const tex=async(name,d,q)=>o.createTexture(name).setMimeType('image/webp').setImage(new Uint8Array(await sharp(d,{raw:{width:S,height:S,channels:3}}).webp({quality:q}).toBuffer()));
const [tc,to_,tn]=await Promise.all([tex('base',col,88),tex('orm',orm,88),tex('normal',NM.c===3?NM.d:Buffer.from(await sharp(NM.d,{raw:{width:S,height:S,channels:NM.c}}).removeAlpha().raw().toBuffer()),92)]);
const m=o.createMaterial(kind).setBaseColorTexture(tc).setMetallicRoughnessTexture(to_).setOcclusionTexture(to_).setNormalTexture(tn).setMetallicFactor(1).setRoughnessFactor(1).setDoubleSided(death);
const piece=(name,T,pos,at=[0,0,0],extras)=>{const use=new Map(),a=[],b=[],u=[],x=[];for(const t of T)for(let k=0;k<3;k++){const v=I[t*3+k];let j=use.get(v);if(j===undefined){use.set(v,j=use.size);const [q,w]=pos([P[v*3],P[v*3+1],P[v*3+2]],[N[v*3],N[v*3+1],N[v*3+2]]);a.push(...q);b.push(...w);u.push(U[v*2],U[v*2+1])}x.push(j)}
 const A=(t,d)=>o.createAccessor().setType(t).setArray(d).setBuffer(buf),pr=o.createPrimitive().setMaterial(m).setIndices(A('SCALAR',use.size<65536?Uint16Array.from(x):Uint32Array.from(x))).setAttribute('POSITION',A('VEC3',Float32Array.from(a))).setAttribute('NORMAL',A('VEC3',Float32Array.from(b))).setAttribute('TEXCOORD_0',A('VEC2',Float32Array.from(u)));
 const e=o.createNode(name).setMesh(o.createMesh(name).addPrimitive(pr)).setTranslation(at);if(extras)e.setExtras(extras);sc.addChild(e);console.log(name,T.length,'triangles',at.map(v=>+v.toFixed(3)).join(),extras?JSON.stringify(extras):'')};
const all=Array.from({length:I.length/3},(_,t)=>t);
if(!death)piece('scythe',all,(q,w)=>[q,w]);
else{const mid=all.map(t=>[0,1,2].map(k=>(P[I[t*3]*3+k]+P[I[t*3+1]*3+k]+P[I[t*3+2]*3+k])/3)),bo=all.map(t=>{let s=0;const v=[0,1,2].map(k=>I[t*3+k]);for(const w of [[1/3,1/3,1/3],[.6,.2,.2],[.2,.6,.2],[.2,.2,.6]]){const x=w.reduce((a,q,k)=>a+q*U[v[k]*2],0),y=w.reduce((a,q,k)=>a+q*U[v[k]*2+1],0);s+=bone[cl(Math.floor(y*S),0,S-1)*S+cl(Math.floor(x*S),0,S-1)]}return s/4});
 const arm=t=>{const [x,y]=mid[t],X=Math.abs(x);return y<.60?X>.172:y<.80&&X>.10&&bo[t]>.5},taken=new Set(),sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
 for(const [h,s] of [['l',1],['r',-1]]){const T=all.filter(t=>mid[t][0]*s>0&&arm(t)),mean=(a,b)=>{const q=T.filter(t=>mid[t][1]>a&&mid[t][1]<b);return[0,1,2].map(k=>q.reduce((z,t)=>z+mid[t][k],0)/q.length)};T.forEach(t=>taken.add(t));
  const el=mean(.645,.668),wr=mean(.520,.536),up=mean(.70,.73),sh=el.map((v,k)=>v+(up[k]-v)*1.75);const tip=mean(0,.455),u=unit(sub(tip,wr)),fwd=[0,0,1],nn=unit(fwd.map((v,k)=>v-u[k]*dot(fwd,u))),th=unit(cross(u,nn)).map(v=>v),out_=th[0]*s>0?th:th.map(v=>-v),X=cross(out_,nn);
  const E1=t=>dot(sub(mid[t],el),unit(sub(wr,el))),W1=t=>dot(sub(mid[t],wr),u);const H=T.filter(t=>W1(t)>0),F=T.filter(t=>W1(t)<=0&&E1(t)>0),A=T.filter(t=>W1(t)<=0&&E1(t)<=0);
  piece('upper_'+h,A,(q,w)=>[sub(q,sh),w],sh);piece('fore_'+h,F,(q,w)=>[sub(q,el),w],el);
  /* the hand shut: from the knuckles on everything winds round a haft */const R0=.0165,a0=.060,basis=v=>[dot(v,X),dot(v,out_),dot(v,nn)],ux=dot(u,X);
  piece('hand_'+h,H,(q,w)=>{const d=sub(q,wr);let a=dot(d,u),e=dot(d,out_),z=dot(d,nn),wa=dot(w,u),we=dot(w,out_),wz=dot(w,nn);if(a>a0){const f=(a-a0)/R0*.92,r=R0-z,c=Math.cos(f),k=Math.sin(f);[a,z]=[a0+r*k,R0-r*c];[wa,wz]=[wa*c-wz*k,wa*k+wz*c]}return[[(a-a0)*ux,e,z-R0],[wa*ux,we,wz]]},wr,{wrist:[-a0*ux,0,-R0]})}
 piece('body',all.filter(t=>!taken.has(t)),(q,w)=>[q,w])}
fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,await io.writeBinary(o));console.log(out,(fs.statSync(out).size/1e6).toFixed(2),'MB');
