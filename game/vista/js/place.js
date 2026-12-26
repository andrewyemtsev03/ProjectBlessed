/* THE PLACE. The only file that knows what is in the scene. Swap it and everything else keeps working.

   export async function build({THREE, assets, tier}) returns one object (metres, y up, right handed):

   root      THREE.Group with everything solid. Meshes use materials from surface() in material.js, or come from assets.model(id).
             mesh.userData.glass    lamp glass (gets the nearest light), optional userData.tint [r,g,b], userData.dirt 0..1
             mesh.userData.noShadow casts none     mesh.userData.dynamic  it moves (shadows are redrawn, motion is known)
   bounds    {min:[x,y,z], max:[x,y,z]}  the lit, rained on area. Keep it tight: moon shadow and rain maps are spread over it
   lights    up to 8: {pos, color:[r,g,b] linear, power, radius: size of the source, range, kind:'lantern'|'fire'|'window'|'steady', shadow:true, near,
              body:[half width, half height, brightness] how it looks mirrored in water}
   fires     [{pos: foot of the flames, height, power, embers}]     flames  [{pos, height, power}] small ones inside lamps
   moon      {dir: towards it, color, power}                        sky     {texture, intensity, tint, rotation}
   fog       {density, height, floor, wind, color, moon}            drips   [{a:[x,y,z], b:[x,y,z]}] edges water falls from
   rain      {wind:[x,0,z], sky:[r,g,b]}   wet 0..1                 probe   [x,y,z] where the surroundings are captured for reflections
   solids    [[x0,z0,x1,z1,height]] walls the walking camera must not pass (props are found from their shape)
   camera    {inspect:{pos,target,fov}, walk:{pos,yaw,pitch,boom,eye,fov}}
   views     {name:{pos,target,fov,focus}}  V steps through them    look    overrides for exposure, bloom, grade (see Pipeline.look)
   update    optional (time, dt)

   Puddles belong to the ground material: surface({... depth, water:{map,rect:[x,z,w,d]}}). The red channel of map is the water level,
   0.19 = bottom of the joints, 0.75 = tops of the stones, 1 = standing water. */
import * as THREE from 'three';
import {surface} from './material.js';
import {Batch,block,beam,sheet,wall,lathe,tube,lump,at,smooth,n3,fbm,rng} from './kit.js';

const X0=-7,X1=7,Z0=-5,Z1=7;// the yard inside its walls
const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const relief=(x,z)=>(fbm(x*.23,0,z*.23,5,3)-.5)*.16;
// where water stands: [x, z, radius x, radius z, level]
const POOLS=[[-.7,2.5,1.75,1.05,1.0],[1.9,.7,.95,.7,.95],[-3.3,-.9,1.3,.8,.98],[4.6,2.7,1.2,.8,.97],[.2,-3.9,2.6,.36,.8],[-4.2,-6.5,1.5,1.6,.95],[2.7,4.8,1.3,.7,.9],[-5.2,3.9,.9,1.2,.95],[-4.6,-10,1.2,2,.9]];
function puddles(){const N=512,x0=-11,z0=-22,w=22,d=30,a=new Uint8Array(N*N*4);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=x0+(i+.5)/N*w,z=z0+(j+.5)/N*d;let l=.20+.10*fbm(x*.8,1,z*.8,9,3);const wx=(fbm(x*1.1,2,z*1.1,3,4)-.5)*1.5,wz=(fbm(x*1.1,7,z*1.1,4,4)-.5)*1.5;for(const p of POOLS){const r=Math.hypot((x+wx-p[0])/p[2],(z+wz-p[1])/p[3]);l=Math.max(l,p[4]*.86*sm(1.45,.35,r));}a[(j*N+i)*4]=Math.min(1,l)*255;a[(j*N+i)*4+3]=255;}
 const t=new THREE.DataTexture(a,N,N);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return{map:t,rect:[x0,z0,w,d]};}
// leaded glass with a warm room behind it
function leaded(){const N=1024,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),R=rng(5);g.fillStyle='#000';g.fillRect(0,0,N,N);const s=N/14;for(let j=-1;j<29;j++)for(let i=-1;i<15;i++){const x=(i+(j&1?.5:0))*s+s/2,y=j*s*.5+s*.25;const k=.72+.28*R(),w=.35+.4*R();g.fillStyle=`rgb(${255*k|0},${(150+45*w)*k|0},${(52+50*w)*k*k|0})`;g.beginPath();g.moveTo(x,y-s*.46);g.lineTo(x+s*.46,y);g.lineTo(x,y+s*.46);g.lineTo(x-s*.46,y);g.fill();}
 const id=g.getImageData(0,0,N,N),d=id.data,nm=new Uint8Array(N*N*4),pk=new Uint8Array(N*N*4),H=new Float32Array(N*N),TX=new Float32Array(N*N),TY=new Float32Array(N*N);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,lead=d[i*4]<8;const u=x/N,v=y/N;const X=(u-.56)*1.5,Y=(v-.62)*1.25,m=(.16+1.05*Math.exp(-(X*X+Y*Y)*4.2))*(1-.55*sm(.2,.05,u+.05*Math.sin(v*9))-.6*sm(.84,.97,u+.04*Math.sin(v*7+2)))*(.8+.4*fbm(u*30,v*30,1,6,3))+.05;for(let k=0;k<3;k++)d[i*4+k]=Math.min(255,d[i*4+k]*m);H[i]=lead?1:.25*fbm(u*14,v*14,3,8,3);const a=u*14,b=v*14,p=Math.round(a+b)+Math.round(a-b)*31;TX[i]=lead?0:(n3(p*3.1,1,1,2)-.5)*.16;TY[i]=lead?0:(n3(p*3.1,9,1,3)-.5)*.16;pk[i*4]=255;pk[i*4+1]=lead?150:36;pk[i*4+2]=H[i]*255;pk[i*4+3]=255;}
 g.putImageData(id,0,0);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,a=H[y*N+(x+1)%N]-H[y*N+(x+N-1)%N],b=H[((y+1)%N)*N+x]-H[((y+N-1)%N)*N+x];const nx=-a*1.1+TX[i],ny=b*1.1+TY[i],l=Math.hypot(nx,ny,1);nm[i*4]=(nx/l*.5+.5)*255;nm[i*4+1]=(ny/l*.5+.5)*255;nm[i*4+2]=(1/l*.5+.5)*255;nm[i*4+3]=255;}
 const tx=(a,s)=>{const t=new THREE.DataTexture(a,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;if(s)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t};
 return{emissiveMap:tx(new Uint8Array(id.data.buffer.slice(0)),true),normal:tx(nm),pack:tx(pk)};}

