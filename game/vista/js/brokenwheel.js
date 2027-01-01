// The Broken Wheel: a man roped to a wheel shod with iron. He has no legs of his own, so he rolls; he is thrown by his own weight; he heaves himself up again. Only his body lives here, no rules of the fight.
//   const w = await createBrokenWheel(ctx);  w.root.position.set(x, y, z);  w.root.rotation.y = a;  w.play('roll');  every frame, after he has been moved: w.update(dt, {wind})
// Units are metres, he faces and rolls along +Z of his root, the root is the spot of ground the rim stands on. Model: tools/vista/wheel. Every timing is the painted game's (game/js/broken-wheel.js, feature/enemies-polish).
/* ctx, everything optional, the same as for the Bellwraith (bellwraith.js): assets, loader, url / gltf, ground, material, snow, light.
   The wheel is never told how to turn: move the root and it turns exactly as far as it travels, and leans into every bend.
   States, for play(name, {loop, fade, speed, ...}) -> seconds:
     idle    stands and fights the ropes                       roll    the same on the move.  {wake: true} he cries out first
     wind    .60  digs in, the iron begins to glow             charge  1.7 at most: the rush. Yours to end earlier, with fall
     fall    his own weight throws him: lies after about .8 s, over .7 s later (the length returned is exact, it depends on how he leaned)
     down    2.7  on his back; heaves twice and drops          {length} the painted game gives 2.7/1.3 below half his health
     rise    2.0  rolls up on his own rim, turning {turn} radians on the way. In this state, and only here, HE MOVES HIS OWN ROOT (place and yaw); afterwards it is yours again
     die     falls (or stays lying), goes slack, lies 1.8, burns to ash in 1.6. Call setGone yourself and the burning is yours
     hit .35, stagger .72   play over whatever he is doing, never stop it: nothing stops him, as in the painted game
   Events, onEvent(fn), {name, t, clip, position, strength ..}; cue, g, pick, r name the painted game's sound for it (tools/wheel/sounds.py: dig strain thud crash stud hit), its loudness, take and pitch:
     digs_in  rush_starts  topples  crashes  strains  heave_lands  stands  up  dies  burns  impact (from impact()) , chain (a chain whips the ground, strength 0..1),
     cleat (each of the 20 as it bites the ground: x, z, yaw, speed: tracks and sparks), stud (eight a turn, for the sound)
   In the Vista: put w.lamp into place.lights before the World is made, and call w.enter(world) once afterwards. No shader code in here: standard glTF materials, driven by emissive colour and alpha cutoff alone. */
import * as THREE from 'three';
import {Weight,BIG} from './wheel-weight.js';import {Man} from './wheel-man.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Qn=()=>new THREE.Quaternion(),M4=()=>new THREE.Matrix4(),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ease=x=>{x=cl(x);return x*x*(3-2*x)},UP=Math.PI/2,TAU=Math.PI*2,turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const v=Array.from({length:8},()=>V()),q=Array.from({length:4},Qn),m0=M4(),m1=M4(),X1=V(1,0,0),Y1=V(0,1,0),ONE=V(1,1,1);
// the painted game's numbers. Metres a second, radians a second, seconds
export const WHEEL={hp:900,dmg:34,brush:12,see:13,lose:26,hunt:5.5,bend:2.5,wind:.60,rush:12,home:2.7,longest:1.7,down:2.7,rise:2.0,lie:.7,ashAfter:1.8,ash:1.6,fury:1.13,furyDown:1.3};
const LEN={idle:8.8,roll:8.8,wind:WHEEL.wind,charge:WHEEL.longest,fall:1.5,down:WHEEL.down,rise:WHEEL.rise,die:4.2,hit:.35,stagger:.72},OVER={hit:1,stagger:1};
// what can touch the ground when he leans, as x and distance from the hub: cleats, the edges of the tyre, the boss behind
const EDGE=[[-.128,1.389],[.128,1.389],[-.243,1.228],[-.17,1.297],[.216,1.228],[-.391,.05],[-.363,.13],[-.341,.262]];

/* ---- surfaces ---- */
const SNOW={wood:.34,iron:.22,tyre:.10,cleat:0,man:.42};
async function vista(ctx){const mod=await import('./material.js'),/* and seen where nothing shines on him */lit=ctx.lit=await import('../gpu/foes/wheel-lit.js').catch(()=>null);return(m,kind,o={})=>{const n=m.name.replace('wheel_',''),s=mod.fromGLTF(m,{ground:false,glaze:.15,dynamic:true,foliage:0,shelter:ctx.snow!==undefined?1:.8,...({wood:{porous:.5,film:.35,vary:.2,vertexColors:true},iron:{porous:0,film:.25,vary:.15,vertexColors:true},tyre:{porous:0,film:.18,vary:.12,vertexColors:true},cleat:{porous:0,film:0,vary:.05,vertexColors:true},man:{doubleSided:true,porous:.35,film:.45,vary:.10}}[n]),snow:SNOW[n]*(ctx.snow??1),...(kind==='live'?{own:true}:{})});if(o.instanced)s.defines.USE_INSTANCING='';return lit?lit.dress(s,n):s}}
const plain=()=>m=>{m=m.clone();for(const k of ['map','normalMap','roughnessMap','emissiveMap'])if(m[k])m[k].anisotropy=16;return m};
// the two things that are ever done to a surface, for a material of the Vista or of three.js
const shine=(m,r,g,b)=>{const u=m.uniforms?.uEmit;if(u)u.value.set(r,g,b);else if(m.emissive){m.emissive.setRGB(r,g,b);m.emissiveIntensity=1}},cutoff=(m,a)=>{const u=m.uniforms?.uAlpha;if(u)u.value=a;else m.alphaTest=a};

const files=new Map();
async function load(ctx){if(ctx.gltf)return ctx.gltf;const url=ctx.url||new URL('../assets/wheel/wheel.glb',import.meta.url).href,a=ctx.assets;if(a)return a.once('g'+url,()=>a.g.loadAsync(url).then(g=>a.fit?a.fit(g):g));if(!files.has(url))files.set(url,(async()=>{const l=ctx.loader||new(await import('../lib/addons/loaders/GLTFLoader.js')).GLTFLoader();return l.loadAsync(url)})());return files.get(url)}
// {size, look}: metres across, and which one of them. With a size he is one of the pack, small and quick (brokenwheel-small.js); without, he is the big one, exactly as he always was
export async function createBrokenWheel(ctx={},{size,look,tone,mirror}={}){if(size)return(await import('./brokenwheel-small.js')).createSmallWheel(ctx,{size,look,tone,mirror});const g=await load(ctx),J=g.parser.json,spare={};await Promise.all(J.meshes.map(async(m,i)=>{if(/^chain_link|_shadow$/.test(m.name)){let o=await g.parser.getDependency('mesh',i);o.traverse?.(x=>{if(x.isMesh)o=x});spare[m.name]=o}}));return new BrokenWheel(g,spare,ctx.material||(ctx.assets?await vista(ctx):plain()),ctx)}

