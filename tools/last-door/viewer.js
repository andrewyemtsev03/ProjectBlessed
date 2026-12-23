import * as T from '../../game/lib/three.module.min.js';
import { GLTFLoader } from './GLTFLoader.js';
const assetRoot = new URL('../../game/last-door/', import.meta.url);
async function asset(name) {
 const response = await fetch(new URL(name, assetRoot));
 if (!response.ok) throw new Error(name+' failed to load ('+response.status+')');
 return response;
}
// Two-link IK. All animated joint transforms are local to Casing (Y=1.14).
function rigFor(T,i){
 const s=i?1:-1,V=(x,y,z)=>new T.Vector3(x,y,z),q=()=>new T.Quaternion(),point=(x,y,z)=>V(.044+s*x,y,z);
 const shoulder=point(1.12,i?2.692:2.75,i?-.277:-.235),
 elbow=point(i?1.61:1.699,i?2.335:2.26,i?-.206:-.148),
 wrist=point(i?1.174:1.198,i?2.09:2.022,i?.223:.208);
 const anchor=point(i?.936:.947,i?2.065:1.984,i?.206:.158);
 const socket=V(s*(.337-.761),i?.112:-.054,.566-.202);
 const rest=[shoulder,elbow,wrist],op=rest.map((r,j)=>j<2?rest[j+1].clone().sub(r):V(1,0,0)),
 align=op.map(v=>q().setFromUnitVectors(V(1,0,0),v.clone().normalize()));
 const bind=rest.map((p,j)=>new T.Matrix4().compose(p,align[j],V(1,1,1)).invert());
 const knuckle=anchor.clone().add(V(s*.035,0,.055));
 bind.push(new T.Matrix4().makeTranslation(-knuckle.x,-knuckle.y,-knuckle.z));
 const labels=['Shoulder','Elbow','Grasp','Fingers'].map(w=>(i?'East_':'West_')+w);
 const rows=i?[.139,.018,-.083,-.17]:[.146,.014,-.094,-.179];
 for(let j=0;j<4;j++)for(let part of ['Bend','Hook']){
  labels.push((i?'East_':'West_')+part+'_'+j);
  bind.push(new T.Matrix4().makeTranslation(-anchor.x,-anchor.y-rows[j],-anchor.z))
 }
 function solve(p,rot,a,effort,twitch,beat,kick,free=null){
  const sin=Math.sin,cos=Math.cos,c=Math.min(1,a/88);
  const axis=socket.clone().applyQuaternion(rot).add(p);
  let flex=-s*(.238+.064*effort+.018*twitch+.032*beat+.065*c);
  let hand=rot.clone().multiply(q().setFromAxisAngle(V(0,1,0),flex));
  // Rotate around the fixed handle, keeping the curled digits and palm on its surface.
  const W=wrist.clone().sub(anchor).applyQuaternion(hand).add(axis);
  const S=shoulder.clone().add(V(s*(.025*effort+.012*beat),-1.14+.055*effort+.015*twitch-.046*c,.064*effort+.018*beat));
  let spread=free?.fingers||0,flight=free?.weight||0;
  if(flight){
   let {x,y,z}=free;
   W.lerp(point(x,y-1.14,z),flight);
   S.z-=.051*flight; S.y+=.036*flight
  }
  const dir=W.clone().sub(S),d=dir.length();dir.normalize();
  const L=.906-.014*effort,R=.956+.013*effort;
  const axial=(L*L-R*R+d*d)/(2*d),perp=Math.sqrt(Math.max(.001,L*L-axial*axial));
  const pole=V(s,-.57+.64*effort+.206*beat+.066*twitch+.28*kick+.13*c,.44+.13*effort-.25*c);
  if(flight){
   let guide=point(free.ex,free.ey-1.14,free.ez).sub(S);
   pole.lerp(guide.normalize(),flight);
  }
  pole.addScaledVector(dir,-pole.dot(dir)).normalize();
  const E=S.clone().addScaledVector(dir,axial).addScaledVector(pole,perp);
  // Carry the knuckles with the forearm. Deviation at a released wrist is
  // limited to a small inertial drag. No independent half-turn of the palm.
  if(flight){
   let forward=W.clone().sub(E).normalize();
   let aim=forward.clone().add(V(-s*.055,-free.lag,.07)).normalize();
   // Keep the back of the hand aligned with the upper side of the forearm.
   // The fingers fan out across the direction of travel rather than rolling
   // through a half turn when the arm reaches its widest point.
   let ax=aim.clone().multiplyScalar(-s);
   let guide=V(s*.8,.87,.14+Math.max(0,-aim.y)*.63);
   let ay=V(0,0,0).crossVectors(guide,ax).normalize();
   let az=V(0,0,0).crossVectors(ax,ay);
   let palm=q().setFromRotationMatrix(new T.Matrix4().makeBasis(ax,ay,az));
   hand.slerp(palm,flight);
  }
  const points=[S,E,W],result=[];
  for(let j=0;j<3;j++){
   let rot=hand,scale=V(1,1,1);
   if(j<2){
    let v=points[j+1].clone().sub(points[j]);scale.x=v.length()/op[j].length();
    let basis=j===1?q().slerp(hand,flight):q();
    rot=q().setFromUnitVectors(op[j].clone().normalize().applyQuaternion(basis),v.normalize()).multiply(basis).multiply(align[j])
   }
   result.push([points[j].toArray(),rot.toArray(),scale.toArray()])
  }
  let kn=knuckle.clone().sub(wrist).applyQuaternion(hand).add(W);
  let straighten=hand.clone().multiply(q().setFromAxisAngle(V(0,1,0),s*.81*spread));
  result.push([kn.toArray(),straighten.toArray(),[1+.09*spread,1+.23*spread,1]]);
  const tension=Math.max(0,Math.min(1,.09+.8*effort+.15*beat+.22*twitch));
  for(let j=0;j<4;j++){
   const r=rows[j],t=1-Math.min(1,spread*(1.13-.067*j)),closed=t*t*(3-2*t);
   const base=anchor.clone().sub(wrist).applyQuaternion(hand).add(W);
   let release=V(-s*.035*(1+.09*spread),r*(1+.23*spread),-.055).applyQuaternion(straighten).add(kn);
   for(let tip of [0,1]){
    let level=(1.5-j)*(.081-.010*tension)-.005;
    let offset=(i?[-.019,-.003,.007,-.002]:[-.004,.009,.01,.001])[j];
    let mid=V(s*(tip?offset:offset*.52+.011),level,tip?-.015:0).applyQuaternion(hand).add(base);
    let bend=tip?[.94,.98,1.02,1.11][j]+.20*tension:.26+.16*tension;
    let curl=hand.clone().multiply(q().setFromAxisAngle(V(0,1,0),-s*bend));
    let radius=(i?[.758,.71,.673,.81]:[.96,.83,.82,.94])[j]-.037*tension;
    let width=tip?1.05:.93;
    result.push([mid.lerp(release,1-closed).toArray(),curl.slerp(straighten,1-closed).toArray(),
     [radius*closed+(1+.09*spread)*(1-closed),width*closed+(1+.23*spread)*(1-closed),radius*closed+1-closed]]);
   }
  }
  return result
 }
 return {bind,rest,labels,solve,socket,anchor}
}


