// The Scythecrow: a scarecrow on an iron-shod stake with a scythe for each hand. Only his body lives here, no rules of the fight.
//   const c = await createScythecrow(ctx);  c.root.position.set(x, y, z);  c.root.rotation.y = a;  every frame: c.update(dt, {wind})
// He is moved as in the painted game (js/crow.js there): every state sets a few aims (open, fold, flare, sink, spin ..) and springs carry him to them, with the same numbers and the same times.
// His cloth hangs round the rope at his waist as a ring of small pendulums that spin, leap, fall and storm all push at. Units are metres, he faces +Z, his origin is the foot of the stake.
/* ctx, everything optional:
   assets    the Vista's Assets (assets.js): he gets the Vista's surfaces, with its snow, frost and firelight. Without it he keeps plain three.js materials
   loader    a GLTFLoader, when there are no assets.   url / gltf   another file, or one that is loaded already
   ground    (x, z) => height in metres or null: hems and the thrown body find the steps and stones. Without it the ground is flat at root.position.y
   push      (p, r) => moves p out of walls: only for the thrown body
   material  (glTF material, {bent, name}) => material: your own surfaces. The colour's alpha is the order in which he burns: setGone(k) raises alphaTest (or uniforms.uAlpha) to k
   snow      0..1.5, how much of the place's snow lies on him (1)
   birds     false: no crows on his arms
   light     true: puts a real THREE.PointLight before his eyes. For plain three.js scenes; in the Vista use lamp (below)
   In the Vista: put c.lamp into place.lights before the World is made (the light of his eyes), and call c.enter(world) once afterwards. */
import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Qn=()=>new THREE.Quaternion(),M4=()=>new THREE.Matrix4(),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ease=x=>{x=cl(x);return x*x*(3-2*x)},TAU=Math.PI*2,k_=(dt,r)=>1-Math.exp(-dt*r);
const v=Array.from({length:8},()=>V()),q=Array.from({length:5},Qn),m0=M4(),m1=M4(),ONE=V(1,1,1),UP=V(0,1,0);

// ---- his numbers, from the painted game. Metres, seconds. Steel cuts between safe and edge from the stake
export const CROW={hp:820,dmg:26,land:14,landRadius:.95,see:11,lose:20,leash:17,safe:1.42,edge:2.85,hop:2.5,air:.34,rest:.20,restFury:.13,drill:1.0,drillQuick:.72,turn:.66,stuck:1.5,tug:.5,leap:.62,cool:.55,coolFury:.3,soft:1.5,fury:.5,furyDrill:1/.9,furyTurn:1.1,feintAt:.58,burn:1.4};
const DEEP=.80,BACK=.95;
/* The states. drive(c,t,q) sets the aims for time t (q: 0..1 of the clip); events carry a name and what the painted game did at that instant (do). sound: the painted game's sound there, g: how loud.
   How they follow each other: sleep, wake, then move (= hop + rest, over and over). A harvest is drill, spin, stuck, recover. A feint is drill cut short, leap, drill_quick, spin, stuck, recover. */
const tug=(t,i)=>({t,name:'tug',sound:'crowtug',g:.7+i*.2,n:i,do:c=>{c.jar=1.2;c.leanV-=3+i}}),bites=T=>[.10,.30,.50].map((k,i)=>({t:k*T,name:'bites',n:i,do:c=>{c.jar=.9}}));
const pull=(t,name='pulls_free',g=1)=>({t,name,sound:'crowfree',g,do:c=>{c.leanV+=3;c.hatV+=8}});
const drill=(c,t,q)=>{const o=c.o;o.sink=DEEP*ease(q/.7);o.open=ease((q-.12)/.55);o.flare=.40+.2*q;o.heat=q;o.spin=-BACK*ease(q)};
const land=(t,leap)=>({t,name:leap?'lands':'foot_down',sound:'crowhop',g:leap?1.5:.8,strength:leap?1:.4,...(leap?{radius:CROW.landRadius}:{}),do:c=>{c.leanV-=leap?4.5:2;c.hatV-=leap?14:7;c.jar=leap?1:.4}});
const hop=[{t:0,name:'hops',do:c=>{c.leanV+=3.2;c.hatV-=5}}];
export const CLIPS={
 sleep:{duration:4,loop:true,events:[],drive(c){c.o.sink=.14}},
 wake:{duration:1.05,events:[{t:0,name:'wakes',sound:'crowtug',g:.9,do:c=>c.shoo()},pull(.75,'pulls_free',.7)],drive(c,t){c.o.sink=t>.75?0:.14;if(t>.3)c.jar=Math.max(c.jar,.5)}},
 idle:{duration:4,loop:true,events:[],drive(){}},
 hop:{duration:CROW.air,events:[...hop,land(CROW.air)],drive(c,t,q){c.air=.62*4*q*(1-q);c.o.flare=.55+.25*q}},
 move:{duration:CROW.air+CROW.rest,loop:true,events:[...hop,land(CROW.air)],drive(c,t){const q=cl(t/CROW.air);c.air=.62*4*q*(1-q);if(q<1)c.o.flare=.55+.25*q}},
 drill:{duration:CROW.drill,events:[{t:0,name:'drill_in',sound:'crowdrill',g:1},{t:.22,name:'blades_open',sound:'crowopen',g:.9},...bites(1)],drive:drill},
 drill_quick:{duration:CROW.drillQuick,events:[{t:0,name:'drill_in',sound:'crowdrill',g:1,r:1.2},{t:.12,name:'blades_open',sound:'crowopen',g:.9},...bites(CROW.drillQuick)],drive:drill},
 // the same drill, and nothing gives him away until the hat drops
 feint:{duration:CROW.feintAt,events:[{t:0,name:'drill_in',sound:'crowdrill',g:1},{t:.22,name:'blades_open',sound:'crowopen',g:.9},...bites(1),{t:CROW.feintAt,name:'hat_drops',sound:'crowfold',g:1,do:c=>{c.hatV-=9;c.hatX=-.10}}],drive:(c,t)=>drill(c,t,t)},
 leap:{duration:CROW.leap,events:[{t:0,name:'leaps',do:c=>{c.leanV+=4}},land(CROW.leap,true)],drive(c,t,q){c.air=2.1*4*q*(1-q);c.o.fold=1;c.o.flare=.95}},
 // once round. Slow off the mark, fastest in the middle, and he winds down past it
 spin:{duration:CROW.turn,events:[{t:0,name:'strike_opens',sound:'crowreap',g:1.05,safe:CROW.safe,edge:CROW.edge,do:c=>{c.spin0=c.spin}},{t:CROW.turn,name:'strike_closes'}],drive(c,t,q){const o=c.o;o.sink=DEEP;o.open=1;o.flare=1.06;o.heat=1;c.turning=c.spin0+(TAU+BACK)*q*q*(2.1-1.1*q)}},
 stuck:{duration:CROW.stuck,events:[{t:0,name:'stuck_begins',soft:CROW.soft},tug(CROW.stuck*.40,0),tug(CROW.stuck*.72,1),{t:CROW.stuck,name:'stuck_ends'}],drive(c,t){const T=CROW.stuck,o=c.o;o.sink=DEEP-.12*ease((t-T*.42)/.12)*(1-ease((t-T*.6)/.2));o.open=.75*(1-ease((t-.2)/1));o.flare=.40+.6*Math.exp(-t*4);o.heat=Math.exp(-t*5)}},
 recover:{duration:CROW.rest,events:[pull(0)],drive(){}},
 // the painted game never stops him for a blow (flinch below). These two are for a fight that wants to
 hit:{duration:.45,events:[],drive(c,t){c.o.flare=.40+.25*Math.exp(-t*7)}},
 stagger:{duration:.72,events:[{t:0,name:'reels',do:c=>{c.leanV-=6.5;c.bendV+=3;c.hatV+=9;c.jar=1.4}},{t:.30,name:'foot_down',sound:'crowhop',g:.6,strength:.3,do:c=>{c.leanV-=2;c.jar=Math.max(c.jar,.8)}}],drive(c,t){c.o.flare=.40+.35*Math.exp(-t*4);c.o.open=.16*Math.exp(-(((t-.12)/.12)**2));c.air=t<.30?.10*4*(t/.30)*(1-t/.30):0}},
 // thrown the way of the blow, end over end like the pole he is; lies there until the straw burns away. play('die',{x,z,away,lift,burn}): away and lift in metres a second. Its length is worked out when it begins
 die:{duration:3,events:[],drive(){}}};