export class BrokenWheel{
 constructor(g,spare,make,ctx){if(!g)return;/* the small ones are put together differently */this.info=(()=>{let k;g.scene.traverse(n=>{k??=n.userData?.brokenwheel});return k})();const K=this.info;this.ground=ctx.ground||null;this.lit=ctx.lit;this.radius=K.radius;this.height=K.height;this.turnR=K.way/TAU;this.stats=WHEEL;
  // root: where he stands. tip: leans and falls. rim: the wheel, turning
  this.root=new THREE.Group();this.root.name='brokenwheel';this.tip=new THREE.Group();this.tip.matrixAutoUpdate=false;this.rim=new THREE.Group();this.rim.name='rim';this.root.add(this.tip);this.tip.add(this.rim);this.weight=new Weight(BIG);
  const src={};g.scene.traverse(m=>{if(m.isMesh)src[m.name]=m});const live=src.man_live,sk=live.skeleton;
  this.J=sk.bones.map((b,i)=>{if(!i)return this.rim;const n=new THREE.Object3D();n.name=b.name;n.position.copy(b.position);return n});this.up=sk.bones.map((b,i)=>i?sk.bones.indexOf(b.parent):-1);this.J.forEach((n,i)=>{if(i)this.J[this.up[i]].add(n)});this.b=Object.fromEntries(this.J.map(n=>[n.name,n]));this.rest=this.J.map(n=>n.position.clone());
  // meshes
  this.meshes=[];this.skins={};const put=(o,to)=>{o.frustumCulled=false;o.castShadow=o.receiveShadow=true;to.add(o);this.meshes.push(o);return o},mat=(m,kind,o)=>{const s=make(m,kind,o),n=m.name.replace('wheel_','');(this.skins[n]??=[]).push(s);return s},shadow=(o,s)=>{const b=new THREE.BufferGeometry();b.setIndex(s.geometry.index);b.setAttribute('position',o.geometry.attributes.position);b.setAttribute('uv',o.geometry.attributes.uv);o.userData.simple=b};
  for(const n of ['wheel_wood','wheel_tyre','wheel_cleats','wheel_irons','man_tied']){const s=src[n],o=put(new THREE.Mesh(s.geometry,mat(s.material,n)),this.rim);o.name=n;/* shadowRoot: its shadow goes where it goes. Without it the renderer hangs all that is stiff on his root, and the shadow of the wheel neither turned nor leant nor fell with him (gpu/shadows.js, movers) */o.userData={dynamic:true,shadowRoot:true};if(n==='wheel_wood')o.userData.simple=spare.wheel_shadow.geometry;else if(n==='man_tied')shadow(o,spare.man_tied_shadow);else if(n==='wheel_tyre')o.userData.simple=hoop();else o.userData.noShadow=true}
  this.loose=this.meshes.filter(m=>m.name==='wheel_tyre'||m.name==='wheel_cleats');/* the iron on his rim: it can spring off when he dies (fight-wheel.js) */
  {const G=live.geometry;this.bend=new Bend(G,sk.boneInverses);const h=new THREE.BufferGeometry();h.setIndex(G.index);h.setAttribute('uv',G.attributes.uv);h.setAttribute('position',this.bend.pos);h.setAttribute('normal',this.bend.nor);h.setAttribute('aPrev',this.bend.prev);h.boundingSphere=new THREE.Sphere(V(.2,0,0),1.6);const o=this.body=put(new THREE.Mesh(h,mat(live.material,'live')),this.rim);o.name='man_live';o.userData={dynamic:true,own:true};shadow(o,spare.man_live_shadow)}
  // the two ends of the chain that once stopped him
  {const s=spare.chain_link,n=K.links.reduce((a,b)=>a+b,0),geo=s.geometry.clone(),o=this.links=put(new THREE.InstancedMesh(geo,mat(s.material,'chain',{instanced:true}),n),this.root);o.name='chains';o.matrixAutoUpdate=false;o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);const p=new THREE.InstancedBufferAttribute(new Float32Array(n*16),16).setUsage(THREE.DynamicDrawUsage);geo.setAttribute('aPrevM',p);const low=spare.chain_link_shadow.geometry.clone();low.setAttribute('aPrevM',p);o.userData={dynamic:true,wide:true,thin:true,simple:low};this.chains=K.links.map((n,i)=>new Chain(n,K.pitch,K.hooks[i],i))}
  // clips: node, kind and keys; every key stands the same time apart
  const N=new Map(this.J.map((n,i)=>[n.name,i]));this.data=Object.fromEntries(g.animations.map(a=>[a.name,{end:a.duration,T:a.tracks.map(t=>{const [n,k]=t.name.split('.');return{i:N.get(n),k:k==='quaternion'?0:k==='position'?1:2,v:t.values,n:t.times.length}})}]));this.clips=Object.keys(LEN);
  const S=(p,x,y,z)=>{const o=new THREE.Object3D();o.position.set(x,y,z);p.add(o);return o},B=this.b;this.sockets={hub:S(this.rim,0,0,0),chest:S(B.Ribs,.18,.18,0),head:S(B.Neck,.08,.15,-.02),hook_a:S(this.rim,...K.hooks[0]),hook_b:S(this.rim,...K.hooks[1]),contact:S(this.root,0,0,0),center:S(this.root,0,1.4,0)};
  this.lampOn=S(this.root,.1,.5,0);this.lamp={kind:'steady',pos:[0,-90,0],on:this.lampOn,each:1,shadow:false,air:false,color:[1,.33,.06],power:3.2,radius:.12,range:7,body:[0,0,0]};if(ctx.light){this.light=new THREE.PointLight(0xff8230,0,8,2);this.lampOn.add(this.light)}
  this.fns=[];this.base=new Map();for(const l of Object.values(this.skins))for(const m of l)if(m.uniforms?.uSnowK)this.base.set(m,m.uniforms.uSnowK.value);this.reset()}
 reset(){this.clock=(this.clock??0);this.t=0;this.spin=0;this.sp=this.om=this.bank=this.tilt=this.tiltV=this.sit=this.jar=0;this.reel=this.reelV=1;this.fell=false;this.lay=null;this.pull=0;this.w=0;this.ct=0;this.heat=this.ember=0;this.min=0;this.gone=0;(this.man??=new Man()).reset();this.own=false;this.calm=1;this.lift=0;this.fury=false;this.slack=0;this.wh=V();this.whV=V();this.air=V();this.airV=V();this.old=null;this.first=true;this.slope=Qn();this.high=0;this.breath=Math.random()*8;for(const c of this.chains)c.fresh=true;for(const m of this.meshes)m.visible=true;this.weight.reset();for(const m of this.loose||[]){m.position.set(0,0,0);m.quaternion.identity()}this.state='idle';this.loop=true;this.speed=1;this.ended=false;this.len=LEN.idle;this.setGone(0);this.own=false;return this}

 /* ---- what the fight calls ---- */
 play(name,{loop,fade=.2,speed=1,length,turn:to=0,wake}={}){if(!(name in LEN))throw Error('brokenwheel: no state '+name);
  if(OVER[name]){this.jar=Math.max(this.jar,name==='hit'?1:1.7);if(name==='stagger'){this.whV.z+=6.5;this.whV.y+=(Math.random()-.5)*7;this.reel=0;this.reelV=speed}else this.whV.z+=1.5;return LEN[name]/speed}
  void fade;/* wheel and weight carry over by themselves; his body blends as fast as in the painted game */this.state=name;this.t=0;this.speed=speed;this.loop=loop??(name==='idle'||name==='roll');this.ended=false;this.len=(name==='down'&&length||LEN[name]);
  if(name==='roll'&&wake)this.emit('strains',{cue:'strain',g:.9,pick:1});if(name==='wind')this.emit('digs_in',{cue:'dig',g:1});if(name==='charge')this.emit('rush_starts',{cue:'thud',g:.5,strength:1});
  if(name==='fall'){this.fell=false;this.tiltV=.9;this.tilt=Math.max(0,this.bank);this.bank=Math.min(0,this.bank);this.len=this.fallTime()+WHEEL.lie;this.emit('topples',{cue:'strain',g:.6,pick:2})}
  if(name==='down'){this.fell=true;this.tilt=UP;this.heave=0}
  if(name==='rise'){this.fell=true;this.stood=false;this.face0=this.root.rotation.y;const o=this.reach();this.mid0=[this.root.position.x+Math.cos(this.face0)*o,this.root.position.z-Math.sin(this.face0)*o];this.swing=to;this.emit('strains',{cue:'strain',g:1,pick:0})}
  if(name==='die'){this.lay=null;this.ashed=false;if(this.tilt>1.3)this.fell=true;else{this.fell=false;this.tiltV=Math.max(this.tiltV,.8)}this.len=(this.fell?0:this.fallTime())+WHEEL.ashAfter+WHEEL.ash;this.emit('dies')}
  if(name==='idle'||name==='roll'||name==='wind'||name==='charge')this.fell=false;return this.len/speed}
 onEvent(fn){this.fns.push(fn);return()=>{this.fns=this.fns.filter(f=>f!==fn)}}
 emit(name,o={}){const low=this.fell;for(const f of this.fns)f({clip:this.state,t:this.t,position:(low?this.sockets.center:this.sockets.contact).getWorldPosition(V()),...o,name})}
 // the heat he shows by himself follows his state; setHeat(0..1) is the least it may be. Below half his health set fury = true: he smoulders on
 setHeat(k){this.min=cl(k)}
 // 0 whole .. 1 burned to ash
 setGone(k){this.own=true;this.gone=cl(k);for(const n in this.skins)for(const m of this.skins[n])cutoff(m,this.gone>0?.004+this.gone*.999:.004);const on=this.gone<1;for(const m of this.meshes)m.visible=on}
 // a blow. x, z: where it drives him, in the world. k: how hard, 1 is a sword
 flinch(x,z,k=1){const l=Math.hypot(x,z)||1,d=v[0].set(x/l,0,z/l).applyQuaternion(this.rim.getWorldQuaternion(q[0]).invert());this.jar=Math.max(this.jar,k);this.reels(x/l,z/l,k);this.whV.z+=d.x*3.2*k;this.whV.y-=d.z*3.0*k;this.whV.x+=d.y*1.5*k;this.man.hit(d.x,d.z,k)}
 // what is seen of it: the whole wheel reels, or, lying, one side of him jumps
 reels(x,z,k){const a=this.face??this.root.rotation.y,s=Math.sin(a),c=Math.cos(a);this.weight.blow(x*c-z*s,x*s+z*c,k,this.fell);if(this.fell)this.weight.knock(x,z,k)}
 // he has run over a man or been turned aside: he is held up for a moment, and reels
 meets(x,z,k=1){this.reels(-x,-z,k)}
 // he has met something: a man, a wall, a crate. Shakes him and tells everyone
 impact(x,z,k=1){this.jar=Math.max(this.jar,k);this.struck=true;this.whV.z-=4*k;this.emit('impact',{cue:'thud',g:k,strength:k,position:V(x,this.root.position.y+.8,z)})}
 // the painted game's question: is a body of radius r at x, z under the rim
 under(x,z,r=.34){const a=this.root.rotation.y,s=Math.sin(a),c=Math.cos(a),X=x-this.root.position.x,Z=z-this.root.position.z,u=X*c-Z*s,w=X*s+Z*c;return!this.fell&&Math.abs(u)<.34+r&&w<.95+r&&w>-.6}
 // where a sword finds him, as in the painted game: over the rim while he stands, over the spokes when he lies
 stance(){const k=Math.abs(Math.sin(this.tilt)),o=this.reach(),a=this.root.rotation.y,p=this.root.position;return{x:p.x+Math.cos(a)*o,z:p.z-Math.sin(a)*o,r:k>.7?1.05:this.sp>2?.15:.6,mid:1.4-.9*k,top:3-1.7*k,lying:this.fell}}
 reach(t=this.tilt){const px=-.30*ease(t/1.2);return px*(1-Math.cos(t))-1.4*Math.sin(t)}
 enter(world){world.solid.add(this.root);this.root.updateMatrixWorld(true);for(const m of this.meshes){const u=m.material.uniforms?.uPrevModel;if(u&&!m.userData.own){m.userData.prev=u.value;u.value.copy(m.matrixWorld)}world.dynamic.push(m)}this.ground??=(x,z)=>world.ground(x,z);this.live=world.lamps.find(l=>l.on===this.lampOn);if(this.live)this.live.up=0;return this}
 leave(world){world.solid.remove(this.root);world.dynamic=world.dynamic.filter(m=>!this.meshes.includes(m));if(this.live)this.live.up=0}

 /* ---- one moment ---- */
 // the way he goes over: slow at first, then all at once
 step(h){this.tiltV+=h*(1.4+Math.sin(cl(this.tilt,0,UP))*8.5);this.tilt+=this.tiltV*h}
 fallTime(){const a=this.tilt,b=this.tiltV;let t=0;while(this.tilt<UP&&t<3){this.step(1/240);t+=1/240}this.tilt=a;this.tiltV=b;return t}
 topple(dt){if(this.fell){const s=this.t-this.fellAt;this.tilt=UP-.13*Math.exp(-s*5)*Math.abs(Math.sin(s*11));return}this.acc=(this.acc||0)+dt;while(this.acc>=1/240&&this.tilt<UP){this.acc-=1/240;this.step(1/240)}if(this.tilt<UP)return;this.acc=0;this.tilt=UP;this.fell=true;this.fellAt=this.t;this.hard=true;this.jar=1.2;this.whV.z-=7;this.man.flop(1);this.emit('crashes',{cue:'crash',g:1,strength:1})}
 update(dt,{wind}={}){dt=Math.min(dt,.1);this.clock+=dt;const S=this.state,W=WHEEL,p=this.root.position,sdt=dt*this.speed;let heat=0;this.t+=sdt;const t=this.t;
  // how far he has been moved, and how sharply turned
  const f0=this.old?this.old.a:this.root.rotation.y,yaw=this.root.rotation.y,dx=this.old?p.x-this.old.x:0,dz=this.old?p.z-this.old.z:0,far=Math.hypot(dx,dz)>2.5;let ds=far?0:dx*Math.sin(yaw)+dz*Math.cos(yaw);if(this.fell)ds=0;if(dt>0){const k=1-Math.exp(-dt*30);this.sp+=((far?0:ds/dt)-this.sp)*k;this.om+=((far?0:turn(yaw,f0)/dt)-this.om)*(1-Math.exp(-dt*18))}
  if(ds)this.tread(ds);
  if(S==='idle'||S==='roll'){heat=S==='roll'?(this.fury?.30:.12):.05;if(this.t>=this.len&&this.loop)this.t-=this.len}
  else if(S==='wind')heat=.3+.7*cl(t/W.wind);
  else if(S==='charge')heat=1;
  else if(S==='fall'){this.topple(sdt);heat=.6*Math.exp(-t*2)}
  else if(S==='down')this.lie(t);
  else if(S==='rise')this.stand(t,dt);
  else if(S==='die'){if(!this.fell||this.fellAt!==undefined&&t-this.fellAt<1.2)this.topple(sdt);if(this.fell){this.lay??=t;const a=(t-this.lay-W.ashAfter)/W.ash;if(a>=0&&!this.ashed){this.ashed=true;this.emit('burns')}if(!this.own&&a>0){this.setGone(a);this.own=false}}}
  if(!this.loop&&t>=this.len&&!this.ended){this.ended=true;if(S==='rise'){this.tilt=this.tiltV=this.pull=0;this.fell=false;this.emit('up')}}
  if(!this.fell&&(S==='idle'||S==='roll'||S==='wind'||S==='charge')){this.tilt*=Math.exp(-dt*7);this.pull*=Math.exp(-dt*6);if(Math.abs(this.tilt)<1e-4)this.tilt=0}
  // he leans into every bend
  const upright=!this.fell&&S!=='fall'&&S!=='die'&&S!=='rise',lean=upright?cl(-this.sp*this.om/9.8*.55,-.55,.55):0;this.bank+=(lean-this.bank)*Math.min(1,dt*7);this.jar*=Math.exp(-dt*7);this.sit+=((this.fell&&S!=='rise'?1:0)-this.sit)*Math.min(1,dt*(S==='rise'?5:7));
  this.heat+=(Math.max(heat,this.min)-this.heat)*Math.min(1,dt*8);this.ember=Math.max(this.heat,this.ember-dt*(.10+.45*this.ember));
  this.old={x:p.x,z:p.z,a:this.root.rotation.y};this.drags(dt,dx,dz,far);this.place(dt,ds);this.pose(dt,wind,dx,dz);this.glow(dt);this.root.updateMatrixWorld(true);
  m0.copy(this.root.matrixWorld).invert();this.links.matrix.copy(m0);this.links.matrixWorld.identity();{const P=this.links.geometry.attributes.aPrevM,A=this.links.instanceMatrix;P.array.set(A.array);let i=0;for(const c of this.chains){c.step(dt,this.rim.matrixWorld,this.ground,p.y,wind,this.clock,s=>this.emit('chain',{strength:s,position:c.p[c.n].clone()}));i=c.lay(A.array,i)}if(this.first)P.array.set(A.array);P.needsUpdate=A.needsUpdate=true}
  if(this.body.visible)this.bend.run(this.J,this.up,this.rim.matrixWorld,this.air,this.clock,this.gust??0,this.first);this.first=false}
 // whatever changes his way pulls at the man on the ropes as well: he is thrown forward when the wheel is held up, and back when it leaps away
 drags(dt,dx,dz,far){if(!(dt>0))return;const w=this.weight,x=far?0:dx/dt,z=far?0:dz/dt,e=w.new||far||this.thrown?1:1-Math.exp(-dt*24),X=(x-w.vx)*e,Z=(z-w.vz)*e,l=Math.hypot(X,Z);w.vx+=X;w.vz+=Z;if(e===1||l<.02){w.new=false;return}const k=Math.min(1,1.9/l),d=v[0].set(X*k,0,Z*k).applyQuaternion(this.rim.getWorldQuaternion(q[0]).invert()),E=this.whV;E.z-=d.x*.9;E.y+=d.z*.8;E.x-=d.y*.45}
 // rolling: the wheel turns as far as it travels, and every cleat that comes down is told
 tread(ds){const a0=this.spin,a1=this.spin=a0+ds/this.turnR,v=Math.abs(this.sp),D=Math.PI/180,p=this.root.position,yaw=this.root.rotation.y;const lo=Math.min(a0,a1),hi=Math.max(a0,a1);for(let i=0;i<20;i++){const at=(180-this.info.cleats[i])*D,n=Math.ceil((lo-at)/TAU);if(at+n*TAU<hi){const b=(at+n*TAU-a1)*this.turnR;this.emit('cleat',{x:p.x+Math.sin(yaw)*b,z:p.z+Math.cos(yaw)*b,yaw,speed:v,strength:cl(v/12),index:i,position:V(p.x+Math.sin(yaw)*b,p.y,p.z+Math.cos(yaw)*b)})}}
  if(Math.floor(a0*8/TAU)!==Math.floor(a1*8/TAU))this.emit('stud',{cue:'stud',g:.30+v*.05,r:.94+v*.012,strength:cl(v/12)})}
 // on his back. He lies there; then he throws himself against the straps, twice, and drops
 lie(t){const T=this.len;let y=0;this.pull=0;[T-1.55,T-.75].forEach((a,i)=>{const q=(t-a)/(.62+i*.06);if(q>-.35&&q<1)this.pull=q<0?-.6*ease((q+.35)/.35):-.6+1.6*ease(q/.3)-ease((q-.5)/.5);if(q>0&&q<1)y=(.17+i*.20)*(q<.55?ease(q/.55):1-((q-.55)/.45)**2.2);if(this.heave===i&&q>0){this.heave+=.5;this.emit('strains',{cue:'strain',g:.7+i*.15,pick:1+i})}if(this.heave===i+.5&&q>=1){this.heave=i+1;this.jar=.8;this.whV.z-=3;this.emit('heave_lands',{cue:'thud',g:.55+i*.2,strength:.5+i*.3})}});this.tilt=UP-y}
 // the way a dropped coin settles, run backward: round on his own rim, higher and tighter, until he is up. He goes a little too far and catches himself
 stand(t,dt){const q=cl(t/WHEEL.rise),a=cl((q-.06)/.66),up=a*a*(1.9-.9*a),wob=q>.72?Math.exp(-(q-.72)*9)*Math.sin((q-.72)*26):0,f0=this.root.rotation.y,p=this.root.position;this.pull=q<.10?-.7*ease(q/.10):q<.72?-.7+1.7*ease((q-.10)/.16):1-ease((q-.72)/.2);
  this.tilt=UP*(1-up)+.07*Math.sin(a*15)*(1-a)*a*2-.30*wob;const f=this.face0+this.swing*ease(a)**.9;this.root.rotation.y=f;this.spin-=turn(f,f0)*Math.max(0,Math.sin(this.tilt));const o=this.reach();p.x=this.mid0[0]-Math.cos(f)*o;p.z=this.mid0[1]+Math.sin(f)*o;if(this.ground){const g=this.ground(p.x,p.z);if(g!=null&&Math.abs(g-p.y)<.6)p.y+=(g-p.y)*Math.min(1,dt*14)}
  if(q>.72&&!this.stood){this.stood=true;this.jar=1;this.fell=false;this.emit('stands',{cue:'thud',g:.8,strength:.8})}}
 // staggered: thrown nearly over on his back, caught, thrown the other way, still
 sway(dt){if(this.reel>=1)return 0;this.reel=Math.min(1,this.reel+dt*this.reelV/LEN.stagger);const r=this.reel;return .30*Math.sin(r*TAU*1.05)*(1-r)**1.1*(1-.75*this.sit)}
 // rim, lean and ground
 place(dt,ds){const a=this.spin%TAU,d=((a/TAU*360)%360+360)%360,j=Math.floor(d)%360,s=this.info.sup,h=s[j]+(s[(j+1)%360]-s[j])*(d-Math.floor(d)),still=this.state==='idle'&&Math.abs(this.sp)<.05;
  // standing, he rocks on his cleats with every pull at the ropes
  this.rock=(this.rock??0)+((still?1:0)-(this.rock??0))*Math.min(1,dt*2);const Q=this.weight,on=Q.along(dt,ds/Math.max(dt,1e-4),this.struck),rk=this.rock*(.020*Math.sin(this.clock*1.13)+.012*Math.sin(this.clock*2.9+1)+(this.gust??0)*.012)+on/this.turnR,lean=Q.lean(this.bank+this.tilt+Math.sin(this.clock*38)*.02*this.jar+this.sit*(.105-.035*this.jar)+this.rock*.012*Math.sin(this.clock*.83)+this.sway(dt),dt,{free:this.fell?0:1-ease(this.tilt/.7),hard:this.hard})-Q.lie(dt);this.hard=this.struck=false;if(Q.slap>.5)this.emit('slaps',{strength:cl(Q.slap/2.5)});
  this.rim.position.set(0,h,0);this.rim.rotation.set(a+rk,0,0);const px=-.30*ease(this.tilt/1.2),sn=Math.sin(lean),co=Math.cos(lean);let low=1e9;for(const [x,r] of EDGE){const e=(x-px)*sn+h*co-r*Math.abs(co);if(e<low)low=e}
  // the ground is not flat: rolling, the highest stone under the rim carries him; lying, he rests on the slope
  let y=0;const G=this.ground,p=this.root.position,yaw=this.root.rotation.y,sy=Math.sin(yaw),cy=Math.cos(yaw),fl=ease(this.tilt/1.2);let nx=0,nz=0;if(G){if(fl<.98){let m=-9;for(let i=-8;i<=8;i++){const u=i*.11,g=G(p.x+sy*u,p.z+cy*u);if(g==null||Math.abs(g-p.y)>.55)continue;m=Math.max(m,g-p.y+Math.sqrt(1.95-u*u)-1.3964)}if(m>-9)y+=m*(1-fl)}
   if(fl>.02){const o=this.reach(),mx=p.x+cy*o,mz=p.z-sy*o,H=[];let c=0,A=0,B=0,n=0;for(let i=0;i<12;i++){const w=i*TAU/12,X=Math.sin(w)*1.15,Z=Math.cos(w)*1.15,g=G(mx+X,mz+Z);if(g==null||Math.abs(g-p.y)>.9)continue;H.push([X,Z,g-p.y]);c+=g-p.y;A+=X*(g-p.y);B+=Z*(g-p.y);n++}if(n>8){c/=n;nx=cl(A/n/.66,-.45,.45);nz=cl(B/n/.66,-.45,.45);let r=0;for(const [X,Z,g] of H)r=Math.max(r,g-c-nx*X-nz*Z);this.high+=((c+r*.6)*fl-this.high)*(this.first?1:Math.min(1,dt*10));y+=this.high}/* struck, he rocks: on the edge that is down, so the rest of him comes up */const [a,b]=Q.rocks(dt);nx+=a*fl;nz+=b*fl;y+=1.15*Math.hypot(a,b)*fl}}
  this.lift=Q.road(p.y,y,this.first?-1:dt);if(Q.fell>.9&&this.sp>1.5)this.emit('jolts',{strength:cl(Q.fell/3)});{const X=nx*cy-nz*sy,Z=nx*sy+nz*cy,l=1/Math.hypot(X,1,Z);q[0].setFromUnitVectors(Y1,v[0].set(-X*l,l,-Z*l));q[1].identity().slerp(q[0],fl);this.slope.slerp(q[1],this.first?1:1-Math.exp(-dt*(10+22*fl)))}
  const o=this.reach(),M=this.tip.matrix.makeRotationZ(lean);M.setPosition(px-px*co,-low-px*sn,0);/* the slope turns him about where his middle lies */m0.makeTranslation(o*fl,0,0);m1.makeRotationFromQuaternion(this.slope);M.premultiply(m1.premultiply(m0).multiply(m0.makeTranslation(-o*fl,0,0)));const yo=Q.turn(yaw,dt,1-fl)*(1-fl)+Q.y;if(yo)M.premultiply(m1.makeRotationY(yo));M.elements[13]+=this.lift;M.elements[14]+=on;this.tip.matrixWorldNeedsUpdate=true;
  this.sockets.center.position.set(o,this.lift+1.4-.95*fl,0);this.lampOn.position.set(o*fl+.35*(1-fl),this.lift+.45+.25*fl,.1)}
 // his body: the two recorded moves, blended as in the painted game, and on top of them what weight and blows do to him
 pose(dt,wind,dx,dz){const S=this.state,W=WHEEL,t=this.t,J=this.J,dead=S==='die',act=S==='wind'||S==='charge'||S==='fall'||S==='down',D=this.data;this.w=cl(this.w+dt*(act?6:-3));const w=ease(this.w)*.9;this.ct=S==='wind'?1.1*cl(t/W.wind):S==='charge'?1.1+cl(t,0,1.1):S==='fall'?2.22+cl(t,0,.5):S==='down'?2.72+cl(t,0,1.08):this.ct;this.slack+=((dead?1:0)-this.slack)*Math.min(1,dt*3.2);this.breath+=dt*(1+(S==='rise'?1.4:S==='down'?.7:0))*(1-this.slack);
  this.J.forEach((n,i)=>{if(i){n.position.copy(this.rest[i]);n.quaternion.identity();n.scale.set(1,1,1)}});const read=(T,x,o)=>{x=cl(x*(T.n-1),0,T.n-1.001);const i=x|0,k=x-i,z=T.k?3:4,A=T.v;if(!T.k)o.fromArray(A,i*4).slerp(q[3].fromArray(A,i*4+4),k);else o.set(A[i*z]+(A[i*z+z]-A[i*z])*k,A[i*z+1]+(A[i*z+z+1]-A[i*z+1])*k,A[i*z+2]+(A[i*z+z+2]-A[i*z+2])*k);return o},key=['quaternion','position','scale'];
  const c=D.Captive,l=D.Last_Revolution;for(const T of c.T)read(T,this.breath%c.end/c.end,J[T.i][key[T.k]]);if(w>0)for(const T of l.T){const o=J[T.i][key[T.k]];if(T.k)o.lerp(read(T,this.ct/l.end,v[1]),w);else o.slerp(read(T,this.ct/l.end,q[2]),w)}
  const B=this.b,k=this.pull*(1-this.slack);if(k){B.Ribs.rotateZ(-.20*k);B.Neck.rotateZ(-.34*k);B.Neck.rotateY(.10*Math.sin(this.breath*17)*Math.max(0,k));B.Elbow_R.rotateZ(-.16*k);B.Shoulder_R.rotateZ(-.16*k);B.Shoulder_L.rotateZ(-.16*k);B.Knee_L.rotateZ(.14*k)}
  // which way is down for him, now that the wheel has turned
  const a=this.spin,ln=this.tilt+this.bank,down=v[2].set(-Math.sin(ln),-Math.cos(ln)*Math.cos(a),Math.cos(ln)*Math.sin(a)),h=Math.min(dt,.05),sl=this.slack,H=this.wh,E=this.whV;E.x+=(-(H.x-down.z*(.10+.42*sl))*90-E.x*(9-3*sl))*h;E.z+=(-(H.z-(down.x*.10-.45*sl*(1+down.x*.4)))*90-E.z*(9-3*sl))*h;E.y+=(-H.y*90-E.y*9)*h;H.addScaledVector(E,h);H.clampScalar(-.55,.55);
  B.Ribs.rotateZ(H.z*.45);B.Ribs.rotateY(H.y*.4);B.Neck.rotateZ(H.z*(.8+.3*sl));B.Neck.rotateY(H.y*.6);B.Neck.rotateX(H.x);B.Locks.rotateX(H.x*.6+Math.sin(this.clock*7)*.05*(this.gust??0));B.Locks.rotateZ(H.z*.5);if(sl>0){B.Mandible.quaternion.slerp(q[0].setFromAxisAngle(v[3].set(0,0,1),-.10),sl);if(sl>.01)B.Ribs.scale.lerp(ONE,sl)}
  /* what he does himself (wheel-man.js). Flying, he feels it when the wheel strikes */{const T=this.thrown,M=this.man;if(T){const u=T.v.y-M.vy;if(u>1.6)M.flop(u/6);M.vy=T.v.y}const e=this.hero,calm=1-cl((Math.abs(this.sp)-.4)/1.4);M.step(h,B,{H,pull:this.pull,slack:sl,lies:calm,dead:dead?t:-1,see:e&&calm>0&&!dead?this.sees(e):null})}
  // rags and locks: they fall where down is, a little late, and the storm has them
  let wx=0,wz=0,g=0;const p=this.root.position;if(typeof wind?.gust==='function'){g=wind.gust(p.x,p.z);const s=wind.speed?wind.speed(p.x,p.z):1.7+3.9*g;wx=wind.x*s;wz=wind.z*s}else if(wind){wx=wind.x||0;wz=wind.z||0;g=cl((Math.hypot(wx,wz)-1.5)/4)}this.gust=(this.gust??g)+(g-(this.gust??g))*Math.min(1,dt*5);
  if(dt>0&&Math.hypot(dx,dz)<2.5){wx-=dx/dt*.55;wz-=dz/dt*.55}const wl=v[3].set(wx,0,wz).applyQuaternion(q[0].setFromRotationMatrix(this.rim.matrixWorld).invert()),T=v[4].set(down.x*.05+wl.x*.018,(down.y+1)*.085+wl.y*.018,down.z*.10+wl.z*.018).clampLength(0,.20),A=this.air,Z=this.airV;for(let n=Math.ceil(h/.01),i=0;i<n;i++){const e=h/n;Z.addScaledVector(v[5].subVectors(T,A),130*e).multiplyScalar(Math.exp(-7*e));A.addScaledVector(Z,e)}A.clampLength(0,.24)}
 // hero {x,y,z}, given by the fight: whom he looks at. Where that one's eyes are from his, in the space of the wheel
 sees(e){const b=this.b.Neck;return(this.eye??=V()).set(e.x,(e.y||0)+1.5,e.z).sub(v[6].setFromMatrixPosition(b.matrixWorld)).applyQuaternion(q[0].setFromRotationMatrix(m0.extractRotation(this.rim.matrixWorld)).invert())}
 // the iron: bright while he grinds, then cooling from the edges in; and what it throws on the ground. Turning to ash the same pictures glow where he will go next
 glow(dt){this.lit?.tune();const h=this.heat,e=Math.max(h,this.ember*.8),fl=1+.05*Math.sin(this.clock*23)+.03*Math.sin(this.clock*51),g=this.gone,burn=g>0?1.6*ease(g/.10)*Math.min(24,(1-g*.92)**-4)*(1-ease((g-.55)/.45)):0,I=4.2*e**1.7*fl,S=this.skins,all=(n,r,a,b)=>{for(const m of S[n]||[])shine(m,r,a,b)},hot=k=>[k,k*(.24+.26*e),k*.22*e*e];
  const c=hot(I*(1-g)+burn*2),y=hot(I*.62*(1-g)+burn);all('cleat',...c);all('tyre',...y);all('wood',burn,burn*.62,burn*.36);all('iron',burn,burn*.8,burn*.5);all('man',burn,burn*.8,burn*.5);
  // no snow stays on what turns or glows
  const still=Math.abs(this.sp)<.2&&Math.abs(this.jar)<.3?1:0;this.calm+=(still?dt/9:-dt*2.5);this.calm=cl(this.calm);for(const [m,k] of this.base)m.uniforms.uSnowK.value=k*this.calm*(1-Math.min(1,e*1.2)*.8);
  const L=Math.min(1.15,h*1.1*(1-g)*fl+burn*.07);if(this.live)this.live.up=L*L;if(this.light)this.light.intensity=L*L*9}
}

