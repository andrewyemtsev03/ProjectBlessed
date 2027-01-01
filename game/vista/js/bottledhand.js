// The Bottled Hand: a giant's severed hand that runs on its fingers, with a living eye in a bottle of green fluid where the arm should be. Only its body lives here, no rules of the fight.
//   const h = await createBottledHand(ctx);  h.root.position.set(x, y, z);  h.root.rotation.y = a;  every frame: h.lookAt(point);  h.update(dt)
// Nothing here is a recording. As in the painted game (js/hand.js on origin/feature/enemies-polish) every nail is given a place to stand and the joints find their way to it; palm, bottle, fluid
// and eye hang on springs. play(name) says what it is doing, and the painted game's own numbers do the rest. Units are metres, it faces +Z.
/* ctx, everything optional:
   assets    the Vista's Assets (assets.js): it gets the Vista's surfaces and its own drawing of glass and fluid (bottledhand-gl.js). Without it: plain three.js materials, which any renderer of three can draw
   loader    a GLTFLoader, when there are no assets.   url / gltf   another file, or one that is loaded already
   ground    (x, z) => height in metres or null: nails, falling body, eye and shards find the steps and stones. Without it the ground is flat at root.position.y
   push      (point, radius): moves a point (x, z) out of walls, for the dying body and the eye that rolls out
   material  (glTF material) => material: your own surfaces
   light     true: puts a real THREE.PointLight into the bottle. For plain three.js scenes; in the Vista use lamp (below)
   In the Vista: put h.lamp into place.lights before the World is made (the green light of the bottle), and call h.enter(world) once afterwards. */
import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Qn=()=>new THREE.Quaternion(),M4=()=>new THREE.Matrix4(),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ease=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k/* off the ground: it stretches first and is gone after */,spring=x=>x<.36?x*x/.72/.82:(x-.18)/.82,UP=V(0,1,0),FWD=V(0,0,1),TAU=Math.PI*2,R=Math.random;
const BIG=1.12,REST=.475*BIG,SOLE=.012,EU=new THREE.Euler(0,0,0,'YXZ');

/* Every move with its length and the moments a fight needs, to the painted game's clock (HAND in js/hand.js). Times are seconds at speed 1.
   first tap .9 s; the quick second one of its rage is play('taps',{speed:.9/.5}); below half health everything in the taps goes 1/.84 as fast */
const tap=n=>(n-.02)/5.15*.9,E=(t,name,o)=>({t,name,...o});
export const CLIPS={
 sleep:{duration:TAU/1.4,loop:true,events:[]},
 wake:{duration:.75,loop:false,events:[E(.12,'eye_opens'),E(.35,'stands_up')]},
 idle:{duration:6,loop:true,events:[]},
 scuttle:{duration:1.2,loop:true,speed:6.6,burst:[.28,.58],rest:[.12,.36],events:[]},// and foot_down {finger} whenever a nail lands
 taps:{duration:.9,loop:false,quick:.5,rage:.84,events:[1,2,3,4,5].map(n=>E(tap(n),'tap',{n,finger:n-1}))},
 shut:{duration:.14,loop:false,events:[E(0,'eye_shuts')]},
 leap:{duration:.34,loop:false,reach:6.8,catches:1,events:[E(0,'launches'),E(.34,'lands')]},
 grab:{duration:.62,loop:false,behind:.72,events:[E(0,'grabs'),E(.107,'squeezes'),E(.2604,'pulls'),E(.417,'squeezes')]},
 carry:{duration:.62,loop:true,behind:.72,events:[E(.107,'squeezes'),E(.417,'squeezes')]},
 throw:{duration:.4043,loop:false,travel:-7,events:[E(0,'releases'),E(.4043,'lands')]},
 stuck:{duration:1.1,loop:false,soft:1.5,events:[E(0,'stuck_begins'),E(.418,'tugs'),E(.814,'tugs'),E(1.1,'stuck_ends')]},
 recover:{duration:.25,loop:false,events:[]},
 hit:{duration:.35,loop:false,events:[]},
 stagger:{duration:.9,loop:false,events:[E(0,'staggers')]},
 die:{duration:4.2,loop:false,fade:[2,1.4],events:[E(0,'dies')]}};// then, when they happen: bottle_breaks, body_lands, curls (from there 2 s, then setGone over 1.4 s)

// ---- the file, read once ------------------------------------------------------------------------------------------------------------------------------------------
const files=new Map();
async function load(ctx){if(ctx.gltf)return ctx.gltf;const url=ctx.url||new URL('../assets/hand/hand.glb',import.meta.url).href,a=ctx.assets;if(a)return a.once('g'+url,()=>a.g.loadAsync(url).then(g=>a.fit?a.fit(g):g));
 if(!files.has(url))files.set(url,(async()=>{const l=ctx.loader||new(await import('../lib/addons/loaders/GLTFLoader.js')).GLTFLoader();return l.loadAsync(url)})());return files.get(url)}

export async function createBottledHand(ctx={}){const g=await load(ctx);let make=ctx.material,gl=null;if(!make){if(ctx.assets){gl=await import('./bottledhand-gl.js');make=await gl.surfaces(ctx)}else make=plain}return new BottledHand(g,make,gl,ctx)}

// plain three.js: the file's own materials. Glass only adds what it mirrors to what stands behind it, which every renderer can do; the fluid is the file's transmission material
function plain(mat){const m=mat.clone();for(const k of ['map','normalMap','roughnessMap'])if(m[k])m[k].anisotropy=16;if(mat.name==='hand_glass'){m.transmission=0;m.color.setRGB(0,0,0);m.transparent=true;m.opacity=1;m.blending=THREE.AdditiveBlending;m.depthWrite=false}if(mat.name==='hand_liquid'){m.side=THREE.FrontSide}return m}
// how far open anything of alpha test is: 0 whole, 1 gone. The Vista's surfaces keep the same number in uAlpha
const cutAt=(m,k)=>{if(m.uniforms?.uAlpha)m.uniforms.uAlpha.value=k;else m.alphaTest=k},glowOf=(m,r,g,b)=>{if(m.uniforms?.uEmit)m.uniforms.uEmit.value.set(r,g,b);else if(m.emissive){m.emissive.setRGB(r,g,b);m.emissiveIntensity=1}};

const q=Array.from({length:8},Qn),v=Array.from({length:16},()=>V()),m0=M4(),m1=M4(),m2=M4(),frame=(m,d,s)=>{const X=v[13].copy(d).normalize(),Y=v[14].copy(s);Y.addScaledVector(X,-Y.dot(X)).normalize();return m.makeBasis(X,Y,v[15].crossVectors(X,Y))};

