// The Last Door: a church gate with arms and legs that spends its life holding itself shut, because of what burns behind it. Only his body and his light live here, no rules of the fight.
//   const d = await createLastDoor(ctx);  d.root.position.set(x, y, z);  d.root.rotation.y = a;  d.play('idle');  every frame, after he has been moved: d.update(dt, {wind})
// Units are metres, he faces +Z of his root, the root is the spot of ground under his middle. West is his -X side, east his +X side. Model: tools/vista/door. Every timing is the painted game's (game/js/door.js, feature/enemies-polish).
/* ctx, everything optional, the same as for the Bellwraith (bellwraith.js): assets, loader, url / gltf, ground, material, snow, light.
   He is never told how to walk: move the root, turn it, and he steps. A foot that stands, stands still on its stone.
   States, for play(name, {loop, fade, speed, then, fury, ...}) -> seconds until he can be told the next thing. d.fury = true below half his health.
     sleep       a door, breathing; the light behind it asleep. {near: 0..1} on update() wakes the light as somebody comes close
     answer 1.85 three knocks come back, each harder. Goes on to wake by itself
     wake   3.18 the leaves fall open, he gets up under them and drags himself shut
     idle, walk  holds himself shut, and now and then almost loses it (6.8 s round)
     pull        ADMIT ONE   2.78 (fury 2.38): opens, draws in whatever stands in the lane, slams shut on it
     kick_west, kick_east    HINGE KICK 1.73 (1.48): one leaf goes out like a boot. {combo: true}: the follow-up, starts wound up and goes a little faster
     stamp       THRESHOLD   1.25 (1.07): the whole gate comes off the ground and lands
     beam        LAST LIGHT  3.55 (3.89 in fury: there and back again): the light tears him open and sweeps across
     reel   3.63 his grip is broken, both leaves stand wide, he claws them back. {jam: true} 4.67, somebody was caught in him
     die         the light goes over with him, then out; lies 2.4, burns to ash in 1.6. {back: false} he falls on his face, for when a wall is behind him. Call setGone yourself and the burning is yours
     hit         plays over whatever he is doing, never stops it
   When a state ends he goes on to `then` (idle unless told otherwise; null: he stays as he is and d.ended is true). A second kick may follow from clip second 1.8 on, a kick after a pull from 2.75: event may_follow.
   Data, fresh after every update, for the rules and for whoever draws light:
     open, openW, openE   0 shut .. 1 wide, his leaves together and each. soft: open > .4, every blow counts half again
     beam   {on, strength 0..1, origin, dir, tip, length, width (half, metres), angle, back (on its way back), burnt (seconds since it was here; angle -> seconds)}
     draught 0..1 air drawn into him, blow 0..1 air and sparks thrown out, surge how much brighter than usual he is just now, glow the painted game's one number for his light
     tell   null or {kind: lane | kick_west | kick_east | stamp | beam, p: 0..1 how far wound up}
     hits(x, z, slack) is a body standing there being struck in this very moment: the painted game's shapes. pulls(x, z) the same for the lane
   Events, onEvent(fn), {name, t (clip seconds), clip, position ..}; cue, g, pick, r name the painted game's sound for it (tools/last-door/sounds.py: hinge gate shut pound latch light_out draught topple swing), its loudness, take and pitch:
     knocked knocks opens light_bursts drags closes | draws_breath pull_starts pull_ends crush_closes may_follow | unlatches swings rushes kick_on strikes kick_off | lifts stamp_lands | beam_on beam_turns beam_off | grip_breaks | dies falls crashes burns gone | footstep creaks | soft hard | rests
   The light: put ...d.lamps into place.lights before the World is made, and call d.enter(world) once afterwards. lamps[0] is d.lamp, the furnace: it hangs behind the leaves and throws real shadows, so what leaks through the seam and what floods out when he opens is not drawn by anybody, it happens. lamps[1] is where the beam burns the ground.
   No shader code in here: standard glTF materials, driven by emissive colour, alpha cutoff and one small picture of the fire painted anew as it turns. */
import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),M4=()=>new THREE.Matrix4(),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ease=x=>{x=cl(x);return x*x*(3-2*x)},TAU=Math.PI*2,turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),R=Math.random;
const v=Array.from({length:6},()=>V()),q0=new THREE.Quaternion(),eu=new THREE.Euler(0,0,0,'YXZ'),m0=M4(),m1=M4(),m2=M4(),m3=M4();
// the painted game's numbers. Metres, seconds, radians
export const DOOR={hp:1900,crush:45,kick:26,beam:36,stamp:24,stampR:3.1,grip:15,firm:13,soft:1.5,lane:5.2,half:.68,pullV:9.5,kickR:2.35,range:6.65,sweep:.576,width:.21,lose:15,leash:7.5,walk:2.7,walkFury:3.5,home:1.8,turn:2.4,turnWide:3.2,turnIn:{pull:[.95,1.9],kick:[.55,1.3],stamp:[.5,1.4],beam:[1.35,1.5]},rush:1.24,rushFury:1.45,combo:1.15,back:1.24,lie:2.4,ash:1.6,round:.85,block:[1.26,.40]};
const SWEEP=DOOR.back,CLIP={sleep:'Idle',answer:'Idle',idle:'Idle',walk:'Idle',stamp:'Idle',pull:'Admit_One',kick_west:'Hinge_Kick_West',kick_east:'Hinge_Kick_East',beam:'Last_Light',reel:'Struggle',die:'Open'},END={answer:1.85,pull:3.45,kick_west:2.15,kick_east:2.15,stamp:1.55,beam:4.4,reel:4.9};

/* ---- surfaces ---- */
const SNOW={gate:.55,oak:.15,iron:.08,gilt:.06,flesh:.22,mouth:0};
async function vista(ctx){const mod=await import('./material.js');return(m,kind)=>{const n=m.name.replace('door_','');return mod.fromGLTF(m,{ground:false,glaze:.12,dynamic:true,foliage:0,shelter:ctx.snow!==undefined?1:.8,...({gate:{doubleSided:true,porous:.45,film:.40,vary:.18},oak:{porous:.4,film:.25,vary:.15,vertexColors:true},iron:{porous:0,film:.25,vary:.12,vertexColors:true},gilt:{porous:0,film:.2,vary:.10,vertexColors:true},flesh:{doubleSided:true,porous:.3,film:.5,vary:.08},mouth:{porous:0,film:0,vary:0,snow:0}}[n]),snow:SNOW[n]*(ctx.snow??1),...(kind==='live'?{own:true}:{})})}}
const plain=()=>m=>{m=m.clone();for(const k of ['map','normalMap','roughnessMap','emissiveMap'])if(m[k])m[k].anisotropy=16;return m};
const shine=(m,r,g,b)=>{const u=m.uniforms?.uEmit;if(u)u.value.set(r,g,b);else if(m.emissive){m.emissive.setRGB(r,g,b);m.emissiveIntensity=1}},cutoff=(m,a)=>{const u=m.uniforms?.uAlpha;if(u)u.value=a;else m.alphaTest=a};

