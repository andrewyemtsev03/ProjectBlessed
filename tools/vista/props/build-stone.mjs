// Hand-modelled pieces: bridge.glb, post.glb and the alcove's back wall. node build-stone.mjs <node_modules> <texture folder> <out folder> [bridge] [post] [wall]
import {createRequire} from 'module';import path from 'path';import {pathToFileURL} from 'url';import * as S from './stone.mjs';
const [nm,texd,out,...want]=process.argv.slice(2);const rq=createRequire(path.resolve(nm,'x.js')),im=n=>import(pathToFileURL(rq.resolve(n)));
const {MeshoptSimplifier}=await im('meshoptimizer');await MeshoptSimplifier.ready;S.setSimplifier(MeshoptSimplifier);
const FULL=process.env.FULL;if(FULL)S.setDetail(+(process.env.CELL||.7),+(process.env.ERR||.12)); // FULL=1: full-detail export for Unreal, JPEG textures as scanned
const {Document,NodeIO}=await im('@gltf-transform/core');const {EXTTextureWebP}=await im('@gltf-transform/extensions');const fs=await import('fs');
const {stone,box,join,poly,rng,mix,ss,cl,fbm}=S;const R=rng(77);let seed=1;
function save(name,parts){const d=new Document(),b=d.createBuffer(),sc=d.createScene(),mesh=d.createMesh(name),web=FULL||d.createExtension(EXTTextureWebP).setRequired(true);
 const mats={};for(const m of['stone','rust']){if(!parts.some(p=>p.mat==m))continue;const t=k=>d.createTexture(m+'_'+k).setImage(fs.readFileSync(path.join(texd,`${m}_${k}.${FULL?'jpg':'webp'}`))).setMimeType(FULL?'image/jpeg':'image/webp');const orm=t('orm');mats[m]=d.createMaterial(m).setBaseColorTexture(t('base')).setNormalTexture(t('normal')).setMetallicRoughnessTexture(orm).setOcclusionTexture(orm).setRoughnessFactor(1).setMetallicFactor(1)}
 for(const {mat,g} of parts){const a=(t,A)=>d.createAccessor().setType(t).setArray(A).setBuffer(b);mesh.addPrimitive(d.createPrimitive().setMaterial(mats[mat]).setIndices(a('SCALAR',new Uint32Array(g.i))).setAttribute('POSITION',a('VEC3',new Float32Array(g.p))).setAttribute('NORMAL',a('VEC3',new Float32Array(g.n))).setAttribute('TEXCOORD_0',a('VEC2',new Float32Array(g.u))).setAttribute('COLOR_0',a('VEC4',new Uint8Array(g.c)).setNormalized(true)))}
 sc.addChild(d.createNode(name).setMesh(mesh));console.log(name,parts.map(p=>p.mat+' '+p.g.i.length/3).join(', '));return new NodeIO().registerExtensions([EXTTextureWebP]).write(path.join(out,name+'.glb'),d)}
const st=(x0,x1,y0,y1,z0,z1,o={})=>stone({planes:box(x0,x1,y0,y1,z0,z1),lo:[x0,y0,z0],hi:[x1,y1,z1],h:.018,seed:seed++,...o});
const split=(a,b,w,j=.3)=>{const n=Math.max(1,Math.round((b-a)/w)),c=[a];for(let i=1;i<n;i++)c.push(a+(b-a)*(i+(R()-.5)*j)/n);c.push(b);return c};
// plain dark mortar behind the joints: flat quads
function quads(L){const o={p:[],n:[],u:[],c:[],i:[]};for(const [a,b,c,d] of L){const e=b.map((v,k)=>v-a[k]),f=d.map((v,k)=>v-a[k]);let n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];const l=Math.hypot(...n);n=n.map(v=>v/l);const k=o.p.length/3;const ax=n.map(Math.abs).indexOf(Math.max(...n.map(Math.abs)));for(const p of[a,b,c,d]){o.p.push(...p);o.n.push(...n);o.u.push(...p.filter((_,i)=>i!=ax).map(v=>v/2));o.c.push(50,48,46,255)}o.i.push(k,k+1,k+2,k,k+2,k+3)}return o}
const boxq=(x0,x1,y0,y1,z0,z1)=>[[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]]];
// rounded-lobe cross: union of arms and discs, negative inside
const botonee=(s)=>(x,y)=>{y=y/s;x=x/s;const b=(w,h,cx=0,cy=0)=>{const a=Math.abs(x-cx)-w,c=Math.abs(y-cy)-h;return Math.hypot(Math.max(a,0),Math.max(c,0))+Math.min(Math.max(a,c),0)};const c=(cx,cy,r)=>Math.hypot(x-cx,y-cy)-r;
 return s*Math.min(b(.055,.42,0,-.06),b(.27,.055,0,.1),c(-.27,.1,.075),c(.27,.1,.075),c(-.235,.165,.055),c(-.235,.035,.055),c(.235,.165,.055),c(.235,.035,.055),c(0,.38,.075),c(-.065,.34,.055),c(.065,.34,.055),c(0,-.48,.075),c(-.065,-.44,.055),c(.065,-.44,.055))};

