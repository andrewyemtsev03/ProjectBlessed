/* THE PLACE. The only file that knows what is in the scene. Swap it and everything else keeps working (place-shrine.js builds from the artists' files: ?place=shrine).

   export async function build({THREE, assets, tier}) returns one object (metres, y up, right handed; the game camera looks toward -z, screen right is +x):

   root      THREE.Group with everything solid. Meshes use materials from surface() in material.js, or come from assets.glb(url) / assets.model(id).
             Snow, frost, glaze ice, melt water and footprints are added by the material layer, nobody has to author them.
             mesh.userData.glass    lamp glass (gets the nearest light), optional userData.tint [r,g,b], userData.dirt 0..1
             mesh.userData.noShadow casts none     mesh.userData.dynamic  it moves (own shadow maps, motion is known)     mesh.userData.thin  does not keep snow or rain off the ground
             mesh.userData.lamp n: casts no shadow from lamp n (the lantern round its own flame)     mesh.userData.wide  one mesh all over the place (chains): only lights with wide:true and the moon throw its shadow
   bounds    {min:[x,y,z], max:[x,y,z]}  the played area. Keep it tight: sun shadow, snow and footprint maps are spread over it
   walk      mesh or meshes: where the subject may stand and how high (only their shape is used). solids [[x0,z0,x1,z1,height]] or [[x,z,radius]] block the way
   lights    up to 15 and the torch: {pos, color:[r,g,b] linear, power, radius: size of the source, range, kind:'lantern'|'fire'|'window'|'steady', near, shadow: true always, false never, 'High' or 'Medium': from that quality upwards,
              body:[half width, half height, brightness] how it looks mirrored in water, wide: throws the shadow of chains and ribbons, air: false does not light the fog,
              on: the thing it hangs on or is carried by (then at:[x,y,z] on that thing). Such a lamp gets its whole shadow map drawn anew as it moves}
             kind may also be 'candle' (gutters in the wind) or 'coals' (glow up in it)
   torch     {color, power, range, radius, height, width, flame, sparks}: the wanderer carries one; leave it out and he goes without     probeLamps 0..1 how much lamplight the captured surroundings hold
   wind      {dir:[x,z] where it blows to, base: m/s, gust: m/s more in a gust, roll: m/s the gust fronts travel, start}  the ONE wind: snow, fog, fire, chains, cloth, grass, birds and clouds follow it
   clouds    {size: metres, dark: 0..1 how much of the moon they take, speed, start}  their shadows cross the place and the moon breaks and returns
   fires     [{pos: foot of the flames, height, width, power, embers, go: how far the sparks fly with the wind, lean: always, bend: more of it in a gust, haze}]     flames  [{pos, height, power, open: 0..1 how much wind reaches it, on: the thing it hangs on, pos is measured there}] small ones: lamps and candles
   heat      up to 16: [{pos, radius, damp}] melts snow: snow, slush, wet stone with standing water toward the middle. damp: only wet stone, no water stands on it
   sun       {dir: towards it, color, power, soft: 1 crisp .. 6 like a sky}  sun, moon or the bright side of the sky (moon: is the same thing)
             away {path:[[x0,z0,x1,z1]] up to 3, from, full, below:[y0,y1]} keeps it off those stretches: nothing nearer than from metres, all of it beyond full or that deep below
   sky       {texture, intensity, tint, rotation, cap: the brightest it is seen (its light stays as it is)}
   fog       {density, height, floor, wind, color, far: colour in the distance, shafts:[r,g,b] light shafts from the sun, reach, forward: 0..1 stronger towards the sun, top: height the lit air begins at,
              bank:{top, soft, density, size, color, deep, moon: how much moonlight it takes} thick billowing fog below a height, veil:{density, height, size, speed} blowing snow in the air}
   weather   {kind:'rain'|'snow'|'dust'|'none', sky:[r,g,b] light on the flakes, amount, fall, size, gust, near, drift, sheets, color}     drips [{a,b}] edges water falls from, dripFloor, dripRate
   spill     [{a,b,k,w}] edges the gusts blow loose snow from: a..b, how much, how wide     slides [{a,b,every,drop,at}] a load of snow lets go every so many seconds and falls drop metres
   wet       0..1 rain wetness     snow {amount, frost, glaze, color, map:{normal,pack}, swept:[[x,z,radius,strength]]}     trail {paths:[[[x,z],..]], depth, fill, old}
   probe     [x,y,z] where the surroundings are captured for reflections
   camera    {game:{start:[x,z], yaw, pitch, dist, min, max, fov, yaw}, inspect:{pos,target,fov}}
   views     {name:{pos,target,fov,focus,stand:[x,z,yaw] of the subject} or {game:[x,z],yaw,dist,pitch,shift}}  V steps through them
   look      grade and lens: exp, bloom, grain, vig, sat, con, shadows, mids, highs, amb, gi, air, aperture, gameAperture, glint, deep:[y0,y1,rest] light lost in the depth
   hear      optional {bridge:{pos,radius}, alcove:{pos,radius}} for sound.js     under   optional (x,z) => 'snow'|'deepsnow'|'stone': what a boot steps on where nothing has melted
   parts     optional {hung,swings,crows}: what makes itself heard when it moves (ear.js)
   start     optional (world) once, before the first picture     update    optional (time, dt, world)

   Puddles belong to the ground material: surface({... depth, water:{map,rect:[x,z,w,d]}}). */