for(const [n,c] of Object.entries(CLIPS)){c.name=n;c.loop=!!c.loop}

// ---- the poses of his hands: a turn that takes one pair of directions (along, edge) onto another
const frame=(d,c)=>{const X=V(...d).normalize(),Y=V(...c);Y.addScaledVector(X,-Y.dot(X)).normalize();return M4().makeBasis(X,Y,V().crossVectors(X,Y))},onto=(d0,c0,d1,c1)=>Qn().setFromRotationMatrix(frame(d1,c1).multiply(frame(d0,c0).transpose())),L0=[[-.46,-.89,0],[.89,-.46,0]],R0=[[.10,-1,0],[-1,-.10,0]],aL=[[-.9,.43,0],[0,0,1]],aR=[[1,-.05,0],[0,0,1]];
const POSE={rest:{ArmL:onto(...aL,[-.80,-.05,.16],[.1,0,1]),ArmR:onto(...aR,[.94,-.24,.16],[-.1,0,1]),BladeL:onto(...L0,[-.10,-1,.22],[.9,0,.35]),BladeR:onto(...R0,[.06,-1,.22],[-.9,0,.35])},open:{ArmL:onto(...aL,[-1,-.12,0],[0,0,1]),ArmR:onto(...aR,[1,-.02,0],[0,0,1]),BladeL:onto(...L0,[-.98,-.26,-.05],[0,0,1]),BladeR:onto(...R0,[.98,-.24,.05],[0,0,-1])},fold:{ArmL:onto(...aL,[-.62,.55,.25],[.3,0,1]),ArmR:onto(...aR,[.66,.50,.25],[-.3,0,1]),BladeL:onto(...L0,[.42,-.90,.30],[.7,.2,.5]),BladeR:onto(...R0,[-.42,-.90,.30],[-.7,.2,.5])}};

// ---- the surfaces. Everything he is made of is plain glTF; only here, for the Vista's own renderer, a few lines are written into its shader: snow that stays where it lies on him, and the glow of what burns
const swap=(s,a,b,what)=>{if(!s.includes(a)){console.warn('scythecrow: the surface shader changed, '+what+' is missing');return s}return s.replace(a,()=>b)};
const LOOK={sack:{snow:.30,porous:.35,film:.18,vary:.22,cloth:.35,doubleSided:true,bump:1.1},wood:{snow:.32,porous:.35,film:.2,vary:.2,doubleSided:true,bump:1.1},iron:{snow:.10,porous:0,film:.12,vary:.12,metal:.80}};
function vista(mat,mod,o,{bent}){const n=mat.name.replace('scythecrow_',''),s=mod.fromGLTF(mat,{ground:false,glaze:.2,dynamic:true,cut:1e-4,vertexColors:!bent,...(bent?{own:true}:{}),...LOOK[n]});if(o.snow!==undefined)s.uniforms.uSnowK.value*=o.snow;s.uniforms.uAlpha.value=0;
 if(bent){s.vertexShader=swap(swap(s.vertexShader,'void main(){','in vec3 aRest;\nvoid main(){','his own pattern of snow'),'vL=vec3(uv,uv.x*.7);','vL=aRest;','his own pattern of snow');s.fragmentShader=swap(s.fragmentShader,'float sK=uSnow*uSnowK;','float sK=uSnow*uSnowK*smoothstep(.52,.88,G.y);','snow only where it can lie on hanging cloth');s.fragmentShader=swap(s.fragmentShader,'float th=(cv-','float th=(cv-.42-','what the wind shakes off')}
 s.fragmentShader=swap(s.fragmentShader,'vec3 em=uEmit;','vec3 em=uEmit;\n#ifdef CUT\n if(uAlpha>0.){float e=c.a-uAlpha;em+=vec3(1.,.27,.03)*(9.*smoothstep(.030,0.,e)+2.2*smoothstep(.12,.02,e));al*=mix(.06,1.,smoothstep(.04,.26,e));}\n#endif\n','the glow of the burning edge');s.name=mat.name;return s}
function plain(mat){const m=mat.clone();m.alphaTest=1e-4;for(const k of ['map','normalMap','roughnessMap'])if(m[k])m[k].anisotropy=16;return m}
const lit=(m,r,g,b)=>{if(m.uniforms?.uEmit)m.uniforms.uEmit.value.set(r,g,b);else if(m.emissive){m.emissive.setRGB(1,1,1);m.emissiveIntensity=r}};

// ---- the file, read once ------------------------------------------------------------------------------------------------------------------------------------------
const files=new Map();
async function load(ctx,url){const a=ctx.assets;if(a)return a.once('g'+url,()=>a.g.loadAsync(url).then(g=>a.fit?a.fit(g):g));if(!files.has(url))files.set(url,(async()=>(ctx.loader||new(await import('../lib/addons/loaders/GLTFLoader.js')).GLTFLoader()).loadAsync(url))());return files.get(url)}
export async function createScythecrow(ctx={}){const bird=ctx.birds===false?[]:['crow_perched','crow_flying'].map(n=>load(ctx,new URL(`../assets/shrine/props/${n}.glb`,import.meta.url).href).catch(()=>null)),[g,...birds]=await Promise.all([ctx.gltf||load(ctx,ctx.url||new URL('../assets/crow/crow.glb',import.meta.url).href),...bird]);let make=ctx.material,mod;
 if(ctx.assets&&!make){mod=await import('./material.js');make=(m,k)=>vista(m,mod,ctx,k)}make??=plain;const feather=m=>mod?mod.fromGLTF(m,{dynamic:true,vertexColors:true,snow:0,glaze:0,porous:0,film:0,tint:[.75,.75,.8],doubleSided:true}):m;return new Scythecrow(g,make,ctx,birds.every(Boolean)?birds:[],feather)}