export async function build({assets:A,tier}){
 const [cob,stone,plaster,wood,plank,rock,rust,slates,sky,lampPost,lampWall,barrel,crate1,bucket,tub,door,gate,statue,branches,lantern,rocks,rat,axe,shield,basket,nettle,fern]=await Promise.all([...['cobblestone_floor_07','rock_wall_08','worn_mossy_plasterwall','rough_wood','weathered_planks','plastered_stone_wall','rust_coarse_01','roof_slates_03'].map(i=>A.set(i)),A.sky('overcast_soil_puresky.hdr'),
  A.model('street_lamp_01',{tint:[.75,.72,.7]}),A.model('street_lamp_02',{tint:[.75,.72,.7]}),A.model('wine_barrel_01',{tint:[.7,.68,.64],saturation:.62,grime:.35}),A.model('wooden_crate_01',{tint:[.6,.57,.53],saturation:.55,grime:.35}),A.model('wooden_bucket_01',{tint:[.6,.57,.53],saturation:.6,grime:.3}),A.model('wooden_bucket_02',{tint:[.55,.52,.48],saturation:.5,grime:.35}),A.model('large_castle_door',{tint:[.6,.57,.54],saturation:.6,grime:.3}),A.model('large_iron_gate'),A.model('gothic_statue',{tint:[.55,.55,.54],grime:.35,moss:.35,metal:0,porous:.8}),A.model('dry_branches_medium_01'),A.model('wooden_lantern_01',{tint:[.7,.62,.55]}),A.model('rock_moss_set_02',{tint:[.6,.6,.6]}),A.model('street_rat',{tint:[.5,.46,.42]}),A.model('wooden_axe_03'),A.model('kite_shield',{grime:.5,tint:[.7,.66,.62]}),A.model('wicker_basket_01',{tint:[.6,.55,.5],grime:.3}),A.model('nettle_plant'),A.model('fern_02',{tint:[.75,.7,.5]})]);
 const root=new THREE.Group(),B=new Batch(),R=rng(77);
 const put=(m,x,y,z,ry=0,s=1,rx=0,rz=0)=>{const o=m.clone(true);o.position.set(x,y+(y<.4?relief(x,z)-.012:0),z);o.rotation.set(rx,ry,rz);o.scale.setScalar(s);root.add(o);return o};
 const rd={map:rock.normal,scale:3.3,strength:.55};
 // the lamp models hold a light bulb; ours burn oil
 const dark=(m,c,r)=>m.traverse(o=>{if(!o.isMesh||o.userData.glass)return;o.updateWorldMatrix(true,false);const g=o.geometry.clone(),p=g.attributes.position,v=new THREE.Vector3(),k=[],ix=g.index;const out=i=>v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).sub(c).length()>r;for(let i=0;i<ix.count;i+=3){const a=ix.getX(i),b=ix.getX(i+1),d=ix.getX(i+2);if(out(a)||out(b)||out(d))k.push(a,b,d);}g.setIndex(k);o.geometry=g;});
 dark(lampPost,new THREE.Vector3(0,3.275,0),.06);dark(lampWall,new THREE.Vector3(0,.672,.613),.07);
 // materials
 const mGround=surface({...cob,scale:1.62,depth:.052,mix:true,detail:{...rd,scale:4.2,strength:.5},normalScale:1.25,tint:[.70,.75,.83],saturation:.55,grime:.22,vary:.9,porous:.85,water:puddles()});
 const mWall=surface({...stone,scale:2.35,depth:.05,mix:true,tint:[.90,.94,1.0],saturation:.6,normalScale:1.1,grime:.38,moss:.34,vary:.8,porous:.8});
 const mBlock=surface({...rock,scale:1.25,tint:[1.5,1.56,1.66],saturation:.4,normalScale:1.5,grime:.35,moss:.3,vary:.7,porous:.8});
 const mPlaster=surface({...plaster,scale:1.9,tint:[.80,.76,.68],normalScale:1.6,grime:.5,vary:.9,porous:.85,film:.8,detail:{...rd,scale:.55,strength:.35}});
 const mTimber=surface({...wood,scale:.62,tint:[.36,.29,.235],normalScale:1.5,rough:1.25,vary:.6,porous:.6,grime:.2});
 const mPlank=surface({...plank,scale:1.2,tint:[.6,.53,.47],normalScale:1.3,vary:.6,grime:.3});
 const mSlate=surface({...rock,scale:.9,tint:[1.15,1.25,1.35],saturation:.5,normalScale:1.1,moss:.33,vary:.5,porous:.7,scatter:true});
 const mRoof=surface({...slates,scale:2.6,film:.3,rough:1.2,tint:[.7,.74,.8],normalScale:1.4,moss:.3,vary:.9,porous:.6,mix:true});
 const mIron=surface({...rust,scale:.8,tint:[.16,.13,.12],metal:.75,rough:.75,normalScale:1.6,vary:.4,porous:.2,detail:{...rd,scale:2.5,strength:.25}});
 const mGlass=surface({...leaded(),scale:1.25,tint:[.02,.018,.015],emissive:[2.5,2.1,1.6],vary:0,porous:0});
 const mDim=surface({...leaded(),scale:1.25,tint:[.02,.018,.015],emissive:[.9,.72,.5],vary:0,porous:0});
 const mCoal=surface({...rock,scale:.4,tint:[.07,.065,.06],emissive:[1.9,1.6,1.3],ember:true,vary:.3,porous:0,film:0});
 const mChar=surface({...wood,scale:.4,tint:[.009,.008,.007],emissive:[1.5,1.2,1],ember:true,film:0,porous:0});
 const mDark=surface({tint:[.01,.01,.012],rough:1});

 // ground, one sheet from the south wall into the lane behind the gate
 {const g=new THREE.PlaneGeometry(22,30,88,120);g.rotateX(-Math.PI/2);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i)-7;p.setXYZ(i,x,relief(x,z),z);u.setXY(i,x,-z);}g.computeVertexNormals();B.add(mGround,g);}

 // a wall of field stone with a coping of heavy slabs
 let seed=1;const run=(a,b,h,o={})=>{const d=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...d),u=[d[0]/l,0,d[1]/l],n=[-u[2],0,u[0]],t=o.t||.5;// n: the side you see
  B.add(mWall,sheet([a[0],-.15,a[1]],u,[0,1,0],l,h+.15,{seg:.4,bump:.025,seed:seed+3,uv0:[seed*3.7,0]}));B.add(mWall,sheet([b[0]-n[0]*t,-.15,b[1]-n[2]*t],[-u[0],0,-u[2]],[0,1,0],l,h+.15,{seg:.6}));
  if(o.cap!==false){let x=0;while(x<l-.1){const w=Math.min(l-x,.5+R()*.42);const g=block(w-.012,.13+R()*.03,t+.15,{r:.022,bump:.014,f:5,seed:seed++,seg:.07});at(g,0,0,0,(R()-.5)*.02,Math.atan2(-u[2],u[0]),(R()-.5)*.02);const c=x+w/2;g.translate(a[0]+u[0]*c-n[0]*t/2,h+.05,a[1]+u[2]*c-n[2]*t/2);B.add(mBlock,g);x+=w;}}};
 const pillar=(x,z,w,h)=>{let y=-.05,i=0;while(y<h){const k=.30+R()*.1;const g=block(w+(i&1?.05:0),k-.012,w+(i&1?.05:0),{r:.022,bump:.013,f:4,seed:seed++});at(g,x+(R()-.5)*.012,y+k/2,z+(R()-.5)*.012,0,(R()-.5)*.025);B.add(mBlock,g);y+=k;i++;}
  B.add(mBlock,at(block(w+.24,.14,w+.24,{r:.03,bump:.01,seed:seed++}),x,y+.06,z));const c=new THREE.ConeGeometry((w+.16)*.71,.42,4,6);c.rotateY(Math.PI/4);B.add(mBlock,at(smooth(c),x,y+.34,z));B.add(mBlock,at(lump(.13,seed++),x,y+.62,z));};
 const HX=-1.15;// west side of the house
 pillar(-5.95,Z0-.2,.52,3.0);pillar(-2.45,Z0-.2,.52,3.0);run([X0,Z0],[-6.2,Z0],2.75);run([-2.2,Z0],[HX+.02,Z0],2.75);
 run([X0,Z1],[X0,Z0],2.75);run([X1,Z1],[X0,Z1],2.5);run([X1,Z0],[X1,Z1],2.9);
 put(gate,-4.2,.03,Z0-.2,0,1);
 // stones along the foot of the walls
 for(const [a,b,n] of [[[X0+.12,Z1-.2],[X0+.12,Z0+.2],1],[[-2.1,Z0+.12],[HX-.1,Z0+.12],1],[[X1-.12,Z0+.3],[X1-.12,Z1-.2],1]]){const l=Math.hypot(b[0]-a[0],b[1]-a[1]);let x=0;while(x<l){const w=.3+R()*.35,t=(x+w/2)/l;B.add(mBlock,at(block(w-.02,.2,.24+R()*.05,{r:.03,bump:.018,seed:seed++}),a[0]+(b[0]-a[0])*t,.02+R()*.03+relief(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t),a[1]+(b[1]-a[1])*t,(R()-.5)*.08,Math.atan2(-(b[1]-a[1]),b[0]-a[0]),(R()-.5)*.08));x+=w;}}

 // THE HOUSE: stone below, timber frame above, leaning out over the yard
 const G0=3.2,JT=.55,FZ=Z0+JT,U0=G0+.26,U1=5.9,HXE=X1+.6;
 {const dx=1.25,w=HXE-HX;const holes=[[dx-1.0-HX,0,2.0,2.9],[4.1-HX,1.15,1.25,1.15]];B.add(mWall,wall([HX,-.1,Z0],[1,0,0],[0,1,0],w,G0+.1,holes.map(h=>[h[0],h[1]+(h[1]?.1:0),h[2],h[3]+(h[1]?0:.1)]),{seg:.4,bump:.02,seed:31,uv0:[1.3,.4]}));
  B.add(mWall,sheet([HX,-.1,Z0-5],[0,0,1],[0,1,0],5,G0+.1,{seg:.4,bump:.02}));
  const quoin=(x,z,y1)=>{let y=-.05,i=0;while(y<y1-.1){const k=Math.min(.27+R()*.08,y1-y);const L=i&1;B.add(mBlock,at(block(L?.52:.34,k-.012,L?.34:.52,{r:.02,bump:.012,f:4,seed:seed++}),x+(L?.26:.17)-.045,y+k/2,z-(L?.17:.26)+.045));y+=k;i++;}};quoin(HX,Z0,G0);
  // doorway: jambs, arch stones over the door, threshold
  for(const s of [-1,1]){let y=-.05,i=0;while(y<2.2){const k=.3+R()*.1;B.add(mBlock,at(block(i&1?.3:.42,k-.012,.44,{r:.022,bump:.012,seed:seed++}),dx+s*(1.03+(i&1?.15:.21)),y+k/2,Z0-.1));y+=k;i++;}}
  {const n=11,r0=1.05,cy=2.0,ry=.98;for(let i=0;i<n;i++){const a=Math.PI*(i+.5)/n,g=block(.385,.40,.44,{r:.022,bump:.012,seed:seed++});at(g,0,.2,0);const x=Math.cos(a)*r0,y=Math.sin(a)*ry;at(g,dx+x,cy+y-.02,Z0-.1,0,0,Math.atan2(Math.sin(a)/ry,Math.cos(a)/r0)-Math.PI/2);B.add(mBlock,g);}}
  B.add(mWall,sheet([dx-1.5,1.9,Z0-.3],[1,0,0],[0,1,0],3,1.4));// keeps the joints of the arch from looking into the dark
  B.add(mBlock,at(block(2.3,.2,.75,{r:.03,bump:.014,seed:seed++}),dx,.02,Z0+.2));put(door,dx+.045,.11,Z0-.19).position.y=.11;B.add(mDark,sheet([HX,-.1,Z0-.42],[1,0,0],[0,1,0],w,G0));
  // window below
  const win=(x,y,z,ww,hh,m,bars=2,d=.12)=>{B.add(m,sheet([x,y,z-d],[1,0,0],[0,1,0],ww,hh));const W=.09;B.add(mTimber,beam([x-.02,y-W/2,z],[x+ww+.02,y-W/2,z],W*1.5,.2,{seed:seed++}),beam([x-.02,y+hh+W/2,z],[x+ww+.02,y+hh+W/2,z],W*1.3,.18,{seed:seed++}));for(let i=0;i<=bars;i++){const e=i===0||i===bars;const X=x+ww*i/bars;B.add(mTimber,beam([X,y,z-(e?0:.03)],[X,y+hh,z-(e?0:.03)],e?W*1.2:.055,e?.18:.10,{seed:seed++}));}B.add(mTimber,beam([x,y+hh*.62,z-.05],[x+ww,y+hh*.62,z-.05],.04,.07,{seed:seed++}));};
  win(4.1,1.15,Z0-.02,1.25,1.15,mGlass,3,.16);B.add(mBlock,at(block(1.6,.15,.42,{r:.02,bump:.01,seed:seed++}),4.72,1.0,Z0+.02));B.add(mBlock,at(block(1.75,.26,.4,{r:.025,bump:.012,seed:seed++}),4.72,2.5,Z0-.06));
  // joists carry the upper floor out
  for(let x=HX+.2;x<HXE-.1;x+=.62)B.add(mTimber,at(beam([x,G0+.05,Z0-.6],[x,G0+.05,FZ+.1],.16,.19,{face:[0,1,0],seed:seed++}),0,0,0));
  for(const x of [HX+.12,2.95,6.3]){B.add(mTimber,beam([x,2.35,Z0+.08],[x,3.12,FZ-.04],.13,.13,{face:[1,0,0],seed:seed++,bow:.03}));B.add(mTimber,beam([x,2.2,Z0+.07],[x,3.15,Z0+.07],.15,.13,{seed:seed++}));}
  B.add(mPlank,sheet([HX,G0+.15,FZ],[1,0,0],[0,0,-1],w,1.2));{const g=sheet([HX,G0+.145,Z0-.5],[1,0,0],[0,0,1],w,1.1);B.add(mPlank,g);}
  B.add(mDark,sheet([HX+.06,G0-.15,FZ-.12],[1,0,0],[0,1,0],w,.5),sheet([HX+.03,G0-.15,Z0-5],[0,0,1],[0,1,0],5.4,.5),sheet([HXE-.02,-.1,FZ-.05],[0,0,-1],[0,1,0],5.5,U1+.1),sheet([HX+.06,U1-.3,FZ-.2],[1,0,0],[0,1,0],w,.9));B.add(mPlaster,sheet([HXE,U0,FZ],[0,0,-1],[0,1,0],5.5,U1-U0+.1,{seg:.2,bump:.02,f:1.7}));B.add(mWall,sheet([HXE,-.1,Z0],[0,0,-1],[0,1,0],5,G0+.2));
  // frame of the front
  const T=.2,D=.15,H=U1-U0;B.add(mTimber,beam([HX-.12,G0+.24,FZ],[HXE,G0+.24,FZ],.24,.24,{seed:seed++,seg:.12}),beam([HX-.1,U1+.02,FZ],[HXE,U1+.02,FZ],.22,.2,{seed:seed++,seg:.12}),beam([HX,U0+.98,FZ],[HXE,U0+.98,FZ],.15,D-.02,{seed:seed++,seg:.12}));
  const posts=[HX+.02,.05,1.45,2.55,3.95,5.05,6.45];for(const x of posts)B.add(mTimber,beam([x,U0,FZ],[x,U1,FZ],T,D+.02,{seed:seed++}));
  const br=(x0,y0,x1,y1,z=FZ)=>B.add(mTimber,beam([x0,y0,z-.01],[x1,y1,z-.01],.15,D-.03,{seed:seed++,bow:.05}));br(HX+.1,U0+.05,-.03,U0+.92);br(.15,U0+.92,1.35,U0+.06);br(2.65,U0+.06,3.85,U0+.92);br(4.05,U0+.92,4.95,U0+.06);br(5.15,U0+.06,6.35,U0+.92);br(1.5,U1-.1,2.0,U0+1.05);br(2.5,U1-.1,2.05,U0+1.05);br(HX+.1,U1-.12,-.3,U0+1.05);br(6.35,U1-.12,5.2,U0+1.05);
  const wy=U0+1.1-(U0-.0),up=[[.16-HX,1.1,1.18,1.12],[2.66-HX,1.1,1.18,1.12]];B.add(mPlaster,wall([HX,U0,FZ-.045],[1,0,0],[0,1,0],w,H,up,{seg:.12,bump:.022,f:1.7,seed:8}));win(.16,U0+1.1,FZ-.02,1.18,1.12,mGlass,2);win(2.66,U0+1.1,FZ-.02,1.18,1.12,mDim,2);
  // west side of the upper floor and its gable
  const ZB=Z0-5,rz=(FZ+ZB)/2,rise=4.0,ridge=U1+rise;B.add(mTimber,beam([HX,G0+.24,ZB],[HX,G0+.24,FZ+.1],.24,.24,{face:[1,0,0],seed:seed++}),beam([HX,U1,ZB],[HX,U1,FZ],.22,.2,{face:[1,0,0],seed:seed++}));for(let i=0;i<5;i++){const z=FZ-i*(FZ-ZB)/4;B.add(mTimber,beam([HX,U0,z],[HX,U1,z],.19,D+.03,{face:[1,0,0],seed:seed++}));}for(let i=0;i<4;i++){const z=FZ-i*(FZ-ZB)/4,q=(FZ-ZB)/4;B.add(mTimber,beam([HX,i&1?U0+.1:U1-.1,z-.1],[HX,i&1?U1-.1:U0+.1,z-q+.1],.14,D-.02,{face:[1,0,0],seed:seed++,bow:.05}));}
  B.add(mPlaster,sheet([HX+.045,U0,ZB],[0,0,1],[0,1,0],FZ-ZB,H,{seg:.15,bump:.022,f:1.7}));
  {const g=new THREE.BufferGeometry();const n=14,P=[],U=[];for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,z0=ZB+(FZ-ZB)*a,z1=ZB+(FZ-ZB)*b,h=t=>rise*(1-Math.abs(t*2-1)),x=HX+.045;for(const q of [[z0,0],[z1,0],[z1,h(b)],[z0,0],[z1,h(b)],[z0,h(a)]]){P.push(x,U1+q[1],q[0]);U.push(q[0],q[1]);}}g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.computeVertexNormals();const nn=g.attributes.normal;for(let i=0;i<nn.count;i++)nn.setXYZ(i,-1,0,0);B.add(mPlaster,g);}
  B.add(mTimber,beam([HX,U1,rz],[HX,ridge,rz],.19,.17,{face:[1,0,0],seed:seed++}),beam([HX,U1+1.5,ZB+1.9],[HX,U1+1.5,FZ-1.9],.17,.15,{face:[1,0,0],seed:seed++}));
  // roof: every slate its own piece
  const eo=.5,ln=Math.hypot(rise,(FZ-ZB)/2),sl=rise/((FZ-ZB)/2),ang=Math.atan(sl);const ux=0,uy=Math.sin(ang),uz=-Math.cos(ang);const L=ln+eo/Math.cos(ang),row=.19,sw=.27,rows=Math.ceil(L/row),cols=Math.ceil((w+.6)/sw);const geo=block(sw-.006,.013,.42,{r:.004,bump:.0045,f:9,seg:.06,seed:3}),I=new THREE.InstancedMesh(geo,mSlate,rows*cols*2);let c=0;const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),sc=new THREE.Vector3();
  for(const f of [1,-1])for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){if(R()<.012)continue;const t=j*row+.12,x=HX-.42+(i+(j&1?.5:0)+.5)*sw+(R()-.5)*.012,z=rz+f*((FZ-rz)+eo)+f*uz*t,y=U1-eo*sl+uy*t+.13;const slip=R()<.03?-.05*R():0;v.set(x,y+uy*slip+.012*R(),z+f*uz*slip);e.set((ang-.045+(R()-.5)*.03)*f,0,(R()-.5)*.035,'YXZ');if(f<0)e.y=0;q.setFromEuler(e);sc.set(.94+R()*.1,1,.92+R()*.14);m4.compose(v,q,sc);I.setMatrixAt(c++,m4);}I.count=c;I.computeBoundingSphere();root.add(I);
  for(const f of [1,-1]){const z0=rz+f*((FZ-rz)+eo),y0=U1-eo*sl+.06;const a=[HX-.4,y0,z0],W=w+.6;B.add(mPlank,sheet(f>0?a:[a[0]+W,a[1],a[2]],[f,0,0],[0,uy,f*uz],W,L),sheet(f>0?[a[0]+W,a[1]-.02,a[2]]:[a[0],a[1]-.02,a[2]],[-f,0,0],[0,uy,f*uz],W,L));for(let x=HX-.3;x<HXE+.1&&f>0;x+=.6)B.add(mTimber,beam([x,y0-.035,z0+uz*.10],[x,y0-.035+uy*1.2,z0+uz*1.2],.085,.10,{face:[0,1,0],r:.006,bump:.004,bow:.003,seed:seed++}));
   B.add(mTimber,beam([HX-.42,y0-.03,z0],[HX-.42,ridge+.1,rz],.06,.24,{face:[0,0,1],seed:seed++,bow:.02}));}
  for(let x=HX-.4;x<HXE+.1;x+=.42)B.add(mBlock,at(block(.41,.07,.3,{r:.03,bump:.01,seed:seed++}),x+.2,ridge+.16,rz));
  // chimney
  {let y=ridge-1.2,i=0;while(y<ridge+1.3){for(const s of [0,1])B.add(mBlock,at(block(.42,.21,.42,{r:.02,bump:.012,seed:seed++}),4.6+(s?.21:-.21),y,rz+1.2+(i&1?.2:-.2)),at(block(.42,.21,.42,{r:.02,bump:.012,seed:seed++}),4.6+(s?.21:-.21),y,rz+1.2+(i&1?-.2:.2)));y+=.22;i++;}B.add(mBlock,at(block(1.02,.1,1.02,{r:.02,seed:seed++}),4.6,y,rz+1.2));}
  var eave={y:U1-eo*sl+.1,z:FZ+eo+.12};
 }

 // the lane behind the gate: roofs and a spire that the fog keeps
 {const far=(x,z,w,d,h,r,ry,fr)=>{const g=[];g.push(...[[-w/2,d/2,1,0,w],[w/2,d/2,0,-1,d],[w/2,-d/2,-1,0,w],[-w/2,-d/2,0,1,d]].map(q=>sheet([q[0],-.2,q[1]],[q[2],0,q[3]],[0,1,0],q[4],h+.2,{seg:2})));const s=Math.hypot(d/2+.4,r),e=.4,k=r/(d/2);for(const f of [1,-1])g.push(sheet(f>0?[-w/2-.3,h-e*k,d/2+e]:[w/2+.3,h-e*k,-d/2-e],[f,0,0],new THREE.Vector3(0,r+e*k,-f*(d/2+e)).normalize().toArray(),w+.6,Math.hypot(d/2+e,r+e*k),{seg:1}));const tf=[];if(fr){const X=w/2+.02,b=(z0,y0,z1,y1,t=.2)=>tf.push(beam([X,y0,z0],[X,y1,z1],t,.12,{face:[1,0,0],seed:seed++,seg:.2,bow:.02}));for(let i=0;i<=5;i++){const q=-d/2+d*i/5;b(q,0,q,h+r*(1-Math.abs(q)/(d/2))*.98);if(i<5&&i%2===0)b(q+.1,h*.55,q+d/5-.1,h-.05,.15);}b(-d/2,h,d/2,h);b(-d/2,h*.54,d/2,h*.54);b(-d*.24,h+r*.5,d*.24,h+r*.5,.16);b(-d/2-.3,h-.5,0,h+r,.22);b(d/2+.3,h-.5,0,h+r,.22);g.wn=[sheet([X-.0,h*.62,.8],[0,0,-1],[0,1,0],1.0,1.05)];}for(const G of g)at(G,x,0,z,0,ry);for(const G of tf)B.add(mTimber,at(G,x,0,z,0,ry));if(g.wn)B.add(mGlass,at(g.wn[0],x,0,z,0,ry));B.add(mPlaster,...g.slice(0,4));B.add(mRoof,...g.slice(4));
   for(const sx of [-1,1]){const t=new THREE.BufferGeometry();t.setAttribute('position',new THREE.Float32BufferAttribute(sx>0?[w/2,h,d/2,w/2,h,-d/2,w/2,h+r,0]:[-w/2,h,-d/2,-w/2,h,d/2,-w/2,h+r,0],3));t.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,d,0,d/2,r],2));t.computeVertexNormals();B.add(mPlaster,at(t,x,0,z,0,ry));}};
  far(-9.6,-11,5,7,4.6,4.2,.06,true);far(-1.2,-15.5,4.4,7,4.8,4.6,-.12);far(-6.2,-24,8,6,5.6,5,.2);far(9,-17,8,7,6,5,.1);far(-15,-3,7,9,5,4.6,.1);
  const sp=(x,z)=>{B.add(mWall,...[[0,1],[1,0],[0,-1],[-1,0]].map(([a,b])=>sheet([x-(b*1.6)+a*1.6,0,z+a*1.6+b*1.6],[b,0,-a],[0,1,0],3.2,13,{seg:3})));const c=new THREE.ConeGeometry(2.3,9,8,8);const u=c.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*12,u.getY(i)*9);B.add(mRoof,at(c,x,17.4,z,0,.39));};sp(-9.5,-30);
  B.add(mDim,sheet([-2.6,2.9,-11.6],[1,0,0],[0,1,0],.7,1));}

 // lamps
 const lp=put(lampPost,-2.05,0,.15,.35);lp.position.y=relief(-2.05,.15)-.02;const LY=lp.position.y;B.add(mBlock,at(block(.62,.16,.62,{r:.03,bump:.012,seed:seed++}),-2.05,LY+.02,.15,0,.35));
 const wl=put(lampWall,2.62,1.86,Z0+.06);
 // statue on its plinth
 {const x=-5.55,z=.55;B.add(mBlock,at(block(1.75,.24,1.75,{r:.03,bump:.012,seed:seed++}),x,.08,z,0,.02),at(block(1.45,.2,1.45,{r:.03,bump:.012,seed:seed++}),x,.29,z,0,-.01),at(block(1.2,.62,1.2,{r:.025,bump:.01,seed:seed++}),x,.70,z,0,.015),at(block(1.4,.13,1.4,{r:.035,bump:.01,seed:seed++}),x,1.07,z));const s=put(statue,x+.05,1.13,z,Math.PI/2-.25,.92);s.position.set(x-.2,1.135,z+.05);}
 // brazier
 const F=[3.35,0,-1.0];const fy=relief(F[0],F[2]);{const y=fy;B.add(mIron,at(lathe([[0,.70],[.12,.705],[.25,.74],[.345,.82],[.39,.92],[.405,.965],[.425,.97],[.425,.995],[.395,.995],[.37,.93],[.32,.84],[.22,.765],[.1,.735],[0,.73]],56),F[0],y,F[2]));for(let i=0;i<3;i++){const a=i*2.094+.4,c=Math.cos(a),s=Math.sin(a);B.add(mIron,at(tube([[c*.40,.93,s*.40],[c*.37,.62,s*.37],[c*.27,.38,s*.27],[c*.36,.12,s*.36],[c*.47,.005,s*.47],[c*.53,.03,s*.53]],.017,40,10),F[0],y,F[2]),at(lump(.03,i+3,{detail:3}),F[0]+c*.405,y+.99,F[2]+s*.405));}B.add(mIron,at((()=>{const g=new THREE.TorusGeometry(.275,.012,8,48);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*1.7,u.getY(i)*.08);return g})(),F[0],y+.38,F[2],Math.PI/2));
  for(let i=0;i<46;i++){const a=R()*6.28,r=Math.sqrt(R())*.26;B.add(mCoal,at(lump(.035+R()*.035,i+20,{detail:3}),F[0]+Math.cos(a)*r,y+.86+.10*(1-r/.33)+R()*.03,F[2]+Math.sin(a)*r,R()*3,R()*3,R()*3));}for(let i=0;i<5;i++){const a=i*1.3+.3;B.add(mChar,beam([F[0]+Math.cos(a)*.29,y+.93,F[2]+Math.sin(a)*.29],[F[0]-Math.cos(a+.5)*.1,y+1.12+R()*.08,F[2]-Math.sin(a+.5)*.1],.06,.055,{r:.02,bump:.012,f:14,seg:.04,seed:seed++}));}}
 // cart wheel against the wall
 {const g=[],ir=[],rad=.56;const n=6;for(let i=0;i<n;i++){const a0=i/n*6.283+.02,a1=(i+1)/n*6.283-.02;const b=block(1,.095,.075,{r:.012,bump:.005,f:4,seg:.05,seed:seed++,wood:true,grain:0});const p=b.attributes.position;for(let k=0;k<p.count;k++){const t=(p.getX(k)+.5),a=a0+(a1-a0)*t,r=rad+p.getY(k);p.setXYZ(k,Math.cos(a)*r,Math.sin(a)*r,p.getZ(k));}const u=b.attributes.uv;for(let k=0;k<u.count;k++)u.setY(k,u.getY(k)*.6);smooth(b);const nn=b.attributes.normal;let s=0;for(let k=0;k<p.count;k+=7)s+=(p.getZ(k)>.03?nn.getZ(k):0);if(s<0){const ix=b.index.array;for(let k=0;k<ix.length;k+=3){const t=ix[k];ix[k]=ix[k+1];ix[k+1]=t;}smooth(b);}g.push(b);}
  for(let i=0;i<12;i++){const a=i/12*6.283+.13;g.push(beam([Math.cos(a)*.08,Math.sin(a)*.08,0],[Math.cos(a)*.52,Math.sin(a)*.52,0],.042,.05,{r:.014,bump:.004,seed:seed++,bow:.004}));}g.push(at(lathe([[0,-.13],[.055,-.13],[.07,-.11],[.085,-.05],[.095,0],[.085,.05],[.07,.11],[.055,.13],[0,.13]],28),0,0,0,Math.PI/2));
  ir.push(at(lathe([[rad+.047,-.036],[rad+.058,-.034],[rad+.058,.034],[rad+.047,.036]],72),0,0,0,Math.PI/2));for(const z of [-.085,.085])ir.push(at(lathe([[.078,-.012],[.090,-.01],[.090,.01],[.078,.012]],28),0,0,z,Math.PI/2));
  const put2=(l,m)=>{for(const q of l){at(q,0,0,0,0,0,.4);at(q,-.42,.61+relief(-.4,-4.7),Z0+.36,-.27,.12,0);}B.add(m,...l)};put2(g,mTimber);put2(ir,mIron);}
 // barrels, crates and the rest
 put(barrel,3.35,0,-4.42,.6);put(barrel,6.05,0,-4.25,2.3);put(barrel,6.35,0,-3.38,1.2,.96);put(barrel,5.62,.33,-2.75,.4,.95,Math.PI/2*1,0).position.y=.36+relief(5.6,-2.75);
 put(crate1,4.62,0,-4.32,-.04,1.32);put(crate1,4.62,.455,-4.38,.12).position.y=.455+relief(4.6,-4.3);put(lantern,4.42,.80,-4.32,.5).position.y=.80+relief(4.6,-4.3);put(bucket,5.42,0,-3.75,.7);put(tub,.0,0,-4.38,.3);
 {const w=new THREE.CircleGeometry(.285,40);w.rotateX(-Math.PI/2);B.add(surface({tint:[.02,.02,.018],rough:.03,vary:0,porous:0,film:0}),at(w,.0,.27+relief(0,-4.38),-4.38));}
 put(shield,5.18,.78,Z0+.33,.0,1,-.2).position.y=.76+relief(5,-4.7);put(basket,3.95,0,-3.72,.5,1.25);
 {const lg=lathe([[0,-.01],[.20,-.01],[.225,.03],[.215,.2],[.21,.40],[.20,.425],[0,.43]],40);const p=lg.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.1*(n3(Math.cos(a)*2,p.getY(i)*2,Math.sin(a)*2,4)-.5)*2;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k);}B.add(mTimber,at(smooth(lg),2.0,relief(2,-2.2),-2.35));put(axe,2.02,.60,-2.33,.8,1.05,0,2.75).position.y=.60+relief(2,-2.3);}
 put(branches,4.35,0,-1.75,.9,.8);put(branches,2.55,0,-1.75,2.4,.6);
 {const r=rocks;const pick=n=>{const o=r.getObjectByName(n);const g=new THREE.Group(),m=o.clone(true);m.geometry.computeBoundingBox();g.add(m);const bb=new THREE.Box3().setFromObject(g),c=bb.getCenter(new THREE.Vector3());m.position.x-=c.x;m.position.z-=c.z;m.position.y-=bb.min.y;return g};const nm=['rock_moss_set_02_rock08','rock_moss_set_02_rock09','rock_moss_set_02_rock12'];for(let i=0;i<9;i++){const e=[[-6.6,3.2],[-6.55,-3.9],[-2.0,-4.55],[6.55,-1.7],[6.5,1.2],[-6.5,5.6],[6.4,5.4],[-6.6,-2.6],[6.6,3.6]][i];put(pick(nm[i%3]),e[0],-.05,e[1],R()*6,.22+R()*.2);}}
 {const kids=[];nettle.traverse(o=>{if(o.isMesh&&/tall|medium/.test(o.parent.name+o.name))kids.push(o)});const fk=[];fern.traverse(o=>{if(o.isMesh)fk.push(o)});const cen=(o,s,x,z)=>{const g=new THREE.Group(),m=o.clone();g.add(m);const b=new THREE.Box3().setFromObject(g),c=b.getCenter(new THREE.Vector3());m.position.x-=c.x;m.position.z-=c.z;put(g,x,0,z,R()*6.28,s,(R()-.5)*.2,(R()-.5)*.2);};
  for(let i=0;i<70;i++){const w=R();let x,z;if(w<.45){x=X0+.12+R()*R()*.5;z=Z0+.4+R()*11}else if(w<.6){x=-2.1+R()*.8;z=Z0+.1+R()*.35}else if(w<.85){x=X1-.12-R()*R()*.5;z=-1.5+R()*8}else{x=X0+R()*14;z=Z1-.15-R()*R()*.5}cen(kids[i%kids.length],1.5+R()*1.6,x,z);}for(const q of [[-6.6,2.35],[-6.5,-1.6],[6.5,.3],[-6.4,4.7],[-6.55,-4.3]])cen(fk[(R()*fk.length)|0],.65+R()*.4,q[0],q[1]);}
 put(rat,2.75,0,-3.45,1.9,1.5);
 B.build(root);
 // chains and rope would go here; keep things quiet

 const amber=[1,.56,.23],fire=[1,.44,.14];
 return{root,bounds:{min:[-11,-.3,-22],max:[8,10.5,8]},
  lights:[{pos:[-2.05,LY+3.32,.15],color:amber,power:24,radius:.05,range:15,kind:'lantern',body:[.13,.2,7],near:.05},
   {pos:[2.62,2.58,Z0+.673],color:amber,power:9,radius:.04,range:10,kind:'lantern',body:[.13,.2,5],near:.04},
   {pos:[F[0],fy+1.27,F[2]],color:fire,power:20,radius:.17,range:13,kind:'fire',body:[.5,.675,3.4],near:.05},
   {pos:[4.42,1.0+relief(4.6,-4.3),-4.32],color:amber,power:1.6,radius:.02,range:5,kind:'lantern',near:.03},
   {pos:[.75,5.05,FZ+.25],color:amber,power:2.6,radius:.4,range:8,kind:'window',shadow:false},
   {pos:[4.72,1.75,Z0+.22],color:amber,power:2.0,radius:.35,range:5.5,kind:'window',near:.05},
   {pos:[-5.6,2.9,-12.5],color:amber,power:26,radius:.06,range:13,kind:'lantern',near:.05}],
  fires:[{pos:[F[0],fy+.86,F[2]],height:1.35,power:2.1}],
  flames:[{pos:[-2.05,LY+3.21,.15],height:.13,power:46},{pos:[2.62,2.455,Z0+.673],height:.11,power:46},{pos:[4.42,.93+relief(4.6,-4.3),-4.32],height:.075,power:36}],
  moon:{dir:[-.62,.72,-.42],color:[.34,.52,.88],power:.62},
  sky:{texture:sky,intensity:.062,tint:[.55,.76,1.12],rotation:1.2},
  fog:{density:.013,height:2.6,floor:.0035,wind:1,color:[.0042,.0074,.0135],moon:[.035,.052,.085]},
  rain:{wind:[.9,0,.35],sky:[.010,.014,.021]},wet:1,
  drips:[{a:[HX-.3,eave.y,eave.z],b:[HXE-.6,eave.y,eave.z]},{a:[-2.3,2.72,Z0+.08],b:[-1.3,2.72,Z0+.08]},{a:[X0+.1,2.72,-4],b:[X0+.1,2.72,6]}],
  probe:[.2,1.5,.6],
  solids:[[-9,7,9,9],[-9,-5.6,-5.7,-5],[-2.7,-5.6,-1,-5],[-5.75,-5.4,-2.6,-5.05],[-9,-6,-7,9],[7,-6,9,9],[-1.2,-11,9,-5],[-6.4,-.3,-4.7,1.4,2.8]],
  camera:{inspect:{pos:[-1.75,1.7,6.7],target:[.45,1.72,-2.6],fov:46},walk:{pos:[-.5,0,3.6],yaw:-.2,pitch:-.03,boom:2.4,eye:1.55,fov:54}},
  views:{wide:{pos:[-1.75,1.7,6.7],target:[.45,1.72,-2.6],fov:46},low:{pos:[-.9,.23,4.7],target:[1.75,1.0,-3.6],fov:44},prop:{pos:[3.3,1.05,-2.75],target:[4.45,.72,-4.3],fov:34},puddle:{pos:[1.0,.44,2.15],target:[2.12,.16,.2],fov:42},rain:{pos:[-3.6,1.5,2.7],target:[-2.0,3.0,.1],fov:46},fire:{pos:[1.5,1.25,1.5],target:[3.35,1.15,-1.1],fov:36},gate:{pos:[-2.6,1.5,2.3],target:[-4.4,1.7,-6],fov:42},statue:{pos:[-3.3,1.7,2.6],target:[-5.5,1.75,.5],fov:36},house:{pos:[-2.4,1.6,1.8],target:[2.2,3.6,-4.6],fov:50}},
  look:{exp:1.6,aperture:.0008,air:.5,sharp:.2,shadows:[-.10,.015,.19],mids:[-.02,0,.02],highs:[.06,.01,-.06]}};
}