const files=new Map();
async function load(ctx){if(ctx.gltf)return ctx.gltf;const url=ctx.url||new URL('../assets/door/door.glb',import.meta.url).href,a=ctx.assets;if(a)return a.once('g'+url,()=>a.g.loadAsync(url).then(g=>a.fit?a.fit(g):g));if(!files.has(url))files.set(url,(async()=>{const l=ctx.loader||new(await import('../lib/addons/loaders/GLTFLoader.js')).GLTFLoader();return l.loadAsync(url)})());return files.get(url)}
export async function createLastDoor(ctx={}){const g=await load(ctx),J=g.parser.json,spare={};await Promise.all(J.meshes.map(async(m,i)=>{if(/shadow/.test(m.name)){let o=await g.parser.getDependency('mesh',i);o.traverse?.(x=>{if(x.isMesh)o=x});spare[m.name]=o.geometry}}));return new LastDoor(g,spare,ctx.material||(ctx.assets?await vista(ctx):plain()),ctx)}

class LastDoor{
 constructor(g,spare,make,ctx){let info;g.scene.traverse(n=>{info??=n.userData?.lastdoor});this.ground=ctx.ground||null;this.radius=info.radius;this.height=info.height;this.stats=DOOR;this.fury=false;
  // root: where he stands. tip: goes over when he dies. Everything else hangs in tip, placed by joints worked out here
  this.root=new THREE.Group();this.root.name='lastdoor';this.tip=new THREE.Group();this.tip.matrixAutoUpdate=false;this.root.add(this.tip);
  // joints: parents before children
  const src={},list=[];let top;g.scene.traverse(n=>{if(n.isMesh)src[n.name]=n;if(n.userData?.lastdoor)top=n});const walk=(n,p)=>{for(const c of n.children){if(c.isMesh||c.isSkinnedMesh)continue;const i=list.length;list.push({n:c.name,p,t:c.position.clone(),q:c.quaternion.clone(),s:c.scale.clone()});walk(c,i)}};walk(top,-1);this.j=list;this.id=Object.fromEntries(list.map((o,i)=>[o.n,i]));const n=list.length;this.W=list.map(M4);this.rest=new Float32Array(n*10);list.forEach((o,i)=>{o.t.toArray(this.rest,i*10);o.q.toArray(this.rest,i*10+3);o.s.toArray(this.rest,i*10+7)});this.A=this.rest.slice();this.P=this.rest.slice();this.F=this.rest.slice();
  // meshes
  this.meshes=[];this.skins={};const put=(o,to)=>{o.frustumCulled=false;o.castShadow=o.receiveShadow=true;to.add(o);this.meshes.push(o);return o},mat=(m,kind)=>{const s=make(m,kind);(this.skins[kind==='live'?'flesh':m.name.replace('door_','')]??=[]).push(s);return s};const group=k=>{const o=new THREE.Group();o.name=k;o.matrixAutoUpdate=false;this.tip.add(o);return o};this.G={Casing:group('Casing'),West_leaf:group('West_leaf'),East_leaf:group('East_leaf'),Inner_sanctum:group('Inner_sanctum')};
  this.fire=new Furnace();for(const s of Object.values(src)){if(s.name==='limbs')continue;const to=s.name==='mouth'?'Inner_sanctum':/_W$/.test(s.name)?'West_leaf':/_E$/.test(s.name)?'East_leaf':'Casing',m=s.name==='mouth'?Object.assign(s.material.clone(),{emissiveMap:this.fire.map}):s.material,o=put(new THREE.Mesh(s.geometry,mat(m,s.name)),this.G[to]);o.name=s.name;o.userData={dynamic:true};if(s.name==='mouth'){o.castShadow=false;o.userData.noShadow=true}else if(s.name==='gate')o.userData.simple=spare.gate_shadow;else if(s.name==='front_W')o.userData.simple=spare.leaf_shadow_W;else if(s.name==='front_E')o.userData.simple=spare.leaf_shadow_E;else o.userData.noShadow=true}
  {const s=src.limbs,G=s.geometry,at=s.skeleton.bones.map(b=>this.id[b.name]);this.bend=new Bend(G,s.skeleton.boneInverses,at);const h=new THREE.BufferGeometry();h.setIndex(G.index);h.setAttribute('uv',G.attributes.uv);h.setAttribute('position',this.bend.pos);h.setAttribute('normal',this.bend.nor);h.setAttribute('aPrev',this.bend.prev);h.boundingSphere=new THREE.Sphere(V(0,1.5,0),2.6);const o=this.limbs=put(new THREE.Mesh(h,mat(s.material,'live')),this.tip);o.name='limbs';const b=new THREE.BufferGeometry();b.setIndex(spare.limbs_shadow.index);b.setAttribute('position',this.bend.pos);b.setAttribute('uv',G.attributes.uv);o.userData={dynamic:true,own:true,simple:b};
   // where his feet stand when nobody has moved them
   const wi=s.skeleton.bones.findIndex(b=>b.name==='Feet_W'),P=G.attributes.position,sum=[[0,0,0],[0,0,0]];for(let i=0;i<P.count;i++)if(P.getY(i)<.10){const k=P.getX(i)<0?0:1;sum[k][0]+=P.getX(i);sum[k][1]+=P.getZ(i);sum[k][2]++}void wi;this.feet=sum.map(([x,z,c])=>({x:x/c,z:z/c,p:V(),a:0,from:V(),fa:0,q:1,y:0,up:0,l:V(),la:0}))}
  // clips: thirty keys a second, ten numbers a joint are written over the rest pose
  this.data=Object.fromEntries(g.animations.map(a=>[a.name,{end:a.duration,T:a.tracks.map(t=>{const k=t.name.lastIndexOf('.'),w=t.name.slice(k+1);return{o:this.id[t.name.slice(0,k)]*10+(w==='position'?0:w==='quaternion'?3:7),z:w==='quaternion'?4:3,v:t.values,n:t.times.length}}).filter(t=>t.o===t.o)}]));this.clips=['sleep','answer','wake','idle','walk','pull','kick_west','kick_east','stamp','beam','reel','die','hit'];
  const S=()=>{const o=new THREE.Object3D();o.matrixAutoUpdate=false;this.tip.add(o);return o};this.sockets={core:S(),latch:S(),hand_west:S(),hand_east:S(),leaf_west:S(),leaf_east:S(),foot_west:S(),foot_east:S(),center:S(),head:S()};this.contact=new THREE.Object3D();this.root.add(this.contact);this.sockets.contact=this.contact;
  this.lampOn=new THREE.Object3D();this.lampOn.matrixAutoUpdate=false;this.G.Inner_sanctum.add(this.lampOn);this.lampOn.matrix.makeTranslation(0,.42,.13);this.tipOn=new THREE.Object3D();this.root.add(this.tipOn);
  // the furnace. Everything it does to the place comes from standing where it stands: behind two leaves of oak
  this.lamp={kind:'steady',pos:[0,-90,0],on:this.lampOn,each:1,shadow:true,near:.05,tile:1,wide:false,air:true,color:[1,.42,.13],power:1e-3,full:400,radius:.36,range:22,body:[0,0,0]};
  // power is next to nothing while the World is made, so that it does not count him into the light it has baked into the walls; full is what he really gives (enter)
  this.lamps=[this.lamp,{kind:'steady',pos:[0,-90,0],on:this.tipOn,each:1,shadow:false,air:true,color:[1,.56,.20],power:1e-3,full:40,radius:.22,range:8,body:[0,0,0]}];
  if(ctx.light){this.light=new THREE.PointLight(0xffb060,0,19,2);this.light.castShadow=true;this.light.shadow.mapSize.set(1024,1024);this.light.shadow.camera.near=.05;this.light.shadow.bias=-.002;this.lampOn.add(this.light)}
  this.beam={on:false,strength:0,origin:V(),dir:V(0,0,1),tip:V(),length:0,width:DOOR.width,angle:0,back:false,burnt:a=>{const t=this.beamT;if(!(t>0))return -1;return t-cl(((this.beam.back?-a:a)+DOOR.sweep)/(2*DOOR.sweep))*SWEEP}};
  this.fns=[];this.base=new Map();for(const l of Object.values(this.skins))for(const m of l)if(m.uniforms?.uSnowK)this.base.set(m,m.uniforms.uSnowK.value);this.reset()}
 reset(){Object.assign(this,{state:'sleep',t:0,ct:0,pt:-1,loop:true,speed:1,ended:false,len:Infinity,then:'idle',clock:R()*6,fade:1,key:'',lean:0,leanV:0,rollS:0,rollV:0,rattle:0,surge:0,kn:0,squat:1,step:0,walkK:0,openW:0,openE:0,open:0,soft:false,suck:0,blow:0,flare:0,seam:.1,crack:.1,lit:1,tipA:0,tipV:0,acc:0,fell:false,gone:0,own:false,beamT:0,twice:false,combo:0,jam:false,hitK:0,near:0,flop:0,flopV:0,wide:1.46,first:true,old:null,calm:1,tell:null,glow:0,sealing:false,gust:0,vx:0,vz:0,om:0});this.draught=0;this.beam.on=false;this.beam.strength=0;for(const m of this.meshes)m.visible=true;this.setGone(0);this.own=false;return this}