// a length of torn chain that swings, drags and whips after him: the painted game's, with the storm in it, and unable to pass through the wheel
export class Chain{
 constructor(n,L,at,seed){this.n=n;this.L=L;this.rise=.03;this.at=V(...at);this.seed=seed*7.7;this.p=Array.from({length:n+1},()=>V());this.o=Array.from({length:n+1},()=>V());this.fresh=true;this.quiet=0;this.from=V();this.to=V();this.i0=M4()}
 step(dt,M,ground,y0,wind,t,hit){const P=this.p,O=this.o,n=this.n,L=this.L,at=this.to.copy(this.at).applyMatrix4(M);if(this.fresh||P[0].distanceTo(at)>2.5){P.forEach((p,i)=>{p.copy(at);p.y-=i*L;O[i].copy(p)});this.fresh=false}if(dt<=0)return;this.quiet-=dt;
  let wx=0,wz=0,g=0;if(typeof wind?.gust==='function'){g=wind.gust(at.x,at.z);const s=wind.speed?wind.speed(at.x,at.z):1.7+3.9*g;wx=wind.x*s;wz=wind.z*s}else if(wind){wx=wind.x||0;wz=wind.z||0;g=cl((Math.hypot(wx,wz)-1.5)/4)}
  const N=Math.max(1,Math.min(12,Math.ceil(dt/.007))),h=dt/N,from=this.from.copy(P[0]),inv=this.i0.copy(M).invert(),d=v[6],r=v[7],keep=Math.exp(-1.1*h);let slam=0;for(let s=1;s<=N;s++){for(let i=1;i<=n;i++){const p=P[i],o=O[i],w=.35+1.3*(.5+.5*Math.sin(i*.5+this.seed+t*2.9+1.3*Math.sin(t*1.7+i*.2))),ax=(wx*w-(p.x-o.x)/h)*1.15,az=(wz*w-(p.z-o.z)/h)*1.15,ay=-16+Math.sin(t*9+i*.9+this.seed)*7*g*g,vx=(p.x-o.x)*keep,vy=(p.y-o.y)*keep,vz=(p.z-o.z)*keep;o.copy(p);p.x+=vx+ax*h*h;p.y+=vy+ay*h*h;p.z+=vz+az*h*h}
   P[0].lerpVectors(from,at,s/N);for(let k=0;k<7;k++)for(let i=0;i<n;i++){const a=P[i],b=P[i+1];d.subVectors(b,a);const l=d.length()||1e-4,e=(l-L)/l;if(i){a.addScaledVector(d,e*.5);b.addScaledVector(d,-e*.5)}else b.addScaledVector(d,-e)}
   for(let i=1;i<=n;i++){const p=P[i],y=(ground?.(p.x,p.z)??y0)+this.rise;if(p.y<y&&p.y>y-1.2){if(i===n)slam=Math.max(slam,(O[i].y-p.y)/h);p.y=y;O[i].x+=(p.x-O[i].x)*.35;O[i].z+=(p.z-O[i].z)*.35;O[i].y=y}
    if(s===N||s&1){r.copy(p).applyMatrix4(inv);const R=Math.hypot(r.y,r.z);if(R<1.40&&r.x<.225&&r.x>-.30){const e=.225-r.x;if(r.x>-.12){r.x=.225;p.copy(r).applyMatrix4(M);if(e>.01)O[i].lerp(p,.5)}else if(R>1.24){const k=1.41/R;r.y*=k;r.z*=k;p.copy(r).applyMatrix4(M)}}}}}
  // iron does not stretch: whatever a jolt has torn apart is drawn together again, from the hook outward
  for(let i=0;i<n;i++){d.subVectors(P[i+1],P[i]);const l=d.length();if(l>L*1.02){d.multiplyScalar(1-L*1.02/l);P[i+1].sub(d);O[i+1].addScaledVector(d,-.9)}}
  if(slam>2.2&&this.quiet<=0){this.quiet=.16;hit(cl(slam/9))}}
 // links stand crosswise, every one turned against the last
 lay(A,q0){const P=this.p,d=v[6];for(let i=0;i<this.n;i++){d.subVectors(P[i+1],P[i]).normalize();q[0].setFromUnitVectors(Y1,d).multiply(q[1].setFromAxisAngle(Y1,(i%2?UP:0)+.25*Math.sin(i*2.3+this.seed)));m1.compose(v[7].addVectors(P[i],P[i+1]).multiplyScalar(.5),q[0],ONE);m1.toArray(A,(q0+i)*16)}return q0+this.n}
}