class Scythecrow{
 constructor(g,make,ctx,birds,feather){let K,top;g.scene.traverse(n=>{if(n.userData?.scythecrow){K=n.userData.scythecrow;top=n}});this.info=K;this.radius=K.radius;this.height=K.height;this.ground=ctx.ground||null;this.push=ctx.push||null;this.root=new THREE.Group();this.root.name='scythecrow';this.meshes=[];this.made=[];this.fns=[];
  // a skeleton of his own, so that the file can serve several of him. The hard parts hang stiff on their joints, each with its own copy of the surface (it remembers where it was a frame ago)
  const b=this.b={},copy=(s,p)=>{const n=s.isMesh?this.mesh(s.geometry,make(s.material,{bent:false,name:s.name}),s.name):new THREE.Object3D();n.name=s.name;n.position.copy(s.position);n.quaternion.copy(s.quaternion);p.add(n);b[s.name]=n;for(const c of s.children)copy(c,n)};copy(top,this.root);this.bones=['Root','Stake','Waist','Head','Hat','Tip','ArmL','BladeL','ArmR','BladeR'];this.J=this.bones.map(n=>b[n]);this.rest=this.J.map(n=>n.position.clone());
  // what is soft is bent into plain buffers here, which every renderer and shadow pass can draw
  const soft=[];g.scene.traverse(m=>{if(m.isSkinnedMesh)soft.push(m)});const inv=soft[0].skeleton.boneInverses;this.hang=new Hang(K.waist);this.softs=soft.map(m=>{const B=new Bend(m.geometry,inv,this.hang),h=new THREE.BufferGeometry();h.setIndex(m.geometry.index);h.setAttribute('uv',m.geometry.attributes.uv);h.setAttribute('position',B.pos);h.setAttribute('normal',B.nor);h.setAttribute('aPrev',B.prev);h.setAttribute('aRest',m.geometry.attributes.position);h.boundingSphere=new THREE.Sphere(V(0,1.5,0),3.6);const o=this.mesh(h,make(m.material,{bent:true,name:m.name}),m.name);this.root.add(o);return B});
  const s=n=>b[n];this.sockets={eyes:s('eyes'),eye_left:s('eye_left'),eye_right:s('eye_right'),blade_tip_left:s('blade_tip_left'),blade_tip_right:s('blade_tip_right'),blade_mid_left:s('blade_mid_left'),blade_mid_right:s('blade_mid_right'),chest:s('chest'),perch_left:s('perch_left'),perch_right:s('perch_right'),foot:s('foot')};
  this.lampOn=new THREE.Object3D();s('eyes').add(this.lampOn);this.lamp={kind:'steady',pos:[0,-90,0],on:this.lampOn,at:[0,-.16,.16],each:1,shadow:false,air:false,color:[1,.36,.07],power:4.5,radius:.05,range:4.6,body:[0,0,0]};if(ctx.light){this.light=new THREE.PointLight(0xff8a35,0,4.5,2);this.light.position.set(0,-.16,.16);this.lampOn.add(this.light)}
  this.clips=Object.keys(CLIPS);this.data=CLIPS;this.flock(birds,feather);this.reset()}
 mesh(g,mat,name){const o=new THREE.Mesh(g,mat);o.name=name;o.frustumCulled=false;o.castShadow=o.receiveShadow=true;o.userData={dynamic:true,own:true,prev:mat.uniforms?.uPrevModel?.value};this.meshes.push(o);this.made.push(mat);return o}
 reset(){this.t=this.clock=0;this.fly=null;this.speed=1;for(const k of ['spin','spinV','spin0','lag','lagV','air','heat','jar','lean','leanV','bend','bendV','hatX','hatV','gust','extra','sway','swayV'])this[k]=0;this.sink=.14;this.flare=.40;this.open=this.fold=0;this.dr=.34;this.eye=0;this.sweep=null;this.first=true;this.own=false;this.o={};this.was=null;this.hang.reset();for(const m of this.meshes)m.visible=true;this.setGone(0);this.own=false;this.perch();this.play('sleep',{fade:0});return this}

 // ---- what the fight calls
 /* starts a state and returns its length in seconds at this speed. at: begin that many seconds in (the rest of the last frame, when one state runs into the next). fade: 0 puts him there at once; otherwise his own springs
    blend, and the number does not matter. speed: below half health the painted game drills at CROW.furyDrill and turns at CROW.furyTurn */
 play(name,{loop,fade=1,speed=1,at=0,...o}={}){const c=CLIPS[name];if(!c)throw Error('scythecrow: no clip '+name);const from=this.clip?.name;if(this.fly&&name!=='die'){this.fly=null;this.sink=0;this.lean=this.bend=0;this.setGone(0);this.own=false;this.hang.reset();this.first=true}if(from==='spin')this.spin-=TAU*Math.round(this.spin/TAU);
  this.clip=c;this.name=name;this.loop=loop??c.loop;this.speed=speed;this.t=at;this.started=true;this.ended=false;this.length=c.duration;this.air=0;this.turning=null;this.spin0=this.spin;if(name==='sleep'&&this.crows.every(b=>b.mode!=='sit'))this.perch();if(this.root.parent&&!/sleep|idle|wake/.test(name))this.shoo();if(name==='die')this.fling(o);if(fade===0)this.snap();return this.length/speed}
 onEvent(fn){this.fns.push(fn);return()=>{this.fns=this.fns.filter(f=>f!==fn)}}
 emit(name,o={}){for(const f of this.fns)f({clip:this.name,t:this.t,...o,name})}
 // a blow he does not stop for: he sways, the hat jumps, everything on him rattles. x, z: where the blow drives him, in the world. k: how hard, 1 is a sword
 flinch(x,z,k=1){const a=this.root.rotation.y+this.spin,s=Math.sin(a),c=Math.cos(a),l=Math.hypot(x,z)||1;x/=l;z/=l;this.leanV+=(x*s+z*c)*3.4*k;this.bendV+=(x*c-z*s)*3.4*k;this.hatV+=5*k;this.jar+=k;this.hang.kick(x,z,k*1.6)}
 // more fire in the eyes than the state gives them, 0..1
 setGlow(k){this.extra=cl(k)}
 // 0 whole .. 1 burned away. While 'die' runs he does it by himself, unless this has been called
 setGone(k){this.own=true;this.gone=cl(k);for(const m of this.made){const x=this.gone>0?Math.max(1e-3,this.gone*1.02):0;if(m.uniforms?.uAlpha)m.uniforms.uAlpha.value=x;else m.alphaTest=Math.max(1e-4,x)}for(const m of this.meshes)m.visible=this.gone<1}
 // the steel. During a frame of 'spin' sweep is {from,to}: how far he has turned, in radians from where he faces; the left and the right blade stand a quarter turn to either side of that.
 // over: did a blade pass over a man of radius r at x, z in this frame? The rule of the painted game: under the hat (nearer than 1.42) and beyond 2.85 he is safe
 over(x,z,r=.3){const s=this.sweep;if(!s||s.to<=s.from)return false;const p=this.root.position,X=x-p.x,Z=z-p.z,l=Math.hypot(X,Z);if(l<CROW.safe-r*.25||l>CROW.edge+r*.4)return false;const an=Math.atan2(X,Z)-this.root.rotation.y;for(const o of [Math.PI/2,-Math.PI/2])if(((an-o-s.from)%TAU+TAU)%TAU<=s.to-s.from)return true;return false}
 // where his body is now, thrown or standing
 get at(){return this.fly?this.fly.p:this.root.position}
 // the Vista: he stands in its world, moves in its shadows, and his lamp answers to his eyes
 enter(world){world.solid.add(this.root);this.root.updateMatrixWorld(true);for(const m of [...this.meshes,...this.feathers]){m.userData.prev?.copy(m.matrixWorld);world.dynamic.push(m)}this.ground??=(x,z)=>world.ground(x,z);this.live=world.lamps.find(l=>l.on===this.lampOn);if(this.live)this.live.up=0;return this}
 leave(world){world.solid.remove(this.root);world.dynamic=world.dynamic.filter(m=>!this.meshes.includes(m)&&!this.feathers.includes(m));if(this.live)this.live.up=0}