import * as THREE from 'three';
import {surface} from './material.js';
import {Hanging,Swing,Crows} from './life.js';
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
 {const c=.857*x+.515*z,l=.515*x-.857*z+1.1,k=sm(4.6,5.6,c)*sm(11.2,9.8,c)*sm(-.5,1,l);if(k>0&&a<0)r=Math.min(r,r+(Math.max(.2,l*.19)-r)*k);}// a gap in the cliff: the moon shines through it onto the steps
 r=Math.min(r,26);const far=Math.max(0,b-9);r+=Math.min(far*.55,14)*sm(0,5,out);return y0+r*inl-(1-inl)*.18+(d>0?(fbm(x*.9,3,z*.9,25,3)-.5)*.5*sm(0,.8,d):(fbm(x*.7,1,z*.7,26,3)-.5)*.10);}
// the mountain: the height above, broken up in three dimensions the steeper it stands
function mountain(a,b,s,big,skip){const A=big?5:1.15,f=big?.085:.36,m=A*1.3,mem=new Map(),slope=(x,z)=>{const k=x*4096+z;let v=mem.get(k);if(!v){const e=s*.8,h=height(x,z),gx=(height(x+e,z)-height(x-e,z))/(2*e),gz=(height(x,z+e)-height(x,z-e))/(2*e);let t=h;for(let i=0;i<8;i++)t=Math.max(t,height(x+Math.cos(i*.785)*A*.55,z+Math.sin(i*.785)*A*.55));v=[h,1/Math.hypot(gx,1,gz),t+A*.22];mem.set(k,v);}return v};
 const cut=(x,y,z,A,f)=>{const wy=y+n3(x*f*.7,1,z*f*.7,9)*2.2,l=wy*f*2.3,fl=Math.floor(l),t=l-fl;// beds of rock, each standing out differently, split into blocks
  const bed=(n3(fl*7.1+x*f*.8,z*f*.8,3,35)-.5)*(1-sm(.82,1,t))+(n3((fl+1)*7.1+x*f*.8,z*f*.8,3,35)-.5)*sm(.82,1,t),q=(fbm(x*f*1.5,y*f*1.5,z*f*1.5,37,2)-.5)*.5;return((rid(x*f,y*f*.7,z*f,31)-.55)*.7+bed*.45+facets(x*f*1.9+q,y*f*1.25+q,z*f*1.9,5)*.95+facets(x*f*4.6+q,y*f*3.3,z*f*4.6+q,6)*.38)*A};
 const calm=(x,y,z)=>sm(-.1,1.7,near(x,z)[0])*(1-sm(2.2,1.2,Math.abs(x*W[0]+z*W[1]))*sm(-.6,.1,y));
 return rock(a,b,s,(x,z)=>{const [h,k,t]=slope(x,z);const r=m*(1-k)/k+.5;return[h-Math.min(r,m*7)-s*2,Math.min(h+r,t)+s*2]},(x,y,z)=>{const [h,k,top]=slope(x,z),st=sm(.05,.55,1-k);let n=0;if(st>.01){// the far rock takes the shape of the near one where they meet, and lies a little behind it
   const w=big?sm(0,9,Math.hypot(Math.max(X0-x,0,x-X1),Math.max(y-Y1,0),Math.max(Z0-z,0,z-Z1))):0;if(w>0)n+=w*cut(x,y,z,5,.085);if(w<1)n+=(1-w)*(cut(x,y,z,1.15,.36)*calm(x,y,z)-(big?.35:0));n*=st;}
  {const d=Math.min(x-X0,X1-x,z-Z0,Z1-z);n-=big?.7*sm(.9,2.5,d):(.5+1.3*st)*sm(1.2+.6*st,.1,d);}// each dives under the other at its rim, so that no step shows
  return Math.max((y-h)*k-n,(y-top)*.7);},skip);}
// Lights the artist's brazier: takes its dead coals out of the shadow maps, so that the fire above shines through the holes in the bowl, and lays glowing ones among them. g stands where it burns
export function kindle(g,rock){const P=g.position,R=rng(91),B=new Batch(),out=new THREE.Group(),coal=e=>surface({...rock,scale:.5,tint:[.018,.014,.012],emissive:e,ember:true,vary:.3,porous:0,film:0,snow:0}),top=coal([2.0,1.35,.9]),deep=coal([7,4.2,2.6]);
 g.traverse(m=>{if(!m.isMesh||m.userData.coal)return;const p=m.geometry.attributes.position,ix=m.geometry.index.array,a=[],b=[];for(let i=0;i<ix.length;i+=3){let c=true;for(let j=0;j<3;j++){const k=ix[i+j];if(p.getY(k)<.655||Math.hypot(p.getX(k),p.getZ(k))>.44)c=false;}(c?b:a).push(ix[i],ix[i+1],ix[i+2]);}const part=l=>{const q=new THREE.BufferGeometry();for(const k in m.geometry.attributes)q.setAttribute(k,m.geometry.attributes[k]);q.setIndex(l);return q};const c=new THREE.Mesh(part(b),m.material);c.userData={noShadow:true,coal:true};m.geometry=part(a);m.add(c);});
 for(let i=0;i<46;i++){const a=R()*6.28,r=Math.sqrt(R())*.39;B.add(top,at(lump(.035+R()*.04,i+20,{detail:3}),P.x+Math.cos(a)*r,P.y+.715+.06*(1-r/.4)+R()*.025,P.z+Math.sin(a)*r,R()*3,R()*3,R()*3));}
 for(let i=0;i<26;i++){const a=i*2.4,r=.30*Math.sqrt(i/26);B.add(deep,at(lump(.07+R()*.03,i+90,{detail:3}),P.x+Math.cos(a)*r,P.y+.60+R()*.05,P.z+Math.sin(a)*r,R()*3,R()*3,R()*3));}
 B.build(out);for(const m of out.children)m.userData.noShadow=true;return out}
