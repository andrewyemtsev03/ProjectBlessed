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
   sky       {texture, intensity, tint, rotation}
   fog       {density, height, floor, wind, color, far: colour in the distance, shafts:[r,g,b] light shafts from the sun, reach, forward: 0..1 stronger towards the sun,
              bank:{top, soft, density, size, color, deep} thick billowing fog below a height, veil:{density, height, size, speed} blowing snow in the air}
   weather   {kind:'rain'|'snow'|'dust'|'none', wind:[x,0,z], sky:[r,g,b] light on the flakes, amount, fall, size, gust, near, drift, color}     drips [{a,b}] edges water falls from
   wet       0..1 rain wetness     snow {amount, frost, glaze, color, map:{normal,pack}, swept:[[x,z,radius,strength]]}     trail {paths:[[[x,z],..]], depth, fill, old}
   probe     [x,y,z] where the surroundings are captured for reflections
   camera    {game:{start:[x,z], yaw, pitch, dist, min, max, fov, yaw}, inspect:{pos,target,fov}}
   views     {name:{pos,target,fov,focus} or {game:[x,z],yaw,dist}}  V steps through them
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
const near=(x,z)=>{// distance to the nearest walked place and its height
 let d=Math.hypot(x-LC[0],z-LC[1])-LR,y=0;for(let i=0;i<PATH.length-1;i++){const a=PATH[i],b=PATH[i+1],dx=b[0]-a[0],dz=b[2]-a[2],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz))),e=Math.hypot(x-a[0]-dx*t,z-a[2]-dz*t)-PW;if(e<d){d=e;y=a[1]+(b[1]-a[1])*t;}}return[d,y]};
const rid=(x,y,z,s)=>{let v=0,a=.5,f=1;for(let i=0;i<4;i++){v+=a*(1-Math.abs(n3(x*f,y*f,z*f,s+i)*2-1));a*=.5;f*=2.1}return v};
function height(x,z){const wx=x+(fbm(x*.16,0,z*.16,21,3)-.5)*3.4,wz=z+(fbm(x*.16,5,z*.16,22,3)-.5)*3.4;const cl=1-sm(2,7,Math.hypot(x,z));const px=wx+(x-wx)*cl,pz=wz+(z-wz)*cl;
 const a=px*U[0]+pz*U[1],b=px*W[0]+pz*W[1];const w=3.65+.10*Math.max(0,b-3)+.045*Math.max(0,b-3)**1.35+.16*Math.max(0,-b-2)+(fbm(b*.35,a>0?3:9,0,23,3)-.5)*1.6*sm(1.5,5,Math.abs(b))+(fbm(b*.11,a>0?13:19,0,23,2)-.45)*9*sm(6,15,Math.abs(b));const e=Math.abs(a)-w,[d,y0]=near(x,z);
 if(e<0){const q=-e;const st=q*2.6+Math.max(0,q-1.2)*2.6;const t=fbm(x*.5,q*.6,z*.5,24,3);return y0-.25-Math.min(st*(.75+.5*t),34+6*t);}
 const out=Math.max(d,0),inl=sm(.1,1.6,e);// banks and walls behind the walked ground
 let r=0;if(a>0){const back=sm(-.2,1.6,out);r=back*(1.1+out*1.55)+Math.max(0,out-3)*1.2;r*=sm(-1.2,-6.2,z+Math.max(0,-x-10)*.25)*.93+.07;}else{r=sm(-.1,.7,out)*.45+out*.62+Math.max(0,out-2.6)*1.0;const c=sm(0,2.2,(x-7)*.8-(z-4)*.1+1.4);r*=.35+.65*c;}
 r=Math.min(r,26);const far=Math.max(0,b-9);r+=Math.min(far*.55,14)*sm(0,5,out);return y0+r*inl-(1-inl)*.18+(d>0?(fbm(x*.9,3,z*.9,25,3)-.5)*.5*sm(0,.8,d):(fbm(x*.7,1,z*.7,26,3)-.5)*.10);}
