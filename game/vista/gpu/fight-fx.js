// What the fight does to the place, on this renderer. What happens, when, where and how strongly is js/fight-fx.js as it is: rings, booms, camera, lamps, footprints, every grain that is born. Here stands only how it is drawn.
//  rings   light like any other (wgsl/toll.wgsl): on every surface with shadows, in the fog, on every flake; their sharp line on the ground, the bent air and the blow to the head are laid over the picture (blow.wgsl)
//  grains  clouds, snow, sparks, straw: born by the rules, moved and lit on the card (grain-move.wgsl); sparks light what they fly past
//  blade   the strip that Edge works out, drawn here
// gpu-fight.html hands this file to everybody who asks for js/fight-fx.js, and hands that one only to us.
import * as THREE from 'three';import * as O from '../js/fight-fx.js';import {frame,TIERS} from './frame.js';import {stage} from '../js/fight-cast.js';import {wet} from './lady-fx.js';import {rolls,ruts} from './wheel-fx.js';import {Pairs,make} from './pair-fx.js';import {RelicHand} from './relic-hand.js';
import {Stomp} from './relic-stomp.js';import {FrostBind} from './frost-bind.js';import {EmberStep} from './ember-step.js';import {Torn} from './ground-mark.js';import {Hits} from './hit-fx.js';
export * from '../js/fight-fx.js';/* whatever stands there and not here goes through as it is */
const T='rgba16float',U=globalThis.GPUBufferUsage,V3=(...a)=>new THREE.Vector3(...a),V4=(...a)=>new THREE.Vector4(...a);
// In a fight High draws at nine tenths of the screen and the frames are added up to its full size (wgsl/taa.wgsl): the same picture for a tenth less on the card. ?full draws every pixel. gpu.html and the viewer always do
if(!/[?&]full\b/.test(location.search))TIERS.High.scale=.9;
// things that open around the hero when he stands behind them; an enemy's surfaces open too. They have no light of their own to stand out by: what shows them is the place
export const seeThrough=m=>{if(m?.again&&!m.userData.o.see)m.again({see:'props'})};
export const prime=(w,root)=>root.traverse(m=>m.isMesh&&m.material.again&&m.material.userData.o.see!=='foe'&&m.material.again({see:'foe'}));
// firelight lies thicker on the ground here than on WebGL: whoever stands on it needs less of his own light in the air before him
const MIST={bellwraith:.3,bellshrine:.3},ROLLS=()=>['wheel','pack','roam'].includes(stage.who)/* a wheel may be among those who roam */;
// once, while the place is being made ready: everything the card needs for a fight, and what the rules read from the WebGL renderer
export const ready=w=>{if(stage.enemy)w.bends(stage.enemy);w.dress();/* whoever brings a light of his own to draw */w.solid.traverse(o=>o.userData.shine&&w.shine.push(o.userData.shine(w)));const g=w.g,pool=(name,n)=>({n,S:g.storage(name,n*48),K:g.storage(name+' light',n*16),A:g.buf(name+' step',16,U.UNIFORM),f:new Float32Array(n*12),l:new Float32Array(n),at:0,born:0,live:0}),N=w.shadows.roofG.width,b=w.bounds,H=w.heights,go=g.tex('ground',Math.sqrt(H.length),Math.sqrt(H.length),'r32float');g.d.queue.writeTexture({texture:go},H,{bytesPerRow:go.width*4},[go.width,go.width]);
 w.fight={pair:make(w),puffs:pool('clouds',1024),bits:pool('grains',9600),go,R:g.buf('ground at',new Float32Array([b.min.x,b.min.z,1/(b.max.x-b.min.x),1/(b.max.z-b.min.z),0,0,0,0]),U.UNIFORM),edge:g.storage('blade',new Float32Array(64*2*8)),blow:g.kernel('blow',['blow']),...(w.own?.pool?{marks:g.draw('marks on the water',['lady-marks'],{targets:[T],blend:'over'})}:{}),move:g.kernel('grains',['grain-move']),
  puff:g.draw('clouds',['grain'],{vs:'vPuff',fs:'fPuff',targets:[T],blend:'over'}),bit:g.draw('grains',['grain'],{vs:'vBit',fs:'fBit',targets:[T],blend:'add'}),glow:g.draw('spark light',['grain'],{vs:'vGlow',fs:'fGlow',targets:[T],blend:'add'}),blade:g.draw('blade',['edge'],{targets:[T],blend:'over'})};
 /* the relic that freezes whoever stands before him */(w.wait??=[]).push((w.frost=new FrostBind(w)).load());
 /* where a blow will fall, torn into the ground (mark() in js/fight-show.js) */(w.wait??=[]).push((w.torn=new Torn(w)).load());
 /* the marks of the Broken Wheels */if(ROLLS())(w.wait??=[]).push(ruts(w));
 /* a relic: the way he stepped burns */(w.wait??=[]).push((w.ember=new EmberStep(w)).load());
 /* a relic: the ground breaks under his foot */(w.wait??=[]).push(Stomp.load(w).then(s=>{w.stomp=s}));
 // how high everything stands, seen from above. The rules (fight.js, Arena) read it from the renderer, rows from far to near and four numbers a point
 const m=g.d.createBuffer({size:N*N*4,usage:U.MAP_READ|U.COPY_DST}),e=g.d.createCommandEncoder();e.copyTextureToBuffer({texture:w.shadows.roofG},{buffer:m,bytesPerRow:N*4},[N,N]);g.d.queue.submit([e.finish()]);
 /* the arms of the Hanged Man's Hand: loaded now, so that nothing comes late */(w.wait??=[]).push(RelicHand.load(w,{arms:{serpent:12,dead:12,roam:12,pack:4}[stage.who]||3,...stage.who==='dead'&&{kinds:['a']}}).then(h=>{w.relicHand=h}));
 w.wait.push(m.mapAsync(GPUMapMode.READ).then(()=>{const h=new Float32Array(m.getMappedRange()).slice();m.destroy();w.shadows.roof={width:N};w.r={readRenderTargetPixels(t,x,y,W,h2,d){for(let j=0;j<N;j++)for(let i=0;i<N;i++)d[(j*N+i)*4]=h[(N-1-j)*N+i]}}}));
 // the fires as js/fight-fx.js pushes them about: it writes into the uniforms of the painted flames. What it wrote is carried over to the simulated ones in after()
 const u=()=>({uLean:{value:V3()},uAt:{value:V4(0,0,0,1)},uPow:{value:1}});w.cards=(w.place.fires||[]).slice(0,1).map(f=>[u(),f]);if(w.torch)Object.assign(w.torch,{lv:V3(),meshes:[],card:{material:{uniforms:u()}},shove:V3()})};