 // ---- one moment
 update(dt,{wind}={}){dt=Math.min(dt,.1);this.clock+=dt;const c=this.clip,due=[],t0=this.t;let t1=t0+dt*this.speed;const T=this.length;
  if(!this.ended){if(t1>T-1e-6&&t1<T)t1=T;const take=(a,b,first)=>{for(const e of c.name==='die'?this.fly.due:c.events)if(e.t<=b&&(e.t>a||first&&e.t>=a))due.push(e)};take(t0,t1,this.started&&t0===0);if(this.started&&t0>0)take(-1,t0);this.started=false;if(t1>=T){if(this.loop){take(t0,T);t1=t1%T;take(-1,t1)}else{t1=T;this.ended=true}}this.t=t1}
  this.air_(dt,wind);const o=this.o={open:0,fold:0,flare:.40,sink:0,heat:0,spin:null},seen=new Set(),fire=[];for(const e of due)if(!seen.has(e)){seen.add(e);e.do?.(this);fire.push(e)}
  this.sweep=null;if(this.fly)this.drift(dt);else{this.air=0;const a=this.spin;this.turning=null;c.drive(this,this.t,cl(this.t/T));if(this.turning!==null){this.spin=this.turning;this.spinV=(this.spin-a)/Math.max(dt,1e-4);this.sweep={from:a,to:this.spin}}this.carry(dt,o)}
  this.look(dt);this.kd=k_(dt,5);this.pose();this.root.updateMatrixWorld(true);this.fowl(dt,wind);this.cloth(dt,wind);for(const e of fire)this.emit(e.name,{...e,do:undefined,position:this.where(e.name)})}
 where(n){return n==='stuck_begins'||n==='bites'||n==='drill_in'||n==='foot_down'||n==='lands'||n==='pulls_free'||n==='tug'?V(this.root.position.x,this.floor(this.root.position.x,this.root.position.z),this.root.position.z):this.fly?this.fly.p.clone():this.sockets.chest.getWorldPosition(V())}
 floor(x,z){return this.ground?.(x,z)??this.root.position.y}
 // the storm at his place. wind: the Vista's Wind, or {x,z} in metres a second
 air_(dt,wind){let x=0,z=0,g=0;if(typeof wind?.gust==='function'){const p=this.at;g=wind.gust(p.x,p.z);const s=1.7+3.9*g;x=wind.x*s;z=wind.z*s}else if(wind){x=wind.x||0;z=wind.z||0;g=cl((Math.hypot(x,z)-1.5)/4)}this.gust+=(g-this.gust)*k_(dt,5);this.wx=x;this.wz=z}
 // everything that follows by itself: the painted game's springs
 carry(dt,o){const a=this.spin;if(o.spin!==null){this.spin+=(o.spin-this.spin)*k_(dt,16);this.spinV=(this.spin-a)/Math.max(dt,1e-4)}else if(this.turning===null){this.spin*=Math.exp(-dt*5);this.spinV=(this.spin-a)/Math.max(dt,1e-4)}
  const up=this.name==='move'||this.name==='hop'||this.name==='idle'||this.name==='recover';this.sink+=(o.sink-this.sink)*k_(dt,up?30:18);this.open+=(o.open-this.open)*k_(dt,22);this.fold+=(o.fold-this.fold)*k_(dt,16);this.flare+=(o.flare-this.flare)*k_(dt,o.flare>this.flare?10:4.5);this.springs(dt);this.jar*=Math.exp(-dt*7);this.heat+=(o.heat-this.heat)*k_(dt,9)}
 springs(dt){const n=Math.max(1,Math.ceil(dt/.012)),h=dt/n,W=Math.hypot(this.wx,this.wz),gx=Math.sin(this.clock*2.9)+.6*Math.sin(this.clock*7.3+1);for(let i=0;i<n;i++){this.lagV+=(cl(this.spinV*.085,-1.1,1.1)-this.lag)*160*h-this.lagV*13*h;this.lag+=this.lagV*h;this.leanV+=-this.lean*190*h-this.leanV*11*h;this.lean+=this.leanV*h;this.bendV+=-this.bend*190*h-this.bendV*11*h;this.bend+=this.bendV*h;this.hatV+=-this.hatX*260*h-this.hatV*10*h;this.hatX+=this.hatV*h*.12;
   // the scythes hang in the wind like shop signs
   this.swayV+=(W*(.030+.022*gx*(.4+this.gust))-this.sway)*22*h-this.swayV*1.6*h;this.sway+=this.swayV*h}this.lean=cl(this.lean,-.55,.55);this.bend=cl(this.bend,-.55,.55)}
 snap(){const o=this.o={open:0,fold:0,flare:.40,sink:0,heat:0,spin:null};this.turning=null;this.clip.drive(this,this.t,cl(this.t/this.length));this.open=o.open;this.fold=o.fold;this.flare=o.flare;this.sink=o.sink;this.heat=o.heat;this.spin=this.turning??o.spin??0;this.lag=this.lagV=this.spinV=this.lean=this.leanV=this.bend=this.bendV=this.hatX=this.hatV=this.jar=0;this.dr=this.name==='sleep'?.34:0;this.eye=this.stare()}
 // light: the fire behind the eyes, the edge that warms as the blades open
 stare(){const n=this.name;return Math.max(n==='sleep'?0:n==='die'?3.2*Math.sin(Math.PI*cl(this.gone||0)):n==='wake'?1.5:n==='stuck'?.5:.85+this.heat*.6,this.extra*1.5)}
 look(dt){this.eye+=(this.stare()-this.eye)*k_(dt,7);const t=this.clock,f=.80+.13*Math.sin(t*7.3)*Math.sin(t*3.1)+.09*Math.sin(t*17.7+Math.sin(t*5))+.06*Math.sin(t*31),E=Math.max(0,this.eye*f);for(const m of this.made){if(m.name==='scythecrow_sack')lit(m,E*1.7,E*1.7,E*1.7);else if(m.name==='scythecrow_iron'){const h=this.heat*this.heat*1.15;lit(m,h,h,h)}}if(this.live)this.live.up=E;if(this.light)this.light.intensity=E*1.1}