// the mountain: the height above, broken up in three dimensions the steeper it stands
function mountain(a,b,s,big,skip){const A=big?5:1.15,f=big?.085:.36,m=A*1.3,mem=new Map(),slope=(x,z)=>{const k=x*4096+z;let v=mem.get(k);if(!v){const e=s*.8,h=height(x,z),gx=(height(x+e,z)-height(x-e,z))/(2*e),gz=(height(x,z+e)-height(x,z-e))/(2*e);let t=h;for(let i=0;i<8;i++)t=Math.max(t,height(x+Math.cos(i*.785)*A*.55,z+Math.sin(i*.785)*A*.55));v=[h,1/Math.hypot(gx,1,gz),t+A*.22];mem.set(k,v);}return v};
 const cut=(x,y,z,A,f)=>{const wy=y+n3(x*f*.7,1,z*f*.7,9)*2.2,l=wy*f*2.3,fl=Math.floor(l),t=l-fl;// beds of rock, each standing out differently, split into blocks
  const bed=(n3(fl*7.1+x*f*.8,z*f*.8,3,35)-.5)*(1-sm(.82,1,t))+(n3((fl+1)*7.1+x*f*.8,z*f*.8,3,35)-.5)*sm(.82,1,t),q=(fbm(x*f*1.5,y*f*1.5,z*f*1.5,37,2)-.5)*.5;return((rid(x*f,y*f*.7,z*f,31)-.55)*.7+bed*.45+facets(x*f*1.9+q,y*f*1.25+q,z*f*1.9,5)*.95+facets(x*f*4.6+q,y*f*3.3,z*f*4.6+q,6)*.38)*A};
 const calm=(x,y,z)=>sm(-.1,1.7,near(x,z)[0])*(1-sm(2.2,1.2,Math.abs(x*W[0]+z*W[1]))*sm(-.6,.1,y));
 return rock(a,b,s,(x,z)=>{const [h,k,t]=slope(x,z);const r=m*(1-k)/k+.5;return[h-Math.min(r,m*7)-s*2,Math.min(h+r,t)+s*2]},(x,y,z)=>{const [h,k,top]=slope(x,z),st=sm(.05,.55,1-k);let n=0;if(st>.01){// the far rock takes the shape of the near one where they meet, and lies a little behind it
   const w=big?sm(0,9,Math.hypot(Math.max(X0-x,0,x-X1),Math.max(y-Y1,0),Math.max(Z0-z,0,z-Z1))):0;if(w>0)n+=w*cut(x,y,z,5,.085);if(w<1)n+=(1-w)*(cut(x,y,z,1.15,.36)*calm(x,y,z)-(big?.35:0));n*=st;}return Math.max((y-h)*k-n,(y-top)*.7);},skip);}