// what the tyre throws for a shadow when it is off the wheel
const hoop=()=>{const P=[],I=[],n=30;for(let i=0;i<n;i++){const a=i/n*TAU,s=Math.sin(a),c=Math.cos(a);for(const [x,r] of [[-.13,1.25],[.13,1.25],[.13,1.39],[-.13,1.39]])P.push(x,r*c,r*s);const o=i*4,e=(i+1)%n*4;for(let k=0;k<4;k++){const j=(k+1)%4;I.push(o+k,e+k,e+j,o+k,e+j,o+j)}}const g=new THREE.BufferGeometry();g.setIndex(I);g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(n*8),2));return g};
// Bends the man once a frame, in the space of the wheel he is tied to. aPrev is where every point was a frame ago in the world (the Vista needs that for its motion vectors)
export class Bend{
 constructor(G,inv){const p=G.attributes.position,n=this.n=p.count,ji=G.attributes.skinIndex,jw=G.attributes.skinWeight,l=G.attributes.uv1;this.P=p.array;this.N=G.attributes.normal.array;this.inv=inv;this.R=inv.map(()=>M4());const at=[0],J=[],W=[];for(let i=0;i<n;i++){let s=0;const m=J.length;for(let k=0;k<4;k++){const w=jw.getComponent(i,k);if(w>.004){J.push(ji.getComponent(i,k)*12);W.push(w);s+=w}}for(let k=m;k<W.length;k++)W[k]/=s;at.push(J.length)}this.at=Uint32Array.from(at);this.Jn=Uint16Array.from(J);this.W=Float32Array.from(W);this.L=Float32Array.from({length:n},(_,i)=>l?l.getX(i):0);this.S=Float32Array.from({length:n*2},(_,i)=>{const k=i>>1,h=l?l.getY(k)*6.283:0,a=p.getY(k)*7+p.getZ(k)*5+h;return i&1?Math.cos(a):Math.sin(a)});
  const A=()=>new THREE.BufferAttribute(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage);this.pos=A();this.nor=A();this.prev=A();this.M=new Float32Array(inv.length*12);this.last=new Float32Array(16)}
 back(){const X=this.pos.array,Z=this.prev.array,e=this.last;for(let i=0;i<X.length;i+=3){const x=X[i],y=X[i+1],z=X[i+2];Z[i]=e[0]*x+e[4]*y+e[8]*z+e[12];Z[i+1]=e[1]*x+e[5]*y+e[9]*z+e[13];Z[i+2]=e[2]*x+e[6]*y+e[10]*z+e[14]}}
 run(J,up,world,air,t,gust,first){const {P,N,at,Jn,W,L,S,M,n,R}=this,X=this.pos.array,Y=this.nor.array;if(!first)this.back();for(let j=0;j<J.length;j++){if(!j)R[0].identity();else{m0.compose(J[j].position,J[j].quaternion,J[j].scale);R[j].multiplyMatrices(R[up[j]],m0)}const e=m1.multiplyMatrices(R[j],this.inv[j]).elements,o=j*12;M[o]=e[0];M[o+1]=e[4];M[o+2]=e[8];M[o+3]=e[12];M[o+4]=e[1];M[o+5]=e[5];M[o+6]=e[9];M[o+7]=e[13];M[o+8]=e[2];M[o+9]=e[6];M[o+10]=e[10];M[o+11]=e[14]}
  const ax=air.x,ay=air.y,az=air.z,am=.012+.040*gust,s0=Math.sin(t*6.3),c0=Math.cos(t*6.3),s1=Math.sin(t*10.7+1),c1=Math.cos(t*10.7+1);for(let i=0;i<n;i++){const o=i*3,x=P[o],y=P[o+1],z=P[o+2],a=N[o],b=N[o+1],c=N[o+2];let px=0,py=0,pz=0,nx=0,ny=0,nz=0;for(let k=at[i],e=at[i+1];k<e;k++){const j=Jn[k],w=W[k],m0=M[j]*w,m1=M[j+1]*w,m2=M[j+2]*w,m4=M[j+4]*w,m5=M[j+5]*w,m6=M[j+6]*w,m8=M[j+8]*w,m9=M[j+9]*w,m10=M[j+10]*w;px+=m0*x+m1*y+m2*z+M[j+3]*w;py+=m4*x+m5*y+m6*z+M[j+7]*w;pz+=m8*x+m9*y+m10*z+M[j+11]*w;nx+=m0*a+m1*b+m2*c;ny+=m4*a+m5*b+m6*c;nz+=m8*a+m9*b+m10*c}
   const l=L[i];if(l>.002){const f=(s0*S[i*2+1]-c0*S[i*2]),e=(s1*S[i*2+1]-c1*S[i*2])*.5;px+=Math.max(-.012,ax*(1+.3*f)+am*(f+e+.6))*l;py+=(ay+am*.4*e)*l;pz+=(az*(1+.3*e)+am*(e-f*.6))*l}X[o]=px;X[o+1]=py;X[o+2]=pz;Y[o]=nx;Y[o+1]=ny;Y[o+2]=nz}
  this.last.set(world.elements);if(first)this.back();this.pos.needsUpdate=this.nor.needsUpdate=this.prev.needsUpdate=true}
}