class BottledHand{
 constructor(g,make,gl,ctx){const K=this.info=(()=>{let k;g.scene.traverse(n=>{k??=n.userData?.bottledhand});return k})();this.info={...K,clips:CLIPS};this.ground=ctx.ground||null;this.push=ctx.push||null;this.gl=gl;this.root=new THREE.Group();this.root.name='bottledhand';this.radius=K.radius;this.height=K.height;this.meshes=[];this.fns=[];
  // a skeleton of its own, so that the file can serve several of them
  let skin;const rig=[];g.scene.traverse(m=>{if(m.isSkinnedMesh)skin=m;else if(m.isMesh)rig.push(m)});const sk=skin.skeleton,own=new Map();this.J=sk.bones.map(b=>{const n=new THREE.Object3D();n.name=b.name;n.position.copy(b.position);n.quaternion.copy(b.quaternion);own.set(b,n);return n});sk.bones.forEach((b,i)=>own.get(b.parent)?.add(this.J[i]));const b=this.b=Object.fromEntries(this.J.map(n=>[n.name,n]));this.root.add(b.root);this.inv=sk.boneInverses;
  const mats=new Map(),mat=(m,own)=>{const key=m.name+own;if(!mats.has(key))mats.set(key,make(m,own));return mats.get(key)};this.mats={};
  const put=(geo,m,name,to,{own=false,cast=true}={})=>{if(!geo.attributes.uv)geo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count*2),2));const o=new THREE.Mesh(geo,mat(m,own));o.name=name;o.frustumCulled=false;o.castShadow=cast;o.receiveShadow=true;o.userData={dynamic:true,own,prev:o.material.uniforms?.uPrevModel?.value};to.add(o);this.mats[m.name]=o.material;return o};
  {const G=skin.geometry;this.bend=new Bend(G,this.inv);const h=new THREE.BufferGeometry();h.setIndex(G.index);h.setAttribute('uv',G.attributes.uv);h.setAttribute('position',this.bend.pos);h.setAttribute('normal',this.bend.nor);h.setAttribute('aPrev',this.bend.prev);h.boundingSphere=new THREE.Sphere(V(0,.6,0),2.2);this.body=put(h,skin.material,'hand_skin',this.root,{own:true});this.meshes.push(this.body)}
  const src=Object.fromEntries(rig.map(m=>[m.name,m])),geo=(n,copy)=>{const G=src[n].geometry;return copy?G.clone():G};
  this.collar=put(geo('hand_collar'),src.hand_collar.material,'hand_collar',b.Bottle);this.stump=put(geo('hand_stump'),src.hand_stump.material,'hand_stump',b.Bottle);this.crack=put(geo('hand_cracks'),src.hand_cracks.material,'hand_cracks',b.Bottle,{cast:false});this.eye=put(geo('hand_eye',true),src.hand_eye.material,'hand_eye',b.Eye);this.meshes.push(this.collar,this.stump,this.crack,this.eye);
  // glass and fluid: standard materials here. In the Vista bottledhand-gl.js draws both in one, when it enters the world
  this.pear=geo('hand_glass');const tab=K.pear,TOPY=K.tall,n=tab.length-1;this.rad=y=>{const s=y/TOPY*n;if(s<=0)return tab[0];if(s>=n)return 0;const i=s|0;return tab[i]+(tab[i+1]-tab[i])*(s-i)};this.tall=TOPY;
  if(!gl){this.fluid=put(geo('hand_liquid',true),src.hand_liquid.material,'hand_liquid',b.Bottle,{cast:true});this.fluid.renderOrder=1;this.glass=put(this.pear,src.hand_glass.material,'hand_glass',b.Bottle,{cast:false});this.glass.renderOrder=3;this.cut=new Fluid(this.fluid.geometry,this.rad,TOPY)}
  this.air=Array.from({length:16},()=>({p:V(),r:0,a:0,d:0,s:0}));if(!gl){this.bub=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,8),this.glass.material,this.air.length);this.bub.frustumCulled=false;this.bub.renderOrder=2;b.Bottle.add(this.bub)}
  // what is left when it breaks: a puddle and shards, both of the file's own materials
  this.wet=put(puddle(),src.hand_puddle.material,'hand_puddle',this.root,{cast:false});src.hand_puddle.visible=false;this.shards=new Shards(this.rad,TOPY);this.bits=put(this.shards.geo,src.hand_stump.material,'hand_shards',this.root,{own:true});this.meshes.push(this.wet,this.bits);
  // each finger as it was sculpted: where it leaves the palm, its three lengths and directions, which way it points, how the nail leans
  this.F=K.tips.map((t,i)=>{const p=[0,1,2].map(k=>b['F'+i+k].position.clone()),tip=V(...t),a=p[0].clone(),h=V(tip.x-a.x,0,tip.z-a.z).normalize(),side=V().crossVectors(h,UP),s=[p[1].clone().sub(a),p[2].clone().sub(p[1]),tip.clone().sub(p[2])];return{a,tip,h,L:s.map(x=>x.length()),fr:s.map(x=>frame(M4(),x,side).transpose()),lean:Math.atan2(s[2].y,s[2].dot(h)),b:[0,1,2].map(k=>b['F'+i+k])}});
  this.feet=this.F.map(()=>({w:V(),l:V(),a:V(),s:1,T:.1,up:0}));this.ax=V(...K.axis);
  this.sockets={grip:b.grip,bottle:b.Bottle_center,eye:b.Eye,palm:b.Palm,nails:[0,1,2,3,4].map(i=>b['nail_'+i]),chest:b.Bottle_center};this.lampOn=new THREE.Object3D();b.Bottle_center.add(this.lampOn);
  this.lamp={kind:'steady',pos:[0,-90,0],on:this.lampOn,at:[0,0,0],each:1,shadow:false,air:false,color:[.34,.52,.06],power:1.5,radius:.30,range:5.5,body:[0,0,0]};if(ctx.light){this.light=new THREE.PointLight(new THREE.Color(.65,1,.12),0,6,2);this.lampOn.add(this.light)}
  this.gain=1;this.lid=null;this.crackK=0;this.target=null;this.seen=V();this.reset()}

 reset(){this.clock=R()*9;for(const k of ['pitch','pitchV','roll','rollV','sx','sz','svx','svz','hgt','jar','spark','wince','taps','fidT','lift'])this[k]=0;this.high=1;this.pupil=.6;this.lit=.6;this.sway=V();this.swayV=V();this.off=V();this.offV=V();this.to0=this.toV=null;this.eyeAt=V();this.eyeV=V();this.vel=V();this.dir=this.ax.clone();this.look=null;this.last=null;this.fly=this.loose=this.path=this.blow=null;this.whole=true;this.belt=0;this.fid=-1;this.first=true;this.was=null;this.gone=0;this.pu=-1;this.name=null;this.setGone(0);this.show();this.wet.visible=this.bits.visible=false;for(const o of this.air)this.bubble(o,true);this.play('idle');this.fresh=true;return this}
 show(){this.stump.visible=!this.whole;for(const m of [this.fluid,this.glass,this.bub])if(m)m.visible=this.whole;if(this.drawn)this.drawn.visible=this.whole&&this.gone<1;this.crack.visible=this.whole&&this.crackK>.01;}

 // ---- what the fight calls
 /* starts a move and returns its length in seconds at this speed. at: begin that many seconds in. There is no fade: springs carry it from one move to the next.
    leap   {to: point}  it moves its own root there in a straight line, exactly while the leap lasts (the painted game's way). Without `to` you move the root, and dist says how far it goes: the arc is higher then
    grab   {victim: point}  it puts its own root .72 m behind that point, seen from where it faces. Without it, do that yourself
    throw  {travel: true}   it hops back by itself, 7 m a second. Without it, you move the root
    scuttle {inPlace: 6.6}  runs on the spot at that speed, for a viewer
    die    {dir: {x, z}, force}  the way the last blow went, and how hard (2.5) */
 play(name,{loop,speed=1,at=0,to,dist,victim,travel,inPlace,dir,force=2.5}={}){const c=CLIPS[name];if(!c)throw Error('bottledhand: no clip '+name);const was=this.name,P=this.root.position,a=this.root.rotation.y,s=Math.sin(a),k=Math.cos(a);if(this.fly&&name!=='die')this.reset();
  this.clip=c;this.name=name;this.loop=loop??c.loop;this.speed=speed;this.t=at+(this.over||0);this.over=0;this.started=at===0;this.ended=false;this.path=null;this.belt=inPlace||0;this.count=(this.count||0)+1;this.root.updateWorldMatrix(true,false);
  const flew=was==='leap'||was==='grab'||was==='carry'||was==='throw';
  if(name==='taps'){this.plant(true);this.taps=0;this.svx+=(R()-.5)*1.5}else if(name==='shut'){this.svx+=(R()-.5)*2;this.aim=(to?this.point(to,V()):this.seen.clone())}
  else if(name==='leap'){const e=to&&this.point(to,V());this.L=e?Math.hypot(e.x-P.x,e.z-P.z):dist??4;this.course=e&&this.L>.05?[(e.x-P.x)/this.L,(e.z-P.z)/this.L]:[s,k];if(e){this.aim=e;this.path={a:P.clone(),b:V(e.x,to.y??P.y,e.z),T:c.duration}}}
  else if(name==='grab'){if(victim){const p=this.point(victim,V());this.path={a:P.clone(),b:V(p.x-s*c.behind,P.y,p.z-k*c.behind),T:.07}}this.air0=this.lift;this.jar=Math.max(this.jar,.4)}
  else if(name==='throw'){if(travel)this.path={a:P.clone(),b:V(P.x-s*7*c.duration,P.y,P.z-k*7*c.duration),T:c.duration};this.swayV.x-=s*2;this.swayV.z-=k*2}
  else if(name==='stuck'){// the nails go in to the quick
   this.feet.forEach((f,i)=>{f.a.copy(f.w);f.s=0;f.T=.045;f.in=1})}
  else if(name==='recover'){this.plant(true);this.jar=Math.max(this.jar,.5)}
  else if(name==='hit')this.flinch(-s,-k,1);else if(name==='stagger'){this.flinch(-s,-k,1.7);this.jar=1.4;this.pitchV-=4}
  else if(name==='die')this.fall(dir||{x:-s,z:-k},force);
  else if(flew)this.plant(true);if(name==='sleep'&&this.fresh)this.high=.62;
  return c.duration/speed}
 onEvent(fn){this.fns.push(fn);return()=>{this.fns=this.fns.filter(f=>f!==fn)}}
 emit(name,o={}){const clip=o.clip||this.name;for(const f of this.fns)f({clip,t:this.t,...o,name})}
 // what the eye follows: a point in the world (the hero's head, not his feet), an Object3D, or null: then it wanders. During shut and leap it stares at the last place it saw
 lookAt(p){this.target=p||null}
 // 1: the pupil snaps to nothing and its light goes out. 0: held open. null: the moves decide again (as at first)
 setEyeClosed(k){this.lid=k==null?null:cl(k)}
 // the bottle's light on top of what the move asks for: 0 dark, 1 as the painted game has it, 2 twice that
 setGlow(k){this.gain=Math.max(0,k)}
 // cracks in the glass. The painted game shows (1 - health) * .9
 setCracks(k){this.crackK=cl(k);cutAt(this.crack.material,Math.max(.03,1.002-.98*this.crackK));this.show()}
 // 0 whole .. 1 crumbled away. Do this when 'curls' is 2 s old, over 1.4 s
 setGone(k){this.gone=cl(k);for(const n of ['hand_skin'])cutAt(this.mats[n],Math.max(.02,this.gone*1.02));const on=this.gone<1;this.body.visible=on;this.collar.visible=this.eye.visible=this.gone<.55;this.stump.visible=!this.whole&&this.gone<.55;}
 // a blow it does not stop for: palm, bottle, fluid and eye answer. x, z: where the blow drives it, in the world. k: how hard, 1 is a sword
 // w: what was behind it, .7 a dagger, 1 a sword, 1.5 the thorn-iron, 3 a relic. Only what one sees goes by it; jar is asked by the rules (fight-hand.js: seized) and does not
 flinch(x,z,k=1,w=1){const l=Math.hypot(x,z)||1,a=this.root.rotation.y,s=Math.sin(a),c=Math.cos(a);x/=l;z/=l;const jar=k;w=w<1?w**1.3:Math.min(2.2,w**.85);k*=w;this.jar+=jar;this.spark=Math.min(1,k);/* a third of the push at once, the rest within the next three pictures: all of it in one and the bottle leapt a hand's breadth */if(this.blow)this.shoved(this.blow,this.blow.left);this.blow={x,z,s,c,k,left:1};this.shoved(this.blow,.34);
  /* it winces: the pupil shuts to a point and the palm gives under it */this.wince=Math.min(1,(this.wince||0)+.55*w);this.high-=.07*Math.min(2,w);
  /* and a heavy one has it off its footing: the fingers on the side it is driven to lose their hold and grab for it again, one after the other */if(w>.9&&!this.fly&&this.name!=='leap'&&this.name!=='stuck'&&this.name!=='stagger'&&this.lift<.01&&this.F){const L=this.F.map((D,i)=>({i,d:(D.h.x*c+D.h.z*s)*x+(D.h.z*c-D.h.x*s)*z})).sort((a,b)=>b.d-a.d);for(let n=0,m=w>1.35?3:2;n<m;n++){const f=this.feet[L[n].i];if(f.s<1)continue;f.a.copy(f.w);f.s=-n*.45;f.T=.11;f.in=0}}}
 shoved(b,part){const {x,z,s,c}=b,k=b.k*part,S=this.S||1;b.left-=part;if(b.left<.01)this.blow=null;this.pitchV+=(x*s+z*c)*4*k;this.rollV-=(x*c-z*s)*4*k;this.svx+=x*5*k;this.svz+=z*5*k;this.swayV.x+=x*2.2*k;this.swayV.z+=z*2.2*k;this.eyeV.x-=x*1.6*k;this.eyeV.z-=z*1.6*k;this.offV.x+=x*10*k*S;this.offV.z+=z*10*k*S}
 // the Vista: it stands in its world, moves in its shadows, and its lamp answers to its glow
 enter(world){world.solid.add(this.root);if(this.gl&&!this.drawn)this.gl.bottle(world,this);this.root.updateMatrixWorld(true);for(const m of this.meshes){m.userData.prev?.copy(m.matrixWorld);world.dynamic.push(m)}this.ground??=(x,z)=>world.ground(x,z);this.live=world.lamps.find(l=>l.on===this.lampOn);if(this.live)this.live.up=0;this.show();return this}
 leave(world){world.solid.remove(this.root);this.drawn?.removeFromParent();world.dynamic=world.dynamic.filter(m=>!this.meshes.includes(m));if(this.live)this.live.up=0}

 // ---- one moment.  o.viewer: the camera or its place: the eye leans a little towards it, or from above you would never see it look
 update(dt,o={}){dt=Math.min(dt,.1);this.clock+=dt;const P=this.root.position,c=this.clip,due=[],n0=this.count,a=this.t;this.viewer=o.viewer||null;let b=a+dt*this.speed;
  const take=(a,b,first)=>{for(const e of c.events)if(e.t<=b+1e-9&&(e.t>a+1e-9||first&&e.t<=a+1e-9))due.push(e)};let over=0;if(!this.ended){take(a,b,this.started);this.started=false;if(b>=c.duration-1e-9){over=b-c.duration;if(this.loop){b=over%c.duration;take(-1,b)}else{b=c.duration;this.ended=true}}this.t=b}
  if(this.path){const p=this.path,k=cl(this.t/p.T);P.x=mix(p.a.x,p.b.x,k);P.z=mix(p.a.z,p.b.z,k);const g=this.ground?.(P.x,P.z);P.y=g??mix(p.a.y,p.b.y,k);if(k>=1)this.path=null}
  this.root.updateWorldMatrix(true,false);this.S=this.root.scale.y;
  // how fast it is moved. A jump of a metre in one frame is somebody setting it down elsewhere: everything comes along
  if(this.was&&dt>0){const w=v[0].subVectors(P,this.was),far=Math.hypot(w.x,w.z)>Math.max(1,dt*45);if(far||this.fresh){for(const f of this.feet){f.w.add(w);f.a.add(w)}this.last=null;w.set(0,0,0)}w.divideScalar(dt);if(this.belt){const s=Math.sin(this.root.rotation.y),k=Math.cos(this.root.rotation.y);w.set(s*this.belt,0,k*this.belt);for(const f of this.feet)if(f.s>=1){f.w.x-=w.x*dt;f.w.z-=w.z*dt}else{f.a.x-=w.x*dt;f.a.z-=w.z*dt}}this.vel.lerp(w.setY(0),1-Math.exp(-dt*(this.name==='scuttle'||this.name==='idle'?24:40)))}this.was=(this.was||V()).copy(P);
  if(this.target){this.point(this.target,this.seen)}
  if(this.fly)this.drift(dt);else this.carry(dt,this.mood(dt));
  if(this.fresh){this.fresh=false;this.last=null}
  this.root.updateMatrixWorld(true);this.after(dt);
  for(const e of due){if(this.count!==n0)break;if(e.name==='tap'){const a=this.F[e.finger].tip;this.jar=.25+(e.n-1)*.07;this.pitchV+=a.z*(1.5+e.n*.35);this.rollV-=a.x*(1.5+e.n*.35);this.offV.y-=(.5+.16*e.n)*this.S}else if(e.name==='stands_up')this.jar=.8;else if(e.name==='tugs'){this.jar=1.1;this.pitchV+=e.t>.6?-3:2.4;this.svx+=(R()-.5)*5;this.svz+=(R()-.5)*5}else if(e.name==='lands'){this.jar=c===CLIPS.leap?1.2:.5;if(c===CLIPS.leap){this.pitchV=-5;this.svx+=(R()-.5)*8;this.svz+=(R()-.5)*8}else this.plant(true)}
   if(e.t>=c.duration-1e-6)this.over=over;this.emit(e.name,{...e,clip:c===this.clip?this.name:undefined,t:e.t,position:this.where(e)});this.over=0}}
 where(e){const n=e.finger!==undefined?this.b['nail_'+e.finger]:/eye/.test(e.name)?this.b.Eye:/squeeze|grab|release|pull/.test(e.name)?this.b.grip:this.b.Palm;return n.getWorldPosition(V())}
 point(p,out){return p.isObject3D?p.getWorldPosition(out):out.set(p.x,p.y??this.root.position.y,p.z)}

 // what the move asks of palm, pupil, light and fingers just now
 mood(dt){const n=this.name,t=this.t,T=this.clip.duration,x=cl(t/T),o={high:1,pupil:.62,lit:.62,look:'target',pitch:0,roll:0,mode:'walk',spread:1,tipK:0,air:0,q:x};
  if(n==='sleep')Object.assign(o,{high:.62,pupil:.10,lit:.22,spread:.86,look:null});
  else if(n==='wake')Object.assign(o,{high:t<.35?.62:1.12,pupil:t<.12?.1:1,lit:.9});
  else if(n==='taps'){this.taps=x*5.15;Object.assign(o,{mode:'tap',high:1-.20*ease(x),back:.05*ease(x),pitch:-.16*ease(x),pupil:.55+.45*x,lit:.6+.7*x})}
  else if(n==='shut')Object.assign(o,{mode:'coil',high:.80-.22*x,pitch:-.30*x,pupil:0,lit:.10,look:'seen',back:.17*ease(x)});
  else if(n==='leap')Object.assign(o,{mode:'air',air:(1+this.L*.16)*4*spring(x)*(1-spring(x)),late:x-spring(x),pitch:-.55+1.05*ease(x*1.4),pupil:0,lit:.12,look:'seen'});
  else if(n==='grab'||n==='carry'){// palm to the victim. The painted game has this angle the other way round, so that its fingers closed on the far side of the hand; its bottle leans back as it should
   const k=n==='carry'?1:x,sq=Math.max(0,Math.sin(x*TAU*2-.6))**3*(n==='carry'?.55:1);Object.assign(o,{mode:'cling',squeeze:sq,pitch:-1.28,pupil:.25+.75*ease((k-.25)/.4),lit:1+sq*.5,air:mix(n==='grab'?this.air0||0:.5,.50+.05*Math.sin((n==='carry'?Math.round(20/TAU)*TAU*x:x*20)),n==='grab'?ease(t/.085):1)})}
  else if(n==='throw')Object.assign(o,{mode:'air',q:mix(.3,1,ease((x-.45)/.55)),air:Math.max(0,.50+3.2*t-11*t*t)});
  else if(n==='stuck')Object.assign(o,{mode:'fast',high:.60,pupil:t<.16?0:.35+.5*Math.abs(Math.sin(t*9))*(1-t/T),lit:.95,tipK:ease(t/.22)*(1-ease((t-T+.16)/.16))});
  else if(n==='hit')Object.assign(o,{high:.90,pupil:.30});
  else if(n==='stagger'){const k=1-ease((x-.45)/.55);Object.assign(o,{high:1-.36*k*ease(x/.15),roll:.20*k*Math.sin(t*15),pitch:-.20*k,pupil:.2+.6*Math.abs(Math.sin(t*13)),lit:.62-.35*k+.3*k*(Math.sin(t*47)>.2?1:0),spread:1+.08*k})}
  // standing about, it cannot keep its fingers still
  if(n==='idle'&&this.vel.length()<.3){this.fidT-=dt;if(this.fidT<=0){this.fidT=.35+R()*1.5;this.fid=this.fid>=0&&R()<.6?(this.fid+1)%5:R()*5|0;this.fidQ=0}}else this.fid=-1;if(this.fid>=0){this.fidQ+=dt/.26;if(this.fidQ>=1.3)this.fid=-1}
  this.wince*=Math.exp(-dt*5.5);o.pupil*=1-.9*ease(this.wince*1.4);if(this.lid!=null){o.pupil*=1-this.lid;o.lit=mix(o.lit,.10,this.lid)}return o}

 // ---- everything that follows by itself: springs, fingers, fluid, eye, light. The numbers are the painted game's
 carry(dt,o){if(this.blow&&dt>0)this.shoved(this.blow,Math.min(this.blow.left,dt/.05));const k=r=>1-Math.exp(-dt*r),n=Math.max(1,Math.ceil(dt/.012)),h=dt/n,a=this.root.rotation.y,s=Math.sin(a),c=Math.cos(a),lean=o.mode==='walk'||this.name==='throw',fw=lean?(this.vel.x*s+this.vel.z*c)/this.S:0,sd=lean?(this.vel.x*c-this.vel.z*s)/this.S:0,pt=o.pitch+fw*.018,rt=o.roll-sd*.022,hard=o.mode==='air'?700:o.mode==='cling'?600:260;
  for(let i=0;i<n;i++){this.pitchV+=((pt-this.pitch)*hard-this.pitchV*(hard>650?40:hard>300?39:19))*h;this.pitch+=this.pitchV*h;this.rollV+=((rt-this.roll)*260-this.rollV*19)*h;this.roll+=this.rollV*h}this.pitch=cl(this.pitch,-1.5,1.5);this.roll=cl(this.roll,-.6,.6);
  this.high+=(o.high-this.high)*k(o.mode==='coil'||o.mode==='fast'?30:11);this.jar*=Math.exp(-dt*7);this.spark*=Math.exp(-dt*13);this.pupil+=(o.pupil-this.pupil)*k(o.pupil<.05?60:14);this.lit+=(o.lit-this.lit)*k(o.lit<.15?45:8);this.lift=o.air;
  // where the palm is, and which way it lies. On steps it rides at the middle height of its nails
  let gy=0;if(this.ground&&o.mode!=='air'&&o.mode!=='cling')for(const f of this.feet)gy+=cl((f.w.y-this.root.position.y)/this.S-SOLE,-.4,.4)/5;if(o.mode==='fast')gy+=.10;this.hgt+=(gy-this.hgt)*k(this.fresh?1e3:12);
  const sh=Math.sin(this.clock*47)*.022*this.jar,Pm=this.b.Palm;Pm.quaternion.setFromEuler(EU.set(this.pitch+sh,0,this.roll+sh*.7));Pm.position.set(0,this.hgt+REST*this.high+o.air+(this.name==='sleep'?.012*Math.sin(this.t*1.4):this.name==='idle'?.006*Math.sin(this.clock*2.1):0),-(o.back||0));this.heavy(dt,Pm,o);Pm.updateWorldMatrix(true,false);
  this.step(dt,o);this.drive(dt,o);for(let i=0;i<5;i++)this.finger(i)}

 /* It has a weight. Moves and rules set the palm down in places whose speed can change from one picture to the next (a leap begins at 25 m/s and ends dead). Whatever is more than a hand can do in that time stays in the palm as its own speed and dies away in a tenth of a second:
    it is late off the ground, it comes down past where it lands and is pressed over its nails, and a blow shoves it. off, offV: how far and how fast the palm is beside its place, in the world */
 heavy(dt,Pm,o){const S=this.S,f=this.off,g=this.offV,p=v[0].copy(Pm.position).applyMatrix4(this.root.matrixWorld);if(o.late){p.x-=this.course[0]*this.L*o.late;p.z-=this.course[1]*this.L*o.late}if(this.fresh||!this.to0){(this.to0??=V()).copy(p);(this.toV??=V()).set(0,0,0);f.set(0,0,0);g.set(0,0,0);return}if(dt<1e-5)return;
  const w=v[1].subVectors(p,this.to0).divideScalar(dt);this.to0.copy(p);if(w.length()>70*S)w.copy(this.toV);else{const d=v[2].subVectors(w,this.toV),l=d.length(),can=(1+150*dt)*S;this.toV.copy(w);if(l>can){d.multiplyScalar((l-can)/l);if(d.y>0)d.y*=o.mode==='cling'?.15:.45;/* half of a fall goes into the stone */g.sub(d)}}
  const W=o.mode==='cling'?34:27,e=Math.exp(-W*dt);for(const c of ['x','y','z']){const a=f[c],b=(g[c]+W*a)*dt;f[c]=(a+b)*e;g[c]=(g[c]-W*b)*e}if(f.length()>.9*S)f.setLength(.9*S);
  p.add(f);const low=this.root.position.y+(o.mode==='air'||o.mode==='cling'?.30:.27)*S+cl(this.hgt,-.4,.4)*S,y=p.y-low,s=.05*S;if(y<s*2)p.y=low+(y<-s*2?0:(y+s*2)**2/(s*8));p.applyMatrix4(m1.copy(this.root.matrixWorld).invert());Pm.position.copy(p)}

 // where a nail wants to stand, in the world
 want(i,out,spread=1,lead=0){const t=this.F[i].tip;out.set(t.x*spread,0,t.z*spread).applyMatrix4(this.root.matrixWorld);out.x+=this.vel.x*lead;out.z+=this.vel.z*lead;out.y=(this.ground?.(out.x,out.z)??this.root.position.y)+SOLE*(this.S||1);return out}
 plant(soft){this.feet.forEach((f,i)=>{f.a.copy(f.w);f.a.y=Math.max(f.a.y,this.root.position.y);f.s=soft?-i*.12:0;f.T=.10;f.in=0})}
 step(dt,o){const F=this.feet,Pm=this.b.Palm,v0=Math.hypot(this.vel.x,this.vel.z)/this.S,k=r=>1-Math.exp(-dt*r),IB=m0.copy(Pm.matrixWorld).invert(),S=this.S;if(this.fresh)F.forEach((f,i)=>{this.want(i,f.w,o.spread);f.s=1;f.l.copy(f.w).applyMatrix4(IB)});
  const inB=(f,l,k)=>{f.l.lerp(l,k);f.w.copy(f.l).applyMatrix4(Pm.matrixWorld);f.s=1};
  F.forEach((f,i)=>{const D=this.F[i],l=v[1];if(o.mode==='air'){const op=1-ease((o.q-.62)/.38);inB(f,l.set(D.tip.x*(.82+.22*op),(-.50+.34*op)*BIG,D.tip.z*(.82+.22*op)+.10*BIG*op),k(26));this.above(f,Pm,IB);return}
   if(o.mode==='cling'){const w=(.40-.07*o.squeeze)*BIG;inB(f,l.set(D.h.x*w,(-.74-.04*o.squeeze)*BIG,D.h.z*w+.02*BIG),k(30));this.above(f,Pm,IB);return}
   if(o.mode==='walk'){// it sets a nail down as far ahead of its place as it lets it fall behind. (The painted game reached half a metre ahead at a run and never let go behind, which overstretched the fingers.)
    const A=cl(v0*.05,0,.29);this.want(i,l,o.spread);const dx=(f.w.x-l.x)/S,dz=(f.w.z-l.z)/S,back=v0>1?-(dx*this.vel.x+dz*this.vel.z)/(v0*S):0,e=v0>1?Math.max(back/Math.max(.5,A/.24),Math.hypot(dx,dz)-A-.12):Math.hypot(dx,dz);this.want(i,l,o.spread,A/Math.max(v0,1));this.near(i,l,IB,Pm);if(f.s>=1){const a=F[(i+1)%5].s,b=F[(i+4)%5].s;if(e>(v0>1?.24:.13)&&(a>=1&&b>=1||e>.85)||f.far>.015&&F.reduce((n,f)=>n+(f.s<1),0)<3||f.far>.10){f.a.copy(f.w);f.s=0;f.in=0;f.T=v0>2?.075:.13}}
    if(f.s<1){f.s+=dt/f.T;const x=cl(f.s);f.w.lerpVectors(f.a,l,ease(x));{const u=Math.sin(x*Math.PI),r=this.root.rotation.y,g=.13*u*S,s=Math.sin(r),c=Math.cos(r);f.w.y+=u*(.13+Math.min(.12,v0*.02))*S;/* out round its own knuckle */f.w.x+=(D.h.x*c+D.h.z*s)*g;f.w.z+=(D.h.z*c-D.h.x*s)*g}if(f.s>=1){f.s=1;f.w.copy(l);if(!this.first)this.emit('foot_down',{finger:i,strength:cl(.24+v0*.05,0,.7),position:f.w.clone()})}}}
   else{if(f.s>=1&&(o.mode==='tap'||o.mode==='coil')){this.want(i,l,1);const e=Math.hypot(f.w.x-l.x,f.w.z-l.z)/S,x=this.taps-i;if(o.mode==='tap'&&x>-.15&&x<.6)f.w.lerp(l,k(9)*ease((x+.15)/.3));else if(e>.16&&(F[(i+1)%5].s>=1&&F[(i+4)%5].s>=1||f.far>.05)||f.far>.10){f.a.copy(f.w);f.s=0;f.T=.09;f.in=0}}
   if(f.s<1){this.want(i,l,f.in?.92:1);if(f.in)l.y-=.10*S;f.s+=dt/f.T;const x=ease(f.s);f.w.lerpVectors(f.a,l,f.in?cl(f.s)**2:x);if(!f.in)f.w.y+=Math.sin(cl(f.s)*Math.PI)*.12*S;if(f.s>=1){f.s=1;f.w.copy(l)}}}
   // a finger rises slowly and comes down on its beat
   f.up=0;if(o.mode==='tap'){const x=this.taps-i;if(x>-.15&&x<1)f.up=.42*ease((x+.15)/.7)*(1-ease((x-.72)/.28)**2)}else if(this.fid===i)f.up=.10*ease(this.fidQ/.6)*(1-ease((this.fidQ-.65)/.35)**2);
   l.copy(f.w);l.y+=f.up*S;f.l.copy(l).applyMatrix4(IB)})}
 above(f,Pm,IB){const y=(this.ground?.(f.w.x,f.w.z)??this.root.position.y)+SOLE*this.S;if(f.w.y<y&&y-f.w.y<1){f.w.y=y;f.l.copy(f.w).applyMatrix4(IB)}}
 // no further than the finger is long
 near(i,l,IB,Pm){const Q=this.F[i],p=v[2].copy(l).applyMatrix4(IB),x=p.x-Q.a.x,z=p.z-Q.a.z,r=Math.hypot(x,z),y=p.y-Q.a.y-Math.sin(Q.lean)*Q.L[2],m=Math.sqrt(Math.max(.01,(Q.L[0]+Q.L[1]-.01)**2-y*y))+Math.cos(Q.lean)*Q.L[2];if(r<=m)return;const e=l.y;p.x=Q.a.x+x*m/r;p.z=Q.a.z+z*m/r;p.applyMatrix4(Pm.matrixWorld);l.x=p.x;l.z=p.z;l.y=this.ground?(this.ground(l.x,l.z)??this.root.position.y)+SOLE*this.S:e}
 // the nail is given; the three bones find their way to it, knuckles up
 finger(i){const Q=this.F[i],f=this.feet[i].l,[L1,L2,L3]=Q.L,/* it never folds back under its own knuckle: a nail left there is held as well as it can be until it steps */h=v[2].set(f.x-Q.a.x,0,f.z-Q.a.z),fx=h.x,fz=h.z,on=h.dot(Q.h),to=.17*BIG,w=.10*BIG,on2=on>to+w?on:on<to-w?to:to+(on-to+w)**2/(4*w);h.addScaledVector(Q.h,on2-on).normalize();const r=fx*h.x+fz*h.z;const y=f.y-Q.a.y,side=v[4].crossVectors(h,UP),c=cl(1-r/(.5*BIG))*.5,ln=Q.lean-c;let X=r-Math.cos(ln)*L3,Y=y-Math.sin(ln)*L3,d=Math.hypot(X,Y);const m=cl(d,Math.abs(L1-L2)+.06*BIG,L1+L2-.0045);this.feet[i].far=Math.max(d-m,on2-on-w);/* out of reach: it steps next, whatever its neighbours do */if(d<1e-4){X=1;Y=0;d=1}{const y=Math.abs(Y),a=Math.abs(L1-L2)+.06*BIG;if(d>m){if(y<m*.98)X=Math.sqrt(m*m-Y*Y)*(X<0?-1:1);else{X*=m/d;Y*=m/d}}X=Math.max(X,y<a?Math.sqrt(a*a-y*y):-2*(y-a))}
  const a=Math.atan2(Y,X)+Math.acos(cl((L1*L1+X*X+Y*Y-L2*L2)/(2*L1*Math.hypot(X,Y)),-1,1)),px=Math.cos(a)*L1,py=Math.sin(a)*L1;let x=0,z=0;const S=[[px,py,L1],[X-px,Y-py,L2],[r-X,y-Y,L3]];for(let k=0;k<3;k++){const [u,w,L]=S[k],l=Math.hypot(u,w)||1,b=Q.b[k];frame(m1,v[5].copy(h).multiplyScalar(u/l).addScaledVector(UP,w/l),side).multiply(Q.fr[k]);b.quaternion.setFromRotationMatrix(m1);b.position.set(Q.a.x+h.x*x,Q.a.y+z,Q.a.z+h.z*x);x+=u/l*L;z+=w/l*L}}

 // ---- the bottle: it leans on the wrist nearly upright, swings against every movement; stuck, it hangs over towards whom it wanted
 drive(dt,o){const S=this.S,now=this.b.Bottle_center.getWorldPosition(v[6]),k=r=>1-Math.exp(-dt*r),n=Math.max(1,Math.ceil(dt/.012)),h=dt/n,was=this.last||(this.last={p:now.clone(),v:V()}),w=v[7].copy(now).sub(was.p).multiplyScalar(1/Math.max(dt,1e-3)/S);if(this.belt)w.add(this.vel);if(w.length()>30)w.setLength(30);const ax=cl((w.x-was.v.x)/Math.max(dt,1e-3),-90,90),az=cl((w.z-was.v.z)/Math.max(dt,1e-3),-90,90);was.p.copy(now);was.v.copy(w);
  for(let i=0;i<n;i++){const s=this.sway,w=this.swayV;w.x+=(-ax*.55-s.x*170-w.x*11)*h;w.z+=(-az*.55-s.z*170-w.z*11)*h;s.x=cl(s.x+w.x*h,-.5,.5);s.z=cl(s.z+w.z*h,-.5,.5);this.svx+=(-ax*.8-this.sx*95-this.svx*3.2)*h;this.svz+=(-az*.8-this.sz*95-this.svz*3.2)*h;this.sx=cl(this.sx+this.svx*h,-.55,.55);this.sz=cl(this.sz+this.svz*h,-.55,.55);const e=this.eyeAt,u=this.eyeV;u.x+=(-ax*.25-e.x*60-u.x*7)*h;u.z+=(-az*.25-e.z*60-u.z*7)*h;u.y+=(-e.y*40-u.y*6)*h;e.addScaledVector(u,h);e.clampLength(0,.13)}
  const a=this.root.rotation.y,T=v[8].set(this.sway.x,1,this.sway.z).normalize(),tip=o?.tipK||0;if(o?.mode==='cling')T.set(-Math.sin(a),.55,-Math.cos(a)).normalize();else if(o?.mode==='fast'){const P=this.root.position,g=this.target?Math.atan2(this.seen.x-P.x,this.seen.z-P.z):a,t=tip*1.12;T.set(Math.sin(g)*Math.sin(t)+this.sway.x*.5,Math.cos(t),Math.cos(g)*Math.sin(t)+this.sway.z*.5).normalize()}
  T.applyQuaternion(this.b.Palm.getWorldQuaternion(q[0]).invert());if(!o)T.lerp(this.ax,.8);/* falling, it goes over with the hand */const full=this.ax.angleTo(T),lim=o?.mode==='fast'?1.15:.55;if(full>lim)T.lerp(this.ax,1-lim/full).normalize();if(this.fresh)this.dir.copy(T);{const g=o?.mode||'fall';if(g!==this.held){this.held=g;this.lag=0}this.lag=Math.min(1,(this.lag??1)+dt*7)}this.dir.lerp(T,k((o?.mode==='fast'?16:22)*(.18+.82*this.lag))).normalize();this.b.Wrist.quaternion.setFromUnitVectors(this.ax,this.dir);
  // where the eye looks
  const L=v[9];if(o?.look==='seen'&&this.aim)L.set(this.aim.x-now.x,-.5,this.aim.z-now.z);else if(o?.look&&this.target)L.copy(this.seen).sub(now);else{const g=a+Math.sin(this.clock*.5)*1.1+Math.sin(this.clock*.23)*.8;L.set(Math.sin(g),-.1+.3*Math.sin(this.clock*.37),Math.cos(g))}L.normalize();if(this.viewer){const c=this.viewer.isObject3D?this.viewer.getWorldPosition(v[10]):v[10].copy(this.viewer);L.addScaledVector(c.sub(now).normalize(),.85)}else L.y+=.20;L.x+=(Math.sin(this.clock*7.3)+Math.sin(this.clock*17.1))*.012;L.normalize();if(!this.look)this.look=L.clone();if(this.look.dot(L)<-.95)this.look.x+=.2;this.look.lerp(L,k(this.name==='sleep'?3:13)).normalize()}

 // ---- once everything stands where it stands: eye, fluid, light, skin
 after(dt){const B=this.b.Bottle,Bw=B.matrixWorld,Ey=this.b.Eye,bq=B.getWorldQuaternion(q[1]),bi=q[2].copy(bq).invert();
  if(this.loose){Ey.position.copy(v[0].copy(this.loose.p).applyMatrix4(this.root.matrixWorld)).applyMatrix4(m1.copy(Bw).invert());Ey.quaternion.copy(bi).multiply(this.root.getWorldQuaternion(q[3])).multiply(this.loose.q)}else if(this.look){this.eyeQ=(this.eyeQ||Qn()).setFromUnitVectors(FWD,this.look);Ey.quaternion.copy(bi).multiply(this.eyeQ);Ey.position.set(0,this.info.eye.y,0).add(v[0].copy(this.eyeAt).applyQuaternion(bi))}Ey.updateWorldMatrix(false,true);
  this.open(cl(this.pupil+(this.pupil>.1?.03*Math.sin(this.clock*5.1):0)));
  // the surface stays level while the glass tilts round it
  const up=v[1].set(0,1,0).applyQuaternion(bq).y,N=this.level=(this.level||V()).set(-this.sx,1,-this.sz).normalize().applyQuaternion(bi),H=(.78+.25*cl(up,-1,1))*BIG;this.fill=H*N.y;if(this.whole){this.cut?.run(N,this.fill);for(const o of this.air){o.a+=dt*o.s;o.p.addScaledVector(v[2].set(0,1,0).applyQuaternion(bi),dt*o.s);o.p.x+=Math.sin(this.clock*3+o.d)*dt*.03;const r=Math.hypot(o.p.x,o.p.z),m=this.rad(o.p.y)*.93-o.r;if(r>m&&r>0){o.p.x*=m/r;o.p.z*=m/r}if(o.p.dot(N)>this.fill-o.r*.6||o.p.y<0||o.p.y>this.tall*.97)this.bubble(o)}if(this.bub){this.air.forEach((o,i)=>this.bub.setMatrixAt(i,m1.makeScale(o.r,o.r,o.r).setPosition(o.p)));this.bub.instanceMatrix.needsUpdate=true}}
  // light
  const L=this.shine=Math.max(0,this.lit+this.spark*.5)*(1+.05*Math.sin(this.clock*3.7))*this.gain*(1-this.gone);if(this.live)this.live.up=L*(this.whole?1:.6);if(this.light)this.light.intensity=L*2.6;const e=this.loose?.25:1;glowOf(this.mats.hand_eye,(.05+.34*L)*e,(.055+.37*L)*e,(.015+.11*L)*e);if(this.mats.hand_liquid)glowOf(this.mats.hand_liquid,.016*L,.028*L,.0018*L);if(this.wet.visible)glowOf(this.wet.material,.0012*L,.0024*L,.0002*L);this.drawn?.userData.tick?.(dt);
  m1.copy(this.root.matrixWorld).invert();if(this.body.visible)this.bend.run(this.J,m1,this.root.matrixWorld,this.first);if(this.bits.visible)this.shards.run(this,dt);this.first=false}
 // a new bubble starts somewhere low on the glass or at the eye
 bubble(o,any){const a=R()*TAU,y=any?.1+R()*.9:.08+R()*.55;o.r=.006+.017*R()**2;o.d=R()*9;o.s=.10+o.r*9;const r=this.rad(y)*(.3+.6*R());o.p.set(Math.sin(a)*r,y,Math.cos(a)*r)}
 // the pupil: the rings of the iris slide over the ball, the picture on them stretches along
 open(k){if(Math.abs(k-this.pu)<.004)return;this.pu=k;const I=this.info.eye,p=mix(.012,.40,k),G=this.eye.geometry,P=G.attributes.position,N=G.attributes.normal,w=I.seg+1,bulge=a=>{const x=cl((a-I.iris-.10)/(.12-I.iris-.10));return 1+.055*x*x*(3-2*x)};for(let i=1;i<I.rim;i++){const a=i<=I.pup?p*i/I.pup:mix(p,I.iris,(i-I.pup)/(I.rim-I.pup)),r=I.r*bulge(a),d=(bulge(a+.01)-bulge(Math.max(0,a-.01)))/(a<.01?.01+a:.02),s=Math.sin(a),c=Math.cos(a),nr=s-d*c,nz=c+d*s,l=Math.hypot(nr,nz);for(let j=0;j<w;j++){const t=j/I.seg*TAU,x=Math.cos(t),y=Math.sin(t),e=i*w+j;P.setXYZ(e,r*s*x,r*s*y,r*c);N.setXYZ(e,nr/l*x,nr/l*y,nz/l)}}P.needsUpdate=N.needsUpdate=true}

 // ---- broken. It goes the way the blow was going and turns over; the bottle breaks under it, the eye rolls out, and the fingers draw in as a spider's do
 fall(d,speed){const a=Math.atan2(d.x,d.z)-this.root.rotation.y,p=this.b.Palm.position;this.fly={p:p.clone(),v:V(Math.sin(a)*speed*.8,4,Math.cos(a)*speed*.8),a,th:this.pitch*Math.cos(a),w:5.5+speed*.15,land:0,still:0,lay:1};this.fly.q=Qn().setFromAxisAngle(v[2].set(Math.cos(a),0,-Math.sin(a)),this.fly.th).invert().multiply(this.b.Palm.quaternion);this.tw=0}
 floor(x,z){if(!this.ground)return 0;const p=v[11].set(x,0,z).applyMatrix4(this.root.matrixWorld);return((this.ground(p.x,p.z)??this.root.position.y)-this.root.position.y)/this.S}
 shove(o,r){if(!this.push)return[0,0];const p=v[11].set(o.x,0,o.z).applyMatrix4(this.root.matrixWorld),x=p.x,z=p.z;this.push(p,r*this.S);const c=v[12].set(p.x,0,p.z).applyMatrix4(m2.copy(this.root.matrixWorld).invert()),e=[c.x-o.x,c.z-o.z];if(Math.abs(p.x-x)+Math.abs(p.z-z)<1e-5)return[0,0];o.x=c.x;o.z=c.z;return e}
 smash(){this.whole=false;const c=this.b.Bottle_center.getWorldPosition(v[0]).applyMatrix4(m1.copy(this.root.matrixWorld).invert()),F=this.fly;this.show();this.wet.visible=this.bits.visible=true;this.wet.position.set(c.x,this.floor(c.x,c.z)+.004,c.z);this.wet.rotation.y=R()*TAU;this.wetR=.2;this.shards.go(this,F.v);this.loose={p:c.clone().setY(Math.max(c.y,this.floor(c.x,c.z)+.3)),v:V(F.v.x*.55+(R()-.5)*2,3.2,F.v.z*.55+(R()-.5)*2),q:this.root.getWorldQuaternion(Qn()).invert().multiply(this.eyeQ||Qn())};this.emit('bottle_breaks',{position:this.b.Bottle_center.getWorldPosition(V())})}
 drift(dt){const F=this.fly,k=r=>1-Math.exp(-dt*r);this.spark*=Math.exp(-dt*13);this.jar*=Math.exp(-dt*6);F.lay*=Math.exp(-dt*8);this.lit+=(0-this.lit)*k(this.whole?1:3);
  if(this.loose){const E=this.loose,r=this.info.eye.r;E.v.y-=24*dt;E.p.addScaledVector(E.v,dt);this.shove(E.p,r);const y=this.floor(E.p.x,E.p.z)+r;if(E.p.y<y){E.p.y=y;E.v.y=Math.abs(E.v.y)>1.6?-E.v.y*.42:0;E.v.x*=Math.exp(-dt*1.5)*.995;E.v.z*=Math.exp(-dt*1.5)*.995}const s=Math.hypot(E.v.x,E.v.z);if(s>.02)E.q.premultiply(q[4].setFromAxisAngle(v[2].set(E.v.z/s,0,-E.v.x/s),s*dt/r));this.pupil+=((F.still>.4?1:.2)-this.pupil)*k(3);this.wetR+=(1-this.wetR)*k(4);this.wet.scale.setScalar(this.wetR*(1-.9*ease(this.gone)));if(this.gone>=1)this.wet.visible=this.bits.visible=false}
  if(F.still){F.still+=dt;const t=F.still;this.tw=Math.max(0,1-t/1.5)*(Math.sin(t*31)>.55?1:0)}
  else{/* how far the middle of the bottle hangs over the palm just now */const N=Math.max(1,Math.ceil(dt*120)),h=dt/N,up=(this.b.Bottle_center.matrixWorld.elements[13]-this.b.Palm.matrixWorld.elements[13])/this.S/BIG;for(let i=0;i<N&&!F.still;i++){F.p.x+=F.v.x*h;F.p.z+=F.v.z*h;const [nx,nz]=this.shove(F.p,.6),l=Math.hypot(nx,nz);if(l>1e-4){const into=(nx*F.v.x+nz*F.v.z)/l;if(into<0){F.v.x-=1.4*into*nx/l;F.v.z-=1.4*into*nz/l}}F.v.y-=32*h;F.p.y+=F.v.y*h;F.w+=Math.sin(F.th)*14*h;F.th=Math.min(Math.PI,F.th+F.w*h);const glass=this.whole?.36-up:-9/* how high the palm must be for the bottle to be clear of the stone */,fl=this.floor(F.p.x,F.p.z)+BIG*Math.max(.42,glass);if(F.p.y>fl||F.v.y>0)continue;F.p.y=Math.max(F.p.y,this.floor(F.p.x,F.p.z)+BIG*.42);const hard=-F.v.y,first=!F.land;if(this.whole&&(glass>.42||hard>14)){F.w*=.55;this.place(F);this.smash()}if(!first&&hard<.6&&!F.v.y&&F.th<Math.PI){F.v.x*=Math.exp(-h*7);F.v.z*=Math.exp(-h*7);F.w=Math.max(F.w,7);continue}F.land++;
    if(F.land===1){this.place(F);this.emit('body_lands',{strength:cl(hard/8),position:this.b.Palm.getWorldPosition(V())})}if(hard>3.6&&F.land<3){F.v.y=hard*.32;F.v.x*=.6;F.v.z*=.6}else{F.v.y=0;F.v.x*=Math.exp(-h*7);F.v.z*=Math.exp(-h*7);F.w=Math.max(F.w,7);if(F.th>=Math.PI){F.still=.001;this.jar=.8;this.emit('curls',{position:this.b.Palm.getWorldPosition(V())})}}}}
  this.place(F);const c=ease(F.still?F.still/.9:0);this.feet.forEach((f,i)=>{const t=this.F[i].tip,w=1-.66*c+this.tw*.14*(i%2?1:-.4)+.05*Math.sin(this.clock*9+i*2)*(1-c);f.l.lerp(v[3].set(t.x*w,(-.32-.14*c-.05*i%.13)*BIG,t.z*w),k(12));this.finger(i)});if(this.whole)this.drive(dt,null)}
 place(F){const P=this.b.Palm;P.position.copy(F.p);P.quaternion.setFromAxisAngle(v[2].set(Math.cos(F.a),0,-Math.sin(F.a)),F.th+Math.sin(this.clock*47)*.02*this.jar);P.quaternion.multiply(q[4].identity().slerp(F.q,F.lay));P.updateWorldMatrix(true,true)}
}