 // ---- the body, joint by joint
 pose(){const b=this.b,t=this.clock,calm=this.name==='sleep'?.25:1,shake=Math.sin(t*41)*.03*this.jar,W=1-cl(this.open+this.fold),eo=ease(this.open),ef=ease(this.fold),a=this.root.rotation.y+this.spin,s=Math.sin(a),c=Math.cos(a),fw=this.wx*s+this.wz*c,sd=this.wx*c-this.wz*s,wl=Math.hypot(this.wx,this.wz)||1;
  const hand=(A,B,i,sw)=>{const qa=b[A].quaternion.copy(POSE.rest[A]).slerp(POSE.open[A],eo),qb=q[0].copy(POSE.rest[B]).slerp(POSE.open[B],eo);if(this.fold>.001){qa.slerp(POSE.fold[A],ef);qb.slerp(POSE.fold[B],ef)}b[B].quaternion.copy(q[1].copy(qa).invert()).multiply(qb);if(W>.01){b[A].rotateZ(sw*(.05*Math.sin(t*1.3+i)*calm+this.jar*.10)*W);b[B].rotateX((.09*Math.sin(t*1.7+i)*calm-this.leanV*.035+shake*3-this.sway*fw/wl)*W);b[B].rotateZ((this.sway*sd/wl*.9)*W)}};hand('ArmL','BladeL',6,-1);hand('ArmR','BladeR',8,1);
  const set=(n,x,y,z)=>b[n].rotation.set(x,y,z),br=Math.sin(t*1.1)*.02*calm,tw=cl(this.lag*.22,-.3,.3),dr=this.dr+=((this.name==='sleep'?.34:0)-this.dr)*this.kd,g=this.fly?0:this.gust,wb=g*(.05+.02*Math.sin(t*3.7)+.012*Math.sin(t*9.1)),wf=fw/wl*wb,ws=sd/wl*wb;
  set('Waist',br+this.lean*.7+shake+wf,-tw,this.bend*-.7-ws);set('Head',dr+this.lean*.5+Math.sin(t*.9)*.05*calm+wf*.8,tw*.8,.06*Math.sin(t*.7)*calm-shake*2-ws*.6);set('Hat',cl(this.hatX*.9+dr*.25+wf*.5+.02*g*Math.sin(t*11),-.25,.3),0,shake+.02*g*Math.sin(t*8.3));b.Hat.position.y=this.rest[4].y+(cl(this.hatX*.5,-.10,.12)-.06*dr)*this.info.scale;set('Tip',cl(this.hatV*.05,-.5,.5)+wf*4,0,cl(-this.lag*.4+this.leanV*.05,-.5,.5)+.12*Math.sin(t*2.3)-ws*4+.2*g*Math.sin(t*9.7));set('Stake',this.lean*.5,0,-this.bend*.5);
  const F=this.fly,r=b.Root;if(F){m0.copy(this.body(F)).premultiply(m1.copy(this.root.matrixWorld).invert());m0.decompose(r.position,r.quaternion,v[7])}else{r.position.set(0,this.air-this.sink,0);r.quaternion.setFromAxisAngle(UP,this.spin)}}

 // ---- thrown. About the middle of the pole
 body(F){const a=q[2].setFromAxisAngle(v[0].set(Math.cos(F.a),0,-Math.sin(F.a)),F.th).multiply(q[3].setFromAxisAngle(UP,F.a+F.yaw)),S=this.info.scale;return m0.compose(v[1].set(0,-1.3*S,0).applyQuaternion(a).add(F.p),a,ONE)}
 fling({x,z,away=2.5,lift=3,burn=true}={}){this.root.updateMatrixWorld(true);const f=this.root.rotation.y,p=this.root.position;if(x===undefined||!Math.hypot(x,z)){x=Math.sin(f);z=Math.cos(f)}const l=Math.hypot(x,z);x/=l;z/=l;const a=Math.atan2(x,z),F=this.fly={p:V(p.x,p.y+1.45-this.sink+this.air,p.z),v:V(x*away*.9,Math.max(lift,3),z*away*.9),a,th:this.lean,w:5+away*.22,land:0,rest:false,yaw:f+this.spin-a,roll:this.spinV*.4+Math.sin(this.clock*91)*1.5,burn,due:[]};
  // his whole fall is worked out once ahead, so that its length and its instants are known when it begins
  const G={...F,p:F.p.clone(),v:F.v.clone()};let t=0;while(!G.rest&&t<6){const n=G.land;this.fall(G,1/120);t+=1/120;if(G.land>n&&G.hard>1.2)F.due.push({t,name:G.land===1?'falls':'knocks',sound:G.land===1?'crowfall':'crowhop',g:G.land===1?1:.6,strength:cl(G.hard/8),do:c=>{c.jar=1}})}F.still=t;F.due.push({t,name:'lies_still',sound:'crowhop',g:1.2,r:.8,do:c=>{c.jar=1}},{t:t+1.7,name:'burns',length:CROW.burn});this.length=t+1.7+(burn?CROW.burn:0);if(burn)F.due.push({t:this.length-1e-3,name:'gone'});this.sink=this.air=this.lean=this.bend=0;this.spin=0;this.step_=0}
 fall(F,h){const p=v[2].set(F.p.x+F.v.x*h,0,F.p.z+F.v.z*h),ax=p.x,az=p.z;if(this.push){this.push(p,.6);const nx=p.x-ax,nz=p.z-az,l=Math.hypot(nx,nz);if(l>1e-4){const into=(nx*F.v.x+nz*F.v.z)/l;if(into<0){F.v.x-=1.45*into*nx/l;F.v.z-=1.45*into*nz/l}}}F.p.x=p.x;F.p.z=p.z;F.v.y-=34*h;F.p.y+=F.v.y*h;F.th+=F.w*h;F.yaw+=F.roll*h;const up=Math.abs(Math.cos(F.th)),y=this.floor(F.p.x,F.p.z)+.34+1.05*up;if(F.p.y>y||F.v.y>0&&F.p.y>y-.2)return;F.p.y=y;F.land++;const hard=F.hard=-F.v.y;
  // it can only come to rest flat: the next quarter turn that lays him down is where he stops
  if(hard>4.5&&F.land<3){F.v.y=hard*.34;F.v.x*=.6;F.v.z*=.6;F.w=Math.max(3,F.w*.55)}else{F.v.x*=Math.exp(-h*7);F.v.z*=Math.exp(-h*7);F.v.y=0;F.end??=Math.PI/2+Math.PI*Math.ceil((F.th-Math.PI/2-.25)/Math.PI);F.w=Math.min(9,F.w+26*h*Math.max(.15,Math.abs(Math.sin(F.th))));F.roll*=Math.exp(-h*6);if(F.th>=F.end){F.th=F.end;F.rest=true}}}
 drift(dt){const F=this.fly,k=k_(dt,6);this.heat*=Math.exp(-dt*5);this.open+=(.35-this.open)*k;this.fold*=1-k;this.jar*=Math.exp(-dt*6);this.lag*=Math.exp(-dt*4);this.spinV=0;this.flare+=((F.rest?.55:.9)-this.flare)*k;this.hatV*=Math.exp(-dt*8);this.leanV=this.bendV=0;this.step_+=dt*this.speed;while(this.step_>=1/120){this.step_-=1/120;if(!F.rest)this.fall(F,1/120)}if(F.burn&&!this.own&&this.t>F.still+1.7){this.setGone((this.t-F.still-1.7)/CROW.burn);this.own=false}}