 /* ---- what the fight calls ---- */
 rush(){const f=this.fury?DOOR.rushFury:DOOR.rush;switch(this.state){case'sleep':return .4;case'wake':return this.t<1.45?1.15:1.75;case'pull':case'stamp':case'beam':return f;case'kick_west':case'kick_east':return f*(this.combo?DOOR.combo:1);case'reel':return this.jam?1.05:1.35}return 1}
 play(name,o={}){if(!this.clips.includes(name))throw Error('lastdoor: no state '+name);if(name==='hit'){this.hitK=1;this.rattle=Math.max(this.rattle,1);return .35}
  const S=this.state,{fade=.2,speed=1,combo=false,jam=false,back=true}=o;if(o.fury!==undefined)this.fury=o.fury;this.state=name;this.loop=o.loop??(name==='sleep'||name==='idle'||name==='walk');this.t=0;this.ct=0;this.pt=-1;this.speed=speed;this.ended=false;this.then=o.then!==undefined?o.then:name==='answer'?'wake':name==='die'?null:'idle';this.fadeS=Math.max(.001,fade);this.combo=combo?1:0;this.jam=jam;this.twice=name==='beam'&&(o.twice??this.fury);this.sealing=false;this.followed=false;
  if(name!=='die'&&(this.tipA>0||S==='die')){this.tipA=this.tipV=0;this.fell=false;this.setGone(0);this.own=false}const X=this.twice?SWEEP:0,r=this.rush();
  if(name==='answer')this.emit('knocked',{cue:'pound',g:.8});if(name==='wake')this.emit('opens',{cue:'hinge',g:1.2,pick:0});if(name==='pull')this.emit('opens',{cue:'hinge',g:1,r:1.15});if(name==='beam')this.emit('opens',{cue:'hinge',g:1});if(name.startsWith('kick')){this.emit('unlatches',{cue:'latch',g:1});if(combo)this.ct=this.pt=.22}if(name==='stamp')this.emit('lifts',{cue:'pound',g:.5});
  if(name==='reel'){this.rattle=1.5;this.emit('grip_breaks',{cue:'hinge',g:1.2,r:1.15,jam})}
  if(name==='die'){this.surge=2;this.way=back?-1:1;this.fell=this.dark=this.burning=false;this.tipA=this.tipV=this.acc=0;this.wide=1.46;if(this.ground){const p=this.root.position,a=this.root.rotation.y,h=this.ground(p.x+Math.sin(a)*2.4*this.way,p.z+Math.cos(a)*2.4*this.way);if(h!=null&&Math.abs(h-p.y)<1.5)this.wide=cl(1.46-Math.atan((h-p.y)/2.4),1.1,1.75)}this.emit('dies',{cue:'hinge',g:1.5,r:.85,pick:2})}
  this.len=name==='wake'?1.64/1.15+(3.05-1.15*(1.45-1.64/1.15))/1.75+(1.45-1.64/1.15):name==='answer'?1.85:name==='die'?1.25+this.fallTime()+DOOR.lie+DOOR.ash:END[name]?(END[name]+X-this.ct)/r:Infinity;
  return this.loop?this.data.Idle.end/r/speed:this.len/speed}
 onEvent(fn){this.fns.push(fn);return()=>{this.fns=this.fns.filter(f=>f!==fn)}}
 emit(name,o={}){for(const f of this.fns)f({clip:this.state,t:this.ct,position:(o.at||this.sockets.contact).getWorldPosition(V()),...o,at:undefined,name})}
 setGone(k){this.own=true;this.gone=cl(k);for(const n in this.skins)if(n!=='mouth')for(const m of this.skins[n])cutoff(m,this.gone>0?.004+this.gone*.999:.004);const on=this.gone<1;for(const m of this.meshes)m.visible=on}
 // a blow. x, z: where it drives him, in the world. k: how hard, 1 is a sword. The painted game's own shake
 flinch(x,z,k=1){const a=this.root.rotation.y,c=Math.cos(a),s=Math.sin(a),l=Math.hypot(x,z)||1;x/=l;z/=l;this.leanV+=(x*s+z*c)*1.5*k;this.rollV-=(x*c-z*s)*1.5*k;this.rattle=Math.max(this.rattle,k);this.hitK=Math.max(this.hitK,cl(k))}
 local(x,z){const p=this.root.position,a=this.root.rotation.y,dx=x-p.x,dz=z-p.z,s=Math.sin(a),c=Math.cos(a);return[dx*c-dz*s,dx*s+dz*c]}
 pulls(x,z,slack=.16){const [u,w]=this.local(x,z),c=this.ct;return this.state==='pull'&&c>=1.35&&c<2.34&&w>.3&&w<DOOR.lane+.1&&Math.abs(u)<DOOR.half+slack}
 hits(x,z,slack){const [u,w]=this.local(x,z),c=this.ct,S=this.state,q=Math.hypot(u,w);if(S==='pull')return c>=2.38&&c<2.46&&w>=.2&&w<=1.65&&Math.abs(u)<=.98;if(S==='stamp')return c>=.92&&c<1&&q<=DOOR.stampR+(slack??.1);
  if(S==='kick_west'||S==='kick_east'){const a=Math.atan2(u,w)*(S==='kick_west'?-1:1);return c>.82&&c<1.2&&q<=DOOR.kickR+(slack??.1)&&a>=-.16&&a<=1.2&&a<=-.1+1.4*ease((c-.80)/.30)}
  if(S==='beam'&&this.beam.on){const e=Math.atan2(u,w)-this.beam.angle;return q>=.6&&q<=DOOR.range+.25&&Math.cos(e)>0&&Math.abs(Math.sin(e))*q<=DOOR.width+(slack??.27)}return false}
 enter(world){world.solid.add(this.root);this.root.updateMatrixWorld(true);for(const m of this.meshes){const u=m.material.uniforms?.uPrevModel;if(u&&!m.userData.own){m.userData.prev=u.value;u.value.copy(m.matrixWorld)}world.dynamic.push(m)}this.ground??=(x,z)=>world.ground(x,z);this.live=[this.lampOn,this.tipOn].map(o=>world.lamps.find(l=>l.on===o));for(const l of this.live)if(l){l.up=0;const c=l.color;l.colU?.value.set(c[0]*l.full,c[1]*l.full,c[2]*l.full)}return this}
 leave(world){world.solid.remove(this.root);world.dynamic=world.dynamic.filter(m=>!this.meshes.includes(m));for(const l of this.live||[])if(l)l.up=0}