// the grains of js/fight-fx.js with the same calls, and the same one throw of the dice for each. Clouds and grains are numbers in a ring; where they fly the card works out by itself
class Grains{
 constructor(w){this.w=w;this.P=w.fight.puffs;this.B=w.fight.bits;this.live=0;this.hot=0;this.dt=0;this.q=7;this.clear(true)}
 r(){return(this.q=(this.q*1664525+1013904223)>>>0)/2**32}
 put(q,x,y,z,vx,vy,vz,T,s,a,k,r){const O=this.w.own;if(O?.hold){/* a room keeps its dust */const v=O.hold(x,y,z,vx,vy,vz,k===1||k===1.3?.8:1.9);if(!v)return;[vx,vy,vz]=v}const i=q.at,f=q.f,o=i*12;q.at=(i+1)%q.n;f[o]=x;f[o+1]=y;f[o+2]=z;f[o+3]=T;f[o+4]=vx;f[o+5]=vy;f[o+6]=vz;f[o+7]=T;f[o+8]=s;f[o+9]=a;f[o+10]=k;f[o+11]=r;q.l[i]=T;q.born=Math.min(q.born+1,q.n);if(k===1||k===1.3||k===3)this.hot=Math.max(this.hot,T)}
 puff(x,y,z,vx,vy,vz,T,s,a,k=0){if(k===0&&this.w.own?.soil){k=.3;a*=.7}/* dry earth where there is no snow */this.put(this.P,x,y,z,vx,vy,vz,T,s,a,k,Math.random())}
 // snow: with every grain the rules ask for go two finer ones, for which the processor had no time
 bit(x,y,z,vx,vy,vz,T,s,k=0,a=1){if(k===0&&this.w.own?.soil)k=this.r()<.22?4:2;/* clods and straw */if(this.coals){/* struck by a blade with embers in it: its sparks are embers, and straw flies singed or burning */if(k===4&&this.r()<.4){k=1;s*=.3;T*=.6}k+=k===1||k===4?.3:0}this.put(this.B,x,y,z,vx,vy,vz,T,s,a,k,Math.random());if(k===0&&this.w.tier.snow>.5)for(let i=0;i<2;i++){const j=()=>1+(this.r()-.5)*.5,e=()=>(this.r()-.5)*.09;this.put(this.B,x+e(),y+e()*.5,z+e(),vx*j(),vy*j(),vz*j(),T*(.7+.5*this.r()),s*(.5+.3*this.r()),a*.8,0,this.r())}}
 clear(first){for(const q of [this.P,this.B]){q.l.fill(0);q.f.fill(0);q.born=0;q.at=0;q.live=0;if(!first||q.used)this.w.g.d.queue.writeBuffer(q.S,0,q.f)}this.live=this.hot=0}
 step(dt){this.dt+=dt;this.hot=Math.max(0,this.hot-dt);this.live=0;for(const q of [this.P,this.B]){let n=0;const l=q.l;for(let i=0;i<q.n;i++)if(l[i]>0&&(l[i]-=dt)>0)n++;q.live=n;this.live+=n}}
 // before each picture: what was born goes to the card, and all of them move on
 move(e){const w=this.w,g=w.g,F=w.fight,Q=g.d.queue;for(const q of [this.P,this.B]){if(q.born){q.used=true;const a=(q.at-q.born+q.n)%q.n,n=Math.min(q.born,q.n-a);Q.writeBuffer(q.S,a*48,q.f,a*12,n*12);if(n<q.born)Q.writeBuffer(q.S,0,q.f,0,(q.born-n)*12);q.born=0}else if(!q.live&&!q.on)continue;q.on=q.live>0;Q.writeBuffer(q.A,0,new Float32Array([this.dt,q===this.P?1:0,q.n,0]));F.move.run(e,{A:q.A,S:q.S,K:q.K,tGo:F.go,R:F.R},q.n/64)}this.dt=0}
}
class Show extends O.FX{
 constructor(f,stage){const w=f.V.world,pipe=f.V.pipe,none={add(){},children:[]},
  /* what the original sets up for WebGL ends in things nobody draws */world=Object.create(w,{weather:{value:{scene:none,u:{uOut:{value:null}}}},flame:{value:none}});super(Object.create(f,{V:{value:{world,pipe:{G:{},t:{},p:{haze:{to(){}}},mark(){}},rig:f.V.rig,ear:f.V.ear}}}),stage);
  this.f=f;this.world=w;for(const l of w.lamps)if(l.fight==='foe'&&MIST[stage.who])l.mist=MIST[stage.who];this.pipe=pipe;this.g=new Grains(w);w.foe=stage.enemy.root;w.fx=this;w.frost?.follow(f);this.ef=new Float32Array(64*2*8);this.edge.arc=null;/* weapons.json: glow.arc, set by whoever swings (weapons-fight.js) */this.pair=new Pairs(this);this.hits=new Hits(w);this.maps()}
 // js/weapons-plain.js asks: is there a picture for the moves of both his hands? Then it makes only their sounds
 pairs(A){if(A.F!==this.f)return false;this.pair.listen(A);this.hits.listen(A,stage);this.world.stomp?.listen(A);this.world.ember?.listen(A,this);return true}
 // js/weapons-plain.js asks: is there a picture for the Ember step? (gpu/ember-step.js, which listens by itself)
 steps(){}
 // js/weapons-skills.js: the rules of the relic whose hands come out of the ground (js/relic-hand.js)
 hands(H){this.world.relicHand?.follow(H)}
 update(raw,dt){super.update(raw,dt);this.pair.step(raw,dt);this.hits.step(raw);this.world.ember?.step(raw);this.world.torn?.step(raw,this,this.ml)}
 setLamps(){super.setLamps();this.pair?.lamps()}
 clear(){super.clear();this.pair?.clear();this.hits?.clear();this.world?.frost?.clear();this.world?.ember?.clear()}
 seen(e){this.pair.look(e);this.hits.look(e);this.world.ember?.look(e);this.world.frost?.look(e)}get sudden(){return this.pair?.sudden||this.world?.ember?.sudden||0}
 // numbers of js/fight-fx.js into the block all shaders read
 maps(){const u=this.blast.u,F=frame,E=F.uRing.value.elements,K=F.uRingK.value.elements,w=this.world,lf=w.g.lampF,lu=w.g.lampU;let n=0;for(let i=0;i<4;i++){u.uRing.value[i].toArray(E,i*4);u.uRingK.value[i].toArray(K,i*4);if(K[i*4]>0)n++;const t=w.tolls?.[i];if(t){t.live=K[i*4]>0&&!!t.tiles;t.p.set(E[i*4],E[i*4+1]+.75,E[i*4+2]);const o=t.i*24,T=t.tiles;lf[o]=t.p.x;lf[o+1]=t.p.y;lf[o+2]=t.p.z;lf[o+7]=t.range;if(T)lu.set([T[0],T[1],T[2],t.live?1:0],o+16);lf.set([t.near,t.range,T?T[3]:1,0],o+20)}}if(w.tolls)w.g.d.queue.writeBuffer(w.g.lampB,32*96,lf,32*24,48);
  for(const k of ['uTell','uTellP','uBand','uBandK','uMark','uMarkA','uMarkB','uEye','uEyeK','uPulseK','uSplit'])F[k].value.copy(u[k].value);F.uPulseA.value.copy(u.uPulse.value[0]);F.uPulseB.value.copy(u.uPulse.value[1]);F.uBlow.value.copy(u.uStun.value);F.uFx.value.set(u.uCeil.value,n,n&&w.tolls?w.tolls[0].i:-1,this.unit);const N=O.SEE,a=F.uSeeA.value.copy(N.uSeeA.value),b=F.uSeeB.value.copy(N.uSeeB.value);a.y=1-a.y;b.y=1-b.y;b.w=F.uV.value.elements[6];F.uSee.value.set(N.props.value,N.foe.value,N.uSeeF.value,N.uSeeB.value.w)}
 // what counts as too bright on this picture against the WebGL one
 get unit(){return 1.7}
 before(dt){super.before(dt);const T=this.world.torch;if(T?.lv){T.shove.add(T.lv);T.lv.set(0,0,0)}}
 after(dt){const w=this.world,T=w.torch,zero=u=>{u.uLean.value.set(0,0,0);u.uAt.value.w=1;u.uPow.value=1},c=w.cards?.[0]?.[0],B=w.fires.big;if(c)zero(c);const t=T?.card?.material.uniforms;if(t)zero(t);super.after(dt);
  if(c&&B&&B.on){const l=c.uLean.value,k=c.uPow.value;B.w.x+=l.x*9;B.w.z+=l.z*9;B.k*=1+(k-1)*.35;B.k*=.35+.65*c.uAt.value.w}
  if(t&&T.s){T.sim.w.x+=T.shove.x;T.sim.w.z+=T.shove.z;T.shove.multiplyScalar(Math.exp(-dt*7))}
  this.maps()}
 /* ---- called by the renderer ---- */
 move(e){this.g.move(e);this.pair.move(e);this.hits.move();this.world.ember?.move(e);const m=this.edge.m;if(this.bladeOn=m.visible){const a=this.edge.a.array,b=this.edge.b.array,f=this.ef,c=this.edge.arc;for(let i=0;i<128;i++){const o=i*8,j=i*3;f[o]=a[j];f[o+1]=a[j+1];f[o+2]=a[j+2];f[o+3]=b[j];f[o+4]=b[j+2];f[o+5]=b[j+1];f[o+6]=c?c[i&1?2:0]:0;f[o+7]=c&&!(i&1)?c[1]:0}this.world.g.d.queue.writeBuffer(this.world.fight.edge,0,f)}}
 glow(p,tD,g0,g1){this.pair.glow(p,tD,g0,g1);this.hits.glow(p,tD,g0,g1);const q=this.g.B;if(!(this.g.hot>0))return;this.world.fight.glow.use(p,{S:q.S,K:q.K,tD,g0,g1});p.draw(6,q.n/3|0)}
 blade(p,tD){this.hits.shine(p,tD);if(!this.bladeOn)return;const F=this.world.fight;F.blade.use(p,{S:F.edge,tD});p.draw(63*6)}
 draw(p,tD,g0,g1){const F=this.world.fight;for(const [q,k] of [[this.g.P,F.puff],[this.g.B,F.bit]])if(q.live){k.use(p,{S:q.S,K:q.K,tD,g0,g1});p.draw(6,q.n)}}
}
// in the crypt the show has water under it, and shows what the Lady does itself (lady-fx.js). The floor is dry in every other place. The Broken Wheels say on the ground which way they come (wheel-fx.js)
const Wet=wet(Show),Rolls=rolls(Show);export const FX=function(f,stage){return f.V.world.own?.pool?new Wet(f,stage):ROLLS()?new Rolls(f,stage):new Show(f,stage)};