 // ---- cloth, straw and loose threads
 cloth(dt,wind){const H=this.hang,R=this.root,F=this.fly,moving=cl(Math.abs(this.spinV)*.07+this.air*.25+(F&&!F.rest?.5:0)),w=this.b.Waist,p=w.getWorldPosition(v[3]);w.getWorldQuaternion(q[4]);// how the whole of him moved since last frame pulls at the cloth
  if(this.first||!this.was){this.was=p.clone();this.wasV=V()}const nv=v[4].subVectors(p,this.was).divideScalar(Math.max(dt,1e-3));if(nv.length()>22)nv.set(0,0,0);this.was.copy(p);this.wasV.lerp(nv,k_(dt,30));const air=v[5].set(this.wx,0,this.wz).sub(this.wasV);H.step(dt,air,q[4],this.gust,this.flare,this.lag,moving,this.clock,F?1:0);
  // the ground under the hems
  const y=R.position.y;if(this.ground){if(!this.low||(this.turnG=(this.turnG+1)%8)===0||this.first){this.low??=new Float32Array(9);this.turnG??=0;const o=this.at;const ry=R.rotation.y;if(!this.lowAt||this.lowAt.distanceTo(o)>.05||Math.abs(this.lowRy-ry)>.05||this.first){this.lowRy=ry;this.lowAt=(this.lowAt||V()).copy(o);for(let i=0;i<8;i++){const a=i/8*TAU-Math.PI+ry;this.low[i]=(this.ground(o.x+Math.sin(a)*.95,o.z+Math.cos(a)*.95)??y)-y;if(Math.abs(this.low[i])>.8)this.low[i]=0}this.low[8]=this.low[0]}}}
  const inv=m0.copy(R.matrixWorld).invert(),o=this.at,cx=o.x-R.position.x,cz=o.z-R.position.z,ry=R.rotation.y,off=this.air>.3?-9:0;for(const B of this.softs)if(this.gone<1)B.run(this.J,inv,R.matrixWorld,this.first,{H,low:this.low,cx:cx*Math.cos(ry)-cz*Math.sin(ry),cz:cx*Math.sin(ry)+cz*Math.cos(ry),ry,off,clock:this.clock,gust:this.gust,moving,wx:(this.wx-this.wasV.x)*Math.cos(ry)-(this.wz-this.wasV.z)*Math.sin(ry),wy:-this.wasV.y,wz:(this.wx-this.wasV.x)*Math.sin(ry)+(this.wz-this.wasV.z)*Math.cos(ry)});this.first=false}

 // ---- the crows. As long as he stands still they take him for what he pretends to be
 flock(files,feather){this.crows=[];this.feathers=[];this.roost=new THREE.Group();this.roost.matrixAutoUpdate=false;this.root.add(this.roost);if(files.length<2)return;const own=(f,l)=>{const g=f.scene.clone(true);g.traverse(m=>{if(!m.isMesh)return;m.material=feather(m.material);m.frustumCulled=false;m.castShadow=true;m.userData={dynamic:true,own:true,thin:true,prev:m.material.uniforms?.uPrevModel?.value};l.push(m);this.feathers.push(m)});return g};
  for(const [i,n] of ['perch_right','perch_left'].entries()){const b={g:new THREE.Group(),A:[],B:[],seat:n,i,p:V(),v:V(),mode:'sit',t:0,yaw:0,look:0,roll:0,pitch:0,ph:i*2,size:1.12-.1*i};b.g.rotation.order='YXZ';b.g.scale.setScalar(b.size);b.g.add(own(files[0],b.A));const f=own(files[1],b.B);f.traverse(o=>{if(o.name==='wing_left')b.L=o;if(o.name==='wing_right')b.R=o});b.g.add(f);this.roost.add(b.g);this.crows.push(b)}}
 perch(){for(const b of this.crows||[]){b.mode='sit';b.t=0;b.v.set(0,0,0)}}
 shoo(){if(!this.crows.some(b=>b.mode==='sit'))return;for(const b of this.crows)if(b.mode==='sit'){const a=this.root.rotation.y+Math.PI+(b.i?1.1:-1.0)+Math.sin(this.clock*77+b.i)*.5;b.mode='fly';b.t=0;b.v.set(Math.sin(a)*3.2,4.0+b.i*.8,Math.cos(a)*3.2);b.a=a}this.emit('crows_fly',{sound:'wings',position:this.sockets.chest.getWorldPosition(V())})}
 fowl(dt){if(!this.crows.length)return;this.roost.matrix.copy(this.root.matrixWorld).invert();const t=this.clock,g=this.gust,W=Math.hypot(this.wx,this.wz)||1;for(const b of this.crows){b.t+=dt;let up=false;
   if(b.mode==='sit'){this.sockets[b.seat].getWorldPosition(b.p);b.p.y+=.058;const f=this.root.rotation.y+this.spin+(b.i?-1.9:1.2),into=Math.atan2(-this.wx,-this.wz);let e=Math.atan2(Math.sin(into-f),Math.cos(into-f));b.yaw=f+cl(e,-.9,.9)*.6*g;const lk=(Math.floor(3*(Math.sin(t*.83+b.i*3)+Math.sin(t*1.37+b.i)))-.5)*.10;b.look+=(lk-b.look)*k_(dt,13);const fw=(this.wx*Math.sin(b.yaw)+this.wz*Math.cos(b.yaw))/W,sd=(this.wx*Math.cos(b.yaw)-this.wz*Math.sin(b.yaw))/W;b.pitch=.05*Math.sin(t*1.3+b.i*2)-fw*.30*g+.04*g*Math.sin(t*13+b.i);b.roll=sd*-.16*g+.05*g*Math.sin(t*9.3+b.i*2);
    // a hard gust: he keeps his place with half-open wings
    b.beat=(b.beat??0)+((g>.72?1:0)-(b.beat??0))*k_(dt,7);up=b.beat>.5&&Math.sin(t*2.3+b.i*4)>-.2}
   else if(b.mode==='fly'){up=true;const T=v[6].set(Math.sin(b.a)*5.6+this.wx*.7,b.t<.7?3.4:1.9,Math.cos(b.a)*5.6+this.wz*.7);b.v.lerp(T,k_(dt,1.6));b.p.addScaledVector(b.v,dt);const y=Math.atan2(b.v.x,b.v.z),e=Math.atan2(Math.sin(y-b.yaw),Math.cos(y-b.yaw));b.yaw+=e*k_(dt,8);b.roll+=(cl(-e*2,-.7,.7)-b.roll)*k_(dt,5);b.pitch+=(-Math.atan2(b.v.y,Math.hypot(b.v.x,b.v.z))*.55-b.pitch)*k_(dt,6);b.look=0;if(b.t>6)b.mode='away'}
   const see=b.mode!=='away'&&this.gone<1;for(const m of b.A)m.visible=see&&!up;for(const m of b.B)m.visible=see&&up;b.g.position.copy(b.p);if(up)b.g.position.y+=b.mode==='sit'?.13*b.size:.06;b.g.rotation.set(b.pitch,b.yaw+b.look,b.roll);if(up&&b.L){b.ph+=dt*TAU*(b.mode==='sit'?5.4:b.t<1.4?6.4:4.4);const a=b.mode==='sit'?.62+.22*Math.sin(b.ph):.14+.66*Math.sin(b.ph);b.L.rotation.z=a;b.R.rotation.z=-a}}
  this.roost.updateMatrixWorld(true)}
}