 /* ---- one moment ---- */
 tilt(h){this.tipV+=h*(1.2+Math.sin(this.tipA)*7.5);this.tipA+=this.tipV*h}
 fallTime(){let a=0,s=0,t=0;while(a<this.wide&&t<3){s+=(1.2+Math.sin(a)*7.5)/240;a+=s/240;t+=1/240}return t}
 burst(k){this.surge=Math.max(this.surge,k);this.blow=1;this.flare=Math.max(this.flare,k);this.emit('light_bursts',{cue:'gate',g:Math.min(1.1,.85*k),strength:k,at:this.sockets.core})}
 slam(k,name='closes'){this.rattle=1.2*k;this.leanV+=1.6*k;this.rollV+=(R()-.5)*k;this.emit(name,{cue:'shut',g:.35+.6*k,strength:k,at:this.sockets.latch})}
 aim(){const c=this.ct,W=DOOR.sweep;return -W+2*W*(this.twice&&c>3.05?1-ease((c-3.05)/SWEEP):ease((c-1.81)/SWEEP))}
 update(dt,{wind,near=0}={}){dt=Math.min(dt,.1);this.clock+=dt;const p=this.root.position,yaw=this.root.rotation.y,o=this.old,far=o&&Math.hypot(p.x-o.x,p.z-o.z)>1.5;
  // how he has been moved
  {const k=1-Math.exp(-dt*18),i=dt>0&&o&&!far?1/dt:0;if(dt>0){this.vx+=((o?p.x-o.x:0)*i-this.vx)*k;this.vz+=((o?p.z-o.z:0)*i-this.vz)*k;this.om+=((o?turn(yaw,o.a):0)*i-this.om)*k}if(far||!o)this.first=true;this.old={x:p.x,z:p.z,a:yaw}}
  // a long frame is cut, so that nothing is ever stepped over
  let left=dt*this.speed,guard=0;while(left>1e-9&&guard++<8){const h=Math.min(left,1/30);left-=h;this.live1(h,near)}
  this.surge*=Math.exp(-dt*2.6);this.rattle*=Math.exp(-dt*5);this.flare*=Math.exp(-dt*7);this.hitK=Math.max(0,this.hitK-dt*6);this.pose(dt);this.shine(dt);
  let g=0;if(typeof wind?.gust==='function')g=wind.gust(p.x,p.z);else if(wind)g=cl((Math.hypot(wind.x||0,wind.z||0)-1.5)/4);this.gust=g;
  this.root.updateMatrixWorld(true);if(this.limbs.visible)this.bend.run(this.W,this.tip.matrixWorld,this.first);this.first=false}
 // what happens, in the painted game's order and at its moments
 live1(h,near){const S=this.state,T=t=>this.pt<t&&this.ct>=t;this.t+=h;let seam=.45,crack=.85+(this.fury?.35:0),suck=0;this.tell=null;const tell=(kind,p)=>{this.tell={kind,p:cl(p)}};
  if(S==='sleep'){this.near+=(near-this.near)*Math.min(1,h*2.5);seam=.10+this.near*.5*(.7+.3*Math.sin(this.clock*1.7));crack=.10+this.near*.25}
  else if(S==='answer'){[.55,.95,1.42].forEach((t,i)=>{if(T(t)){this.kn=1;this.rattle=1.2+i*.3;this.surge=.5+i*.35;this.leanV+=1.1+i*.6;this.emit('knocks',{cue:'pound',g:.8+i*.3,r:1-i*.08,index:i,strength:(i+1)/3,at:this.sockets.latch})}});seam=.5+this.surge}
  else if(S==='wake'){if(!this.sealing&&T(.5))this.burst(1.2);if(!this.sealing&&this.ct>1.64){this.sealing=true;this.ct=this.pt=0;this.emit('drags',{cue:'hinge',g:1,pick:2})}if(this.sealing&&T(2.828))this.slam(1)}
  else if(S==='idle'||S==='walk')seam=.5+(this.fury?.35:0);
  else if(S==='pull'){const c=this.ct;if(c<2.3)tell('lane',c/1.35);seam=.5+cl(c/1.35);if(T(1.2))this.emit('draws_breath',{cue:'draught',g:1.2});if(T(1.35))this.emit('pull_starts');if(c>=1.35&&c<2.34)suck=1;if(T(2.34))this.emit('pull_ends');if(T(2.38))this.slam(1.3,'crush_closes');if(T(2.75))this.emit('may_follow',{kinds:['kick_west','kick_east']})}
  else if(S==='stamp'){const c=this.ct;if(c<.92)tell('stamp',c/.92);if(T(.92)){this.kn=2.6;this.rattle=1.6;this.surge=.9;this.emit('stamp_lands',{cue:'shut',g:1.25,r:.85,strength:1,radius:DOOR.stampR});this.emit('footstep',{cue:'pound',g:1.2,r:.7,both:true})}}
  else if(S==='kick_west'||S==='kick_east'){const c=this.ct,sd=S==='kick_west'?-1:1,at=sd<0?this.sockets.leaf_west:this.sockets.leaf_east;if(c<1.15)tell(S,c/.8);if(T(.72)){this.emit('swings',{cue:'gate',g:.7,r:1.25,side:sd,at});this.emit('rushes',{cue:'swing',g:1,r:.7,side:sd,at})}if(T(.82))this.emit('kick_on',{side:sd,at});if(T(1.1))this.emit('strikes',{side:sd,strength:1,at});if(T(1.2))this.emit('kick_off',{side:sd,at});if(T(1.79))this.slam(.55);if(T(1.8))this.emit('may_follow',{kinds:['kick_west','kick_east'],combo:true})}
  else if(S==='beam'){const c=this.ct,X=this.twice?SWEEP:0,at=this.sockets.core;if(c<1.85)tell('beam',c/1.8);seam=.5+cl(c/1.8)*1.6;if(T(1.05))this.emit('draws_breath',{cue:'draught',g:.8,r:1.25});if(T(1.74)){this.surge=1.6;this.leanV-=2.2;this.emit('bursts_open',{cue:'light_out',g:1.1,at});this.burst(.7);this.surge=1.6}if(T(1.8))this.emit('beam_on',{at});if(X&&T(3.05)){this.surge=1;this.emit('beam_turns',{cue:'light_out',g:1,at})}if(X&&T(3.05+SWEEP)){this.F.set(this.P);this.fade=0;this.fadeS=.2}if(T(3.11+X))this.emit('beam_off',{at});if(T(4.1+X))this.slam(.7)}
  else if(S==='reel'){seam=1;if(T(.5)){this.burst(1);this.surge=1.2}if(T(1.6)||T(2.9))this.emit('drags',{cue:'hinge',g:.9,r:1.1});if(T(4.468))this.slam(1.2)}
  else if(S==='die')this.fall(h);
  this.pt=this.ct;this.ct+=h*this.rush();this.suck+=(suck-this.suck)*Math.min(1,h*8);this.draught=this.suck;this.blow=Math.max(0,this.blow-h*.9);this.seam+=(seam-this.seam)*Math.min(1,h*8);this.crack+=(crack+this.surge*.5-this.crack)*Math.min(1,h*3);
  // the beam and the line it leaves
  {const c=this.ct,X=this.twice?SWEEP:0,b=this.beam;b.strength=S==='beam'&&c>1.72&&c<3.2+X?ease((c-1.72)/.12)*ease((3.2+X-c)/.16):0;b.on=S==='beam'&&c>=1.8&&c<3.11+X;if(S==='beam'){b.angle=this.aim();b.back=this.twice&&c>3.05;this.beamT=c<1.81?0:b.back?c-3.05:c-1.81}else if(this.beamT>0){this.beamT+=h;if(this.beamT>4)this.beamT=0}}
  if(!this.loop&&!this.ended&&this.t>=this.len-1e-6){this.ended=true;if(S==='die'){if(!this.own)this.setGone(1),this.own=false;this.emit('gone')}else{this.emit('rests');if(this.ended&&this.then&&this.state===S)this.play(this.then)}}}
 // the light goes first, then the balance
 fall(h){if(!this.dark&&this.t>.35){this.dark=true;this.emit('falls',{cue:'light_out',g:.8,r:.85})}if(this.pt<.4&&this.ct>=.4)this.burst(1.5);if(this.t<1.25){this.rattle=Math.max(this.rattle,.8);return}
  if(!this.fell){this.acc+=h;while(this.acc>=1/240&&this.tipA<this.wide){this.acc-=1/240;this.tilt(1/240)}if(this.tipA>=this.wide){this.tipA=this.wide;this.fell=true;this.fellAt=this.t-this.acc;this.surge=0;this.rattle=1.4;this.flopV=-5;this.emit('crashes',{cue:'topple',g:1.1,strength:1,at:this.sockets.center})}return}
  const s=this.t-this.fellAt;this.tipA=this.wide-.05*Math.exp(-s*7)*Math.abs(Math.sin(s*13));const a=(s-DOOR.lie)/DOOR.ash;if(a>=0&&!this.burning){this.burning=true;this.emit('burns')}if(!this.own&&a>0){this.setGone(a);this.own=false}}