// ---- the skin on its bones, worked out here once a frame: place, normal, and where every point was a frame ago (the Vista needs that for its motion vectors). Plain buffers, which every renderer and shadow pass can draw
export class Bend{
 constructor(G,inv){const p=G.attributes.position,n=this.n=p.count,ji=G.attributes.skinIndex,jw=G.attributes.skinWeight;this.P=p.array;this.N=G.attributes.normal.array;this.inv=inv;const at=[],J=[],W=[];for(let i=0;i<n;i++){at.push(J.length);let s=0;const m=J.length;for(let k=0;k<4;k++){const w=jw.getComponent(i,k);if(w>.004){J.push(ji.getComponent(i,k)*12);W.push(w);s+=w}}for(let k=m;k<W.length;k++)W[k]/=s}at.push(J.length);this.at=Uint32Array.from(at);this.Jn=Uint16Array.from(J);this.W=Float32Array.from(W);const A=()=>new THREE.BufferAttribute(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage);this.pos=A();this.nor=A();this.prev=A();this.M=new Float32Array(inv.length*12);this.last=new Float32Array(16)}
 before(){const X=this.pos.array,Z=this.prev.array,e=this.last;for(let i=0;i<X.length;i+=3){const x=X[i],y=X[i+1],z=X[i+2];Z[i]=e[0]*x+e[4]*y+e[8]*z+e[12];Z[i+1]=e[1]*x+e[5]*y+e[9]*z+e[13];Z[i+2]=e[2]*x+e[6]*y+e[10]*z+e[14]}}
 run(J,toRoot,world,first){const {P,N,at,Jn,W,M,n}=this,X=this.pos.array,Y=this.nor.array;if(!first)this.before();for(let j=0;j<J.length;j++){const e=m0.multiplyMatrices(toRoot,J[j].matrixWorld).multiply(this.inv[j]).elements,o=j*12;M[o]=e[0];M[o+1]=e[4];M[o+2]=e[8];M[o+3]=e[12];M[o+4]=e[1];M[o+5]=e[5];M[o+6]=e[9];M[o+7]=e[13];M[o+8]=e[2];M[o+9]=e[6];M[o+10]=e[10];M[o+11]=e[14]}
  for(let i=0;i<n;i++){const o=i*3,x=P[o],y=P[o+1],z=P[o+2],a=N[o],b=N[o+1],c=N[o+2];let px=0,py=0,pz=0,nx=0,ny=0,nz=0;for(let k=at[i],e=at[i+1];k<e;k++){const j=Jn[k],w=W[k],m0=M[j]*w,m1=M[j+1]*w,m2=M[j+2]*w,m4=M[j+4]*w,m5=M[j+5]*w,m6=M[j+6]*w,m8=M[j+8]*w,m9=M[j+9]*w,m10=M[j+10]*w;px+=m0*x+m1*y+m2*z+M[j+3]*w;py+=m4*x+m5*y+m6*z+M[j+7]*w;pz+=m8*x+m9*y+m10*z+M[j+11]*w;nx+=m0*a+m1*b+m2*c;ny+=m4*a+m5*b+m6*c;nz+=m8*a+m9*b+m10*c}X[o]=px;X[o+1]=py;X[o+2]=pz;Y[o]=nx;Y[o+1]=ny;Y[o+2]=nz}
  this.last.set(world.elements);if(first)this.before();this.pos.needsUpdate=this.nor.needsUpdate=this.prev.needsUpdate=true}
}