function bridge(){const L=[],J=.007,HX=4.5,DZ=1.5,CZ=1.76,WZ=1.62,PX=3.5,PZ=1.84,B=-3.2;
 // deck: four staggered rows of worn slabs; tops stay within a few mm of y=0
 const row=[-1.5,-.77,.02,.74,1.5];for(let r=0;r<4;r++){const c=split(-HX,HX,r%2?1.02:.93,.5);for(let i=0;i+1<c.length;i++){const w=c[i+1]-c[i],cr=R()<.16?[{n:[.8,0,(R()-.5)*1.6].map((v,_,a)=>v/Math.hypot(...a)),d:(c[i]+w/2)*.8+0,w:.012,deep:.03}]:undefined;if(cr){const n=cr[0].n;cr[0].d=n[0]*(c[i]+w/2)+n[2]*(row[r]+row[r+1])/2}
  L.push(st(c[i]+J,c[i+1]-J,-.16,.001,row[r]+J,row[r+1]-J,{hide:[2],side:[0,1,4,5],flat:[3],r:.016,chip:.02,rough:.007,h:.018,err:.0034,aoDeep:.045,crack:cr,tone:mix(.6,.95,R())}))}}
 for(const s of[1,-1]){const Z=(a,b)=>s>0?[a,b]:[-b,-a],inz=s>0?4:5; // inner side index
  // curb
  const c=[-HX,...split(-3.42,3.42,.86,.45),HX];for(let i=0;i+1<c.length;i++){const end=i==0||i==c.length-2,z=Z(DZ+.004,end?CZ+.18:CZ+R()*.02);L.push(st(c[i]+J,c[i+1]-J,-.2,.12+(end?.02:R()*.018),...z,{side:[0,1],r:.022,chip:.034,rough:.008,h:.02,err:.004,tone:mix(.75,1,R())}))}
  // string course under the curb
  const e=split(-3.46,3.46,.62,.5);for(let i=0;i+1<e.length;i++)L.push(st(e[i]+J,e[i+1]-J,-.32,-.2,...Z(WZ-.12,WZ+.055),{hide:[inz,3],side:[0,1],r:.016,chip:.02,h:.02,err:.0045,tone:mix(.65,.9,R())}))}
 // arch: segmental ring, intrados crown at -.66, springing at y=-2.6
 const half=3.42,y0=-2.62,yc=-.68,rise=yc-y0,RI=(half*half+rise*rise)/(2*rise),CY=yc-RI,RO=RI+.4,a0=Math.asin(half/RI),NV=23,zs=[-1.7,-1.02,-.36,.33,1.0,1.7];
 for(let v=0;v<NV;v++){const t0=-a0+2*a0*v/NV,t1=-a0+2*a0*(v+1)/NV,tm=(t0+t1)/2,key=v==(NV-1)/2,j=.006/RI;
  for(let k=0;k<5;k++){const sh=(k>0?(v%2?.14:-.14):0),sh1=(k<4?(v%2?.14:-.14):0),front=k==4,back=k==0;const pr=(R()-.3)*.012;
   const rad=[Math.sin(tm),Math.cos(tm),0],tan=[Math.cos(tm),-Math.sin(tm),0],mr=RI*Math.cos((t1-t0)/2);
   const pl=(t,s)=>{const n=[s*Math.cos(t),-s*Math.sin(t),0];return[n,n[1]*CY]};
   const ro=RO-(key?0:R()*.015)-(Math.abs(tm)<.25?.05:0),ri=mr-(key?.05:pr);
   const z0=zs[k]+sh+J-(back&&key?.05:0)-(back?R()*.02:0),z1=zs[k+1]+sh1-J+(front&&key?.05:0)+(front?R()*.02:0);
   const P=[pl(t0+j,-1),pl(t1-j,1),[rad.map(q=>-q),-(ri+CY*rad[1])],[rad,ro+CY*rad[1]],[[0,0,-1],-z0],[[0,0,1],z1]];
   const cs=[];for(const t of[t0,t1])for(const r of[ri,ro/Math.cos((t1-t0)/2)])cs.push([Math.sin(t)*r,CY+Math.cos(t)*r]);
   const mn=i=>Math.min(...cs.map(c=>c[i])),mx=i=>Math.max(...cs.map(c=>c[i]));
   L.push(stone({planes:P,lo:[mn(0),mn(1),z0],hi:[mx(0),mx(1),z1],h:front||back?.02:.03,seed:seed++,hide:front?[3,4]:back?[3,5]:[3],side:[0,1,3,...(front?[4]:back?[5]:[4,5])],axes:[tan,rad,[0,0,1]],r:.02,chip:front||back?.022:.018,rough:.008,err:front||back?.004:.008,tone:mix(.62,1,R())}))}}
 // spandrel masonry, inner ends cut along the ring
 const RM=RI+.2,Xr=y=>{const q=RM*RM-(y-CY)**2;return q>0?Math.sqrt(q):0};const ys=[-2.62,-2.2,-1.83,-1.42,-1.03,-.66,-.32];
 for(const s of[1,-1])for(const m of[1,-1])for(let k=0;k<ys.length-1;k++){const ya=ys[k],yb=ys[k+1],xa=Xr(ya),xb=Xr(yb);if(xb>=PX-.02)continue;const c=split(xb,PX+.03,.72,.5);
  for(let i=0;i+1<c.length;i++){const n0=i==0?(()=>{const n=[-(yb-ya),-(xa-xb)],l=Math.hypot(...n);return[n[0]/l,n[1]/l]})():null; // slanted end, lies on the ring
   let x0=c[i]+J,x1=c[i+1]-J;const zf=WZ-R()*.022,Z=s>0?[WZ-.2,zf]:[-zf,-WZ+.2];const P=box(x0,x1,ya+J,yb-J,...Z);if(n0)P.push([[n0[0],n0[1],0],n0[0]*xb+n0[1]*yb]);
   if(!n0&&c[i+1]<=xa)continue; if(!n0&&c[i]<xa){const n=[-(yb-ya),-(xa-xb)],l=Math.hypot(...n);P.push([[n[0]/l,n[1]/l,0],(n[0]*xb+n[1]*yb)/l])}
   if(m<0){for(const p of P)p[0]=[-p[0][0],p[0][1],p[0][2]];[x0,x1]=[-x1,-x0]}
   L.push(stone({planes:P,lo:[x0,ya+J,Z[0]],hi:[x1,yb-J,Z[1]],h:.022,seed:seed++,hide:[s>0?4:5],side:[0,1,2,3,6],r:.018,chip:.028,rough:.01,err:.0055,tone:mix(.55,.95,R())}))}}
 // piers
 const cro=botonee(.92),pocket=botonee(1.0);
 for(const m of[1,-1])for(const s of[1,-1]){const X=(a,b)=>m>0?[a,b]:[-b,-a],Z=(a,b)=>s>0?[a,b]:[-b,-a],inx=m>0?0:1,inz=s>0?4:5,zb=1.3;
  const add=(a,b,ya,yb,zf,o)=>L.push(st(...X(a,b),ya+J*.7,yb-J*.7,...Z(zb,zf),{hide:[inz],r:.02,chip:.032,rough:.009,h:.023,err:.008,tone:mix(.62,1,R()),...o}));
  const course=(ya,yb,zf,ex,w,o)=>{const c=split(PX-ex,HX,w,.5);for(let i=0;i+1<c.length;i++)add(c[i]+(i?J:0),c[i+1]-(i<c.length-2?J:0),ya,yb,zf+R()*.012,{side:[2,3,...(i?[inx]:[]),...(i<c.length-2?[1-inx]:[])],...o})};
  course(-.34,-.2,PZ+.05,.05,1.2,{});
  const cx=m*(PX+HX)/2,cy=-.87;
  add(PX,HX,-1.4,-.34,PZ,{side:[2,3],h:.0115,err:.0021,tone:.92,cut:(x,y,z,d)=>{const f=s*z-PZ;if(f<-.12)return d;const a=pocket(x-cx,y-cy)-.035,b=cro(x-cx,y-cy);const hole=Math.max(a,-(f+.05)),up=Math.max(b+.012,f+.012);return Math.max(d,-Math.max(hole,-up))}});
  course(-1.56,-1.4,PZ+.075,.075,.55,{r:.026});
  course(-1.98,-1.56,PZ,0,.5,{});course(-2.42,-1.98,PZ,0,.36,{});course(-2.8,-2.42,PZ,0,.5,{});
  course(B,-2.8,PZ+.09,.09,.5,{r:.028,chip:.045});}
 // reveal under the springing and the end walls
 for(const m of[1,-1]){const X=(a,b)=>m>0?[a,b]:[-b,-a],inx=m>0?0:1;let k=0;for(const [ya,yb] of[[-3.2,-2.92],[-2.92,-2.62]]){const c=split(-1.3,1.3,.6,.5);for(let i=0;i+1<c.length;i++)L.push(st(...X(half-.02-(k?0:.05),half+.3),ya+J,yb-J,c[i]+J,c[i+1]-J,{hide:[1-inx],side:[2,3,4,5],h:.03,err:.007,chip:.025,tone:mix(.6,.9,R())}));k++}
  const y=[-3.2,-2.8,-2.4,-2,-1.6,-1.2,-.8,-.5,-.2];for(let r=0;r<y.length-1;r++){const c=split(-1.3,1.3,.66,.6);for(let i=0;i+1<c.length;i++)L.push(st(...X(HX-.25,HX-R()*.02),y[r]+J,y[r+1]-J,c[i]+J,c[i+1]-J,{hide:[inx],side:[2,3,4,5],h:.035,err:.012,tone:mix(.55,.9,R())}))}}
 // mortar core
 const Q=[],e=.035;for(let i=0;i<32;i++){const a=-a0+2*a0*i/32,b=-a0+2*a0*(i+1)/32,q=RI+.06,p=t=>[Math.sin(t)*q,CY+Math.cos(t)*q],[ax,ay]=p(a),[bx,by]=p(b);Q.push([[ax,ay,-1.6],[bx,by,-1.6],[bx,by,1.6],[ax,ay,1.6]]);
  Q.push([[ax,ay,WZ-e],[bx,by,WZ-e],[bx,-.12,WZ-e],[ax,-.12,WZ-e]],[[bx,by,-WZ+e],[ax,ay,-WZ+e],[ax,-.12,-WZ+e],[bx,-.12,-WZ+e]])}
 Q.push(...boxq(-HX+e,HX-e,-.15,-.028,-1.6,1.6),...boxq(-HX+e,HX-e,-.3,.075,DZ+.05,CZ-.05),...boxq(-HX+e,HX-e,-.3,.075,-CZ+.05,-DZ-.05));for(const m of[1,-1])Q.push(...boxq(...(m>0?[PX+e,HX-e]:[-HX+e,-PX-e]),B+.02,-.15,-PZ+e,PZ-e));
 return save('bridge',[{mat:'stone',g:join([...L,quads(Q)])}])}