 /* ---- the body ---- */
 sample(o,clip,t,loop){const D=this.data[clip];o.set(this.rest);t=loop?((t%D.end)+D.end)%D.end:cl(t,0,D.end);for(const k of D.T){const x=Math.min(t/D.end*(k.n-1),k.n-1.0005),i=x|0,w=x-i,a=i*k.z,b=a+k.z,Z=k.v;let s=1;if(k.z===4&&Z[a]*Z[b]+Z[a+1]*Z[b+1]+Z[a+2]*Z[b+2]+Z[a+3]*Z[b+3]<0)s=-1;for(let e=0;e<k.z;e++)o[k.o+e]=Z[a+e]+(Z[b+e]*s-Z[a+e])*w}return o}
 beamAt(){const c=this.ct;return !this.twice||c<3.05?c:c<3.05+SWEEP?6.10-c:c-SWEEP}
 pose(dt){const S=this.state,P=this.P,A=this.A,key=S==='wake'?(this.sealing?'Close':'Open'):CLIP[S];if(key==='Idle')this.breath=(this.breath??R()*6)+dt*(S==='sleep'?.5:1);this.sample(A,key,key==='Idle'?this.breath:S==='die'?Math.min(1.5,this.ct):S==='beam'?this.beamAt():this.ct,key==='Idle');
  const tag=key+(key==='Idle'?'':S+(this.t<=dt*1.5&&this.t>0?this.n=(this.n||0)+1:this.n||0));if(tag!==this.key){this.F.set(P);this.fade=this.key&&key!=='Close'?0:1;this.key=tag}this.fade=Math.min(1,this.fade+dt/(this.fadeS||.2));{const k=ease(this.fade);if(k<1){const F=this.F;for(let i=0;i<P.length;i+=10){const s=F[i+3]*A[i+3]+F[i+4]*A[i+4]+F[i+5]*A[i+5]+F[i+6]*A[i+6]<0?-1:1;for(let e=0;e<10;e++){const f=e>2&&e<7?F[i+e]*s:F[i+e];P[i+e]=f+(A[i+e]-f)*k}}}else P.set(A)}
  for(let n=Math.max(1,Math.ceil(dt*240)),i=0;i<n;i++){const h=dt/n;this.leanV+=(-this.lean*120-this.leanV*11)*h;this.lean=cl(this.lean+this.leanV*h,-.3,.3);this.rollV+=(-this.rollS*120-this.rollV*10)*h;this.rollS=cl(this.rollS+this.rollV*h,-.3,.3);this.flopV+=(-this.flop*140-this.flopV*7)*h;this.flop+=this.flopV*h}
  this.squat+=((S==='sleep'||S==='answer'?1:0)-this.squat)*(this.first?1:Math.min(1,dt*(S==='wake'?4.5:3)));this.kn*=Math.exp(-dt*11);
  const W=this.W,id=this.id,sq=this.squat,sh=this.rattle*.014,ct=this.ct,up=S==='stamp'?ease(ct/.55)*(1-cl((ct-.82)/.10)):0;this.walk(dt,up);const w=this.walkK,ph=this.step;
  for(let i=0;i<this.j.length;i++){const o=i*10;q0.set(P[o+3],P[o+4],P[o+5],P[o+6]).normalize();W[i].compose(v[0].set(P[o],P[o+1],P[o+2]),q0,v[1].set(P[o+7],P[o+8],P[o+9]))}
  // he leans about his own hips. The painted game's sums, and a little life of the storm in them
  {const c=id.Casing,st=this.gust*.006*Math.sin(this.clock*2.3);eu.set(this.lean+sq*.015+(R()-.5)*sh+st,(R()-.5)*sh,this.rollS+Math.sin(ph)*.055*w+(R()-.5)*sh+st*.7);m0.makeRotationFromEuler(eu).setPosition(0,1.14+up*.55-sq*.30+Math.abs(Math.sin(ph))*.05*w-this.kn*.05+this.sag,.02*sq);m0.multiply(m1.makeTranslation(0,-1.14,0));W[c].premultiply(m0)}
  this.feet.forEach((f,i)=>{const s=i?1:-1,k=W[id[i?'East_knee':'West_knee']].elements,dx=f.l.x-f.x,dz=f.l.z-f.z;k[12]+=s*sq*.16+dx*.55;k[13]+=-sq*.16+f.l.y*.75+up*.16;k[14]+=sq*.10+dz*.55;W[id[i?'Feet_E':'Feet_W']].makeRotationY(f.la).setPosition(f.l.x+s*sq*.03,f.l.y,f.l.z).multiply(m1.makeTranslation(-f.x,0,-f.z))});
  let a=0,b=0;for(const [n,s] of [['West_leaf',-1],['East_leaf',1]]){const y=Math.abs(P[id[n]*10+4]),r=this.rattle*.05*Math.abs(Math.sin(this.clock*47+s))+(this.fell?.35*Math.abs(this.flop):0);W[id[n]].multiply(m1.makeRotationY(s*r));const k=cl(2*Math.asin(Math.min(1,y))/1.25);if(s<0)a=k;else b=k}this.openW=a;this.openE=b;this.open=(a+b)/2;if(this.soft!==this.open>.4){this.soft=!this.soft;this.emit(this.soft?'soft':'hard',{at:this.sockets.core})}
  for(let i=0;i<this.j.length;i++)if(this.j[i].p>=0)W[i].premultiply(W[this.j[i].p]);for(const k in this.G)this.G[k].matrix.copy(W[id[k]]);
  // going over: about the edge he falls on
  {const t=this.tipA,M=this.tip.matrix;if(t>0){const z=(this.way||-1)*.30;M.makeTranslation(0,.02+.16*Math.sin(t)+.26*ease(t/1.4),z).multiply(m1.makeRotationX((this.way||-1)*t)).multiply(m1.makeTranslation(0,0,-z))}else M.identity()}
  const K=this.sockets,on=(s,n,x,y,z)=>s.matrix.copy(W[id[n]]).multiply(m1.makeTranslation(x,y,z));on(K.core,'Inner_sanctum',0,0,0);on(K.latch,'Casing',.04,.87,.49);on(K.hand_west,'West_Grasp',0,0,0);on(K.hand_east,'East_Grasp',0,0,0);on(K.leaf_west,'West_leaf',.70,.1,.1);on(K.leaf_east,'East_leaf',-.70,.1,.1);on(K.center,'Casing',0,.6,0);on(K.head,'Casing',0,2.5,.1);K.foot_west.matrix.makeTranslation(...this.feet[0].l);K.foot_east.matrix.makeTranslation(...this.feet[1].l)}
 // heavy steps: a wardrobe that has learned to walk. The painted game's beat; a foot on the ground stays where it was put
 walk(dt,up){const p=this.root.position,yaw=this.root.rotation.y,s=Math.sin(yaw),c=Math.cos(yaw),sp=Math.hypot(this.vx,this.vz),act=this.state==='die'?0:cl(sp/.9+Math.abs(this.om)*.55);this.walkK+=(act-this.walkK)*Math.min(1,dt*7);if(act===0&&this.walkK<.01)this.walkK=0;const w=this.walkK,going=w>.08&&up===0,rate=Math.PI*Math.max(sp/.62,1.5*w,Math.min(2.4,Math.abs(this.om)*.95)),a0=this.step;if(going)this.step+=dt*rate;const T=Math.PI/Math.max(rate,.1);
  const y0=(x,z)=>{const g=this.ground?.(x,z);return g==null?0:cl(g-p.y,-.30,.30)};let low=0;
  this.feet.forEach((f,i)=>{const hx=p.x+f.x*c+f.z*s,hz=p.z-f.x*s+f.z*c;if(this.first||this.state==='die'&&this.tipA>0||Math.hypot(f.p.x-hx,f.p.z-hz)>2){if(!(this.state==='die'&&!this.first)){f.p.set(hx,0,hz);f.a=yaw;f.q=1}}
   let lift=0;const F=this.step+(i?Math.PI:0),k=((F/Math.PI)%2+2)%2,k0=(((a0+(i?Math.PI:0))/Math.PI)%2+2)%2;
   const go=(q,tx,tz,ta)=>{f.p.x=f.from.x+(tx-f.from.x)*ease(q);f.p.z=f.from.z+(tz-f.from.z)*ease(q);f.a=f.fa+turn(ta,f.fa)*ease(q)};
   if(up>0){if(f.q>=1){f.from.copy(f.p);f.fa=f.a}f.q=.5;go(cl(this.ct/.5),hx,hz,yaw);lift=up*.27}
   else if(going&&k<1){if(k0>=1||f.q>=1&&k<.35&&k0>k||!f.sw){f.from.copy(f.p);f.fa=f.a;f.sw=true;f.k0=k0>=1?0:k}const q=cl((k-f.k0)/(1-f.k0));go(q,hx+this.vx*T*.5,hz+this.vz*T*.5,yaw+this.om*T*.5);lift=Math.sin(Math.PI*q)*.20*Math.max(w,.35);f.q=1;f.air=true}
   else{if(f.air&&going){f.air=false;const g=y0(f.p.x,f.p.z);this.rollV-=(i?-1:1)*.55;this.emit('footstep',{cue:'pound',g:.32,r:.8,side:i?1:-1,x:f.p.x,z:f.p.z,yaw:f.a,strength:cl(.3+sp*.2),position:V(f.p.x,p.y+g,f.p.z)});if(R()<.16)this.emit('creaks',{cue:'hinge',g:.35,r:1.2})}f.sw=false;
    // left standing with his legs apart he draws the foot under himself again
    if(!going&&this.state!=='die'){const o=this.feet[1-i],off=Math.hypot(f.p.x-hx,f.p.z-hz)+.4*Math.abs(turn(f.a,yaw));if(f.q>=1&&(off>.07||f.air)&&(o.q>=1)){f.q=0;f.from.copy(f.p);f.fa=f.a;f.air=false}if(f.q<1){f.q=Math.min(1,f.q+dt/.30);go(f.q,hx,hz,yaw);lift=Math.sin(Math.PI*f.q)*.07}}else f.q=1}
   const g=y0(f.p.x,f.p.z);f.y+=(g-f.y)*(this.first?1:Math.min(1,dt*16));f.up=lift;const dx=f.p.x-p.x,dz=f.p.z-p.z;if(!(this.state==='die'&&this.tipA>0)){f.l.set(dx*c-dz*s,f.y+lift,dx*s+dz*c);f.la=turn(f.a,yaw)}low+=f.y*.5});this.sag=(this.sag??0)+(low-(this.sag??0))*(this.first?1:Math.min(1,dt*8))}