/* The body of the fluid: a skin inside the glass whose upper part lies flat on the surface, wherever that surface is. Columns run from the neck to the crown of the bottle; a point under the surface stays on the glass,
   one above it slides inwards at its own height until it meets the surface, and where the axis is dry as well it goes to the spot where the surface crosses the axis. The point next to the waterline is set exactly on it */
class Fluid{
 constructor(G,rad,tall){this.rad=rad;this.tall=tall;const w=this.w=48,n=this.n=40,P=new Float32Array((w+1)*(n+1)*3),I=[];for(let i=0;i<n;i++)for(let j=0;j<w;j++){const a=i*(w+1)+j,b=a+1,c=a+w+1,d=c+1;I.push(a,b,d,a,d,c)}G.setIndex(I);G.deleteAttribute('uv');G.deleteAttribute('tangent');this.p=new THREE.BufferAttribute(P,3).setUsage(THREE.DynamicDrawUsage);this.o=new THREE.BufferAttribute(new Float32Array(P.length),3).setUsage(THREE.DynamicDrawUsage);G.setAttribute('position',this.p);G.setAttribute('normal',this.o);G.boundingSphere=new THREE.Sphere(V(0,tall/2,0),tall)}
 run(N,h){const {w,n,rad,tall}=this,K=.955,P=this.p.array,O=this.o.array,lo=.004,ya=Math.abs(N.y)>.02?cl(h/N.y,lo,tall*.985):h>0?tall*.985:lo,dy=tall*.985/n;for(let j=0;j<=w;j++){const t=j/w*TAU,sx=Math.sin(t),cz=Math.cos(t),nr=N.x*sx+N.z*cz,s=y=>nr*rad(y)*K+N.y*y-h;let before=s(lo);for(let i=0;i<=n;i++){let y=lo+i*dy,r=i===n?0:rad(y)*K,d=nr*r+N.y*y-h,flat=d>0;
    // the waterline runs between this ring and a neighbour: put the nearer one on it
    if(i<n){const e=s(Math.min(y+dy,tall*.985));if(before>0!==d>0||e>0!==d>0){const up=e>0!==d>0;let a=y,b=up?y+dy:y-dy,k;const sa=d>0;for(k=0;k<9;k++){const m=(a+b)/2;if(s(m)>0===sa)a=m;else b=m}if(Math.abs(b-y)<=dy*.5+1e-6){y=b;r=rad(y)*K;d=0;flat=true;const o=(i*(w+1)+j)*3;P[o]=sx*r;P[o+1]=y;P[o+2]=cz*r;O[o]=N.x;O[o+1]=N.y;O[o+2]=N.z;before=s(lo+i*dy);continue}}before=s(lo+i*dy)}
    if(d>0){if(N.y*y-h<=0){r=cl((h-N.y*y)/nr,0,r)}else{r=0;y=ya}}const o=(i*(w+1)+j)*3;P[o]=sx*r;P[o+1]=y;P[o+2]=cz*r;if(flat){O[o]=N.x;O[o+1]=N.y;O[o+2]=N.z}else{const g=(rad(Math.min(y+.01,tall))-rad(Math.max(0,y-.01)))/.02,l=Math.hypot(1,g);O[o]=sx/l;O[o+1]=-g/l;O[o+2]=cz/l}}}
  this.p.needsUpdate=this.o.needsUpdate=true}
}