// the carved pieces. What the weather does to each: snow (how readily it lies), shelter (how well a roof keeps it off), glaze, bump
export const PROPS={statue:{tint:[.66,.66,.69],saturation:.75,bump:1.25,snow:1.3,shelter:.08,glaze:.5,porous:.7},alcove:{tint:[.72,.73,.76],saturation:.75,bump:1.3,snow:1,shelter:.75,porous:.75},brazier:{tint:[1.35,1.25,1.2],saturation:.8,bump:1.4,metal:.6,film:0,snow:.8,glaze:0,porous:.2},
 post:{tint:[.8,.81,.84],saturation:.75,bump:1.25,porous:.8},waymarker:{tint:[.78,.79,.82],saturation:.75,bump:1.3,snow:.95,porous:.8},bridge:{tint:[.74,.75,.78],saturation:.7,bump:1.3,snow:.8,porous:.7}};

// the small dressing (Mila's set). How each piece takes light and weather
const rag={tint:[1.25,.46,.42],saturation:1.15,snow:.12,glaze:0,porous:.25,film:.2,foliage:.6,doubleSided:true},wax={glow:true,emissive:[1.15,.36,.07],rough:.42,porous:0,film:0,snow:0,frost:0,vary:.15},stalk={sway:true,snow:.45,glaze:0,porous:.15,foliage:.35,doubleSided:true,vary:.5},feather={mats:{feather:{tint:[.75,.75,.8],snow:0,glaze:0,porous:0,film:0,doubleSided:true}},snow:0,glaze:0,porous:0};
export const DRESS={lantern:{snow:.35,glaze:0,porous:.2,mats:{wax,wick:{snow:0,film:0}}},lantern_bracket:{snow:.75,glaze:0,porous:.3},candles_a:{snow:.55,porous:.6,mats:{wax,wick:{snow:0,film:0}}},candles_b:{snow:.55,porous:.6,mats:{wax,wick:{snow:0,film:0}}},candles_c:{snow:.55,porous:.6,mats:{wax,wick:{snow:0,film:0}}},
 ribbon_a:rag,ribbon_b:rag,ribbon_c:rag,sword_a:{snow:.55,glaze:.3,porous:.2},sword_b:{snow:.55,glaze:.3,porous:.2},sword_c:{snow:.55,glaze:.3,porous:.2},offerings:{snow:.6,glaze:.2,porous:.4,shelter:.8},
 shrub:{...stalk,foliage:0,tint:[.8,.78,.76]},grass_a:stalk,grass_b:stalk,crow_perched:feather,crow_flying:feather};