 /* ---- the light ---- */
 shine(dt){const o=this.open,fl=.94+.04*Math.sin(this.clock*13)+.03*Math.sin(this.clock*31),g=this.gone,b=this.beam;this.lit+=((this.fell?0:1)-this.lit)*Math.min(1,dt*9);const L=this.lit,s=this.seam+this.surge*.8,burn=g>0?1.6*ease(g/.10)*Math.min(24,(1-g*.92)**-4)*(1-ease((g-.55)/.45)):0;this.glow=(o*1.25+this.seam*.30*(1-o)+this.surge*.5+b.strength*.15)*L*(g>0?0:1);
  // the beam: from the heart of the light to the stones
  {const p=this.root.position,a=this.root.rotation.y+b.angle,x=p.x+Math.sin(a)*DOOR.range,z=p.z+Math.cos(a)*DOOR.range,h=this.ground?.(x,z);m0.multiplyMatrices(this.tip.matrix,this.W[this.id.Inner_sanctum]);this.root.updateMatrix();m0.premultiply(this.root.matrix);b.origin.set(0,-.05,.12).applyMatrix4(m0);b.tip.set(x,(h!=null&&Math.abs(h-p.y)<1.5?h:p.y)+.08,z);b.dir.subVectors(b.tip,b.origin);b.length=b.dir.length();b.dir.multiplyScalar(1/b.length);this.tipOn.position.copy(b.tip).addScaledVector(b.dir,-.30);this.tipOn.position.y+=.18;this.tipOn.position.applyMatrix4(m1.copy(this.root.matrix).invert())}
  const all=(n,r,a,c)=>{for(const m of this.skins[n]||[])shine(m,r,a,c)},K=2.1*(this.crack*.75+s*.45)*L*fl,cold=this.fell?.35*Math.exp(-(this.t-this.fellAt)*.9):0,k=K+cold,w=cl(k/2.2);/* a crack that grows dim grows red */all('gate',k+burn*1.4,k*(.45+.22*w)+burn*.9,k*(.15+.35*w)+burn*.6);for(const n of ['oak','iron','gilt','flesh'])all(n,burn,burn*.75,burn*.45);
  const heart=(1.0+this.surge*.9+o*.8+b.strength*.5+(this.state==='sleep'?-.8:0))*fl*L;all("mouth",3.0*heart,2.55*heart,1.95*heart);if(L>.01)this.fire.turn(dt,cl(.35+this.surge*.6+o*.35,0,1.5));for(const m of this.skins.mouth)m.visible=true;
  const calm=Math.abs(this.rattle)<.2&&this.walkK<.1?1:0;this.calm=cl(this.calm+(calm?dt/9:-dt*1.5));for(const [m,k] of this.base)m.uniforms.uSnowK.value=k*this.calm;
  // behind the shut leaves the fire is as strong as ever: only its way out is narrow
  const l=(this.state==='sleep'?.10+.35*this.near:.42+.16*cl(s,0,2)+.42*o+this.surge*.22+b.strength*.15)*L*fl*(g>0?0:1),t=b.strength*fl*L,up=[cl(l,0,1.5),t];this.power=up[0];if(this.live)this.live.forEach((q,i)=>{if(q)q.up=up[i]});/* shut, he is a wide fire behind a slit: the wood beside the slit must not burn out to white */if(this.live?.[0])this.live[0].radius=.36+.40*(1-ease(o*2.5));if(this.light)this.light.intensity=up[0]*60}
}