// a puddle with a round lip, one metre and a bit across; its size is set from outside
function puddle(){const n=96,k=9,P=[],N=[],U=[],I=[];for(let i=0;i<=k;i++)for(let j=0;j<=n;j++){const t=j/n*TAU,e=1+.18*Math.sin(t*2+1)+.14*Math.sin(t*3+4)+.11*Math.sin(t*5+2)+.08*Math.sin(t*8+1)+.05*Math.sin(t*13+3),x=i/k,r=x*e*1.05,h=.012*(1-x**5);P.push(Math.sin(t)*r,h,Math.cos(t)*r);const s=.012*5*x**4/e/1.05,l=Math.hypot(1,s*6);N.push(Math.sin(t)*s*6/l,1/l,Math.cos(t)*s*6/l);U.push(x,j/n)}for(let i=0;i<k;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+1,c=a+n+1,d=c+1;I.push(a,c,d,a,d,b)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g}

// the bottle in pieces: bent splinters cut out of its own wall, each with a thickness, thrown about and left lying
class Shards{
 constructor(rad,tall){const P=[],U=[],I=[],own=[],mid=[];const cols=15,rows=11;for(let i=1;i<rows;i++)for(let j=0;j<cols;j++){const y0=.12+(tall-.16)*i/rows,h=tall/rows*(.5+1.1*R()**2),a0=(j+R()*.5)/cols*TAU,w=TAU/cols*(.30+.75*R()**1.5),c=V(),L=[];const k0=R()*.9,pts=[[0,.2*R()],[1,k0*.6],[.55+.45*R(),.7+.3*R()],[.05+k0*.5,1]];/* splinters, most of them with a long point */for(const s of [1,.965])for(const [u,t] of pts){const a=a0+(u-.5)*w,y=Math.min(tall*.985,y0+(t-.5)*h),r=rad(y)*s;L.push(V(Math.sin(a)*r,y,Math.cos(a)*r))}for(const p of L)c.addScaledVector(p,1/8);const id=mid.length;mid.push(c);
   const quad=(a,b,d,e)=>{const o=P.length/3;for(const k of [a,b,d,e]){P.push(...v[0].subVectors(L[k],c).toArray());U.push(.5,.5);own.push(id)}I.push(o,o+1,o+2,o,o+2,o+3)};quad(0,1,2,3);quad(7,6,5,4);for(let k=0;k<4;k++){const e=(k+1)%4;quad(k,k+4,e+4,e)}}
  const g=this.geo=new THREE.BufferGeometry(),A=n=>new THREE.BufferAttribute(new Float32Array(n),3).setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',this.pos=A(P.length));g.setAttribute('normal',this.nor=A(P.length));g.setAttribute('aPrev',this.prev=A(P.length));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.boundingSphere=new THREE.Sphere(V(),6);
  this.P=Float32Array.from(P);this.own=own;this.mid=mid;const t=new THREE.BufferGeometry();t.setAttribute('position',new THREE.Float32BufferAttribute(P,3));t.setIndex(I);t.computeVertexNormals();this.N=t.attributes.normal.array;this.S=mid.map(()=>({p:V(),v:V(),q:Qn(),w:V(),still:false}))}
 go(h,vel){const M=m1.copy(h.root.matrixWorld).invert().multiply(h.b.Bottle.matrixWorld),c=v[1].set(0,h.tall*.55,0).applyMatrix4(M);this.S.forEach((s,i)=>{s.p.copy(this.mid[i]).applyMatrix4(M);s.q.setFromRotationMatrix(M);const d=v[2].subVectors(s.p,c).normalize();s.v.set(d.x*(1+R()*2.6)+vel.x*.35,Math.abs(d.y)*1.2+R()*2.8,d.z*(1+R()*2.6)+vel.z*.35);s.w.set((R()-.5)*16,(R()-.5)*16,(R()-.5)*16);s.still=false});this.t=0;this.fresh=true;this.last=null}
 run(h,dt){const X=this.pos.array,Y=this.nor.array,Z=this.prev.array;this.t+=dt;if(this.t>3.5&&!h.gone&&!this.fresh){Z.set(this.w0||Z);if(this.done){return}this.done=true}else this.done=false;
  if(!this.fresh&&this.w0)Z.set(this.w0);for(const s of this.S){if(s.still)continue;s.v.y-=18*dt;s.p.addScaledVector(s.v,dt);const l=s.w.length();if(l>.01)s.q.premultiply(q[5].setFromAxisAngle(v[2].copy(s.w).divideScalar(l),l*dt));const y=h.floor(s.p.x,s.p.z)+.025;if(s.p.y<y){s.p.y=y;if(s.v.y<-1.2){s.v.y*=-.28;s.v.x*=.55;s.v.z*=.55;s.w.multiplyScalar(.5)}else{s.v.y=0;s.v.multiplyScalar(Math.exp(-dt*9));s.w.multiplyScalar(Math.exp(-dt*12));// it comes to lie on its flat side
     const n=v[3].copy(this.mid[this.S.indexOf(s)]).setY(0).normalize().applyQuaternion(s.q),to=v[4].set(0,n.y<0?-1:1,0);s.q.premultiply(q[6].setFromUnitVectors(n,to).slerp(q[7].identity(),Math.exp(-dt*14)));if(s.v.lengthSq()<.002&&n.dot(to)>.995)s.still=true}}}
  const sc=1-ease(h.gone),W=this.w0||(this.w0=new Float32Array(X.length)),e=h.root.matrixWorld.elements;for(let i=0;i<this.own.length;i++){const s=this.S[this.own[i]],o=i*3,a=v[5].fromArray(this.P,o).multiplyScalar(sc).applyQuaternion(s.q).add(s.p),n=v[6].fromArray(this.N,o).applyQuaternion(s.q);a.toArray(X,o);n.toArray(Y,o);W[o]=e[0]*a.x+e[4]*a.y+e[8]*a.z+e[12];W[o+1]=e[1]*a.x+e[5]*a.y+e[9]*a.z+e[13];W[o+2]=e[2]*a.x+e[6]*a.y+e[10]*a.z+e[14]}if(this.fresh){Z.set(W);this.fresh=false}this.pos.needsUpdate=this.nor.needsUpdate=this.prev.needsUpdate=true}
}