/* The cloth as a ring of pendulums about the rope: NA ways round, NR rings outward. Each holds how far it has swung outward (o) and round (r) beyond where the painted game's flare would put it.
   The air that streams past pushes at them, every ring hangs on the one within, so a gust or a jerk runs out along the rags and snaps at their ends. */
const NA=28,NR=4,RING=[.30,.62,.98,1.42];
class Hang{
 constructor(w){this.w=w;const n=NA*NR;for(const k of ['o','r','ov','rv','up'])this[k]=new Float32Array((NA+1)*NR);this.n=n;this.sin=new Float32Array(NA+1);this.cos=new Float32Array(NA+1);for(let i=0;i<=NA;i++){this.sin[i]=Math.sin(i/NA*TAU-Math.PI);this.cos[i]=Math.cos(i/NA*TAU-Math.PI)}this.flare=.4;this.lag=0;this.wave=0;this.moving=0}
 reset(){for(const k of ['o','r','ov','rv'])this[k].fill(0)}
 kick(x,z,k){this.kx=(this.kx||0)+x*k;this.kz=(this.kz||0)+z*k}
 step(dt,air,turn,gust,flare,lag,moving,t,loose){this.flare=flare;this.lag=lag;this.moving=moving;this.wave=t;// the air, seen from the waist. Down is kept as well: a thrown body has its down somewhere else
  const a=v[0].copy(air).applyQuaternion(q[1].copy(turn).invert()),down=v[1].set(0,-1,0).applyQuaternion(q[1]),W=a.length(),ax=a.x+(this.kx||0)*3,ay=a.y,az=a.z+(this.kz||0)*3;this.kx=(this.kx||0)*Math.exp(-dt*14);this.kz=(this.kz||0)*Math.exp(-dt*14);const n=Math.max(1,Math.ceil(dt/.009)),h=dt/n,{o,r,ov,rv}=this,spin=Math.min(1,moving);
  for(let s=0;s<n;s++){const T=t-dt+s*h;for(let j=0;j<NR;j++){const L=RING[j],K=(j?46:120)/(.45+L),D=(j?3.4:9)*(1-.35*gust),sail=(j?.62:.2)*(.45+.55*j/(NR-1));for(let i=0;i<NA;i++){const k=j*NA+i,sa=this.sin[i],ca=this.cos[i],out=ax*sa+az*ca,round=ax*ca-az*sa,ph=i*1.7+j*.9;
     // whirls run round and outward with the storm; the lee side flaps hardest
     const w=T*(5.2+3.2*gust)-j*1.25,e=Math.sin(w+ph)+.6*Math.sin(w*1.93+ph*2.3)+.35*Math.sin(w*3.7+ph*1.3),f=Math.sin(w*.83+ph*1.6+2)+.55*Math.sin(w*2.3+ph),lee=.55+.45*cl(out/(W+.1)+.3),U=Math.min(W,14);
     // downwind the rags stream out, upwind they are pressed to the pole
     let to=out*.115*sail*(1+.30*e)+U*sail*.052*e*lee*(.45+gust)-ay*.055*sail,tr=round*.150*sail*(1+.30*f)+U*sail*.040*f*(.4+gust);if(loose){to+=(down.x*sa+down.z*ca)*.75*L;tr+=(down.x*ca-down.z*sa)*.9*L}to*=1-.55*spin;tr*=1-.55*spin;
     const io=j?o[k-NA]*.92:0,ir=j?r[k-NA]*.92:0,c=j?26:0,l=i?k-1:k+NA-1,m=i<NA-1?k+1:k-NA+1;ov[k]+=((to-o[k])*K+(io-o[k])*c+(o[l]+o[m]-2*o[k])*16-ov[k]*D)*h;rv[k]+=((tr-r[k])*K+(ir-r[k])*c+(r[l]+r[m]-2*r[k])*16-rv[k]*D)*h;o[k]=cl(o[k]+ov[k]*h,-.9,1.35);r[k]=cl(r[k]+rv[k]*h,-1.1,1.1)}}}
  for(let j=NR-1;j>=0;j--)for(let i=NA;i>=0;i--){this.up[j*(NA+1)+i]=o[j*NA+i%NA]}this.rr??=new Float32Array((NA+1)*NR);for(let j=0;j<NR;j++)for(let i=0;i<=NA;i++)this.rr[j*(NA+1)+i]=r[j*NA+i%NA]}
}