// what burns behind him: smoke and gold turning slowly inward round a white heart. One small picture, painted anew thirty times a second
class Furnace{
 constructor(w=60,h=96){this.w=w;this.h=h;this.D=new Uint8Array(w*h*4);this.map=new THREE.DataTexture(this.D,w,h,THREE.RGBAFormat);this.map.colorSpace=THREE.SRGBColorSpace;this.map.minFilter=this.map.magFilter=THREE.LinearFilter;this.map.generateMipmaps=false;this.map.wrapS=this.map.wrapT=THREE.ClampToEdgeWrapping;
  const n=this.n=64,N=this.N=new Float32Array((n+1)*(n+1));let s=9;const r=()=>{s=Math.imul(s^s>>>15,2246822507)+0x6D2B79F5|0;return((s^s>>>14)>>>0)/4294967296};for(let y=0;y<n;y++)for(let x=0;x<n;x++)N[y*(n+1)+x]=r();for(let i=0;i<=n;i++){N[i*(n+1)+n]=N[i*(n+1)];N[n*(n+1)+i]=N[i]}
  this.X=new Float32Array(w*h);this.Y=new Float32Array(w*h);this.R=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,a=((x+.5)/w-.5)*1.5*1.25,b=(.52-(y+.5)/h)*2.42*.72;this.X[i]=a;this.Y[i]=b;this.R[i]=Math.hypot(a,b)}
  // brightness to colour: ember, orange, gold, white
  this.C=new Uint8Array(1024*3);const S=c=>Math.round(255*(c<=.0031308?c*12.92:1.055*Math.pow(Math.min(1,c),1/2.4)-.055)),ss=(a,b,x)=>ease((x-a)/(b-a));for(let i=0;i<1024;i++){const h=i/640,c=[.20,.035,.004],m=(d,k)=>{for(let q=0;q<3;q++)c[q]+=(d[q]-c[q])*k};m([.75,.24,.035],ss(.05,.36,h));m([1,.60,.20],ss(.34,.66,h));m([1,.88,.62],ss(.62,1.05,h));const e=.10+.90*ss(.02,1.0,h);for(let q=0;q<3;q++)this.C[i*3+q]=S(c[q]*e)}
  this.t=0;this.acc=1;this.turn(1,.35)}
 at(x,y){const n=this.n,N=this.N;x-=Math.floor(x/n)*n;y-=Math.floor(y/n)*n;const X=x|0,Y=y|0;let a=x-X,b=y-Y;a=a*a*(3-2*a);b=b*b*(3-2*b);const i=Y*(n+1)+X,p=N[i]+(N[i+1]-N[i])*a,q=N[i+n+1]+(N[i+n+2]-N[i+n+1])*a;return p+(q-p)*b}
 turn(dt,k){this.t+=dt;this.acc+=dt;if(this.acc<1/32)return;this.acc=0;const t=this.t,{X,Y,R,D,C}=this;for(let i=0;i<X.length;i++){const r=R[i],a=r*2.4-t*.5,c=Math.cos(a),s=Math.sin(a),x=X[i]*c-Y[i]*s,y=X[i]*s+Y[i]*c,n=this.at(x*3.1+20,y*3.1+t*.55)*.55+this.at(x*7.3-t*.4+40,y*7.3-t*.9)*.3+this.at(x*15+t*.8,y*15+t*.8)*.15,h=Math.exp(-r*r*2.1)*(.45+1.25*n)*(.55+.75*k)+k*.10,j=Math.min(1023,h*640|0)*3,o=i*4;D[o]=C[j];D[o+1]=C[j+1];D[o+2]=C[j+2];D[o+3]=255}this.map.needsUpdate=true}
}

