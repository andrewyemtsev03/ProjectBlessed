/* THE PLACE. The only file that knows what is in the scene. Swap it and everything else keeps working (place-rain.js is a second one: ?place=rain, place-shrine.js builds from the artists' files: ?place=shrine).

   export async function build({THREE, assets, tier}) returns one object (metres, y up, right handed; the game camera looks toward -z, screen right is +x):

   root      THREE.Group with everything solid. Meshes use materials from surface() in material.js, or come from assets.glb(url) / assets.model(id).
             Snow, frost, glaze ice, melt water and footprints are added by the material layer, nobody has to author them.
             mesh.userData.glass    lamp glass (gets the nearest light), optional userData.tint [r,g,b], userData.dirt 0..1
             mesh.userData.noShadow casts none     mesh.userData.dynamic  it moves (own shadow maps, motion is known)     mesh.userData.thin  does not keep snow or rain off the ground
   bounds    {min:[x,y,z], max:[x,y,z]}  the played area. Keep it tight: sun shadow, snow and footprint maps are spread over it
   walk      mesh or meshes: where the subject may stand and how high (only their shape is used). solids [[x0,z0,x1,z1,height]] or [[x,z,radius]] block the way
   lights    up to 8: {pos, color:[r,g,b] linear, power, radius: size of the source, range, kind:'lantern'|'fire'|'window'|'steady', shadow:true, near,
              body:[half width, half height, brightness] how it looks mirrored in water}
   fires     [{pos: foot of the flames, height, width, power, embers, wind:[x,y,z] pull on the sparks, lean, haze}]     flames  [{pos, height, power}] small ones inside lamps
   heat      [{pos, radius}] melts snow: snow, slush, wet stone with standing water toward the middle
   sun       {dir: towards it, color, power, soft: 1 crisp .. 6 like a sky}  sun, moon or the bright side of the sky (moon: is the same thing)
   sky       {texture, intensity, tint, rotation, cap: the brightest it is seen (its light stays as it is)}
   fog       {density, height, floor, wind, color, far: colour in the distance, shafts:[r,g,b] light shafts from the sun, reach, forward: 0..1 stronger towards the sun,
              bank:{top, soft, density, size, color, deep} thick billowing fog below a height, veil:{density, height, size, speed} blowing snow in the air}
   weather   {kind:'rain'|'snow'|'dust'|'none', wind:[x,0,z], sky:[r,g,b] light on the flakes, amount, fall, size, gust, near, drift, color}     drips [{a,b}] edges water falls from
   wet       0..1 rain wetness     snow {amount, frost, glaze, color, map:{normal,pack}, swept:[[x,z,radius,strength]]}     trail {paths:[[[x,z],..]], depth, fill, old}
   probe     [x,y,z] where the surroundings are captured for reflections
   camera    {game:{start:[x,z], yaw, pitch, dist, min, max, fov, yaw}, inspect:{pos,target,fov}}
   views     {name:{pos,target,fov,focus,stand:[x,z,yaw] of the subject} or {game:[x,z],yaw,dist,pitch,shift}}  V steps through them
   look      grade and lens: exp, bloom, grain, vig, sat, con, shadows, mids, highs, amb, gi, air, aperture, gameAperture, glint, deep:[y0,y1,rest] light lost in the depth
   update    optional (time, dt)

   Puddles belong to the ground material: surface({... depth, water:{map,rect:[x,z,w,d]}}). */
import * as THREE from 'three';
import {surface} from './material.js';
import {Batch,block,sheet,lathe,tube,lump,at,smooth,rock,facets,n3,fbm,rng} from './kit.js';

const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},V=(a)=>new THREE.Vector3(...a);
// the bridge runs along U, the crevasse along W. Origin: middle of the bridge deck
const U=[-.857,-.515],W=[.515,-.857],BL=4.5,BW=1.4;
const X0=-15,Z0=-15,X1=14,Z1=13.5,Y1=9;// the finely modelled part of the mountain
const LC=[-7.0,-4.7],LR=3.35;// landing in front of the shrine
const PATH=[[3.6,.0,2.16],[5.0,-.12,3.2],[6.3,-.75,4.9],[7.1,-1.6,7.0],[7.5,-2.4,9.4],[7.4,-3.1,12.5]],PW=1.25;
const AX=-8.25,AZ=-7.95,AR=.16;// the alcove: its middle, and how far it is turned from the camera toward the bridge
const inA=(x,z)=>[(x-AX)*Math.cos(AR)-(z-AZ)*Math.sin(AR),(x-AX)*Math.sin(AR)+(z-AZ)*Math.cos(AR)],ofA=(x,z)=>[AX+x*Math.cos(AR)+z*Math.sin(AR),AZ-x*Math.sin(AR)+z*Math.cos(AR)];// into the alcove's own measure and back
const near=(x,z)=>{// distance to the nearest walked place and its height
 let d=Math.hypot(x-LC[0],z-LC[1])-LR,y=0;{const [u,v]=inA(x,z),a=Math.max(Math.abs(u)-1.95,0),b=Math.max(Math.abs(v-.4)-1.1,0);d=Math.min(d,Math.hypot(a,b));}for(let i=0;i<PATH.length-1;i++){const a=PATH[i],b=PATH[i+1],dx=b[0]-a[0],dz=b[2]-a[2],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz))),e=Math.hypot(x-a[0]-dx*t,z-a[2]-dz*t)-PW;if(e<d){d=e;y=a[1]+(b[1]-a[1])*t;}}return[d,y]};