function post(){const L=[],Q=.003;
 // base and moulding
 const w=(a)=>[-a,a];
 const cr1=[{n:[.55,.8,.23],d:.12,w:.004,deep:.03}];
 L.push(st(...w(.225),0,.17,...w(.225),{hide:[2],h:.0075,r:.012,chip:.018,rough:.005,err:.0008,tone:.93,tex:1.4,crack:[{n:[.93,-.3,.2],d:.02,w:.0035,deep:.03}]}));
 const mold=(y0,y1,a0,a1,o)=>{const P=box(-a0,a0,y0,y1,-a0,a0);const k=(a0-a1)/(y1-y0),l=Math.hypot(1,k);for(const n of[[1,0],[-1,0],[0,1],[0,-1]])P.push([[n[0]/l,k/l,n[1]/l],(a0+k*y0)/l]);return stone({planes:P,lo:[-a0,y0,-a0],hi:[a0,y1,a0],h:.0075,seed:seed++,hide:[2],r:.008,chip:.009,rough:.003,err:.0008,tone:.9,tex:1.4,...o})};
 L.push(mold(.155,.215,.212,.196,{r:.012}),mold(.2,.268,.198,.176));
 // shaft with sunken panel and V-cut flared cross
 const arm=.088,up=.1,dn=.118,c=(t,sx,sy)=>[t[0]*sx,t[1]*sy];const pts=[];const A=[[0,1],[1,0],[0,-1],[-1,0]],len=[up,arm,dn,arm];
 for(let i=0;i<4;i++){const [dx,dy]=A[i],px=dy,py=-dx,q=len[i];const P=(a,b)=>[dx*a+px*b,dy*a+py*b];pts.push(P(.013,-.013),P(q*.45,-.0125),P(q*.62,-.0165),P(q*.76,-.034),P(q*.86,-.0165),P(q,0),P(q*.86,.0165),P(q*.76,.034),P(q*.62,.0165),P(q*.45,.0125))}
 const cross=poly(pts),CY=.76,F=.17;
 L.push(st(...w(F),.255,1.02,...w(F),{hide:[2,3],h:.005,shade:(x,y,z)=>z>.1?mix(1,.38,ss(.0,.016,-cross(x,y-CY))*ss(.024,.04,F-z)):1,r:.007,chip:.012,rough:.004,err:.0005,aoDeep:.1,tone:1,tex:1.4,crack:[{n:[-.42,.9,.1],d:.43,w:.0042,deep:.046}],
  cut:(x,y,z,d)=>{const f=z-F;if(f<-.07||f>.03)return d;const qx=Math.abs(x)-.118,qy=Math.abs(y-.625)-.3,e=Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0);const pan=Math.max(e+(f+.022)*.5,-(f+.022)+fbm(x*9,y*9,3)*.0015);const v=cross(x,y-CY);const vee=(v-(f+.022)*.6)*.857;return Math.max(d,-Math.min(pan,Math.max(vee,-(f+.05))))}}));
 // cap with a chamfered top
 const a=.212;const P=box(-a,a,.985,1.2,-a,a);for(const n of[[1,0],[-1,0],[0,1],[0,-1]])P.push([[n[0]*.67,.742,n[1]*.67],a*.67+1.138*.742]);
 L.push(stone({planes:P,lo:[-a,.985,-a],hi:[a,1.2,a],h:.0068,seed:seed++,r:.01,chip:.016,rough:.005,err:.0006,tone:.95,tex:1.4,crack:[{n:[.75,.1,-.65],d:.0,w:.0035,deep:.03}]}));
 // iron: plate, eye and hanging ring on both sides
 const M=[];const sm=(a,b,k)=>{const h=cl(.5+.5*(b-a)/k);return mix(b,a,h)-k*h*(1-h)};const tor=(x,y,z,R0,r)=>Math.hypot(Math.hypot(x,y)-R0,z)-r;
 for(const s of[1,-1]){const X=s*F,Y=.845;const dist=(x,y,z)=>{const px=s*(x-X),py=y-Y;const plate=Math.max(Math.hypot(py,z)-.052,Math.abs(px-.004)-.011)-.003,eye=tor(px-.03,py,z,.024,.0095);return{plate,eye}};
  const hammer=(x,y,z)=>fbm(x*38,y*38,z*38)*.0022;
  const mk=(lo,hi,fn,ax)=>M.push(stone({planes:box(lo[0],hi[0],lo[1],hi[1],lo[2],hi[2]).map(([n,d])=>[n,d+.2]),lo,hi,h:.0034,seed:seed++,rough:0,chip:0,err:.00035,tone:1,tex:.55,axes:ax,cut:(x,y,z)=>fn(x,y,z)+hammer(x,y,z)}));
  const bx=(a,b)=>s>0?[a,b]:[-b,-a];const q=bx(F-.012,F+.07);
  mk([q[0],Y-.06,-.06],[q[1],Y+.06,.06],(x,y,z)=>{const d=dist(x,y,z);return Math.max(sm(d.plate,d.eye,.008),-(s*x-F+.012))});
  // ring hangs through the eye, leaning on the stone
  const RR=.086,rr=.0128,ty=Y-RR+.004-.0095-.004,tx=F+.046,ti=.2;mk([bx(F-.01,F+.115)[0],Y-.225,-.115],[bx(F-.01,F+.115)[1],Y+.035,.115],(x,y,z)=>{const px=s*x-tx,py=y-(Y-.012),c=Math.cos(ti),k=Math.sin(ti),u=px*c-py*k*-1*-1,v=py*c+px*k*1;return tor(v+RR,z,u,RR,rr)})}
 return save('post',[{mat:'stone',g:join(L)},{mat:'rust',g:join(M)}])}

// back wall for the alcove, in final alcove metres: covers x +-W, y 0..H, front face at z=0
function wall(){const W=1.42,H=3.45,L=[],J=.006;let y=0,r=0;const Q=[];while(y<H-.05){const y1=Math.min(H,y+mix(.38,.5,R())),V=y1>2.7?1.2:W,c=split(-V,V,r%2?.72:.95,.5);for(let i=0;i+1<c.length;i++)L.push(st(c[i]+J,c[i+1]-J,y+J,y1-J,-.16,-R()*.02,{hide:[4],side:[0,1,2,3],r:.018,chip:.026,rough:.01,h:.022,err:.006,tone:mix(.6,.95,R())}));y=y1;r++}
 Q.push(...boxq(-W,W,0,2.6,-.12,-.035),...boxq(-1.2,1.2,2.6,H,-.12,-.035));return save('wall',[{mat:'stone',g:join([...L,quads(Q)])}])}
const all={bridge,post,wall};for(const k of want.length?want:Object.keys(all)){console.time(k);await all[k]();console.timeEnd(k)}