// sine and cosine out of a table: there are forty thousand points to bend
const SN=new Float32Array(16384).map((_,i)=>Math.sin(i/16384*TAU)),SK=16384/TAU,sn=x=>SN[(x*SK+.5|0)&16383],cn=x=>SN[(x*SK+4096.5|0)&16383];
// Bends what is soft once a frame: place, normal, and where every point was a frame ago (the Vista needs that for its motion vectors). uv1: x how loose a point hangs from the waist, y how far wind moves it by itself
class Bend{
 constructor(G,inv,H){const a=G.attributes,p=a.position,n=this.n=p.count,ji=a.skinIndex,jw=a.skinWeight,l=a.uv1;this.P=p.array;this.N=a.normal.array;this.inv=inv;const at=[],J=[],W=[];for(let i=0;i<n;i++){at.push(J.length);let s=0;const m=J.length;for(let k=0;k<4;k++){const w=jw.getComponent(i,k);if(w>.012){J.push(ji.getComponent(i,k)*12);W.push(w);s+=w}}for(let k=m;k<W.length;k++)W[k]/=s}at.push(J.length);this.at=Uint32Array.from(at);this.Jn=Uint16Array.from(J);this.W=Float32Array.from(W);this.M=new Float32Array(inv.length*12);this.last=new Float32Array(16);
  // for every loose point: angle from straight down, length, way round (sine, cosine), its cell in the ring of pendulums
  this.L=Float32Array.from({length:n},(_,i)=>l.getX(i));this.H=Float32Array.from({length:n},(_,i)=>l.getY(i));this.S=new Float32Array(n*8);this.I=new Uint16Array(n*2);const [cx,cy,cz]=H.w,q=this.P;for(let i=0;i<n;i++){const x=q[i*3]-cx,y=q[i*3+1]-cy,z=q[i*3+2]-cz,R=Math.max(Math.hypot(x,y,z),1e-3),h=Math.max(Math.hypot(x,z),1e-4),az=Math.atan2(x,z),o=i*8,f=(az+Math.PI)/TAU*NA,c=Math.min(NA-1,f|0);let j=0;while(j<NR-2&&R>RING[j+1])j++;this.S[o]=Math.atan2(h,-y);this.S[o+1]=R;this.S[o+2]=az;this.S[o+3]=x/h;this.S[o+4]=z/h;this.S[o+5]=f-c;this.S[o+6]=cl((R-RING[j])/(RING[j+1]-RING[j]),0,1.35);this.S[o+7]=Math.min(1,R/.30);this.I[i*2]=j*(NA+1)+c}
  this.c=H.w;const A=()=>new THREE.BufferAttribute(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage);this.pos=A();this.nor=A();this.prev=A()}
 run(J,toRoot,world,first,o){const {P,N,at,Jn,W,L,H,S,I,M,n}=this,X=this.pos.array,Y=this.nor.array,Z=this.prev.array,h=o.H,up=h.up,rr=h.rr,[cx,cy,cz]=this.c;const keep=e=>{for(let i=0;i<n*3;i+=3){const x=X[i],y=X[i+1],z=X[i+2];Z[i]=e[0]*x+e[4]*y+e[8]*z+e[12];Z[i+1]=e[1]*x+e[5]*y+e[9]*z+e[13];Z[i+2]=e[2]*x+e[6]*y+e[10]*z+e[14]}};if(!first)keep(this.last);
  for(let j=0;j<J.length;j++){const e=m1.multiplyMatrices(toRoot,J[j].matrixWorld).multiply(this.inv[j]).elements,a=j*12;M[a]=e[0];M[a+1]=e[4];M[a+2]=e[8];M[a+3]=e[12];M[a+4]=e[1];M[a+5]=e[5];M[a+6]=e[9];M[a+7]=e[13];M[a+8]=e[2];M[a+9]=e[6];M[a+10]=e[10];M[a+11]=e[14]}
  const t=o.clock,fl=h.flare,lag=h.lag,mv=h.moving,f1=2.1+mv*7,f2=3.3+mv*11,amp=.045+.09*mv,ws=NA+1,g=o.gust,wx=cl(o.wx,-14,14),wy=cl(o.wy,-14,14),wz=cl(o.wz,-14,14),ww=Math.hypot(wx,wz),low=o.low,flat=low&&low.every(x=>Math.abs(x-low[0])<.004),tf=t*(9+7*g),tf1=t*f1,tf2=t*f2;
  for(let i=0;i<n;i++){const a=i*3;let x=P[a],y=P[a+1],z=P[a+2],b=N[a],c=N[a+1],d=N[a+2];const l=L[i],e=H[i];
   if(l>.004){const s=i*8,th=S[s],R=S[s+1],az=S[s+2],sa=S[s+3],ca=S[s+4],k=I[i*2],u=S[s+5],w=S[s+6],q=S[s+7],u1=1-u,w1=(1-w)*l*q,w2=w*l*q,wv=sn(tf1+az*3+R*3.6)*.6+sn(tf2-az*5+R*6.3)*.4,room=.35+.65*(1-Math.min(1,th*fl/1.3));
    // the painted game's swing, then the storm's
    let t2=th*(1+(fl-1)*l)+wv*l*R*amp*.9+((up[k]*u1+up[k+1]*u)*w1+(up[k+ws]*u1+up[k+ws+1]*u)*w2)*room;const z2=az-lag*l*R*.49+wv*l*R*.045+(rr[k]*u1+rr[k+1]*u)*w1+(rr[k+ws]*u1+rr[k+ws+1]*u)*w2;if(t2>1.98)t2=1.98-(1.98-th)*(1-l);if(t2<.045)t2=.045;const st=sn(t2),ct=cn(t2),sz=sn(z2),cz2=cn(z2),nr=b*sa+d*ca,na=b*ca-d*sa,dt2=t2-th,cc=cn(dt2),ss=sn(dt2),r2=nr*cc-c*ss;x=cx+sz*st*R;y=cy-ct*R;z=cz+cz2*st*R;c=c*cc+nr*ss;b=sz*r2+cz2*na;d=cz2*r2-sz*na}
   let px=0,py=0,pz=0,nx=0,ny=0,nz=0;const k0=at[i];if(at[i+1]-k0===1){const j=Jn[k0],a0=M[j],a1=M[j+1],a2=M[j+2],a4=M[j+4],a5=M[j+5],a6=M[j+6],a8=M[j+8],a9=M[j+9],a10=M[j+10];px=a0*x+a1*y+a2*z+M[j+3];py=a4*x+a5*y+a6*z+M[j+7];pz=a8*x+a9*y+a10*z+M[j+11];nx=a0*b+a1*c+a2*d;ny=a4*b+a5*c+a6*d;nz=a8*b+a9*c+a10*d}else for(let k=k0,E=at[i+1];k<E;k++){const j=Jn[k],w=W[k],a0=M[j]*w,a1=M[j+1]*w,a2=M[j+2]*w,a4=M[j+4]*w,a5=M[j+5]*w,a6=M[j+6]*w,a8=M[j+8]*w,a9=M[j+9]*w,a10=M[j+10]*w;px+=a0*x+a1*y+a2*z+M[j+3]*w;py+=a4*x+a5*y+a6*z+M[j+7]*w;pz+=a8*x+a9*y+a10*z+M[j+11]*w;nx+=a0*b+a1*c+a2*d;ny+=a4*b+a5*c+a6*d;nz+=a8*b+a9*c+a10*d}
   // stalks, threads and torn edges bend by themselves
   if(e>.01){const s=P[a]*7.1+P[a+2]*9.3,s1=sn(tf+s+P[a+1]*4),s2=sn(tf*1.7+s*1.9+1),k=e*(.0095+.0045*s1),m=e*ww*(.0022+.0030*g)*s2;px+=wx*k-wz*m*.18/(ww+.1)*3;py+=wy*k*.8+e*(.004+.010*g)*s2-e*ww*.0012;pz+=wz*k+wx*m*.18/(ww+.1)*3}
   // the hems lie on the ground, they do not go through it
   if(py<.9){let G=.03+.05*e;if(flat)G+=low[0];else if(low){const f=(Math.atan2(px-o.cx,pz-o.cz)+Math.PI)/TAU*8,c=Math.min(7,f|0);G+=low[c]+(low[c+1]-low[c])*(f-c)}G+=o.off;if(py<G)py=G+(py-G)*(l>.5?.06:l>.15?1-(l-.15)*2.7:1)}
   X[a]=px;X[a+1]=py;X[a+2]=pz;Y[a]=nx;Y[a+1]=ny;Y[a+2]=nz}
  this.last.set(world.elements);if(first)keep(this.last);this.pos.needsUpdate=this.nor.needsUpdate=this.prev.needsUpdate=true}
}