const rid=(x,y,z,s)=>{let v=0,a=.5,f=1;for(let i=0;i<4;i++){v+=a*(1-Math.abs(n3(x*f,y*f,z*f,s+i)*2-1));a*=.5;f*=2.1}return v};
function height(x,z){const wx=x+(fbm(x*.16,0,z*.16,21,3)-.5)*3.4,wz=z+(fbm(x*.16,5,z*.16,22,3)-.5)*3.4;const cl=1-sm(2,7,Math.hypot(x,z));const px=wx+(x-wx)*cl,pz=wz+(z-wz)*cl;
 const a=px*U[0]+pz*U[1],b=px*W[0]+pz*W[1];const w=3.65+.10*Math.max(0,b-3)+.045*Math.max(0,b-3)**1.35+.16*Math.max(0,-b-2)+(fbm(b*.35,a>0?3:9,0,23,3)-.5)*1.6*sm(1.5,5,Math.abs(b))+(fbm(b*.11,a>0?13:19,0,23,2)-.45)*9*sm(6,15,Math.abs(b));const e=Math.abs(a)-w,[d,y0]=near(x,z);
 if(e<0){const q=-e;const st=q*2.6+Math.max(0,q-1.2)*2.6;const t=fbm(x*.5,q*.6,z*.5,24,3);return y0-.25-Math.min(st*(.75+.5*t),34+6*t);}
 const out=Math.max(d,0),inl=sm(.1,1.6,e);// banks and walls behind the walked ground
 let r=0;if(a>0){const back=sm(-.2,1.6,out);r=back*(1.1+out*1.55)+Math.max(0,out-3)*1.2;r*=sm(-1.2,-6.2,z+Math.max(0,-x-10)*.25)*.93+.07;}else{r=sm(-.1,.7,out)*.45+out*.62+Math.max(0,out-2.6)*1.0;const c=sm(0,2.2,(x-7)*.8-(z-4)*.1+1.4);r*=.35+.65*c;}
 {const [u,v]=inA(x,z),n=fbm(x*.8,7,z*.8,27,3)-.5,au=Math.abs(u);r=Math.max(r,(4.25+n*1.6)*sm(-.85,-1.3,v)*sm(4.6,3.0,au),(2.9+n*2.2-Math.max(0,au-2.6)*.35)*sm(2.18,2.75,au)*sm(4.6,3.4,au)*sm(1.0,.1,v+n*.8));}// the cliff closes round the alcove
 r=Math.min(r,26);const far=Math.max(0,b-9);r+=Math.min(far*.55,14)*sm(0,5,out);return y0+r*inl-(1-inl)*.18+(d>0?(fbm(x*.9,3,z*.9,25,3)-.5)*.5*sm(0,.8,d):(fbm(x*.7,1,z*.7,26,3)-.5)*.10);}
// the mountain: the height above, broken up in three dimensions the steeper it stands
function mountain(a,b,s,big,skip){const A=big?5:1.15,f=big?.085:.36,m=A*1.3,mem=new Map(),slope=(x,z)=>{const k=x*4096+z;let v=mem.get(k);if(!v){const e=s*.8,h=height(x,z),gx=(height(x+e,z)-height(x-e,z))/(2*e),gz=(height(x,z+e)-height(x,z-e))/(2*e);let t=h;for(let i=0;i<8;i++)t=Math.max(t,height(x+Math.cos(i*.785)*A*.55,z+Math.sin(i*.785)*A*.55));v=[h,1/Math.hypot(gx,1,gz),t+A*.22];mem.set(k,v);}return v};
 const cut=(x,y,z,A,f)=>{const wy=y+n3(x*f*.7,1,z*f*.7,9)*2.2,l=wy*f*2.3,fl=Math.floor(l),t=l-fl;// beds of rock, each standing out differently, split into blocks
  const bed=(n3(fl*7.1+x*f*.8,z*f*.8,3,35)-.5)*(1-sm(.82,1,t))+(n3((fl+1)*7.1+x*f*.8,z*f*.8,3,35)-.5)*sm(.82,1,t),q=(fbm(x*f*1.5,y*f*1.5,z*f*1.5,37,2)-.5)*.5;return((rid(x*f,y*f*.7,z*f,31)-.55)*.7+bed*.45+facets(x*f*1.9+q,y*f*1.25+q,z*f*1.9,5)*.95+facets(x*f*4.6+q,y*f*3.3,z*f*4.6+q,6)*.38)*A};
 const calm=(x,y,z)=>sm(-.1,1.7,near(x,z)[0])*(1-sm(2.2,1.2,Math.abs(x*W[0]+z*W[1]))*sm(-.6,.1,y));
 return rock(a,b,s,(x,z)=>{const [h,k,t]=slope(x,z);const r=m*(1-k)/k+.5;return[h-Math.min(r,m*7)-s*2,Math.min(h+r,t)+s*2]},(x,y,z)=>{const [h,k,top]=slope(x,z),st=sm(.05,.55,1-k);let n=0;if(st>.01){// the far rock takes the shape of the near one where they meet, and lies a little behind it
   const w=big?sm(0,9,Math.hypot(Math.max(X0-x,0,x-X1),Math.max(y-Y1,0),Math.max(Z0-z,0,z-Z1))):0;if(w>0)n+=w*cut(x,y,z,5,.085);if(w<1)n+=(1-w)*(cut(x,y,z,1.15,.36)*calm(x,y,z)-(big?.35:0));n*=st;}return Math.max((y-h)*k-n,(y-top)*.7);},skip);}