(async()=>{
const combat = await (await asset('Last-Door-Combat.json')).json();
const bytes = await (await asset(combat.asset)).arrayBuffer();
const $=id=>document.getElementById(id),V=(...a)=>new T.Vector3(...a),{PI,cos,sin,max,min,abs}=Math,rad=PI/180,cl=v=>min(1,max(0,v)),sm=v=>cl(v)**2*(3-2*cl(v)),canvas=$('screen'),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,70),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
renderer.setPixelRatio(min(1.65,devicePixelRatio));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
scene.background=new T.Color(0x252733);scene.fog=new T.FogExp2(0x252733,.046);
const file=await new GLTFLoader().parseAsync(bytes,''),root=file.scene,find=n=>root.getObjectByName(n);
scene.add(root);root.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.castShadow=!o.material.transparent&&!o.name.startsWith('FX');o.receiveShadow=true;o.material.fog=false;if(o.material.name==="Torn sunlight"){o.material.blending=T.AdditiveBlending;o.material.opacity=.59;o.material.forceSinglePass=true}}});
const lit=(x,y,z,c,i,shadow=false)=>{let l=new T.DirectionalLight(c,i);l.position.set(x,y,z);if(shadow){l.castShadow=true;l.shadow.mapSize.set(1536,1536);Object.assign(l.shadow.camera,{left:-4,right:4,top:4,bottom:-4,far:22});l.shadow.normalBias=.007;l.shadow.bias=-.00024}scene.add(l)};
scene.add(new T.HemisphereLight(0xfff6ed,0xc5bad4,1.48));lit(-4,7,4,0xffe7c8,2.65,true);lit(2,3,-4,0xbacfff,3.3);lit(3,1,2,0xd1dbff,.91);lit(-3,2,-3,0xff9845,2.61);
const point=(c,r)=>{let l=new T.PointLight(c,1,r,1.6);scene.add(l);return l},flare=point(0xff6715,4),impact=point(0xffae49,3);
let seed=424;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
function map(size,draw){let c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
let soft=map(128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);for(let [s,v]of [[0,1],[.12,.74],[.33,.35],[.6,.089],[1,0]])g.addColorStop(s,'rgba(255,255,255,'+v+')');c.fillStyle=g;c.fillRect(0,0,128,128)});
function glow(color){let s=new T.Sprite(new T.SpriteMaterial({map:soft,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));scene.add(s);return s}
let radianceHalo=glow(0xffae39),aura=glow(0xff841e),spark=glow(0xffa237),bloom=glow(0xffce54);
let slate=map(1024,(c,n)=>{c.fillStyle='#0e0e11';c.fillRect(0,0,n,n);for(let j=0;j<12;j++)for(let i=-1;i<12;i++){
let x=(i+j%2*.5)*n/12,y=j*n/12,h=n/12-1,v=25+rand()*6;
c.fillStyle='rgb('+v+','+(v+1)+','+(v+5)+')';c.beginPath();c.roundRect(x,y,h,h,1+rand()*3);c.fill();c.strokeStyle='#ffffff0b';c.stroke()}
for(let j=0;j<84000;j++){c.fillStyle=rand()<.45?'#bfbfff0b':'#08030b29';let w=rand()**6*8+1;c.fillRect(rand()*n,rand()*n,w,w*.5)}});
slate.wrapS=slate.wrapT=T.RepeatWrapping;slate.repeat.set(9,9);
function floor(g,m,y,z=0){let o=new T.Mesh(g,m);o.rotation.x=-PI/2;o.position.set(0,y,z);scene.add(o);return o}
let base=floor(new T.PlaneGeometry(80,80),new T.MeshStandardMaterial({map:slate,roughness:.85}),-.018);base.receiveShadow=true;
let brass=new T.MeshBasicMaterial({color:0x927450,opacity:.49,transparent:true,depthWrite:false});
for(let [r,w]of [[2.13,.01],[2.21,.025],[2.27,.008],[5.5,.015],[5.68,.03],[5.73,.009],[7.93,.03]])floor(new T.RingGeometry(r,r+w,192),brass,-.013);
let dashes=[];for(let n=0;n<96;n++){let a=n*PI/48;for(let r of [2.23,5.71]){let l=n%12?.067:.173;dashes.push(sin(a)*(r-l),-.012,cos(a)*(r-l),sin(a)*(r+l),-.012,cos(a)*(r+l))}}
let ticks=new T.BufferGeometry();ticks.setAttribute('position',new T.Float32BufferAttribute(dashes,3));scene.add(new T.LineSegments(ticks,new T.LineBasicMaterial({color:0x786241})));
floor(new T.PlaneGeometry(6,4),new T.MeshBasicMaterial({map:soft,color:0x050506,opacity:.99,transparent:true,depthWrite:false}),-.009);
let embers=new T.BufferGeometry(),P=new Float32Array(225*3);embers.setAttribute('position',new T.BufferAttribute(P,3));let dust=new T.Points(embers,new T.PointsMaterial({color:0xff9c4a,transparent:true,opacity:.72,size:4.3,map:soft,blending:T.AdditiveBlending,depthWrite:false}));dust.frustumCulled=false;scene.add(dust);
const motes=Array.from({length:225},()=>[rand(),rand(),rand()]);
const tells=[];
function decal(index){let shape=combat.attacks[[0,1,1,2][index]].volume;
let tx=map(1024,(c,n)=>{c.translate(512,0);c.scale(125,125);c.translate(.044,.06);
let path=new Path2D(),r=shape.radius||shape.range;
if(!index)path.rect(-.68,.3,1.36,4.88);
else{let [a,b]=index===3?[-33,33]:shape.anglesDegFromZ[index===1?'West':'East'];path.moveTo(0,0);path.arc(0,0,r,(90-b)*rad,(90-a)*rad);path.closePath()}
c.fillStyle='#ff4c2128';c.fill(path);c.strokeStyle='#ff6c31';c.shadowColor='#ff3e00';c.shadowBlur=13;c.lineWidth=.022;c.stroke(path);c.save();c.clip(path);c.globalAlpha=.64;c.lineWidth=.017;c.setLineDash([.13,.07]);
if(index===0){for(let z=1.1;z<5.15;z+=.72){c.beginPath();c.moveTo(-.46,z);c.lineTo(0,z-.25);c.lineTo(.46,z);c.stroke()}}
else{for(let j=1;j<=3;j++){c.beginPath();c.arc(0,0,r-j*(index===3?1.5:.44),0,PI);c.stroke()}}c.restore()});
let o=floor(new T.PlaneGeometry(8.192,8.192),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}),.008,4.036);o.visible=false;tells.push(o)}
for(let i=0;i<4;i++)decal(i);
let streak=floor(new T.PlaneGeometry(.38,6.65),new T.MeshBasicMaterial({color:0xff7e19,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),.019);streak.visible=false;
const beam=find('FX_Judgement'),focus=find('FX_Focus'),leaves=['West_leaf','East_leaf'].map(find),shrine=find('Inner_sanctum');
// Animate the falloff in the arched mouth. Keep the core clear at all viewing angles.
// Sample the luminous mist at successively deeper positions inside the gate.
const cloudTile=map(512,(c,n)=>{
 let seed=32483,step=()=>((seed=seed*16807%2147483647)/2147483647),image=c.createImageData(n,n),layers=[];
 for(let k=0;k<6;k++){
  let w=8<<k,grid=Array.from({length:w*w},step);
  layers.push((u,v)=>{
   let a=u*w,b=v*w,i=Math.floor(a),j=Math.floor(b),x=sm(a-i),y=sm(b-j),get=(p,q)=>grid[(p%w)+(q%w)*w];
   return ((1-x)*get(i,j)+x*get(i+1,j))*(1-y)+((1-x)*get(i,j+1)+x*get(i+1,j+1))*y
  })
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  let f=layers.map(fn=>fn(i/n,j/n)),v=.43*f[0]+.254*f[1]+.158*f[2]+.087*f[3]+.048*f[4]+.023*f[5];
  image.data.set([255*v,255*f[0],255*(f[3]+f[4]+f[5])/3,255],4*(j*n+i))
 }
 c.putImageData(image,0,0)
});
cloudTile.colorSpace=T.NoColorSpace;cloudTile.wrapS=cloudTile.wrapT=T.RepeatWrapping;
find('FX_Outpouring').visible=false;find('FX_Burning_air').visible=false;
const sunlight={clock:{value:0},strength:{value:0},mist:{value:cloudTile},eyeDir:{value:V()},shockPower:{value:0},surge:{value:0},advance:{value:0}};
// Project each line of sight through a luminous volume in object space.
// Sampling on the ray's closest plane means the rear, the curved returns
// and the spill onto the sill are continuous even from above.
const mouth=find('Sill_reflection');
sunlight.mountZ={value:0};
function internalLight(lower){
 return new T.ShaderMaterial({
 uniforms:sunlight,defines:{LOWER:lower?1:0},transparent:lower,depthWrite:!lower,
 vertexShader:`
 uniform float mountZ;
 varying vec3 origin;
 varying vec2 coords;
 void main(){
   coords=uv;
   origin=position;
   #if LOWER
    origin.z+=mountZ;
   #endif
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`
 uniform float strength,clock,shockPower;
 uniform vec3 eyeDir;
 uniform sampler2D mist;
 varying vec3 origin;
 varying vec2 coords;
 void main(){
   vec3 d=normalize(eyeDir);
   vec3 center=vec3(.044*sin(2.1*clock),-.032+.082*sin(1.83*clock),.231);
   vec3 p=origin-center;
   vec3 S=vec3(1.50,.824,1.18);
   vec3 ray=normalize(d*S);
   vec3 foot=p*S-ray*dot(p*S,ray);
   float t=clock;
   float energy=0.;
   float faceGlow=0.;
   for(int j=0;j<17;j++){
     float q=(float(j)-8.)*.146;
     vec3 v=foot+q*ray;
     float r=dot(v,v);
     vec3 l=v*vec3(.36,.31,.29);
     l.y-=.075*t;l.z-=.173*t;
     vec2 h=texture2D(mist,l.xy+vec2(.54,-.23)*l.z).rg;
     float a=texture2D(mist,l.yz+vec2(-.29,.54)*l.x+h.x*.123).r;
     vec2 uv=l.xy*1.59+vec2(.2,.51)*l.z+vec2(h.x-.5,a-.5)*.33;
     float wisps=texture2D(mist,uv).r;
     float hot=smoothstep(.27,.765,.42*a+.27*h.x+.31*wisps);
     float value=exp(-2.28*r)*(.34+1.84*hot);
     energy+=.118*value;
     faceGlow+=.103*smoothstep(.51,.87,hot)*exp(-1.1*r)*smoothstep(-.3,.52,q);
   }
   float depth=length(foot);
   vec3 wisp=foot*vec3(.51,.438,.49);
   vec2 cloudUV=wisp.xy+vec2(-.29,.56)*wisp.z+vec2(.07,-.18)*t;
   vec2 curl=texture2D(mist,cloudUV+.071*t).rg-.5;
   float frontMist=texture2D(mist,cloudUV*1.33+.39*curl).r;
   float heat=energy+faceGlow*.89+shockPower*.57+.39*(frontMist-.48)+.11*curl.y;
   vec3 col=mix(vec3(1.,.403,.075),vec3(1.,.716,.219),smoothstep(-.042,.245,heat));
   col=mix(col,vec3(1.,.934,.59),smoothstep(.168,.53,heat));
   col=mix(col,vec3(1.,1.,.99),smoothstep(.405,.89,heat));
   float alpha=1.;
   #if LOWER
    vec2 w=texture2D(mist,origin.xz*vec2(.6,.54)+vec2(-.037,.15)*t).rg-.5;
    float cut=coords.y+.068*w.x+.014*w.y;
    alpha=1.-smoothstep(.696,1.014,cut);
    col=mix(col,vec3(1.,.734,.319),smoothstep(.52,.99,cut)*.33);
   #endif
   gl_FragColor=vec4(col,alpha);
 }`
 })
}
const veilMaterial=internalLight(false);
const spillMaterial=internalLight(true);
mouth.traverse(o=>{if(o.isMesh){o.material=spillMaterial;o.castShadow=false;o.receiveShadow=false;o.renderOrder=-2}});

// Orthographic rays integrated in gate space. The density front travels
// beyond the moving leaves, expands, then thins to a stream of golden dust.
const vapour=new T.Mesh(new T.BoxGeometry(6.8,5.6,5.65).translate(0,-.12,3.01),new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:sunlight,
 vertexShader:`varying vec3 start;void main(){start=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 varying vec3 start;
 uniform vec3 eyeDir;
 uniform float clock,strength,surge,advance,shockPower;
 uniform sampler2D mist;
 void main(){
  vec3 di=1./(eyeDir+vec3(.000001));
  vec3 farT=(start+vec3(0.,.12,-3.01))*di+abs(di)*vec3(3.4,2.8,2.825);
  float spacing=min(farT.x,min(farT.y,farT.z))/28.;
  float t=clock;
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
  vec3 amount=vec3(0.);
  for(int i=0;i<28;i++){
   vec3 p=start-eyeDir*((float(i)+jitter)*spacing);
   float z=p.z-.185;
   float flare=max(0.,z-.45);
   vec2 uv=vec2(p.x,p.y+.22*z)/vec2(.48+.419*flare,.89+.274*flare);
   float R=dot(uv,uv);
   if(R>2.55)continue;
   float rad=length(vec3(p.xy, .69*z));
   float wave=exp(-pow(abs(rad-advance)*2.26,2.))*surge;
   float haze=texture2D(mist,uv*.247+vec2(.067*t,.15*z-.31*t)).r;
   float ray=texture2D(mist,uv*.254+.086*haze+vec2(.019*t,.046*t)).r;
   float density=exp(-1.65*R)*(.12+2.7*ray*ray)*(.14+1.65*haze*haze);
   float fall=exp(-.85*z)*strength;
   float L=density*(.36*fall+surge*1.95*exp(-.54*z)+wave*2.8)+wave*.47*smoothstep(.23,.68,haze);
   L*=smoothstep(.0,.24,z)*(1.-smoothstep(3.68,5.44,z))*(1.-smoothstep(1.12,2.5,R));
   amount+=spacing*L*mix(vec3(1.,.39,.068),vec3(1.,.87,.5),min(density*.8+.26*wave,1.));
  }
  gl_FragColor=vec4(1.-exp(-amount),1.);
 }`
}));
shrine.add(vapour);
const releaseGlow=glow(0xffdb87);releaseGlow.material.depthTest=false;releaseGlow.renderOrder=10;
const rush=point(0xffb74f,6.4);
const flakes=new T.BufferGeometry(),streakPoints=[],streakUV=[],streakIndices=[];
const flashSeeds=Array.from({length:168},(_,i)=>[...motes[i],motes[(i+79)%225][2]]);
for(let j=0;j<flashSeeds.length;j++){
 let b=j*4;streakPoints.push(...Array(12).fill(0));streakUV.push(0,0,1,0,0,1,1,1);streakIndices.push(b,b+1,b+2,b+1,b+3,b+2);
}
const particles=new T.BufferAttribute(new Float32Array(streakPoints),3);
flakes.setAttribute('position',particles);flakes.setAttribute('uv',new T.Float32BufferAttribute(streakUV,2));flakes.setIndex(streakIndices);
const sparks=new T.Mesh(flakes,new T.MeshBasicMaterial({map:soft,color:0xffda84,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,transparent:true,fog:false}));
sparks.frustumCulled=false;sparks.material.forceSinglePass=true;shrine.add(sparks);
function releaseFX(clock,open,front){
 let a=(idx===1||idx===7)&&!manual?clock-.578:idx===6?clock-1.523:idx===3?clock-1.365:99;
 let intensity=idx===3?.46:idx===6?.89:1;
 let hit=sm(a/.123)*(1-sm((a-.132)/.342))*intensity;
 let push=sm(a/.159)*(1-sm((a-.204)/.712))*intensity;
 let second=idx===7?clock-1.64:idx===2?clock:99;
 for(let [when,scale] of [[.71,.55],[1.724,.34],[2.285,.23]]){
  let age=second-when, thrust=scale*sm(age/.132)*sm((.432-age)/.3);
  hit+=thrust*.71;push+=thrust*.47
 }
 let travel=4.84*(1-Math.exp(-3.65*max(0,a)));
 let D=cam.getWorldDirection(V()).negate().applyQuaternion(shrine.getWorldQuaternion(new T.Quaternion()).invert());
 sunlight.mountZ.value=mouth.position.z;sunlight.eyeDir.value.copy(D);sunlight.shockPower.value=hit;sunlight.surge.value=push;sunlight.advance.value=travel;
 vapour.visible=open>.03&&front>.03;
 releaseGlow.position.copy(shrine.localToWorld(V(0,0,.95)));releaseGlow.scale.set(3.9+travel,4.33+travel*.33,1);releaseGlow.material.opacity=.43*front*hit;
 rush.position.copy(shrine.localToWorld(V(0,-.22*travel,.49+travel*.72)));rush.intensity=push*7+hit*4;
 sparks.visible=a>0&&a<1.26;
 if(!sparks.visible)return;
 sparks.material.opacity=(1-sm((a-.395)/.825))*intensity;
 const side=V(1,0,0).applyQuaternion(cam.quaternion).applyQuaternion(shrine.getWorldQuaternion(new T.Quaternion()).invert());
 for(let j=0;j<flashSeeds.length;j++){
   let [u,v,w,h]=flashSeeds[j],age=max(0,a-.189*w),d=(1-Math.exp(-3.84*age))*(.55+.74*v),theta=6.283*u;
   let origin=V(.36*cos(theta),.75*sin(theta),.39);
   let velocity=V(2.39*cos(theta)*h,2.27*sin(theta)*h-.46,2.34+w*2.24);
   let point=origin.addScaledVector(velocity,d);point.y-=1.84*age*age;
   let dir=velocity.clone().multiplyScalar(.132*(1-d/(.55+.74*v))+.01);dir.y-=age*.048;
   let thick=(.011+.045*v*v)*sm(age/.042)*sm((point.y+1.88)/.33);
   let width=V().crossVectors(D,dir).normalize().multiplyScalar(thick);
   let offset=side.clone().multiplyScalar(thick*.32);
   for(let i=0;i<4;i++){
    let p=point.clone().addScaledVector(dir,i%2?1:-1).addScaledVector(width,i>=2?1:-1).addScaledVector(offset,i%2?1:-1);
    particles.setXYZ(j*4+i,p.x,p.y,p.z)
   }
 }
 particles.needsUpdate=true
}

const sunFace=find('Threshold');
sunFace.traverse(o=>{if(o.isMesh){o.material=veilMaterial;o.castShadow=false;o.receiveShadow=false}});
find('Golden_haze').visible=false;find('Sanctuary_glow').visible=false;
const fadeCracks=leaves.map(leaf=>{let mat;leaf.traverse(o=>{if(o.isMesh&&o.material.name.endsWith('light under oak'))mat=o.material});return mat});
for(let o of [bloom,aura,radianceHalo]){
 o.material.depthTest=false;o.renderOrder=8
}
const leafFinish=leaves.map(o=>{
 let m;
 o.traverse(part=>{if(part.isMesh&&part.material.name==='Votive oak'){
  m=part.material=part.material.clone()
 }});
 return m
});
// Interleaved sheets of forward-scattered light, softly feathered along each edge.
const rays=[];
const airTex=map(256,(c,n)=>{
 let img=c.createImageData(n,n);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  let a=i/n,x=(j/n-.5)*2,k=(j*n+i)*4;
  let v=sm((1-abs(x))/.54)*(.48+.52*Math.exp(-14*x*x))*(.76+.14*cos(39*x)+.1*cos(73*x+.8*a));
  let fade=sm(a/.061)*(1-sm((a-.062)/.91))*Math.exp(-1.34*a);
  img.data.set([255,227-65*a,142-70*a,255*fade*v],k)
 }
 c.putImageData(img,0,0)
});
for(let j=0;j<17;j++){
 let g=new T.BufferGeometry(),xs=[],us=[],idx=[];
 let tilt=j/16,baseX=.312*Math.sin(22.522*j),baseY=1.-1.92*tilt,off=(j%5)*.033;
 let length=2.17+1.11*(.5+.5*Math.sin(27.36*j));
 for(let i=0;i<=16;i++){
  let q=i/16,spread=.13+off+.369*q,a=2*i;
  for(let s of [-1,1]){
   xs.push(baseX*(1+q*1.56)+spread*s,baseY-(baseY*.65+1.38+off)*q+s*spread*(.41+.77*cos(4*j)),.326+q*length);
   us.push(q,s>0?1:0)
  }
  if(i)idx.push(a-2,a-1,a,a,a-1,a+1)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(xs,3));g.setAttribute('uv',new T.Float32BufferAttribute(us,2));g.setIndex(idx);
 let o=new T.Mesh(g,new T.MeshBasicMaterial({map:airTex,transparent:true,depthWrite:false,fog:false,side:T.DoubleSide,blending:T.AdditiveBlending}));
 o.material.forceSinglePass=true;rays.push(o);shrine.add(o)
}
function diffuse(lightTime,open,front,w,e){
 for(let [i,o]of rays.entries()){
  o.visible=open>.04&&front>.01;
  o.position.y=.054*sin(lightTime*1.4+i*5.8);
  o.position.x=.032*sin(lightTime*1.8+i*1.5);
  o.material.opacity=front*sm((open-.15)/.85)*(.128+.058*sin(lightTime*2+i*1.2))*(.31+.69*sm((1-shrine.getWorldDirection(V()).dot(cam.getWorldDirection(V()).negate()) )/.24))
 }
 for(let [j,m]of leafFinish.entries())if(m)m.emissiveIntensity=1-.94*(j?e:w)
}

flare.color.setHex(0xffb963);
const stairLight=point(0xff942f,2.1);
const spillTex=map(512,(c,n)=>{
 let p=c.createImageData(n,n);
 for(let i=0;i<n*n;i++){
 let v=Math.floor(i/n)/n,u=(i%n)/n,x=(u-.5)/(.18+.37*v),h=sm(v*9)*Math.pow(1-v,1.7),a=sm((1-abs(x))*(6-4*v)),r=1+.034*cos(51*x)+.042*sin(22*x)+.032*rand();
 p.data.set([255,186-75*v,89-45*v,Math.round(230*a*h*r)],i*4)}
 c.putImageData(p,0,0)
});
const spill=floor(new T.PlaneGeometry(4.05,4.95),new T.MeshBasicMaterial({map:spillTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}),.001);
const seal=find('Latch_light'),glints=[glow(0xffaf48),glow(0xffd773),glow(0xff9823)],shaftGlow=glow(0xffb845);
const glintTex=map(512,(c,n)=>{
 let pixels=c.createImageData(n,n);
 for(let j=0;j<n*n;j++){
  let z=Math.floor(j/n)/n,x=(j%n)/n-.5,u=x/(.046+z*.39),r=Math.abs(u);
  let l=Math.exp(-r*6)+.46*Math.exp(-r*2)+.22*Math.exp(-r*10)*cos(62*u)+.13*Math.exp(-r*3)*cos(25*u);
  pixels.data.set([255,185+55*(1-z),80+65*(1-z),cl(l*sm((1-r)*2)*sm(z*11)*(1-z)**1.41)*255],j*4)
 }
 c.putImageData(pixels,0,0)
});
const leakFloor=floor(new T.PlaneGeometry(2.48,4.8),new T.MeshBasicMaterial({map:glintTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}),.006);
// Soft, tapering streaks. Each starts at the latch, and fans forward.
const shafts=[];
for(let i=0;i<10;i++){
 let L=.69+.99*(.5+.5*cos(i*4.57)),R=.064+.077*(.5+.5*sin(i*6.74));
 let g=new T.BufferGeometry(),a=(i%2?1:-1)*(.16+.29*Math.abs(cos(i*7.67)));
 g.setAttribute('position',new T.Float32BufferAttribute([0,-.013,0,0,.013,0,L*a,R,L,L*a,-R,L],3));
 g.setAttribute('uv',new T.Float32BufferAttribute([.5,0,.5,1,1,1,1,0],2));g.setIndex([0,1,2,2,3,0]);
 let o=new T.Mesh(g,new T.MeshBasicMaterial({map:soft,transparent:true,blending:T.AdditiveBlending,color:0xffbf59,side:T.DoubleSide,depthWrite:false,fog:false}));
 o.material.forceSinglePass=true;o.position.set(0,-1.046+i*.211+.114*sin(i*15.1),.625);o.rotation.x=.14-.13*o.position.y;shrine.add(o);shafts.push(o);
}
const goldDust=new T.BufferGeometry(),gp=new Float32Array(84*3);goldDust.setAttribute('position',new T.BufferAttribute(gp,3));
const fireflies=new T.Points(goldDust,new T.PointsMaterial({color:0xffda7a,transparent:true,size:5.6,map:soft,blending:T.AdditiveBlending,depthWrite:false,fog:false}));fireflies.frustumCulled=false;shrine.add(fireflies);
// Trace the actual projected tip over time, so seeking or reversing keeps the trail in phase.
const hotLine=[],ghosts=[],strikeGeom=new T.BufferGeometry(),sparks3=new Float32Array(240*6),sparkRGB=new Float32Array(240*6);
strikeGeom.setAttribute('position',new T.BufferAttribute(sparks3,3));strikeGeom.setAttribute('color',new T.BufferAttribute(sparkRGB,3));
const flights=new T.LineSegments(strikeGeom,new T.LineBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));
flights.frustumCulled=false;scene.add(flights);
const ash=Array.from({length:240},()=>[rand(),rand(),rand(),rand()]);
const burnTrack=file.animations[6].tracks.filter(o=>o.name.startsWith('FX_Judgement.')).map(o=>[o.name.split('.')[1],o.createInterpolant()]);
function trace(q){
 let v=V(),r=new T.Quaternion();
 for(let [k,it] of burnTrack)if(k==='position')v.fromArray(it.evaluate(q));else if(k==='quaternion')r.fromArray(it.evaluate(q));
 let f=V(0,0,1).applyQuaternion(r);return v.addScaledVector(f,(.06-v.y)/f.y)
}
for(let j=0;j<64;j++){
 let q=1.81+j*1.24/63,P=trace(q),v=glow(0xff6e13),line=glow(0xffd068);v.position.copy(P);line.position.copy(P);
 hotLine.push({q,v,line})
}
for(let i=0;i<14;i++)ghosts.push(glow(0xffa435));
const tear=glow(0xfff0c1),shock=glow(0xffc264);
function lightFX(t,active,hit,p,live){
 let q=active?t:-1;
 for(let {q:start,v,line} of hotLine){
  let age=q-start,h=sm(age/.04)*sm(1-age/1.13);
  v.visible=line.visible=h>.001;
  v.material.opacity=.52*h;v.scale.setScalar(.64+.42*h);
  line.material.opacity=h*h*.89;line.scale.set(.35,.14+.37*h*h,1)
 }
 flights.visible=q>1.75&&q<3.88;
 if(flights.visible)for(let [j,[a,b,c,d]] of ash.entries()){
  let age=q-1.78-a*1.31,len=.25+.48*b,k=age/len,l=sm((1-k)*2)*sm(k*16);
  let pos=trace(1.81+a*1.24);
  for(let r=0;r<2;r++){
   let u=k*(r?.89:1),x=pos.x+(b-.33)*u*1.34,y=.074+4*u*(1-u)*(.08+c*c*1.25),z=pos.z+(d-.46)*u*1.68;
   sparks3.set([x,y,z],j*6+3*r);sparkRGB.set([1,.21+.67*c,.03+.27*c].map(v=>v*l*(r?.14:1)),j*6+3*r)
  }
 }
 strikeGeom.attributes.position.needsUpdate=true;strikeGeom.attributes.color.needsUpdate=true;
 beam.rotation.z=.135*sin(q*17)+.07*sin(q*28);let fire=sm((q-1.71)/.15)*sm((3.21-q)/.15);
 for(let [i,o] of ghosts.entries()){
  let f=(i+1)/15;
  o.visible=fire>.001;if(!o.visible)continue;
  o.position.copy(p).lerp(trace(q-.125*f),f);o.position.y+=.18*sin(f*6.3+q*3);
  o.scale.setScalar(1.9-.61*f+.18*sin(39*t+i));o.material.opacity=fire*.225
 }
 tear.position.copy(hit);tear.scale.set(2.17,.34,1);tear.material.opacity=live;
 shock.position.copy(p);let h=sm((q-1.55)/.21)*sm((2.12-q)/.36);
 shock.material.opacity=h*.94;shock.scale.set(7.83*h,3.49*h,1)
}

function effects(){
 let a=attack(),isLight=idx===6,isPull=idx===3,kick=idx===4||idx===5,p=focus.getWorldPosition(V()),blaze=focus.scale.x,live=isLight?beam.scale.x:0,hit=beam.localToWorld(V(0,0,7.46)),flash=isPull?sm((t-2.29)/.095)*sm((2.66-t)/.28):kick?sm((t-.9)/.22)*sm((1.33-t)/.21):0;
 let lightTime=t+afterglow,[w,e]=leaves.map(o=>sm(abs(o.quaternion.y)/.65)),open=(w+e)/2,brightness=open*(.99+.016*sin(lightTime*2.4)),facing=shrine.getWorldDirection(V()),angle=Math.atan2(facing.x,facing.z),lean=(e-w)*.46;
 let pulse=seal.scale.x,front=sm((facing.dot(cam.position.clone().sub(p).normalize())+.035)/.39),force=pulse*front;

 sunlight.clock.value=lightTime;sunlight.strength.value=open;diffuse(lightTime,open,front,w,e);
 for(let [j,mat] of fadeCracks.entries())if(mat)mat.opacity=1-.88*sm((abs(leaves[j].quaternion.y)-.11)/.52);
 releaseFX(lightTime,open,front);
 let warmth=.35+.49*pulse;
 shaftGlow.position.copy(shrine.localToWorld(V(0,.012,.74)));shaftGlow.scale.set(.86+.23*pulse,3.65,1);shaftGlow.material.opacity=force*.44;
 for(let j=0;j<3;j++){
  let o=glints[j],s=.79+.28*sin(lightTime*4.9+j*2.6);
  o.position.copy(shrine.localToWorld(V(0,j*.94-.96+.052*sin(lightTime*3+j),.719)));
  o.scale.set((.9+.275*j)*s,.35+.23*s,1);o.material.opacity=force*.47*s
 }
 for(let [j,o]of shafts.entries()){
  let v=.5+.5*sin(2.6*lightTime+j*2.19);
  o.material.opacity=force*(.14+.29*v);o.scale.set(.92+.24*v,.91+.43*v,.74+.31*v+.15*force)
 }
 radianceHalo.position.copy(shrine.localToWorld(V(0,.02,.63)));radianceHalo.scale.set(3.83,5.19,1);radianceHalo.material.opacity=brightness*.135*front; radianceHalo.material.depthTest=false; radianceHalo.renderOrder=8; aura.position.copy(shrine.localToWorld(V(0,.04,.67)));aura.material.opacity=(brightness*.143+blaze*.17+.19*force)*front;aura.scale.set(3.12+blaze,3.83+blaze,1);
 bloom.position.copy(shrine.localToWorld(V(0,.12,.92)));bloom.material.opacity=(.069*open+.18*blaze*open+.069*force)*front;bloom.scale.set(3.76,3.83,1);
 flare.position.copy(shrine.localToWorld(V(0,.11,.615)));flare.intensity=brightness*3.79+blaze*open*2.66+flash*1.46+.285*pulse;
 stairLight.position.copy(shrine.localToWorld(V(0,-.78,.475)));stairLight.intensity=1.17*brightness+.42*blaze*open+.14*pulse;
 spill.rotation.set(-PI/2,angle,0,'YXZ');spill.position.set(p.x+2.7*sin(angle)+lean*cos(angle),.001,p.z+2.7*cos(angle)-lean*sin(angle));spill.scale.x=.45+.67*open+sunlight.surge.value*.82;spill.material.opacity=.19*warmth+brightness*(.72+.04*blaze)+sunlight.surge.value*.68;
 leakFloor.rotation.copy(spill.rotation);leakFloor.position.copy(spill.position);leakFloor.position.y=.005;leakFloor.scale.x=.79+.38*pulse;leakFloor.material.opacity=.82*pulse+.46*open;
 fireflies.material.opacity=.82+.18*open;
 for(let j=0;j<84;j++){
  let [u,v,h]=motes[j],k=(v+lightTime*(.08+.1*u))%1;
  gp.set([(u-.5)*(.13+1.33*open+h*h*.97)+.096*sin(7*k+h*18),-1.23+2.55*k,.71-.38*open+1.25*h*h+.165*sin(3*k+u*11)],3*j)
 }goldDust.attributes.position.needsUpdate=true;
 spark.position.copy(hit);spark.scale.setScalar(1.7);spark.material.opacity=live;impact.position.copy(hit);impact.position.y+=.43;impact.intensity=live*10;
 tells.forEach((o,i)=>{o.visible=$('tells').checked&&i===idx-3&&t<a.active[1]+.16;o.material.opacity=o.visible?sm(t/.2)*(.88+.12*sin(t*13))*sm((a.active[1]+.16-t)/.16):0});
 lightFX(t,isLight,hit,p,live);streak.visible=false;
 for(let j=0;j<motes.length;j++){let [u,v,w]=motes[j],x,y,z;
 if(j<100){x=u*13-6.5+.106*sin(t+u*7);z=w*12-5;y=(v*5+t*(.069+w*.15))%5}
 else if(isLight&&live>.04){let k=((t*2.9+v)%1)*live;x=hit.x+(u-.5)*k*1.32;y=.05+k*(2.1-1.81*k)*w;z=hit.z+(.5-w)*k}
 else if(isPull&&t>1.25&&t<2.32){let k=(t-1.25-v*.51)/.56;if(k<0||k>1){y=-6;x=z=0}else{x=p.x+(1-k)*.84*sin(k*6.2+w*6.28);y=p.y*k+u*2.4*(1-k);z=5.18*(1-k)+p.z*k}}
 else if(flash>.03){let k=cl((t-(kick?1.04:2.35))/.35);x=(kick?(idx===4?-1:1)*.68:.044)+(u-.5)*k*2;y=1.28+w*1.3-k*k;z=.55+(kick?.9:0)+k*v*1.33}
 else{x=z=0;y=-6}
 P.set([x,y,z],j*3)
 }embers.attributes.position.needsUpdate=true
}




let idx=1,t=0,duration=1,playing=true,speed=1,loop=true,mode='auto',yaw=.18,el=.21,zoom=1,dist=5.85,center=V(),span=4.5,manual=false,last=0;
function attack(){return combat.attacks[idx===6?2:idx===3?0:1]}
const rest=new Map(),clips=file.animations.map(c=>({duration:c.duration,tracks:c.tracks.map(track=>{
 let [n,k]=track.name.split('.'),prop=find(n)[k];if(!rest.has(prop))rest.set(prop,prop.toArray());return [prop,track.createInterpolant()]})}));
function evaluate(){for(let [p,i]of clips[idx].tracks)p.fromArray(i.evaluate(t))}
function resetPose(){for(let [p,val] of rest)p.fromArray(val)}
function resize(){let w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);let a=w/h,H=max(dist,span/a)*zoom;cam.top=H/2;cam.bottom=-H/2;cam.left=-H*a/2;cam.right=H*a/2;cam.updateProjectionMatrix();cam.position.set(sin(yaw)*cos(el),sin(el),cos(yaw)*cos(el)).multiplyScalar(13).add(center);cam.lookAt(center)}
function view(v){mode=v;zoom=1;let iso=v==='iso'||(v==='auto'&&idx>=3&&idx<=6);yaw=iso?.64:.099;el=iso?.635:.196;let far=idx===6,mid=idx===3;center.set(0,1.84,.22);dist=5.83;span=4.42;
 if(iso){center.set(0,far?1.27:mid?1.33:1.68,far?2.68:mid?1.91:.65);dist=far?10.5:mid?8.92:6.84;span=far?10.15:mid?7.36:6.1}
 else if([1,2,3,6,7].includes(idx)){span=6.48;if(idx===7&&v==='auto'){yaw=.27;el=.326;dist=5.41;center.set(.04,1.905,.22)}}
 for(let id of ['auto','detail','iso'])$(id).classList.toggle('on',v===id);resize()}
for(let v of ['auto','detail','iso'])$(v).onclick=()=>view(v);
new ResizeObserver(resize).observe(canvas);
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);canvas.p=[e.clientX,e.clientY]};
canvas.onpointermove=e=>{if(!canvas.hasPointerCapture(e.pointerId))return;yaw-=(e.clientX-canvas.p[0])*.008;el=min(1.5,max(.03,el+(e.clientY-canvas.p[1])*.008));canvas.p=[e.clientX,e.clientY];resize()};
canvas.onwheel=e=>{e.preventDefault();zoom=min(2.3,max(.26,zoom*Math.exp(.001*e.deltaY)));resize()};
let names=['Idle','Open','Close','Admit One','Hinge Kick','Hinge Kick','Last Light','Struggle'];
let afterglow=0;
function press(flag){afterglow=0;playing=flag;last=performance.now();$('play').textContent=flag?'Pause':'Play'}
function select(i,run=true){
 idx=i;t=0;afterglow=0;manual=false;duration=clips[i].duration;resetPose();evaluate();press(run);let a=attack(),kick=i===4||i===5;
 $('title').textContent=names[idx];$('tag').textContent=idx<3?'Mechanism':kick?(i===4?'Left hinge':'Right hinge'):'Attack 0'+(idx===3?1:3);
 $('swap').hidden=!kick;$('swap').textContent=i===4?'Use right':'Use left';
 $('kind').textContent=i>=3?a.kind:'Gate mechanism';
 $('desc').textContent=i>=3?a.tell+' '+a.action:['Something presses against the doors. He grips both bars, braces his elbows and shoves back with each surge.','The bars slip from his fingers. A burst of white-gold light throws his arms back.','He reaches for the bars, catches both doors and slams them shut. Light still burns through the cracks.'][i];
 $('dodge').innerHTML=i>=3?'<b>Counter &nbsp;</b>'+a.counter:'Select an attack to preview its timing and ground markings.';
 let phases=i>=3?[['Windup',a.active[0]],['Hit',a.active[1]-a.active[0]],['Recovery',a.duration-a.active[1]]]:[[names[i],duration]];
 if(i===2||i===7){
  $('tag').textContent='Mechanism';$('kind').textContent=i===7?'Full cycle':'Closing';
  $('desc').textContent='He catches the left bar. The light tears his other hand loose. He reaches again and braces both arms for the final shove.';
  $('dodge').textContent='Drag the playhead to inspect the grip, or slow the motion with the speed control.';
  phases=i===7?[['Burst',1.64],['Reach',1.47],['Pull',1.36],['Seal',1.33]]:[['Reach',1.47],['Pull',1.36],['Seal',.49]];
 }
 let end=0;select.stops=phases.map(([,d])=>end+=d);
 $('phase').innerHTML=phases.map(([label,d])=>'<span style="width:'+d/duration*100+'%">'+label+' '+d.toFixed(2)+'s</span>').join('');
 for(let btn of document.querySelectorAll('[data-i]'))btn.classList.toggle('on',Number(btn.dataset.i)===(i===5?4:i));
 $('time').disabled=false;$('loop').disabled=i===1||i===2;$('loop').title=$('loop').disabled?'Close returns to Idle. Open holds its pose.':'Repeat the current clip';$('loop').classList.toggle('on',loop&&i!==1&&i!==2);
 if(mode==='auto'||mode==='iso')view(mode);else{span=[1,2,3,6,7].includes(idx)?6.48:4.42;resize()}draw()
}
function draw(){
 if(!manual)evaluate();root.updateMatrixWorld(true);effects();
 for(let j=0;j<2;j++){let angle=Math.round(abs(2*Math.atan2(leaves[j].quaternion.y,leaves[j].quaternion.w)/rad));$(j?'east':'west').value=angle;$(j?'ea':'wa').textContent=angle+'°'}
 $('timer').textContent=manual?'Manual':t.toFixed(2)+' / '+duration.toFixed(2)+'s';
 $('time').value=t/duration;let phase=select.stops.findIndex(end=>t<end);
 [...$('phase').children].forEach((el,i)=>el.classList.toggle('now',i===(phase<0?select.stops.length-1:phase)));
 renderer.render(scene,cam)
}
let requested=false;function redraw(){if(requested)return;requested=true;requestAnimationFrame(()=>{requested=false;draw()})}
function tick(now){
 if(playing){t+=max(0,min(.15,(now-last)/1000))*speed;if(t>=duration){if(idx===2){select(0)}else if(loop&&idx!==1)t%=duration;else{t=duration;press(false)}}draw()}
 else if(idx===1&&t===duration&&!manual&&!document.hidden&&now-last>40){afterglow+=min(.1,(now-last)/1000);draw()}
 else if(idx===1&&t===duration&&!manual){requestAnimationFrame(tick);return}
 last=now;requestAnimationFrame(tick)
}
for(let btn of document.querySelectorAll('[data-i]'))btn.onclick=()=>select(+btn.dataset.i);
$('swap').onclick=()=>select(idx===4?5:4);
$('time').oninput=e=>{press(false);t=+e.target.value*duration;draw()};
$('play').onclick=()=>{if(manual||t>=duration){select(idx);return}press(!playing)};
$('loop').onclick=()=>{loop=!loop;$('loop').classList.toggle('on',loop)};
$('speed').onclick=()=>{speed=speed===1?.5:speed===.5?.25:1;$('speed').textContent=speed+'×'};
$('replay').onclick=()=>select(idx);
window.onkeydown=e=>{if(e.code==='Space'&&!e.repeat&&e.target.type!=='checkbox'){e.preventDefault();$('play').click()}};
for(let key of ['west','east'])$(key).oninput=()=>{
 if($('link').checked)$(key==='west'?'east':'west').value=$(key).value;
 let degrees=[+$('west').value,+$('east').value];if(!manual){select(1,false);manual=true}
 resetPose();$('title').textContent='Hinges';$('time').disabled=true;$('phase').innerHTML='<span style="width:100%">Manual control</span>';
 for(let [j,a] of degrees.entries()){let s=j?1:-1,l=leaves[j];l.rotation.set(0,s*a*rad,0);l.position.set(.044+s*(.761+.0025*sm(a*rad/.3)),.79,.202+.105*sm(a*rad/1.2))}
 for(let i=0;i<2;i++){let r=rigFor(T,i),l=leaves[i];let a=r.solve(l.position,l.quaternion,degrees[i],.45,0,0,0);for(let j=0;j<a.length;j++){let b=find(r.labels[j]);b.position.fromArray(a[j][0]);b.quaternion.fromArray(a[j][1]);b.scale.fromArray(a[j][2])}}
 find("Sill_reflection").position.z=-.49*(1-sm((max(...degrees)-9)/43));seal.scale.x=max(.0001,1-sm(max(...degrees)/46));let q=sm(max(...degrees)/77);find('Sanctuary_glow').scale.x=1+.16*q;let fog=find('Golden_haze');fog.scale.set(.49+q*.61,.88+.16*q,1);fog.position.z=.195+.183*q;draw()
};
$('tells').onchange=redraw;canvas.addEventListener('pointermove',e=>{if(!playing&&e.buttons)redraw()});canvas.addEventListener('wheel',redraw);new ResizeObserver(redraw).observe(canvas);
for(let v of ['auto','detail','iso'])$(v).addEventListener('click',redraw);
$('status').hidden=true;select(7);requestAnimationFrame(tick);
window.study={select,view,angle(a,b,h,y){yaw=a;el=b;dist=h;span=h;center.set(0,y,.22);resize()},seek(q){press(false);t=min(q,duration);afterglow=max(0,q-duration);draw()},root,clips}
})().catch(e=>{document.getElementById('status').textContent=e.message;console.error(e);throw e})