// the bowl of the brazier: sheet iron with quatrefoil holes, the fire shines through them
function quatrefoil(){const w=2048,h=256,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-out';for(let i=0;i<9;i++){const x=(i+.5)*w/9,y=h*.52,r=25,d=30;for(const [a,b] of [[d,0],[-d,0],[0,d],[0,-d],[0,0]]){g.beginPath();g.arc(x+a*.98,y+b*1.18,r,0,7);g.fill();}}const d=g.getImageData(0,0,w,h);for(let i=0;i<d.data.length;i+=4)d.data[i]=d.data[i+1]=d.data[i+2]=255;const t=new THREE.DataTexture(new Uint8Array(d.data.buffer),w,h);t.wrapS=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;}

export async function build({assets:A}){
 const T=['rock_face_03','rock_tile_floor','snow_02','rust_coarse_01','rough_linen'],rk={tint:[.40,.42,.45],saturation:.22,bump:1.2,rough:1.05,vary:.5};
 const [[cliff,slab,snow,rust,linen],sky,bouldA,bouldB,face1,face2,side,crag,rocks,statue,twig]=await Promise.all([Promise.all(T.map(t=>A.set(t))),A.sky('belfast_sunset_puresky.hdr'),A.model('namaqualand_boulder_03',rk),A.model('namaqualand_boulder_04',rk),A.model('rock_face_01',rk),A.model('rock_face_02',rk),A.model('mountainside',{...rk,tint:[.5,.52,.55]}),A.model('namaqualand_cliff_02',rk),A.model('rock_moss_set_01',{...rk,tint:[.5,.52,.55]}),A.model('gothic_statue',{tint:[.62,.62,.62],saturation:.3}),A.model('dry_branches_medium_01',{tint:[.35,.32,.3],saturation:.5})]);
 const root=new THREE.Group(),B=new Batch(),R=rng(41);let seed=1;const rd={map:cliff.normal,scale:3.1,strength:.5};
 const put=(m,x,y,z,ry=0,s=1,rx=0,rz=0)=>{const o=m.clone(true),g=new THREE.Group();g.add(o);const b=new THREE.Box3().setFromObject(g),c=b.getCenter(new THREE.Vector3());o.position.sub(c);g.position.set(x,y,z);g.rotation.set(rx,ry,rz,'YXZ');Array.isArray(s)?g.scale.set(...s):g.scale.setScalar(s);root.add(g);return g};
 const mCliff=surface({...cliff,world:4.4,depth:.13,mix:true,tint:[.34,.355,.385],saturation:.25,normalScale:1.35,vary:.9,detail:rd,porous:.8,ground:true,glaze:.35});
 const mFar=surface({...cliff,world:9,mix:true,tint:[.33,.35,.385],saturation:.2,normalScale:1.8,vary:1,porous:.5,glaze:0});
 const mSlab=surface({...slab,scale:2.7,depth:.05,mix:true,tint:[.34,.335,.33],saturation:.3,normalScale:1.25,vary:.7,detail:rd,porous:.55,snow:.66,ground:true});
 const mStone=surface({...cliff,scale:1.5,tint:[.50,.51,.53],saturation:.25,normalScale:1.4,vary:.7,porous:.85,grime:.12,detail:{...rd,scale:4,strength:.35}});
 const mStep=surface({...cliff,scale:1.7,tint:[.46,.47,.5],saturation:.25,normalScale:1.5,vary:.7,porous:.85,snow:.8,ground:true});
 const mIron=surface({...rust,scale:.6,tint:[.20,.17,.155],metal:.8,rough:.8,normalScale:1.5,vary:.5,porous:.2,detail:{...rd,scale:2.4,strength:.25},snow:.75,glaze:0});
 const mBowl=surface({map:quatrefoil(),cut:.5,tint:[.05,.042,.038],metal:.75,rough:.55,detail:{map:rust.normal,scale:3,strength:.9},doubleSided:true,vary:.5,porous:.1,snow:0,glaze:0});
 const mRag=surface({...linen,scale:.5,tint:[.30,.028,.03],saturation:1.15,normalScale:1.6,doubleSided:true,vary:.7,porous:.5,snow:.55,foliage:.25,glaze:0});
 const mCoal=surface({...cliff,scale:.5,tint:[.018,.016,.015],emissive:[2.0,1.35,.9],ember:true,vary:.3,porous:0,film:0,snow:0});
 const mIce=surface({ice:true,vary:0,porous:0,snow:.7}),mDrift=surface({drift:true,vary:0,porous:0,tint:[.6,.65,.7]});

 B.add(mCliff,mountain([X0,-12,Z0],[X1,Y1,Z1],.155));B.add(mFar,mountain([-70,-44,-96],[70,32,30],1.15,true,(x,z,y)=>x>X0+2.4&&x<X1-2.4&&z>Z0+2.4&&z<Z1-2.4&&y>-11&&y<Y1-2.4));

 // landing: a worn floor of slabs with a broken edge
 const disc=(cx,cz,r,y,rag,mat,seg=60,rings=26)=>{const P=[],Q=[],I=[];for(let j=0;j<=rings;j++)for(let i=0;i<=seg;i++){const a=i/seg*6.2832,e=r*(1+(fbm(Math.cos(a)*2,Math.sin(a)*2,1,51,3)-.5)*rag),t=j/rings,x=cx+Math.cos(a)*e*t,z=cz+Math.sin(a)*e*t;P.push(x,y+(fbm(x*.5,2,z*.5,52,2)-.5)*.05-Math.pow(t,14)*.12,z);Q.push(x,-z);if(j<rings&&i<seg){const k=j*(seg+1)+i;I.push(k,k+1,k+seg+1,k+1,k+seg+2,k+seg+1);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(Q,2));g.setIndex(I);g.computeVertexNormals();if(g.attributes.normal.getY(seg*3)<0){I.reverse();g.setIndex(I);g.computeVertexNormals();}if(mat)B.add(mat,g);return g};
 disc(LC[0],LC[1],LR+.35,.07,.16,mSlab,96,40);
 for(let i=0;i<34;i++){const a=i/34*6.2832,x=LC[0]+Math.cos(a)*(LR+.25),z=LC[1]+Math.sin(a)*(LR+.25);if(Math.hypot(x+3.86,z+2.32)<1.7||z<-7.2)continue;B.add(mStone,at(block(.42+R()*.25,.2+R()*.1,.34+R()*.1,{r:.035,bump:.022,f:4,seed:seed++}),x,.05+R()*.05,z,(R()-.5)*.15,-a+1.57+(R()-.5)*.25,(R()-.5)*.12));}

 // THE BRIDGE: deck of slabs, curb stones, an arch of cut stone
 const yaw=Math.atan2(-U[1],U[0]),br=(l,y,s)=>[U[0]*l-U[1]*s*-1,y,U[1]*l+U[0]*s*-1];// along, up, across
 {const L=BL+.5,n=70,m=22,P=[],Q=[],I=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const l=-L+2*L*i/n,s=-BW+2*BW*j/m,p=br(l,0,s);const y=.0+.16*(1-(l/L)**2)-.16+(fbm(p[0]*.6,3,p[2]*.6,53,2)-.5)*.045+.02;P.push(p[0],y,p[2]);Q.push(l,s);if(i<n&&j<m){const k=j*(n+1)+i;I.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(Q,2));g.setIndex(I);g.computeVertexNormals();if(g.attributes.normal.getY(50)<0){I.reverse();g.setIndex(I);g.computeVertexNormals();}B.add(mSlab,g);
  for(const s of [-1,1]){let l=-L;while(l<L){const w=.55+R()*.4,p=br(l+w/2,0,s*(BW+.10));B.add(mStone,at(block(w-.015,.30+R()*.03,.34,{r:.03,bump:.018,f:4,seed:seed++,seg:.06}),p[0],-.02+R()*.03,p[2],(R()-.5)*.03,yaw,(R()-.5)*.02));l+=w;}
   // cornice, spandrel and arch ring
   l=-L;while(l<L){const w=.7+R()*.4,p=br(l+w/2,0,s*(BW+.17));B.add(mStone,at(block(w-.015,.16,.28,{r:.025,bump:.014,seed:seed++}),p[0],-.27,p[2],0,yaw,0));l+=w;}
   const rad=4.3,cy=-4.95;const fa=[];for(let i=0;i<=40;i++){const x=-4.7+9.4*i/40;fa.push(x);}const G=[],q=[],J=[];for(let i=0;i<=40;i++){const x=fa[i],yb=Math.abs(x)<rad?cy+Math.sqrt(rad*rad-x*x)+.05:-9;for(let k=0;k<=10;k++){const y=-.34+(yb+.34)*k/10,p=br(x,y,s*(BW+.09));const nn=(fbm(x*1.3,y*1.3,s,54,3)-.5)*.06;G.push(p[0]+U[1]*s*nn*-1,y,p[2]+U[0]*s*nn);q.push(x,y);if(i<40&&k<10){const o=i*11+k;s>0?J.push(o,o+11,o+1,o+1,o+11,o+12):J.push(o,o+1,o+11,o+1,o+12,o+11);}}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(G,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(q,2));g.setIndex(J);g.computeVertexNormals();const nc=br(0,0,s),v=g.attributes.normal;if(v.getX(200)*nc[0]+v.getZ(200)*nc[2]<0){g.setIndex(J.reverse());g.computeVertexNormals();}B.add(mWall(),g);
   const N=23;for(let i=0;i<N;i++){const a=Math.PI*(i+.5)/N,g=block(.56,.52,.44,{r:.03,bump:.018,seed:seed++});at(g,0,rad+.2,0);g.applyMatrix4(new THREE.Matrix4().makeRotationZ(a-Math.PI/2));at(g,0,cy,0,0,0,0);at(g,0,0,0,0,yaw,0);const o=br(0,0,s*(BW-.04));g.translate(o[0],0,o[2]);B.add(mStone,g);}}
  // underside
  {const rad=4.28,cy=-4.95,G=[],q=[],J=[];for(let i=0;i<=30;i++){const a=Math.PI*i/30;for(const s of [-1,1]){const p=br(Math.cos(a)*rad,cy+Math.sin(a)*rad,s*BW);G.push(...p);q.push(a*rad,s*BW);}if(i<30){const o=i*2;J.push(o,o+1,o+2,o+1,o+3,o+2);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(G,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(q,2));g.setIndex(J);g.computeVertexNormals();B.add(surface({...cliff,scale:1.8,tint:[.3,.31,.33],saturation:.2,doubleSided:true}),g);}}
 function mWall(){return mWall.m??=surface({...cliff,scale:1.6,tint:[.44,.45,.47],saturation:.25,normalScale:1.4,vary:.8,porous:.8})}

 // steps down the path, each one three or four worn stones
 {const pts=PATH.map(V);const cu=new THREE.CatmullRomCurve3(pts),len=cu.getLength();const N=Math.floor(len/.60);for(let i=1;i<N;i++){const t=i/N,p=cu.getPointAt(t),d=cu.getTangentAt(t),a=Math.atan2(d.x,d.z);let s=-PW-.1+(R()-.5)*.35;const end=PW+.1+(R()-.5)*.4;while(s<end-.3){const w=Math.min(.8+R()*1.3,end-s),c=s+w/2;const h=.26;B.add(mStep,at(block(w-.03,h,.47+R()*.07,{r:.045,bump:.034,f:2.6,seed:seed++,seg:.05}),p.x+Math.cos(a)*c+Math.sin(a)*(R()-.5)*.06,p.y+.10-h/2+(R()-.5)*.035,p.z-Math.sin(a)*c+Math.cos(a)*(R()-.5)*.06,(R()-.5)*.05,a+(R()-.5)*.10,(R()-.5)*.06));s+=w;}}}

 // posts, frozen chains, prayer ribbons
 const post=(x,z,h=.95,y=0)=>{B.add(mStone,at(block(.44,.22,.44,{r:.03,bump:.016,seed:seed++}),x,y+.10,z,0,yaw),at(block(.30,h,.30,{r:.03,bump:.014,f:5,seed:seed++}),x,y+.2+h/2,z,(R()-.5)*.03,yaw,(R()-.5)*.03),at(block(.38,.13,.38,{r:.03,bump:.012,seed:seed++}),x,y+.24+h,z,0,yaw+.02));return[x,y+h+.06,z]};
 const links=[];const chain=(a,b,sag=.32)=>{const L=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),n=Math.round(L*1.06/.094);const f=t=>new THREE.Vector3(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t);for(let i=0;i<n;i++){const t=(i+.5)/n,p=f(t),d=f(Math.min(t+.01,1)).sub(f(Math.max(t-.01,0))).normalize();const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1,0,0),d).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),(i&1?1.57:0)+.25*(R()-.5)+.4));links.push(new THREE.Matrix4().compose(p,q,new THREE.Vector3(1,1,1)));}
  for(let i=0,m=1+(R()*2.4|0);i<m;i++){const t=.18+.64*(i+R()*.7)/m,p=f(t);ribbon(p,.34+R()*.4);icicle(f(t+.09).toArray(),.10+R()*.12,.008);}icicle(f(.45+R()*.1).toArray(),.16,.010);};
 const wind=[1,.0,.32];
 function ribbon(p,l,k=1){const n=2+(R()*2|0);for(let r=0;r<n;r++){const w=.055+R()*.045,L=l*(.7+R()*.5),m=14,G=[],q=[],J=[],ph=R()*9,dir=R()*3.1;for(let i=0;i<=m;i++){const t=i/m,b=(.55*t*t+.12*Math.sin(t*5+ph)*t)*L*.55*k;const cx=p.x+wind[0]*b+(r-.5)*.03,cy=p.y-.02-L*t*(1-.22*t),cz=p.z+wind[2]*b;const a=dir+Math.sin(t*3.2+ph)*1.1,ww=w*(1-.35*t)*(i===m?.35:1);for(const s of [-1,1]){G.push(cx+Math.cos(a)*ww*s,cy+(i===m?R()*.05:0),cz+Math.sin(a)*ww*s);q.push(s*w,t*L);}if(i<m){const o=i*2;J.push(o,o+1,o+2,o+1,o+3,o+2);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(G,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(q,2));g.setIndex(J);g.computeVertexNormals();B.add(mRag,g);}}
 function icicle(p,l,r){const pr=[[0,.02],[r*1.25,.01]];for(let i=1;i<9;i++){const t=i/9;pr.push([r*(1-t)**.8*(1+.22*Math.sin(t*19+l*40)),-l*t]);}pr.push([0,-l]);const g=lathe(pr.reverse(),9);const q=g.attributes.position,a=R()*.05,b=R()*6;for(let i=0;i<q.count;i++){const y=-q.getY(i)/l;q.setX(i,q.getX(i)*1.1+Math.cos(b)*a*y*y*l+.12*y*y*l*.4);q.setZ(i,q.getZ(i)*.9+Math.sin(b)*a*y*y*l);}B.add(mIce,at(smooth(g),p[0],p[1],p[2]));}
 const fringe=(a,b,n,l,w=.02,j=.05)=>{for(let i=0;i<n;i++){const t=(i+R()*.9)/n,c=Math.pow(R(),2.2),k=.5+.5*Math.sin(t*n*.55+seed);icicle([a[0]+(b[0]-a[0])*t+(R()-.5)*j,a[1]+(b[1]-a[1])*t+(R()-.5)*.02,a[2]+(b[2]-a[2])*t+(R()-.5)*j],l*(.18+c*.95*k+.15*R()),w*(.5+.9*c*k+.25*R()));}};
 const bp=(l,s)=>{const p=br(l,0,s*(BW+.12));return post(p[0],p[2],.92,.0)};
 for(const s of [-1,1]){const p=[-4.7,-1.6,1.55,4.75].map(l=>bp(l,s));for(let i=0;i<3;i++)chain(p[i],p[i+1],.34);
  const e=br(-4.7,0,s*(BW+.12));const o=s>0?[PATH[1][0]-1.15+.1,PATH[1][2]+1.05]:[PATH[1][0]+.75,PATH[1][2]-1.35];let last=p[0];for(const [dx,dz,y] of (s*br(0,0,1)[0]<0)===(true)?[[4.55,5.0,-.75],[5.55,7.7,-1.95]]:[[6.6,2.9,-.1],[8.55,5.2,-1.0]]){const q=post(dx,dz,.85,height(dx,dz)-.05);chain(last,q,.3);last=q;}
  const f=br(4.75,0,s*(BW+.12));if(s*br(0,0,1)[2]<0){const q=post(-4.6,-6.4,.9,.02);chain(p[3],q,.3);}else{const q=post(-5.6,-1.55,.9,.02),q2=post(-8.3,-1.5,.9,.02);chain(p[3],q,.3);chain(q,q2,.34);}
  const a=br(-4.4,-.34,s*(BW+.27)),b=br(4.4,-.34,s*(BW+.27));fringe(a,b,86,.95,.03);fringe(a,b,60,.4,.016);}

 // THE ALCOVE, rough stand-in: piers, an arch, a dark niche, the statue
 const AX=-8.35,AZ=-8.05,AR=.30;{const g=new THREE.Group();const add=(m,...l)=>B.add(m,...l.map(q=>at(q,AX,0,AZ,0,AR,0)));
  for(const s of [-1,1]){let y=0,i=0;while(y<2.35){const h=.36+R()*.12;add(mStone,at(block(.78+(i&1?.08:0),h-.012,.86,{r:.03,bump:.018,f:3.5,seed:seed++}),s*1.62,y+h/2,0,0,(R()-.5)*.02));y+=h;i++;}add(mStone,at(block(1.02,.20,1.06,{r:.03,bump:.014,seed:seed++}),s*1.62,2.5,0),at(block(1.0,.24,1.04,{r:.035,bump:.014,seed:seed++}),s*1.62,.1,0));}
  const n=13;for(let i=0;i<n;i++){const a=Math.PI*(i+.5)/n;add(mStone,at(block(.40,.52,.84,{r:.03,bump:.018,seed:seed++}),Math.cos(a)*1.45,2.55+Math.sin(a)*1.32,-.02,0,0,Math.atan2(Math.sin(a)/1.32,Math.cos(a)/1.45)-Math.PI/2));}
  for(const [x,w] of [[-1.55,1.0],[-.55,1.05],[.5,1.0],[1.5,1.05]])add(mStone,at(block(w-.02,.26,1.05,{r:.035,bump:.02,seed:seed++}),x,4.22+R()*.03,0,0,(R()-.5)*.02));
  for(const s of [-1,1])add(mStone,at(block(.8,.9,.8,{r:.04,bump:.03,seed:seed++}),s*1.65,3.4,-.05),at(block(.6,.55,.8,{r:.04,bump:.03,seed:seed++}),s*1.3,3.95,-.08));
  const dk=surface({...cliff,scale:1.6,tint:[.16,.16,.165],saturation:.2,snow:.3,glaze:0});add(dk,sheet([-1.35,-.1,-1.55],[1,0,0],[0,1,0],2.7,4.1,{seg:.2,bump:.12}),sheet([-1.25,-.1,.3],[0,0,-1],[0,1,0],2,3.6,{seg:.2,bump:.05}),sheet([1.25,-.1,-1.6],[0,0,1],[0,1,0],2,3.6,{seg:.2,bump:.05}),sheet([-1.4,3.75,.2],[1,0,0],[0,0,-1],2.8,1.8,{seg:.2,bump:.1}));
  const c=Math.cos(AR),s=Math.sin(AR),w=(x,z)=>[AX+x*c+z*s,AZ-x*s+z*c];const q=w(0,-.55);B.add(mStone,at(block(1.7,.34,1.3,{r:.04,bump:.02,seed:seed++}),q[0],.15,q[1],0,AR));const st=put(statue,q[0],.32+1.14,q[1],AR-.1,1.35);
  const a=w(-2.1,.47),b=w(2.1,.47);fringe([a[0],4.13,a[1]],[b[0],4.13,b[1]],60,1.05,.036);for(let i=0;i<17;i++){const t=.75+1.65*(i+R()*.8)/17,p=w(Math.cos(t)*1.2,.25+R()*.12);icicle([p[0],2.6+Math.sin(t)*1.07,p[1]],.14+R()*R()*.6,.012+R()*.014);}for(const x of [-2.05,2.1]){const p=w(x,.6);for(let i=0;i<3;i++)ribbon(new THREE.Vector3(p[0]+i*.06,4.0-R()*.2,p[1]),1.05,.6);}}

 // braziers: one burns, one went cold long ago
 const F=[-5.35,.07,-5.75],D=[8.75,0,6.0];const brazier=(x,y,z,lit)=>{B.add(mIron,at(block(1,1,1,{seg:.4}),0,-99,0));const L=(p,n=64)=>at(lathe(p,n),x,y,z);
  B.add(mIron,L([[0,.0],[.50,.0],[.53,.02],[.53,.075],[.50,.095],[0,.10]]),L([[0,.31],[.20,.315],[.33,.345],[.40,.39],[.415,.42],[.415,.46],[.38,.475],[.36,.45],[.30,.40],[.18,.36],[0,.35]]),L([[.485,.765],[.545,.77],[.555,.79],[.555,.86],[.545,.88],[.50,.885],[.485,.87],[.485,.765]]));
  const bw=new THREE.CylinderGeometry(.505,.385,.33,96,6,true);B.add(mBowl,at(bw,x,y+.615,z));for(let i=0;i<4;i++){const a=i*1.571+.6,c=Math.cos(a),s=Math.sin(a);B.add(mIron,at(tube([[c*.30,.40,s*.30],[c*.37,.30,s*.37],[c*.36,.19,s*.36],[c*.41,.10,s*.41]],.052,16,12),x,y,z));for(const k of [-1,0,1])B.add(mIron,at(lump(.045,i*3+k+5,{detail:3,flat:.8}),x+c*.44-s*k*.055,y+.115,z+s*.44+c*k*.055));}
  for(let i=0;i<18;i++){const a=i/18*6.2832;B.add(mIron,at(new THREE.SphereGeometry(.019,10,8),x+Math.cos(a)*.557,y+.825,z+Math.sin(a)*.557));}
  if(lit){for(let i=0;i<64;i++){const a=R()*6.28,r=Math.sqrt(R())*.42;B.add(mCoal,at(lump(.05+R()*.05,i+20,{detail:3}),x+Math.cos(a)*r,y+.60+.12*(1-r/.45)+R()*.03,z+Math.sin(a)*r,R()*3,R()*3,R()*3));}
   for(let i=0;i<6;i++){const a=i*1.08+.3,g=block(.62,.10,.10,{r:.035,bump:.02,f:9,seg:.03,seed:seed++});at(g,0,0,0,0,0,.34+R()*.2);at(g,x+Math.cos(a)*.16,y+.80+R()*.03,z-Math.sin(a)*.16,0,a+Math.PI,0);B.add(mCoal,g);}}
  else B.add(mDrift,L([[.47,.80],[.38,.86],[.24,.93],[.1,.955],[0,.96]].reverse().map(p=>[p[0],p[1]])));};
 brazier(...F,true);D[1]=height(D[0],D[2])+.02;brazier(...D,false);

 // waymarkers
 const mark=(x,z,ry,h=1.55,w=.72)=>{const y=height(x,z)-.12,s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(-w/2*.96,h-w*.45);s.absarc(0,h-w*.45,w/2*.96,Math.PI,0,true);s.lineTo(w/2,0);const g=new THREE.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:3,curveSegments:16,steps:2});const t=g.attributes.position;for(let i=0;i<t.count;i++){const k=(fbm(t.getX(i)*5,t.getY(i)*5,t.getZ(i)*5,60+seed,3)-.5)*.03;t.setXYZ(i,t.getX(i)+k,t.getY(i)+k,t.getZ(i)+k);}const r=new THREE.TorusGeometry(w*.36,.022,8,40,Math.PI);B.add(mStone,at(at(g,0,0,-.08),x,y,z,-.06,ry,.03),at(at(r,0,h-w*.5,.12),x,y,z,-.06,ry,.03),at(at(block(.10,.62,.07,{r:.03,bump:.01,seed:seed++}),0,h*.52,.11),x,y,z,-.06,ry,.03),at(at(lump(.085,seed++,{detail:4}),0,h*.52+.36,.12),x,y,z,-.06,ry,.03));seed++;};
 mark(4.7,6.9,.35,1.6);mark(9.0,3.6,-.35,1.75,.8);mark(9.6,7.6,-.5,1.35,.66);

 // scanned rock along the edges and behind the shrine
 const H=(x,z)=>height(x,z);for(const [m,x,z,dy,ry,s,rx,rz] of [[crag,-12.6,-8.2,1.2,.9,.62],[crag,-9.5,-12.2,2.4,.15,.70],[face1,-4.9,-9.4,-.6,-.35,.85],[face2,-12.2,-4.4,-.2,1.3,.9],[side,-10.6,-1.2,-3.4,1.0,.55,-.35],[side,-4.6,-9.0,-5.5,-.6,.62,-.2],
   [bouldA,-3.1,-6.2,-.4,.4,.55],[bouldB,-9.9,-1.8,-.1,1.4,.62],[bouldB,-10.6,-6.7,.1,.3,.8],[bouldA,-5.9,-8.6,.1,2.2,.75],[bouldA,9.9,4.4,.1,.8,.72],[bouldB,9.6,1.8,.2,2.1,.95],[bouldA,10.4,8.7,.2,1.2,1.15],[bouldB,5.2,8.9,-.05,.6,.62],[bouldA,4.9,10.9,-.1,2.6,.85],[bouldB,6.7,2.0,-.1,1.1,.42],[side,11.4,1.0,1.0,-1.2,.62,-.35],[crag,12.8,6.4,1.6,-1.35,.55],[face2,4.1,5.0,-2.6,-2.2,.62],[face1,5.0,9.8,-3.0,-1.7,.75]])put(m,x,H(x,z)+dy,z,ry,s,rx||0,rz||0);
 {const pick=[];rocks.traverse(o=>{if(o.isMesh)pick.push(o)});for(let i=0;i<60;i++){const x=X0+2+R()*(X1-X0-4),z=Z0+3+R()*(Z1-Z0-4),[d]=near(x,z);if(d<.15||d>3.2||Math.abs(x*U[0]+z*U[1])<4.2)continue;put(pick[i%pick.length],x,H(x,z)+.02,z,R()*6,.14+R()*R()*.5,(R()-.5)*.5,(R()-.5)*.5);}}
 for(const [x,z,s] of [[6.0,2.2,.8],[8.6,4.7,.9],[5.3,7.8,.9],[9.4,8.4,1.0],[-9.7,-2.9,.8],[-4.2,-6.9,.7]]){const g=put(twig,x,H(x,z)+.12,z,R()*6,s*.62);g.traverse(o=>o.userData.thin=true);}

 // drifts the wind left in the lee of things
 const drift=(x,z,rx,rz,h,ry)=>{const n=26,m=44,P=[],I=[];const c=Math.cos(ry),s=Math.sin(ry),yc=x<0?.07:H(x,z);for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){const a=i/m*6.2832,t=j/n,u=Math.cos(a)*t*rx,v=Math.sin(a)*t*rz,X=x+u*c-v*s,Z=z+u*s+v*c;const rg=1+.35*(fbm(Math.cos(a)*1.3+x,Math.sin(a)*1.3+z,2,72,2)-.5),q=Math.max(0,1-t*t*rg*rg)**2.6*(1+.4*Math.cos(a)*t);P.push(X,yc-(x<0?.035:.05)+(H(X,Z)-yc)*(x<0?0:1)+h*q*(1+.35*(fbm(X*1.6,1,Z*1.6,71,3)-.5))+.03*q,Z);if(j<n&&i<m){const k=j*(m+1)+i;I.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();if(g.attributes.normal.getY(m*3)<0){I.reverse();g.setIndex(I);g.computeVertexNormals();}B.add(mDrift,g);};
 drift(-9.4,-6.3,2.3,1.2,.42,.3);drift(-9.7,-3.9,2.3,1.2,.46,1.3);drift(-8.4,-7.0,1.7,.7,.36,-.3);drift(8.3,3.2,2.1,1.1,.42,-.5);drift(8.7,7.3,2.0,1.1,.4,1.2);drift(5.0,6.2,1.4,.8,.32,1.1);drift(5.6,10.4,1.7,.9,.36,1.3);

 const ch=new THREE.InstancedMesh((()=>{const g=new THREE.TorusGeometry(.036,.0125,8,20);g.scale(1.55,1,1);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*.3,u.getY(i)*.06);return g})(),surface({...rust,scale:.4,tint:[.16,.135,.125],metal:.7,rough:.85,normalScale:1.3,snow:1.15,glaze:0,vary:.3}),links.length);links.forEach((m,i)=>ch.setMatrixAt(i,m));ch.computeBoundingSphere();ch.userData.thin=true;root.add(ch);
 B.build(root);root.traverse(o=>{if(o.isMesh&&(o.material===mIce||o.material===mRag))o.userData.thin=true;});

 // where one may walk
 const wk=[disc(LC[0],LC[1],LR-.15,.07,.05,null,48,8)];{const strip=(f,n)=>{const P=[],I=[];for(let i=0;i<=n;i++){const [a,b]=f(i/n);P.push(...a,...b);if(i<n){const o=i*2;I.push(o,o+1,o+2,o+1,o+3,o+2);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();wk.push(g);};
  strip(t=>{const l=-5.0+10.4*t;return[br(l,.03,-BW+.12),br(l,.03,BW-.12)]},12);const cu=new THREE.CatmullRomCurve3(PATH.map(V));strip(t=>{const p=cu.getPointAt(t*.93),d=cu.getTangentAt(t*.93),a=Math.atan2(d.x,d.z),k=PW-.1;return[[p.x-Math.cos(a)*k,p.y+.09,p.z+Math.sin(a)*k],[p.x+Math.cos(a)*k,p.y+.09,p.z-Math.sin(a)*k]]},40);}
 return{root,bounds:{min:[X0,-7,Z0],max:[X1,7.5,Z1]},walk:wk.map(g=>new THREE.Mesh(g)),solids:[[F[0],F[2],.55],[D[0],D[2],.6]],
  ...atmosphere({F,sky,snow,swept:[[0,0,3.4,.45],[-3.4,-2.1,2.2,.45]]}),
  trail:{depth:.10,old:.65,paths:[[[7.4,11.8],[7.45,9.2],[7.2,7.2],[6.3,5.0],[5.1,3.4],[3.4,2.0],[.5,.3],[-3.2,-2.0],[-5.6,-2.7]],[[-5.4,-2.4],[-7.2,-2.35],[-8.7,-3.3],[-8.9,-5.0],[-8.0,-6.0]]]},
  probe:[-4.2,1.5,-2.4],
  camera:{game:{start:[6.6,5.6],yaw:3.7,pitch:47,dist:16,fov:37},inspect:{pos:[-3.2,1.6,-1.2],target:[-6.2,1.0,-6.0],fov:46}},
  views:{layout:{game:[2.2,2.4],yaw:3.9,dist:23},path:{game:[6.6,5.6],yaw:3.7},bridge:{game:[1.0,.6],yaw:4.2},landing:{game:[-4.6,-3.3],yaw:3.9},shrine:{pos:[-3.0,1.6,-1.3],target:[-6.4,1.15,-6.2],fov:48},melt:{pos:[-4.1,.75,-3.2],target:[-5.7,.1,-5.2],fov:42},snow:{pos:[-6.1,1.25,-1.9],target:[-8.7,.0,-3.6],fov:44},ice:{pos:[-8.75,3.05,-8.6],target:[-7.2,3.62,-5.6],fov:46,focus:1.7},horizon:{pos:[5.6,1.9,6.6],target:[-3.4,1.1,-6.4],fov:52}}};
}
// Blue hour in a snowstorm: light, air, weather and grade, for a lit brazier standing at F. place-shrine.js uses the same
export function atmosphere({F,sky,snow,swept=[]}){const fire=[1,.40,.115];return{
  lights:[{pos:[F[0],F[1]+1.22,F[2]],color:fire,power:56,radius:.20,range:20,kind:'fire',body:[.48,.64,3.2],near:.05},
   {pos:[F[0],F[1]+.69,F[2]],color:[1,.30,.06],power:3.2,radius:.05,range:5,kind:'fire',near:.05}],
  fires:[{pos:[F[0],F[1]+.70,F[2]],height:1.55,width:1.3,power:2.3,embers:120,wind:[.55,0,.18],lean:[.16,0,.05]}],
  heat:[{pos:[F[0],F[1],F[2]],radius:2.75}],
  sun:{dir:[-.30,.76,-.44],color:[.55,.76,1.0],power:1.5,soft:3},
  sky:{texture:sky,intensity:.34,tint:[.60,.88,1.0],rotation:2.2},
  fog:{density:.0042,height:9,floor:.0022,wind:1.1,color:[.030,.045,.064],far:[.052,.077,.106],bank:{top:-5.4,soft:2.8,density:.24,size:13,color:[.120,.163,.212],deep:[.010,.016,.025]},veil:{density:.022,height:7,size:8,speed:3.2}},
  weather:{kind:'snow',wind:[3.4,0,1.1],fall:1.25,sky:[.074,.090,.128],amount:1,size:1,gust:1,near:1,drift:.8},
  wet:0,snow:{amount:.80,frost:.75,glaze:.85,map:snow,swept},
  look:{exp:2.0,aperture:.0035,gameAperture:.0014,air:.5,sharp:.2,amb:1,bloom:.055,glint:5,sat:1.02,con:1.2,vig:.5,deep:[-3,-26,.25],shadows:[-.045,.0,.05],mids:[-.01,.0,.012],highs:[.04,.0,-.04]}};}