// Lights the artist's brazier: takes its dead coals out of the shadow maps, so that the fire above shines through the holes in the bowl, and lays glowing ones among them. g stands where it burns
export function kindle(g,rock){const P=g.position,R=rng(91),B=new Batch(),out=new THREE.Group(),coal=e=>surface({...rock,scale:.5,tint:[.018,.014,.012],emissive:e,ember:true,vary:.3,porous:0,film:0,snow:0}),top=coal([2.0,1.35,.9]),deep=coal([7,4.2,2.6]);
 g.traverse(m=>{if(!m.isMesh||m.userData.coal)return;const p=m.geometry.attributes.position,ix=m.geometry.index.array,a=[],b=[];for(let i=0;i<ix.length;i+=3){let c=true;for(let j=0;j<3;j++){const k=ix[i+j];if(p.getY(k)<.655||Math.hypot(p.getX(k),p.getZ(k))>.44)c=false;}(c?b:a).push(ix[i],ix[i+1],ix[i+2]);}const part=l=>{const q=new THREE.BufferGeometry();for(const k in m.geometry.attributes)q.setAttribute(k,m.geometry.attributes[k]);q.setIndex(l);return q};const c=new THREE.Mesh(part(b),m.material);c.userData={noShadow:true,coal:true};m.geometry=part(a);m.add(c);});
 for(let i=0;i<46;i++){const a=R()*6.28,r=Math.sqrt(R())*.39;B.add(top,at(lump(.035+R()*.04,i+20,{detail:3}),P.x+Math.cos(a)*r,P.y+.715+.06*(1-r/.4)+R()*.025,P.z+Math.sin(a)*r,R()*3,R()*3,R()*3));}
 for(let i=0;i<26;i++){const a=i*2.4,r=.30*Math.sqrt(i/26);B.add(deep,at(lump(.07+R()*.03,i+90,{detail:3}),P.x+Math.cos(a)*r,P.y+.60+R()*.05,P.z+Math.sin(a)*r,R()*3,R()*3,R()*3));}
 B.build(out);for(const m of out.children)m.userData.noShadow=true;return out}
// the carved pieces. What the weather does to each: snow (how readily it lies), shelter (how well a roof keeps it off), glaze, bump
export const PROPS={statue:{tint:[.92,.92,.94],saturation:.75,bump:1.25,snow:1.3,shelter:.08,glaze:.5,porous:.7},alcove:{tint:[.72,.73,.76],saturation:.75,bump:1.3,snow:1,shelter:.75,porous:.75},brazier:{tint:[1.35,1.25,1.2],saturation:.8,bump:1.4,metal:.6,film:0,snow:.8,glaze:0,porous:.2},
 post:{tint:[.8,.81,.84],saturation:.75,bump:1.25,porous:.8},waymarker:{tint:[.78,.79,.82],saturation:.75,bump:1.3,snow:.95,porous:.8},bridge:{tint:[.74,.75,.78],saturation:.7,bump:1.3,snow:.8,porous:.7}};