// Bends arms and legs once a frame. aPrev is where every point was a frame ago in the world (the Vista needs that for its motion vectors)
class Bend{
 constructor(G,inv,joint){const p=G.attributes.position,n=this.n=p.count,ji=G.attributes.skinIndex,jw=G.attributes.skinWeight;this.P=p.array;this.N=G.attributes.normal;{const N=new Float32Array(n*3);for(let i=0;i<n;i++){N[i*3]=this.N.getX(i);N[i*3+1]=this.N.getY(i);N[i*3+2]=this.N.getZ(i)}this.N=N}this.inv=inv;this.joint=joint;const at=[0],J=[],W=[];for(let i=0;i<n;i++){let s=0;const m=J.length;for(let k=0;k<4;k++){const w=jw.getComponent(i,k);if(w>.004){J.push(ji.getComponent(i,k)*12);W.push(w);s+=w}}for(let k=m;k<W.length;k++)W[k]/=s;at.push(J.length)}this.at=Uint32Array.from(at);this.Jn=Uint16Array.from(J);this.w=Float32Array.from(W);
  const A=()=>new THREE.BufferAttribute(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage);this.pos=A();this.nor=A();this.prev=A();this.M=new Float32Array(inv.length*12);this.last=new Float32Array(16)}
 back(){const X=this.pos.array,Z=this.prev.array,e=this.last;for(let i=0;i<X.length;i+=3){const x=X[i],y=X[i+1],z=X[i+2];Z[i]=e[0]*x+e[4]*y+e[8]*z+e[12];Z[i+1]=e[1]*x+e[5]*y+e[9]*z+e[13];Z[i+2]=e[2]*x+e[6]*y+e[10]*z+e[14]}}
 run(J,world,first){const {P,N,at,Jn,w:W,M,n}=this,X=this.pos.array,Y=this.nor.array;if(!first)this.back();this.inv.forEach((v,j)=>{const e=m1.multiplyMatrices(J[this.joint[j]],v).elements,o=j*12;M[o]=e[0];M[o+1]=e[4];M[o+2]=e[8];M[o+3]=e[12];M[o+4]=e[1];M[o+5]=e[5];M[o+6]=e[9];M[o+7]=e[13];M[o+8]=e[2];M[o+9]=e[6];M[o+10]=e[10];M[o+11]=e[14]});
  for(let i=0;i<n;i++){const o=i*3,x=P[o],y=P[o+1],z=P[o+2],a=N[o],b=N[o+1],c=N[o+2];let px=0,py=0,pz=0,nx=0,ny=0,nz=0;for(let k=at[i],e=at[i+1];k<e;k++){const j=Jn[k],w=W[k],m0=M[j]*w,m1=M[j+1]*w,m2=M[j+2]*w,m4=M[j+4]*w,m5=M[j+5]*w,m6=M[j+6]*w,m8=M[j+8]*w,m9=M[j+9]*w,m10=M[j+10]*w;px+=m0*x+m1*y+m2*z+M[j+3]*w;py+=m4*x+m5*y+m6*z+M[j+7]*w;pz+=m8*x+m9*y+m10*z+M[j+11]*w;nx+=m0*a+m1*b+m2*c;ny+=m4*a+m5*b+m6*c;nz+=m8*a+m9*b+m10*c}X[o]=px;X[o+1]=py;X[o+2]=pz;Y[o]=nx;Y[o+1]=ny;Y[o+2]=nz}
  this.last.set(world.elements);if(first)this.back();this.pos.needsUpdate=this.nor.needsUpdate=this.prev.needsUpdate=true}
}