export async function build({assets:A}){
 const T=['rock_face_03','rock_tile_floor','snow_02','rust_coarse_01'],rk={tint:[.40,.42,.45],saturation:.22,bump:1.2,rough:1.05,vary:.5};
 const [[cliff,slab,snow,rust],sky,bouldA,bouldB,face1,face2,side,crag,rocks,...props]=await Promise.all([Promise.all(T.map(t=>A.set(t))),A.sky('belfast_sunset_puresky.hdr'),A.model('namaqualand_boulder_03',rk),A.model('namaqualand_boulder_04',rk),A.model('rock_face_01',rk),A.model('rock_face_02',rk),A.model('mountainside',{...rk,tint:[.5,.52,.55]}),A.model('namaqualand_cliff_02',rk),A.model('rock_moss_set_01',{...rk,tint:[.5,.52,.55]}),...Object.entries({...PROPS,...DRESS}).map(([n,o])=>A.glb(`assets/shrine/props/${n}.glb`,o,o.mats))]);
 const J=Object.fromEntries(await Promise.all(['candles_a','candles_b','candles_c','lantern'].map(async n=>[n,await A.json(`assets/shrine/props/${n}.json`)])));
 const root=new THREE.Group(),B=new Batch(),R=rng(41);let seed=1;const rd={map:cliff.normal,scale:3.1,strength:.5};
 const put=(m,x,y,z,ry=0,s=1,rx=0,rz=0)=>{const o=m.clone(true),g=new THREE.Group();g.add(o);const b=new THREE.Box3().setFromObject(g),c=b.getCenter(new THREE.Vector3());o.position.sub(c);g.position.set(x,y,z);g.rotation.set(rx,ry,rz,'YXZ');Array.isArray(s)?g.scale.set(...s):g.scale.setScalar(s);root.add(g);return g};
 const prop=Object.fromEntries(Object.keys({...PROPS,...DRESS}).map((k,i)=>[k,props[i]]));// set down on their own pivot: middle of the foot, front toward +z
 const set=(k,x,y,z,ry=0,s=1,rx=0,rz=0)=>{const g=prop[k].clone(true);g.position.set(x,y,z);g.rotation.set(rx,ry,rz,'YXZ');g.scale.setScalar(s);g.updateMatrixWorld(true);root.add(g);return g};
 const mCliff=surface({...cliff,world:4.4,depth:.13,mix:true,tint:[.34,.355,.385],saturation:.25,normalScale:1.35,vary:.9,detail:rd,porous:.8,ground:true,glaze:.35});
 const mFar=surface({...cliff,world:9,mix:true,tint:[.33,.35,.385],saturation:.2,normalScale:1.8,vary:1,porous:.5,glaze:0});
 const mSlab=surface({...slab,scale:2.7,depth:.05,mix:true,tint:[.34,.335,.33],saturation:.3,normalScale:1.25,vary:.7,detail:rd,porous:.55,snow:.66,ground:true});
 const mStone=surface({...cliff,scale:1.5,tint:[.50,.51,.53],saturation:.25,normalScale:1.4,vary:.7,porous:.85,grime:.12,detail:{...rd,scale:4,strength:.35}});
 const mStep=surface({...cliff,scale:1.7,tint:[.46,.47,.5],saturation:.25,normalScale:1.5,vary:.7,porous:.85,snow:.8,ground:true});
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
 // the chains hang and swing by themselves (life.js), and carry their ribbons and icicles along
 const mIron=surface({...rust,scale:.4,tint:[.12,.10,.092],metal:.7,rough:.8,normalScale:1.3,snow:.55,glaze:0,vary:.3}),ringOf=(a,b)=>{const g=new THREE.TorusGeometry(.036,.0125,a,b);g.scale(1.55,1,1);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*.3,u.getY(i)*.06);return g};
 const ici=(()=>{const g=lathe([[0,.02],[1.4,.02],[1.2,-.04],...[...Array(9)].map((_,i)=>{const t=(i+1)/10;return[(1-t)**.8*(1+.13*Math.sin(t*19)+.1*Math.sin(t*47)*(1-t)),-t]}),[0,-1]].reverse(),8);return smooth(g)})();
 const hung=new Hanging({link:ringOf(8,20),simple:ringOf(4,9),iron:mIron,cloths:['ribbon_a','ribbon_b','ribbon_c'].map(k=>prop[k]),ice:mIce,icicle:ici});
 const chain=(a,b,sag=.4)=>{const c=hung.chain(a,b,sag);for(let i=0,m=1+(R()*2.4|0);i<m;i++){const t=.18+.64*(i+R()*.7)/m;const n=1+(R()*1.7|0);for(let r=0;r<n;r++)hung.ribbon({chain:c,i:Math.round(t*c.n)+r},r?2:R()*1.99|0,.62+R()*.30,R);hung.drop(c,Math.round((t+.09)*c.n),.10+R()*.12,.008);}hung.drop(c,Math.round((.45+R()*.1)*c.n),.16,.010);};
 function icicle(p,l,r){const pr=[[0,.03],[r*1.5,.025],[r*1.28,-r*.8]];for(let i=1;i<11;i++){const t=i/11;if(l*t<r*1.5)continue;pr.push([r*(1-t)**.8*(1+.13*Math.sin(t*19+l*40)+.10*Math.sin(t*47+l*90)*(1-t)),-l*t]);}pr.push([0,-l]);const g=lathe(pr.reverse(),9);const q=g.attributes.position,a=R()*.05,b=R()*6;for(let i=0;i<q.count;i++){const y=-q.getY(i)/l;q.setX(i,q.getX(i)*1.1+Math.cos(b)*a*y*y*l+.12*y*y*l*.4);q.setZ(i,q.getZ(i)*.9+Math.sin(b)*a*y*y*l);}B.add(mIce,at(smooth(g),p[0],p[1],p[2]));}
 const fringe=(a,b,n,l,w=.02,j=.05)=>{for(let i=0;i<n;i++){const t=(i+R()*.9)/n,c=Math.pow(R(),2.2),k=.5+.5*Math.sin(t*n*.55+seed);icicle([a[0]+(b[0]-a[0])*t+(R()-.5)*j,a[1]+(b[1]-a[1])*t+(R()-.5)*.02,a[2]+(b[2]-a[2])*t+(R()-.5)*j],l*(.18+c*.95*k+.15*R()),w*(.5+.9*c*k+.25*R()));}};
 // icicles along the lip of a carved piece: the lowest outward edges that look down, found in the shape itself. ok(x,y,z) in the piece's own measure
 const eaves=(o,ok,out,n,len,w,cell=.05)=>{const m=new Map(),v=[0,1,2].map(()=>new THREE.Vector3()),inv=o.matrixWorld.clone().invert();o.traverse(q=>{if(!q.isMesh)return;const p=q.geometry.attributes.position,ix=q.geometry.index,M=inv.clone().multiply(q.matrixWorld),N=ix?ix.count:p.count;for(let i=0;i<N;i+=3){for(let j=0;j<3;j++)v[j].fromBufferAttribute(p,ix?ix.getX(i+j):i+j).applyMatrix4(M);const a=v[1].clone().sub(v[0]),b=v[2].clone().sub(v[0]).cross(a).negate(),l=b.length();if(b.y>-.55*l)continue;const c=v[0].clone().add(v[1]).add(v[2]).divideScalar(3);if(!ok(c.x,c.y,c.z))continue;const k=Math.round(c.x/cell),s=c.z*out,e=m.get(k);if(!e||s>e[0])m.set(k,[s,c]);}});
  const l=[...m.values()];for(let i=0;i<n&&l.length;i++){const c=l[R()*l.length|0][1].clone(),k=.35+.65*n3(c.x*1.7,c.y*2,out*3,77)*1.4,q=Math.pow(R(),1.9);c.z-=out*(.02+R()*.05);c.y+=.02;c.applyMatrix4(o.matrixWorld);icicle(c.toArray(),len*(.12+q*k+.1*R()),w*(.45+.9*q*k+.25*R()));}};
 const bp=(l,s)=>{const p=br(l,0,s*1.72);return post(p[0],p[2],.13,s<0&&Math.abs(l)>4?Math.atan2(-U[0]*l,-U[1]*l)+.0:yaw)};// the two that carry a lantern turn their back to its crook
 for(const s of [-1,1]){const p=[-4.25,-1.45,1.45,4.25].map(l=>bp(l,s));for(let i=0;i<3;i++)hang(p[i],p[i+1],.46);
  let last=p[0],from=br(-4.25,0,s*1.72);for(const [dx,dz] of from[0]<3.6?[[4.35,5.25],[5.45,7.9]]:[[6.75,2.75],[8.5,5.0]]){const q=post(dx,dz,height(dx,dz)-.07,Math.atan2(-(dz-from[2]),dx-from[0]));hang(last,q,.42);last=q;from=[dx,0,dz];}
  const f=br(4.25,0,s*1.72);if(f[2]<-2.8){hang(p[3],post(-4.45,-5.9,.02,1.45),.4);}else{const q=post(-5.55,-1.5,.02,.0),q2=post(-8.2,-1.45,.02,.02);hang(p[3],q,.4);hang(q,q2,.42);}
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
 for(const x of [-2.12,2.14]){const p=ofA(x,1.16);for(let i=0;i<3;i++)hung.ribbon({at:[p[0]+i*.06,3.05-R()*.15,p[1]]},i%3,.95+R()*.25,R,.5);}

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
 // what still grows here: bare thorn and dry grass, in the lee of stones and along the path. The far ends of it move with the gusts
 {const many=(k,L)=>prop[k].traverse(m=>{if(!m.isMesh)return;const g=m.geometry.clone(),b=g.attributes.uv1,s=new Float32Array(b.count);for(let i=0;i<s.length;i++)s[i]=Math.min(1,b.getX(i))**2*(k==='shrub'?.34:.42);g.setAttribute('aSway',new THREE.BufferAttribute(s,1));g.userData.many=true;const q=new THREE.InstancedMesh(g,m.material,L.length),M=new THREE.Matrix4();L.forEach(([x,z,s,ry,y],i)=>{const o=new THREE.Object3D();o.position.set(x,(y??(near(x,z)[0]<.2&&x<0?.05:H(x,z)))-.02,z);o.rotation.set((R()-.5)*.12,ry??R()*6.28,(R()-.5)*.12);o.scale.setScalar(s);o.updateMatrix();q.setMatrixAt(i,o.matrix);});q.computeBoundingSphere();q.userData.thin=true;root.add(q);});
  many('shrub',[[6.0,2.2,.62],[8.75,4.6,.78],[5.15,7.75,.72],[9.6,8.5,.9],[-9.9,-2.7,.75],[-3.95,-7.0,.6],[2.35,5.1,.7],[6.25,9.6,.7]]);
  const down=Math.atan2(-.60,-.80),A1=[],B1=[];for(const [x,z,n] of [[4.95,.05,3],[5.75,1.75,3],[6.15,2.35,2],[2.35,4.15,3],[3.3,4.95,4],[3.75,5.45,2],[4.75,6.75,4],[5.35,7.35,2],[7.55,3.0,3],[8.15,3.55,4],[8.35,4.25,2],[8.75,5.15,3],[9.35,6.6,3],[9.0,7.6,3],[-4.15,-6.35,3],[-9.5,-2.35,4],[-8.9,-1.75,2],[-6.5,-1.2,3],[-10.1,-3.3,3],[6.05,9.0,3],[8.9,9.6,3],[-5.75,-.85,3],[2.0,4.35,3]])for(let i=0;i<n;i++){const a=R()*6.28,r=Math.sqrt(R())*.42;(R()<.62?A1:B1).push([x+Math.cos(a)*r,z+Math.sin(a)*r,.75+R()*.55,R()<.62?undefined:down+(R()-.5)*.7]);}many('grass_a',A1);many('grass_b',B1);}

 // drifts the wind left in the lee of things
 const drift=(x,z,rx,rz,h,ry)=>{const n=26,m=44,P=[],I=[];const c=Math.cos(ry),s=Math.sin(ry),yc=x<0?.07:H(x,z);for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){const a=i/m*6.2832,t=j/n,u=Math.cos(a)*t*rx,v=Math.sin(a)*t*rz,X=x+u*c-v*s,Z=z+u*s+v*c;const rg=1+.35*(fbm(Math.cos(a)*1.3+x,Math.sin(a)*1.3+z,2,72,2)-.5),q=Math.max(0,1-t*t*rg*rg)**2.6*(1+.4*Math.cos(a)*t);P.push(X,yc-(x<0?.035:.05)+(H(X,Z)-yc)*(x<0?0:1)+h*q*(1+.35*(fbm(X*1.6,1,Z*1.6,71,3)-.5))+.03*q,Z);if(j<n&&i<m){const k=j*(m+1)+i;I.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();if(g.attributes.normal.getY(m*3)<0){I.reverse();g.setIndex(I);g.computeVertexNormals();}B.add(mDrift,g);};
 drift(-9.4,-6.3,2.3,1.2,.42,.3);drift(-9.7,-3.9,2.3,1.2,.46,1.3);drift(-8.4,-7.0,1.7,.7,.36,-.3);drift(8.3,3.2,2.1,1.1,.42,-.5);drift(8.7,7.3,2.0,1.1,.4,1.2);drift(5.0,6.2,1.4,.8,.32,1.1);drift(5.6,10.4,1.7,.9,.36,1.3);

 // WARM LIGHTS, set by hand: two iron lanterns that swing where the bridge begins and ends, candles at the feet of its posts, at the waymarkers and in the alcove
 const flames=[],warm=[],swings=[],heats=[];
 // the crook stands at the back of a post, its arm reaches on along dir
 const lamp=(P,y,dir)=>{const ry=Math.atan2(dir[0],dir[1]),x=P[0]+dir[0]*.33,z=P[1]+dir[1]*.33;const c=set('lantern_bracket',x,y,z,ry);c.traverse(m=>{if(m.isMesh){m.userData.thin=true;m.userData.fine=true}});const pv=new THREE.Group();pv.position.set(x+dir[0]*.6,y+2.4,z+dir[1]*.6);const m=prop.lantern.clone(true);pv.add(m);root.add(pv);pv.updateMatrixWorld(true);const inv=pv.matrixWorld.clone().invert();
  m.traverse(o=>{if(!o.isMesh)return;if(o.userData.glass){o.userData.pivot=pv;o.userData.local=inv.clone().multiply(o.matrixWorld);o.userData.dirt=.8;}else o.userData={dynamic:true,thin:true};if(o.material.userData.o?.glow)shine(o,J.lantern.flames);});
  swings.push(new Swing(pv,.36));for(const f of J.lantern.flames)flames.push({pos:f.pos,height:.085,power:34,on:pv});warm.push({pos:[pv.position.x,pv.position.y-.325,pv.position.z],on:pv,at:[0,-.315,0],color:[1,.32,.057],power:3.7,radius:.006,range:7,kind:'lantern',body:[.07,.10,3],near:.03,wide:true});};
 // light that gets into the wax from the flame above it
 const shine=(m,F)=>{const g=m.geometry=m.geometry.clone(),p=g.attributes.position,a=new Float32Array(p.count);for(let i=0;i<p.count;i++){let e=0;for(const f of F){const r=Math.hypot(p.getX(i)-f.pos[0],p.getZ(i)-f.pos[2]);if(r>f.candleRadius*1.7)continue;const d=Math.max(0,f.pos[1]-p.getY(i));e=Math.max(e,Math.exp(-d/.024)*(1-.35*Math.min(1,r/f.candleRadius)));}a[i]=e;}g.setAttribute('aGlow',new THREE.BufferAttribute(a,1));};
 const candles=(k,x,y,z,ry,o={})=>{const g=set(k,x,y,z,ry),F=J[k].flames,c=new THREE.Vector3(),v=new THREE.Vector3();g.traverse(m=>{if(!m.isMesh)return;m.userData.thin=true;if(m.material.userData.o.glow)shine(m,F);});for(const f of F){v.set(...f.pos).applyMatrix4(g.matrixWorld);c.add(v);flames.push({pos:v.toArray(),height:f.flameHeight*2.1,power:19,open:o.open??.7});}c.divideScalar(F.length);
  warm.push({pos:[c.x,c.y+.24,c.z],color:[1,.30,.055],power:(o.power??1)*(.36+.055*F.length),radius:.10,range:o.range??3.6,kind:'candle',near:.03,shadow:o.shadow??'High'});heats.push({pos:[x,y,z],radius:.20+.012*F.length,damp:true});};
 lamp([br(4.25,0,-1.72)[0],br(4.25,0,-1.72)[2]],.03,U);lamp([br(-4.25,0,-1.72)[0],br(-4.25,0,-1.72)[2]],.03,[-U[0],-U[1]]);
 {const foot=(k,l,s,dl,o)=>{const p=br(l+dl,.13,s*1.33);candles(k,p[0],o?.y??.115,p[2],yaw+(s>0?Math.PI:0)+(R()-.5)*.5,o)};foot('candles_c',4.25,1,-.10,{shadow:'Medium'});foot('candles_b',1.45,-1,.05,{shadow:'Medium'});foot('candles_c',-1.45,1,.05,{shadow:'Medium'});foot('candles_c',-1.45,-1,-.05);foot('candles_b',-4.25,1,.15);}
 {const p=ofA(.70,1.20);candles('candles_a',p[0],.50,p[1],AR+.0,{open:.35,power:1.1});}
 for(const [k,x,z,ry] of [['candles_b',4.35+.42,7.35+.50,.5],['candles_c',9.0-.50,3.6+.50,-.4]])candles(k,x,H(x,z)-.01,z,ry,{power:1.6,range:4.6});

 // what pilgrims and the fallen left: swords planted in the snow, a helm and a bowl before the knight
 for(const [k,x,z,ry,rx,rz] of [['sword_b',-9.05,-2.75,.9,.10,-.13],['sword_a',-9.75,-3.35,.3,-.08,.16],['sword_a',8.05,6.85,2.2,.13,.06],['sword_c',3.05,4.62,-.5,0,.0],['sword_b',9.75,5.55,1.4,-.06,-.12]]){const y=near(x,z)[0]<.2&&x<0?.07:H(x,z);set(k,x,y+.03,z,ry,1,rx,rz).traverse(m=>{if(m.isMesh)m.userData.thin=true});}
 hung.ribbon({at:[-9.05+.10,.07+.80,-2.75]},2,.7,R,.8);
 {const p=ofA(.62,1.78);set('offerings',p[0],.085,p[1],AR+.35);}

 // crows
 const topOf=k=>new THREE.Box3().setFromObject(prop[k]).max.y,pt=.13+topOf('post'),ps=(x,z)=>[x,height(x,z)-.07+topOf('post'),z],bs=(l,s)=>{const p=br(l,0,s*1.72);return[p[0],pt,p[2]]};
 const roost=ofA(-1.55,.50),crows=new Crows({perched:prop.crow_perched,flying:prop.crow_flying},{around:[-1,0,-.5],out:[W[0],W[1]],sit:[[...bs(4.25,-1),2.4],[...bs(-1.45,-1),.6],[...ps(6.75,2.75),3.6],[-8.2,.02+topOf('post'),-1.45,1.2],[roost[0],3.62,roost[1],.5]],pass:3});root.add(crows.root);
 hung.build(root);
 B.build(root);root.traverse(o=>{if(!o.isMesh)return;if(o.material===mIce)o.userData.thin=true;});

 // where one may walk
 const wk=[disc(LC[0],LC[1],LR-.15,.07,.05,null,48,8)];{const strip=(f,n)=>{const P=[],I=[];for(let i=0;i<=n;i++){const [a,b]=f(i/n);P.push(...a,...b);if(i<n){const o=i*2;I.push(o,o+1,o+2,o+1,o+3,o+2);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();wk.push(g);};
  strip(t=>{const l=-5.0+10.4*t;return[br(l,.03,-BW+.12),br(l,.03,BW-.12)]},12);const cu=new THREE.CatmullRomCurve3(PATH.map(V));strip(t=>{const p=cu.getPointAt(t*.93),d=cu.getTangentAt(t*.93),a=Math.atan2(d.x,d.z),k=PW-.1;return[[p.x-Math.cos(a)*k,p.y+.09,p.z+Math.sin(a)*k],[p.x+Math.cos(a)*k,p.y+.09,p.z-Math.sin(a)*k]]},40);}
 const calm=atmosphere({F,sky,snow});
 return{root,bounds:{min:[X0,-7,Z0],max:[X1,7.5,Z1]},walk:wk.map(g=>new THREE.Mesh(g)),solids:[[F[0],F[2],.55],[D[0],D[2],.6],[...ofA(0,.7),1.15],[...ofA(-1.6,.1),1.1],[...ofA(1.6,.1),1.1]],
  ...calm,lights:[...calm.lights,...warm],flames,heat:[...calm.heat,{pos:br(3.7,.13,.10),radius:2.1,damp:true},{pos:br(2.1,.13,-.45),radius:1.8,damp:true},{pos:br(.4,.13,-.25),radius:1.3,damp:true},{pos:[-5.55,.07,-3.55],radius:2.2,damp:true},...heats],
  parts:{hung,swings,crows},start:w=>hung.settle(w.wind),update(t,dt,w){hung.step(dt,t,w.wind);for(const s of swings)s.step(dt,t,w.wind);crows.step(dt,t,w.wind,w.subject?.p);},
  // what lies under a boot where nothing has melted: deep where the wind piles it up, trodden elsewhere
  under:(x,z)=>{const [u,v]=inA(x,z);if(Math.abs(u)<1.9&&v<1.0)return'stone';return x<-8.75||Math.hypot(x-4.9,z-4.9)<1.0||x>8.0?'deepsnow':'snow'},hear:{bridge:{pos:[0,0,0],radius:4}},
  // where the gusts take loose snow from, and where a load of it lets go now and then
  spill:[{a:br(-4.3,.16,1.58),b:br(4.3,.16,1.58),k:1.3},{a:br(-4.3,.16,-1.58),b:br(4.3,.16,-1.58),k:.5},{a:[...ofA(-2.0,.72),0].map((v,i,a)=>[a[0],3.66,a[1]][i]),b:[...ofA(2.0,.72),0].map((v,i,a)=>[a[0],3.66,a[1]][i]),k:1.6},{a:[-10,.12,-1.2],b:[-5.2,.12,-1.0],k:.8,w:.25},
   ...[-4.25,-1.45,1.45,4.25].flatMap(l=>[1,-1].map(s=>{const p=bs(l,s);return{a:p,b:p,k:2.2,w:.10}})),...[[4.35,5.25],[5.45,7.9],[6.75,2.75],[8.5,5.0]].map(p=>({a:ps(...p),b:ps(...p),k:2.2,w:.10}))],
  slides:[{a:[ofA(-1.95,1.26)[0],3.45,ofA(-1.95,1.26)[1]],b:[ofA(-.75,1.18)[0],3.85,ofA(-.75,1.18)[1]],every:13,drop:3.1,at:6},{a:[-2.6,2.4,-7.2],b:[-1.9,2.0,-7.9],every:17,drop:9,at:12}],
  drips:[{a:[ofA(.3,.85)[0],3.25,ofA(.3,.85)[1]],b:[ofA(1.9,.9)[0],3.05,ofA(1.9,.9)[1]]}],dripFloor:.16,dripRate:3,
  trail:{depth:.10,old:.65,paths:[[[7.4,11.8],[7.45,9.2],[7.2,7.2],[6.3,5.0],[5.1,3.4],[3.4,2.0],[.5,.3],[-3.2,-2.0],[-5.6,-2.7]],[[-5.4,-2.4],[-7.2,-2.35],[-8.7,-3.3],[-8.9,-5.0],[-8.0,-6.0]]]},
  probe:[-4.2,1.5,-2.4],probeLamps:.22,
  camera:{game:{start:[6.6,5.6],yaw:3.7,pitch:47,dist:16,fov:37},inspect:{pos:[-3.2,1.6,-1.2],target:[-6.2,1.0,-6.0],fov:46}},
  views:{layout:{game:[3.9,2.9],yaw:3.9,dist:23,pitch:45,shift:[-4.0,-3.6]},path:{game:[6.6,5.6],yaw:3.7},bridge:{game:[1.0,.6],yaw:4.2},landing:{game:[-4.6,-3.3],yaw:3.9},shrine:{pos:[-3.6,1.7,-1.6],target:[-7.0,1.35,-6.6],fov:46,stand:[.5,.3,4.2]},wanderer:{stand:[-4.4,-3.2,3.7],pos:[-2.6,2.8,-.3],target:[-4.4,.95,-3.2],fov:38},knight:{pos:[-5.6,2.5,-3.6],target:[-7.9,1.65,-7.2],fov:42,stand:[.5,.3,4.2]},brazier:{pos:[-4.2,1.0,-3.4],target:[-5.6,.5,-5.9],fov:44,stand:[.5,.3,4.2]},under:{pos:br(-.5,-.7,7.6),target:br(.5,-2.3,0),fov:50,stand:[3.4,2.0,4.2]},melt:{stand:[.5,.3,4.2],pos:[-4.1,.75,-3.2],target:[-5.7,.1,-5.2],fov:42},snow:{stand:[.5,.3,4.2],pos:[-6.1,1.25,-1.9],target:[-8.7,.0,-3.6],fov:44},ice:{stand:[.5,.3,4.2],pos:[ofA(-1.5,3.5)[0],2.75,ofA(-1.5,3.5)[1]],target:[ofA(.1,.7)[0],3.25,ofA(.1,.7)[1]],fov:36,focus:3.1},horizon:{stand:[-1.9,-1.2,4.2],pos:[5.6,1.9,6.6],target:[-3.4,1.1,-6.4],fov:52}}};
}
// Night, deep in a snowstorm. The place is lit by fire: the brazier at F, whatever burns by hand around it, and the torch the wanderer carries.
// A faint cold moon only finds the far cliffs and the fog far down (sun.away keeps it off everything one can walk on). place-shrine.js uses the same
export function atmosphere({F,sky,snow,swept=[],away={path:[[7.4,12.5,4.6,2.9],[4.6,2.9,-4.6,-2.8],[-4.6,-2.8,-9.0,-7.0]],from:7,full:17,below:[2.4,9]}}){const fire=[1,.293,.047];return{
  wind:{dir:[-.80,.60],base:2.1,gust:5.2,roll:9,start:0},clouds:{size:46,dark:.80,speed:3.6,start:[.1,.2]},
  lights:[{pos:[F[0],F[1]+1.22,F[2]],color:fire,power:40,radius:.17,range:20,kind:'fire',body:[.48,.64,3.2],near:.05,wide:true},
   {pos:[F[0],F[1]+.80,F[2]],color:[1,.285,.045],power:14.5,radius:.03,range:5.5,kind:'fire',near:.05,air:false}],
  torch:{color:[1,.30,.052],flame:2.4,power:5,radius:.055,range:10},
  fires:[{pos:[F[0],F[1]+.70,F[2]],height:1.85,width:1.38,power:2.0,embers:260,go:.75,lean:.08,bend:.62}],
  heat:[{pos:[F[0],F[1],F[2]],radius:2.75}],
  sun:{dir:[.515,.45,-.857],color:[.46,.76,1.0],power:1.1,soft:.03,away},
  sky:{texture:sky,cap:.02,intensity:.013,tint:[.52,.80,1.0],rotation:2.2},
  fog:{density:.0042,height:9,floor:.0022,wind:1.1,color:[.0022,.0036,.0056],far:[.0048,.0082,.0125],shafts:[.075,.115,.16],reach:24,forward:.8,top:7,bank:{top:-3.7,soft:2.3,density:.45,size:8.5,color:[.0040,.0070,.0105],deep:[.0005,.001,.0017],moon:.017},veil:{density:.017,height:2.6,size:7,speed:1.25}},
  weather:{kind:'snow',fall:1.25,sky:[.019,.026,.038],amount:1,size:1,gust:1,near:.55,drift:1,sheets:.5},
  wet:0,snow:{amount:.80,frost:.75,glaze:.85,map:snow,swept},
  look:{exp:1.75,aperture:.0035,gameAperture:.0014,air:.30,sharp:.15,amb:1,bloom:.06,glint:9,sat:1.2,con:1.12,vig:.5,deep:[-3,-26,.25],shadows:[-.030,.0,.045],mids:[.02,-.004,-.02],highs:[.055,-.004,-.07]}};}