export async function build({assets:A}){
 const T=['rock_face_03','rock_tile_floor','snow_02','rust_coarse_01','rough_linen'],rk={tint:[.40,.42,.45],saturation:.22,bump:1.2,rough:1.05,vary:.5};
 const [[cliff,slab,snow,rust,linen],sky,bouldA,bouldB,face1,face2,side,crag,rocks,twig,...props]=await Promise.all([Promise.all(T.map(t=>A.set(t))),A.sky('belfast_sunset_puresky.hdr'),A.model('namaqualand_boulder_03',rk),A.model('namaqualand_boulder_04',rk),A.model('rock_face_01',rk),A.model('rock_face_02',rk),A.model('mountainside',{...rk,tint:[.5,.52,.55]}),A.model('namaqualand_cliff_02',rk),A.model('rock_moss_set_01',{...rk,tint:[.5,.52,.55]}),A.model('dry_branches_medium_01',{tint:[.35,.32,.3],saturation:.5}),...Object.entries(PROPS).map(([n,o])=>A.glb(`assets/shrine/props/${n}.glb`,o))]);
 const root=new THREE.Group(),B=new Batch(),R=rng(41);let seed=1;const rd={map:cliff.normal,scale:3.1,strength:.5};
 const put=(m,x,y,z,ry=0,s=1,rx=0,rz=0)=>{const o=m.clone(true),g=new THREE.Group();g.add(o);const b=new THREE.Box3().setFromObject(g),c=b.getCenter(new THREE.Vector3());o.position.sub(c);g.position.set(x,y,z);g.rotation.set(rx,ry,rz,'YXZ');Array.isArray(s)?g.scale.set(...s):g.scale.setScalar(s);root.add(g);return g};
 const prop=Object.fromEntries(Object.keys(PROPS).map((k,i)=>[k,props[i]]));// set down on their own pivot: middle of the foot, front toward +z
 const set=(k,x,y,z,ry=0,s=1,rx=0,rz=0)=>{const g=prop[k].clone(true);g.position.set(x,y,z);g.rotation.set(rx,ry,rz,'YXZ');g.scale.setScalar(s);g.updateMatrixWorld(true);root.add(g);return g};
 const mCliff=surface({...cliff,world:4.4,depth:.13,mix:true,tint:[.34,.355,.385],saturation:.25,normalScale:1.35,vary:.9,detail:rd,porous:.8,ground:true,glaze:.35});
 const mFar=surface({...cliff,world:9,mix:true,tint:[.33,.35,.385],saturation:.2,normalScale:1.8,vary:1,porous:.5,glaze:0});
 const mSlab=surface({...slab,scale:2.7,depth:.05,mix:true,tint:[.34,.335,.33],saturation:.3,normalScale:1.25,vary:.7,detail:rd,porous:.55,snow:.66,ground:true});
 const mStone=surface({...cliff,scale:1.5,tint:[.50,.51,.53],saturation:.25,normalScale:1.4,vary:.7,porous:.85,grime:.12,detail:{...rd,scale:4,strength:.35}});
 const mStep=surface({...cliff,scale:1.7,tint:[.46,.47,.5],saturation:.25,normalScale:1.5,vary:.7,porous:.85,snow:.8,ground:true});
 const mRag=surface({...linen,scale:.5,tint:[.21,.024,.026],saturation:1.1,normalScale:1.6,doubleSided:true,vary:.7,porous:.5,snow:.55,foliage:.25,glaze:0});
 const mIce=surface({ice:true,vary:0,porous:0,snow:.7}),mDrift=surface({drift:true,vary:0,porous:0,tint:[.6,.65,.7]});

 const near0=mountain([X0,-12,Z0],[X1,Y1,Z1],.155);B.add(mCliff,near0);B.add(mFar,mountain([-70,-44,-96],[70,32,30],1.15,true,(x,z,y)=>x>X0+2.4&&x<X1-2.4&&z>Z0+2.4&&z<Z1-2.4&&y>-11&&y<Y1-2.4));

 // landing: a worn floor of slabs with a broken edge
 const disc=(cx,cz,r,y,rag,mat,seg=60,rings=26)=>{const P=[],Q=[],I=[];for(let j=0;j<=rings;j++)for(let i=0;i<=seg;i++){const a=i/seg*6.2832,e=r*(1+(fbm(Math.cos(a)*2,Math.sin(a)*2,1,51,3)-.5)*rag),t=j/rings,x=cx+Math.cos(a)*e*t,z=cz+Math.sin(a)*e*t;P.push(x,y+(fbm(x*.5,2,z*.5,52,2)-.5)*.05-Math.pow(t,14)*.12,z);Q.push(x,-z);if(j<rings&&i<seg){const k=j*(seg+1)+i;I.push(k,k+1,k+seg+1,k+1,k+seg+2,k+seg+1);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(Q,2));g.setIndex(I);g.computeVertexNormals();if(g.attributes.normal.getY(seg*3)<0){I.reverse();g.setIndex(I);g.computeVertexNormals();}if(mat)B.add(mat,g);return g};
 disc(LC[0],LC[1],LR+.35,.07,.16,mSlab,96,40);
 for(let i=0;i<34;i++){const a=i/34*6.2832,x=LC[0]+Math.cos(a)*(LR+.25),z=LC[1]+Math.sin(a)*(LR+.25);if(Math.hypot(x+3.86,z+2.32)<1.7||z<-7.2)continue;B.add(mStone,at(block(.42+R()*.25,.2+R()*.1,.34+R()*.1,{r:.035,bump:.022,f:4,seed:seed++}),x,.05+R()*.05,z,(R()-.5)*.15,-a+1.57+(R()-.5)*.25,(R()-.5)*.12));}

 // THE BRIDGE, with worn slabs where it meets the rock
 const yaw=Math.atan2(-U[1],U[0]),br=(l,y,s)=>[U[0]*l+U[1]*s,y,U[1]*l-U[0]*s];// along, up, across
 const bridge=set('bridge',0,0,0,yaw);
 for(const e of [-1,1])for(let r=0;r<2;r++){let s=-1.75;while(s<1.6){const w=Math.min(.7+R()*.7,1.8-s),p=br(e*(4.78+r*.56),0,s+w/2);B.add(mStep,at(block(.54,.30,w-.03,{r:.04,bump:.028,f:2.8,seed:seed++,seg:.06}),p[0],-.135-r*.012+(R()-.5)*.02,p[2],(R()-.5)*.03,yaw+(R()-.5)*.03,(R()-.5)*.03));s+=w;}}

 // steps down the path, each one three or four worn stones
 {const pts=PATH.map(V);const cu=new THREE.CatmullRomCurve3(pts),len=cu.getLength();const N=Math.floor(len/.60);for(let i=1;i<N;i++){const t=i/N,p=cu.getPointAt(t),d=cu.getTangentAt(t),a=Math.atan2(d.x,d.z);let s=-PW-.1+(R()-.5)*.35;const end=PW+.1+(R()-.5)*.4;while(s<end-.3){const w=Math.min(.8+R()*1.3,end-s),c=s+w/2;const h=.26;B.add(mStep,at(block(w-.03,h,.47+R()*.07,{r:.045,bump:.034,f:2.6,seed:seed++,seg:.05}),p.x+Math.cos(a)*c+Math.sin(a)*(R()-.5)*.06,p.y+.10-h/2+(R()-.5)*.035,p.z-Math.sin(a)*c+Math.cos(a)*(R()-.5)*.06,(R()-.5)*.05,a+(R()-.5)*.10,(R()-.5)*.06));s+=w;}}}

 // posts, frozen chains, prayer ribbons
 const post=(x,z,y,a=yaw)=>{set('post',x,y,z,a,1,(R()-.5)*.03,(R()-.5)*.03);return[1,-1].map(s=>[x+Math.cos(a)*.235*s,y+.675,z-Math.sin(a)*.235*s])};// returns where its two rings hang
 const hang=(P,Q,sag)=>{let m=[1e9];for(const a of P)for(const b of Q){const d=Math.hypot(a[0]-b[0],a[2]-b[2]);if(d<m[0])m=[d,a,b];}chain(m[1],m[2],sag)};
 const links=[];const chain=(a,b,sag=.32)=>{const L=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),n=Math.round(L*1.06/.094);const f=t=>new THREE.Vector3(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t);for(let i=0;i<n;i++){const t=(i+.5)/n,p=f(t),d=f(Math.min(t+.01,1)).sub(f(Math.max(t-.01,0))).normalize();const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1,0,0),d).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),(i&1?1.57:0)+.25*(R()-.5)+.4));links.push(new THREE.Matrix4().compose(p,q,new THREE.Vector3(1,1,1)));}
  for(let i=0,m=1+(R()*2.4|0);i<m;i++){const t=.18+.64*(i+R()*.7)/m,p=f(t);ribbon(p,.34+R()*.4);icicle(f(t+.09).toArray(),.10+R()*.12,.008);}icicle(f(.45+R()*.1).toArray(),.16,.010);};
 const wind=[1,.0,.32];
 function ribbon(p,l,k=1){const n=2+(R()*2|0),C=5;for(let r=0;r<n;r++){const w=(.045+R()*.035)*(k<1?1.25:1),L=l*(.7+R()*.5),m=22,G=[],q=[],J=[],ph=R()*9,dir=R()*3.1,rag=[0,1,2,3,4,5].map(()=>R()*.16);for(let i=0;i<=m;i++){for(let c=0;c<=C;c++){const s=c/C*2-1,t=i/m*(1-rag[c]),b=(.55*t*t+.12*Math.sin(t*5+ph)*t)*L*.55*k,a=dir+Math.sin(t*3.2+ph)*1.1,ww=w*(1-.30*t),fo=(Math.sin(s*5+ph+t*3)*.35+Math.sin(s*9+ph*2)*.15)*w*(.5+t);G.push(p.x+wind[0]*b+(r-.5)*.03+Math.cos(a)*ww*s-Math.sin(a)*fo,p.y-.02-L*t*(1-.22*t),p.z+wind[2]*b+Math.sin(a)*ww*s+Math.cos(a)*fo);q.push(s*w,t*L);if(i<m&&c<C){const o=i*(C+1)+c;J.push(o,o+1,o+C+1,o+1,o+C+2,o+C+1);}}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(G,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(q,2));g.setIndex(J);g.computeVertexNormals();B.add(mRag,g);}}
 function icicle(p,l,r){const pr=[[0,.03],[r*1.5,.025],[r*1.28,-r*.8]];for(let i=1;i<11;i++){const t=i/11;if(l*t<r*1.5)continue;pr.push([r*(1-t)**.8*(1+.13*Math.sin(t*19+l*40)+.10*Math.sin(t*47+l*90)*(1-t)),-l*t]);}pr.push([0,-l]);const g=lathe(pr.reverse(),9);const q=g.attributes.position,a=R()*.05,b=R()*6;for(let i=0;i<q.count;i++){const y=-q.getY(i)/l;q.setX(i,q.getX(i)*1.1+Math.cos(b)*a*y*y*l+.12*y*y*l*.4);q.setZ(i,q.getZ(i)*.9+Math.sin(b)*a*y*y*l);}B.add(mIce,at(smooth(g),p[0],p[1],p[2]));}
 const fringe=(a,b,n,l,w=.02,j=.05)=>{for(let i=0;i<n;i++){const t=(i+R()*.9)/n,c=Math.pow(R(),2.2),k=.5+.5*Math.sin(t*n*.55+seed);icicle([a[0]+(b[0]-a[0])*t+(R()-.5)*j,a[1]+(b[1]-a[1])*t+(R()-.5)*.02,a[2]+(b[2]-a[2])*t+(R()-.5)*j],l*(.18+c*.95*k+.15*R()),w*(.5+.9*c*k+.25*R()));}};
 // icicles along the lip of a carved piece: the lowest outward edges that look down, found in the shape itself. ok(x,y,z) in the piece's own measure
 const eaves=(o,ok,out,n,len,w,cell=.05)=>{const m=new Map(),v=[0,1,2].map(()=>new THREE.Vector3()),inv=o.matrixWorld.clone().invert();o.traverse(q=>{if(!q.isMesh)return;const p=q.geometry.attributes.position,ix=q.geometry.index,M=inv.clone().multiply(q.matrixWorld),N=ix?ix.count:p.count;for(let i=0;i<N;i+=3){for(let j=0;j<3;j++)v[j].fromBufferAttribute(p,ix?ix.getX(i+j):i+j).applyMatrix4(M);const a=v[1].clone().sub(v[0]),b=v[2].clone().sub(v[0]).cross(a).negate(),l=b.length();if(b.y>-.55*l)continue;const c=v[0].clone().add(v[1]).add(v[2]).divideScalar(3);if(!ok(c.x,c.y,c.z))continue;const k=Math.round(c.x/cell),s=c.z*out,e=m.get(k);if(!e||s>e[0])m.set(k,[s,c]);}});
  const l=[...m.values()];for(let i=0;i<n&&l.length;i++){const c=l[R()*l.length|0][1].clone(),k=.35+.65*n3(c.x*1.7,c.y*2,out*3,77)*1.4,q=Math.pow(R(),1.9);c.z-=out*(.02+R()*.05);c.y+=.02;c.applyMatrix4(o.matrixWorld);icicle(c.toArray(),len*(.12+q*k+.1*R()),w*(.45+.9*q*k+.25*R()));}};
 const bp=(l,s)=>{const p=br(l,0,s*1.72);return post(p[0],p[2],.13)};
 for(const s of [-1,1]){const p=[-4.25,-1.45,1.45,4.25].map(l=>bp(l,s));for(let i=0;i<3;i++)hang(p[i],p[i+1],.27);
  let last=p[0],from=br(-4.25,0,s*1.72);for(const [dx,dz] of from[0]<3.6?[[4.35,5.25],[5.45,7.9]]:[[6.75,2.75],[8.5,5.0]]){const q=post(dx,dz,height(dx,dz)-.07,Math.atan2(-(dz-from[2]),dx-from[0]));hang(last,q,.3);last=q;from=[dx,0,dz];}
  const f=br(4.25,0,s*1.72);if(f[2]<-2.8){hang(p[3],post(-4.45,-5.9,.02,1.45),.3);}else{const q=post(-5.55,-1.5,.02,.0),q2=post(-8.2,-1.45,.02,.02);hang(p[3],q,.3);hang(q,q2,.3);}
  eaves(bridge,(x,y,z)=>Math.abs(x)<4.4&&z*s>1.4&&y>-.75,s,95,1.35,.034);eaves(bridge,(x,y,z)=>Math.abs(x)<3.4&&z*s>1.2&&y>-2.2&&y<-.5,s,70,1.1,.030);}

 // frozen seepage: curtains of ice from the overhangs of the crevasse, on both of its walls
 {const p=near0.attributes.position,ix=near0.index.array,L=[];for(let i=0;i<ix.length;i+=3){const a=ix[i],y=p.getY(a);if(y>-.25||y<-6.5)continue;const x=p.getX(a),z=p.getZ(a),l=x*U[0]+z*U[1];if(Math.abs(l)>7.5||Math.abs(x)>13||Math.abs(z)>12)continue;const b=ix[i+1],c=ix[i+2],e=[p.getX(b)-x,p.getY(b)-y,p.getZ(b)-z],f=[p.getX(c)-x,p.getY(c)-y,p.getZ(c)-z],ny=e[2]*f[0]-e[0]*f[2],n=Math.hypot(e[1]*f[2]-e[2]*f[1],ny,e[0]*f[1]-e[1]*f[0]);if(ny>-.62*n)continue;const w=x*W[0]+z*W[1],k=n3(w*.42,l>0?2:8,y*.10,79);if(k<.54)continue;L.push([x,y,z,k,l]);}
  for(let i=0;i<420&&L.length;i++){const [x,y,z,k,l]=L[R()*L.length|0],q=(k-.54)*4.5,h=(.25+q*2.0*Math.pow(R(),1.3))*(.7+R()*.5);icicle([x,y+.12,z],h+.1,(.018+.030*q)*(.6+R()*.8));}}

 // THE ALCOVE and the knight kneeling at its mouth: moved forward out of the vault and turned to the fire, so that he is seen from above
 const alcove=set('alcove',AX,.0,AZ,AR),SA=.42,sp=ofA(.0,.62),knight=set('statue',sp[0],.17,sp[1],AR+SA);
 eaves(alcove,(x,y,z)=>y>(Math.abs(x)>1.25?3.0:3.3)&&z>.3&&Math.abs(x)<2.25,1,95,1.0,.030);eaves(alcove,(x,y,z)=>y>1.95&&y<3.45&&z>.2&&Math.abs(x)<1.35,1,34,.55,.020);
 // years of snow on its roof, and rock fallen on it
 {const P=[],I=[],n=64,m=28,u0=-2.12,u1=2.12,v0=-1.12,v1=.60;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const e=(t)=>t<.5?t*t*2:1-(1-t)*(1-t)*2,u=u0+(u1-u0)*i/n,v=v0+(v1+.10*(fbm(u*1.6,1,2,82,2)-.5)*2*(Math.abs(u)<1.3?1:-.2)+(Math.abs(u)<1.25?.30:0)-v0)*e(j/m);const q=Math.min(1,Math.min(u-u0,u1-u,(1-j/m)*1.5)/.26),h=Math.sqrt(1-(1-q)**2)*(.17+.20*(fbm(u*.9,3,v*.9,81,3)-.35)),b=3.36+.52*sm(1.42,1.20,Math.abs(u)),p=ofA(u,v);P.push(p[0],b-.03+h,p[1]);if(i<n&&j<m){const k=j*(n+1)+i;I.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();B.add(mDrift,g);}
 for(const [u,v,y,s,r,m] of [[-1.75,-.55,3.55,.34,.6,bouldA],[1.85,-.75,3.6,.42,2.1,bouldB],[.75,-1.0,4.0,.40,1.2,bouldA]]){const p=ofA(u,v);put(m,p[0],y,p[1],r,s,.2,.1);}
 for(const x of [-2.12,2.14]){const p=ofA(x,1.16);for(let i=0;i<3;i++)ribbon(new THREE.Vector3(p[0]+i*.05,3.05-R()*.15,p[1]),1.05,.6);}

 // braziers: one burns, one went cold long ago. The coals of the burning one are lit and let the light through, so that it falls out of the holes in the bowl
 const F=[-5.35,.07,-5.75],D=[8.75,0,6.0];D[1]=height(D[0],D[2])+.02;const lit=set('brazier',...F,.35);set('brazier',...D,1.1,1,.03,-.04);
 root.add(kindle(lit,cliff));
 B.add(mDrift,at(lathe([[0,.93],[.12,.925],[.24,.89],[.36,.82],[.445,.74],[.45,.70]].reverse(),40),...D));

 // waymarkers
 const mark=(x,z,ry,s=1)=>set('waymarker',x,height(x,z)-.10,z,ry,s,-.07,.03+(R()-.5)*.06);
 mark(4.35,7.35,.35,1.12);mark(9.0,3.6,-.35,1.25);mark(9.7,7.7,-.5,1.0);

 // scanned rock along the edges and behind the shrine
 const H=(x,z)=>height(x,z);for(const [m,x,z,dy,ry,s,rx,rz] of [[crag,-12.6,-8.2,1.2,.9,.62],[face2,-12.2,-4.4,-.2,1.3,.9],[side,-10.6,-1.2,-3.4,1.0,.55,-.35],[side,-4.6,-9.0,-5.5,-.6,.62,-.2],
   [bouldA,-3.1,-6.2,-.4,.4,.55],[bouldB,-9.9,-1.8,-.1,1.4,.62],[bouldA,9.9,4.4,.1,.8,.72],[bouldB,9.6,1.8,.2,2.1,.95],[bouldA,10.4,8.7,.2,1.2,1.15],[bouldB,11.3,5.7,.1,.4,1.05],[bouldA,12.2,7.3,.0,2.9,1.2],[bouldB,11.9,10.6,.1,1.9,1.1],[bouldA,10.6,2.9,.1,3.6,.7],[bouldB,5.2,8.9,-.05,.6,.62],[bouldA,4.9,10.9,-.1,2.6,.85],[bouldB,6.7,2.0,-.1,1.1,.42],[side,11.4,1.0,1.0,-1.2,.62,-.35],[crag,12.8,6.4,1.6,-1.35,.55],[face2,4.1,5.0,-2.6,-2.2,.62],[face1,5.0,9.8,-3.0,-1.7,.75]])put(m,x,H(x,z)+dy,z,ry,s,rx||0,rz||0);
 {const pick=[];rocks.traverse(o=>{if(o.isMesh)pick.push(o)});for(let i=0;i<60;i++){const x=X0+2+R()*(X1-X0-4),z=Z0+3+R()*(Z1-Z0-4),[d]=near(x,z);if(d<.15||d>3.2||Math.hypot(x+3.6,z+1.6)<2.2||Math.hypot(x+5.3,z+7.4)<1.4||Math.abs(x*U[0]+z*U[1])<4.2)continue;put(pick[i%pick.length],x,H(x,z)+.02,z,R()*6,.14+R()*R()*.5,(R()-.5)*.5,(R()-.5)*.5);}}
 for(const [x,z,s] of [[6.0,2.2,.8],[8.6,4.7,.9],[5.3,7.8,.9],[9.4,8.4,1.0],[-9.7,-2.9,.8],[-4.2,-6.9,.7]]){const g=put(twig,x,H(x,z)+.12,z,R()*6,s*.62);g.traverse(o=>o.userData.thin=true);}

 // drifts the wind left in the lee of things
 const drift=(x,z,rx,rz,h,ry)=>{const n=26,m=44,P=[],I=[];const c=Math.cos(ry),s=Math.sin(ry),yc=x<0?.07:H(x,z);for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){const a=i/m*6.2832,t=j/n,u=Math.cos(a)*t*rx,v=Math.sin(a)*t*rz,X=x+u*c-v*s,Z=z+u*s+v*c;const rg=1+.35*(fbm(Math.cos(a)*1.3+x,Math.sin(a)*1.3+z,2,72,2)-.5),q=Math.max(0,1-t*t*rg*rg)**2.6*(1+.4*Math.cos(a)*t);P.push(X,yc-(x<0?.035:.05)+(H(X,Z)-yc)*(x<0?0:1)+h*q*(1+.35*(fbm(X*1.6,1,Z*1.6,71,3)-.5))+.03*q,Z);if(j<n&&i<m){const k=j*(m+1)+i;I.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();if(g.attributes.normal.getY(m*3)<0){I.reverse();g.setIndex(I);g.computeVertexNormals();}B.add(mDrift,g);};
 drift(-9.4,-6.3,2.3,1.2,.42,.3);drift(-9.7,-3.9,2.3,1.2,.46,1.3);drift(-8.4,-7.0,1.7,.7,.36,-.3);drift(8.3,3.2,2.1,1.1,.42,-.5);drift(8.7,7.3,2.0,1.1,.4,1.2);drift(5.0,6.2,1.4,.8,.32,1.1);drift(5.6,10.4,1.7,.9,.36,1.3);

 const ch=new THREE.InstancedMesh((()=>{const g=new THREE.TorusGeometry(.036,.0125,8,20);g.scale(1.55,1,1);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*.3,u.getY(i)*.06);return g})(),surface({...rust,scale:.4,tint:[.16,.135,.125],metal:.7,rough:.85,normalScale:1.3,snow:1.15,glaze:0,vary:.3}),links.length);links.forEach((m,i)=>ch.setMatrixAt(i,m));ch.computeBoundingSphere();ch.userData.thin=true;root.add(ch);
 B.build(root);root.traverse(o=>{if(!o.isMesh)return;if(o.material===mIce||o.material===mRag)o.userData.thin=true;});

 // where one may walk
 const wk=[disc(LC[0],LC[1],LR-.15,.07,.05,null,48,8)];{const strip=(f,n)=>{const P=[],I=[];for(let i=0;i<=n;i++){const [a,b]=f(i/n);P.push(...a,...b);if(i<n){const o=i*2;I.push(o,o+1,o+2,o+1,o+3,o+2);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();wk.push(g);};
  strip(t=>{const l=-5.0+10.4*t;return[br(l,.03,-BW+.12),br(l,.03,BW-.12)]},12);const cu=new THREE.CatmullRomCurve3(PATH.map(V));strip(t=>{const p=cu.getPointAt(t*.93),d=cu.getTangentAt(t*.93),a=Math.atan2(d.x,d.z),k=PW-.1;return[[p.x-Math.cos(a)*k,p.y+.09,p.z+Math.sin(a)*k],[p.x+Math.cos(a)*k,p.y+.09,p.z-Math.sin(a)*k]]},40);}
 return{root,bounds:{min:[X0,-7,Z0],max:[X1,7.5,Z1]},walk:wk.map(g=>new THREE.Mesh(g)),solids:[[F[0],F[2],.55],[D[0],D[2],.6],[...ofA(0,.7),1.15],[...ofA(-1.6,.1),1.1],[...ofA(1.6,.1),1.1]],
  ...atmosphere({F,sky,snow,swept:[[0,0,3.4,.45],[-3.4,-2.1,2.2,.45]]}),
  trail:{depth:.10,old:.65,paths:[[[7.4,11.8],[7.45,9.2],[7.2,7.2],[6.3,5.0],[5.1,3.4],[3.4,2.0],[.5,.3],[-3.2,-2.0],[-5.6,-2.7]],[[-5.4,-2.4],[-7.2,-2.35],[-8.7,-3.3],[-8.9,-5.0],[-8.0,-6.0]]]},
  probe:[-4.2,1.5,-2.4],
  camera:{game:{start:[6.6,5.6],yaw:3.7,pitch:47,dist:16,fov:37},inspect:{pos:[-3.2,1.6,-1.2],target:[-6.2,1.0,-6.0],fov:46}},
  views:{layout:{game:[3.9,2.9],yaw:3.9,dist:23,pitch:45,shift:[-4.0,-3.6]},path:{game:[6.6,5.6],yaw:3.7},bridge:{game:[1.0,.6],yaw:4.2},landing:{game:[-4.6,-3.3],yaw:3.9},shrine:{pos:[-3.6,1.7,-1.6],target:[-7.0,1.35,-6.6],fov:46,stand:[.5,.3,4.2]},wanderer:{stand:[-4.4,-3.2,3.7],pos:[-2.6,2.8,-.3],target:[-4.4,.95,-3.2],fov:38},knight:{pos:[-5.6,2.5,-3.6],target:[-7.9,1.65,-7.2],fov:42,stand:[.5,.3,4.2]},brazier:{pos:[-4.2,1.0,-3.4],target:[-5.6,.5,-5.9],fov:44,stand:[.5,.3,4.2]},under:{pos:br(-.5,-.7,7.6),target:br(.5,-2.3,0),fov:50,stand:[3.4,2.0,4.2]},melt:{stand:[.5,.3,4.2],pos:[-4.1,.75,-3.2],target:[-5.7,.1,-5.2],fov:42},snow:{stand:[.5,.3,4.2],pos:[-6.1,1.25,-1.9],target:[-8.7,.0,-3.6],fov:44},ice:{stand:[.5,.3,4.2],pos:[ofA(-1.5,3.5)[0],2.75,ofA(-1.5,3.5)[1]],target:[ofA(.1,.7)[0],3.25,ofA(.1,.7)[1]],fov:36,focus:3.1},horizon:{stand:[-1.9,-1.2,4.2],pos:[5.6,1.9,6.6],target:[-3.4,1.1,-6.4],fov:52}}};
}
// Blue hour in a snowstorm: light, air, weather and grade, for a lit brazier standing at F. place-shrine.js uses the same
export function atmosphere({F,sky,snow,swept=[]}){const fire=[1,.40,.115];return{
  lights:[{pos:[F[0],F[1]+1.22,F[2]],color:fire,power:56,radius:.20,range:20,kind:'fire',body:[.48,.64,3.2],near:.05},
   {pos:[F[0],F[1]+.80,F[2]],color:[1,.36,.09],power:15,radius:.03,range:8,kind:'fire',near:.05}],
  fires:[{pos:[F[0],F[1]+.70,F[2]],height:1.55,width:1.3,power:2.3,embers:120,wind:[.55,0,.18],lean:[.16,0,.05]}],
  heat:[{pos:[F[0],F[1],F[2]],radius:2.75}],
  sun:{dir:[-.70,.68,.16],color:[.55,.76,1.0],power:1.5,soft:3},
  sky:{texture:sky,cap:.16,intensity:.34,tint:[.60,.88,1.0],rotation:2.2},
  fog:{density:.0042,height:9,floor:.0022,wind:1.1,color:[.030,.045,.064],far:[.052,.077,.106],bank:{top:-3.7,soft:2.1,density:.27,size:10,color:[.150,.204,.262],deep:[.014,.024,.037]},veil:{density:.022,height:7,size:8,speed:3.2}},
  weather:{kind:'snow',wind:[3.4,0,1.1],fall:1.25,sky:[.074,.090,.128],amount:1,size:1,gust:1,near:1,drift:.8},
  wet:0,snow:{amount:.80,frost:.75,glaze:.85,map:snow,swept},
  look:{exp:2.0,aperture:.0035,gameAperture:.0014,air:.5,sharp:.2,amb:1,bloom:.055,glint:5,sat:1.02,con:1.2,vig:.5,deep:[-3,-26,.25],shadows:[-.045,.0,.05],mids:[-.01,.0,.012],highs:[.04,.0,-.04]}};}
