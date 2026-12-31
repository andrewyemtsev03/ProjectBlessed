// THE SURF STALKER, alive: 6.4 m of jaws, sail and tail, at home in the water and clumsy on dry sand. The body is assets/shore/foes/stalker/stalker.glb; how it moves is js/stalker-pose.js (feet, trunk, neck, sail, tail, water), js/stalker-clips.js (the tables) and js/stalker-alive.js (breath, restlessness, blows it feels). No rules, no damage, no sounds, no drawn water in here.
//
//   import {create,CLIPS} from './js/stalker.js';
//   const s=await create({assets,seed:7});       // seed: its own dice. Tempo, size, pauses and habits differ from one to the next
//   world.join(s.b);world.own?.known?.(s.root);  // once, as for every body
//   every picture:   s.place(x,y,z,face); s.lookAt(hero.x,hero.y+1.2,hero.z); s.step(dt);
//
//  place(x,y,z,face)    where the root is: ON THE GROUND between its feet, also under water; metres, radians, 0 looks along +z. MOVE IT YOURSELF, at any speed, any way: stride and footfalls follow from how it really goes and never slide. More than 2 m in one step is taken as being put down somewhere else
//  play(name,o)         one of CLIPS, or one of the words below. Gives back its seconds. o: {side:1|-1 its left or right; speed; from 0..1; keep: only if it is not that already; chain:false holds the last picture; fade:0 at the very first: it is there already}. Any clip may follow any other at any moment: there is no fade, every part goes over with its own weight.
//                       By itself goes on: snap_wind_* > snap_* > snap_rest > stand, surge_wind > surge, surge_rest > stand, slap_wind > slap > slap_rest > stand, and notice, turn_*, rise, hiss, shoved, get_up > stand. Saying the next one yourself does no harm.
//                       sink, toppled, die, die_water hold their end until something else is played. surge goes on until surge_rest is played.
//                       words: snap_wind, snap, turn take a side (o.side, else away from where it looked last time); idle = stand
//  water                how high the water stands, in the world: s.water=height, or s.water=(x,z)=>height, or null for none. The body rides at the right depth by itself: carried from about 1 m on, else on its feet with the water round them
//                       In the water it takes the clip that belongs there, and back on land the other (s.wets=false leaves every clip as it was said):
//                         stand > float from .72 m (one that has risen and watches somebody stays on its feet up to 1.1)    walk > wade from .12 m, swim from .85   rush_sand > swim from .30   bask > float from .45   notice > rise from .60   die > die_water from .72, and swim > rush_sand, wade > walk, float > stand where it is dry
//  ground               s.ground=(x,z)=>height: feet, belly and tail lie on it. Without, the root's height counts for all of it
//  lookAt(x,y,z) lookAt(null)      what it watches (the hero's chest). Without: it looks about by itself
//  hit(x,z,k=1)         a blow it lives through, on top of any clip: the way it goes in the world, k .3 to 1.5
//  on(fn)               fn(name,{clip,side,x,y,z,face,wet,..}) in the picture in which it happens; wet: metres of water over the ground there. For sounds, sand and water:
//                         step {foot,x,y,z,v 0..1}      lock (the blow's place no longer changes)     claps (the jaws shut)     lash (the tail passes)     beat (tail, twice in surge_wind)     leaps     belly chin (falls on it)     heaves
//                         hiss     up (the head comes up, notice)     under (sink)     out (rise: chest and head break the water)     shakes (rise: it throws the water off)
//  pour                 0..1: so much water still runs off it. 1 as it comes up, gone after some four seconds: for whoever draws that. at.sail at.belly at.jaws at.tail: where, in the world
//  size                 a factor on this one (about 1). How big the animal is stands in SIZE.stalker, assets/shore/foes/body.js
//  far(on) cam          the thin form. With s.cam=camera it sees to that itself
//  hide() still() reset()     out of sight; frozen: nothing smears; as new
//  its eyes             see to themselves (b.blink, b.lid of the body): it blinks awake, narrows them in the sun, shuts them dead
//  b points bones root mesh   the body as loadFoe gives it
//
// WHAT MOVES THE ROOT. Any speed goes. Made for: walk 2.2 m/s (stride 2.6 m in 1.2 s), wade 1.6 (2.2 m in 1.35 s), rush_sand 3.4 (2.9 m in .86 s), swim 5.5 (where its feet reach the ground it runs through the shallows at the same speed). The root is moved by the rules in snap (0 to .3 m forward), surge (10 m/s for .48 s or as long as it lasts: the body presses on after it by itself), shoved (.9 m). All others on the spot; turn_l and turn_r: turn the root by up to 1.2 rad within the .7 s, or just turn it: the feet come after.
//   toppled: y is the ground and what the body flies above it (as js/roam-beast.js does it); it goes on turning over until it is down.
// HOW FAR IT REACHES, metres from the root at size 1, the root standing still (tools/vista/shore-foes/stalker/reach.mjs): snap: the jaws pass before it .08 s into it, 2.9 to 4.1 out, from .9 rad on that side to .4 on the other. Surge: nose 3.3. Slap: the tail passes behind it .15 to .19 s into it, to 3.7, from .4 rad on one side to .5 on the other. With the hero's own half width that is what design/shore/DINOSAURS.md, section 4, asks: 4.4, 3.3 and 3.9. Body and feet do it: it throws itself after the blow, no step of the root is wanted.
//
// FOR js/roam*.js: the default of this file is the whole kind (table, clips, load). In js/roam-places.js   KINDS={...,stalker:()=>import('./stalker.js')}
//   The herd asks the place for its water: place.sea (height) or place.sea(x,z); a place called 'shore' has it at 0; none: dry. Another: herd.water=...
//   `own.step` lets each one watch the hero, once its pack is awake.
import {Group} from 'three';import {loadFoe} from '../assets/shore/foes/body.js';import {CLIPS} from './stalker-clips.js';import {Pose,probe} from './stalker-pose.js';import {STALKER as TABLE} from './roam-trial.js';export {CLIPS};
const FAR=30/* metres from the camera: beyond, the form with fewer triangles */;
// [what is said, what it does in the water, from which depth]; back again .10 m sooner
const WET={stand:['float',.72],walk:['wade',.12,'swim',.85],rush_sand:['swim',.30],bask:['float',.45],notice:['rise',.60],die:['die_water',.72]},DRY={float:['stand',.62],swim:['rush_sand',.20],wade:['walk',.06]},WORDS={idle:'stand',run:'rush_sand',circle:'walk',rest:'bask',down:'toppled',up:'get_up'},LASTS=/^(stand|walk|rush_sand|bask|float|swim|wade)$/;
const cl=x=>Math.max(0,Math.min(1,x));let many=0;
export async function create({assets,seed=++many,size}={}){return new Stalker(await loadFoe({assets,kind:'stalker'}),{seed,size})}
export class Stalker{
 constructor(b,{seed=1,size}={}){this.b=b;this.root=b.root;this.bones=b.bones;this.points=b.points;this.mesh=b.mesh;this.meshes=b.meshes;this.bend=b.bend;const p=this.pose=new Pose(b.bones,probe(b.bend,Object.keys(b.bones)),seed),R=p.rnd;R();R();p.quick=1+(R()-.5)*.16;this.size=size??1+(R()-.5)*.09;this.fn=[];p.say=(n,d)=>{if(!this.fn.length)return;const r=this.root;for(const f of this.fn)f(n,{x:r.position.x,y:r.position.y,z:r.position.z,face:r.rotation.y,clip:p.name,...d})};this.first=true;this.wets=true;this.said='stand';this.last=R()<.5?1:-1;this.at={sail:[0,0,0],belly:[0,0,0],jaws:[0,0,0],tail:[0,0,0]}}
 set size(k){this.k=k;this.pose.scale=k;this.root.scale.setScalar(k)}get size(){return this.k}
 set water(w){this.pose.water=w}get water(){return this.pose.water}
 set ground(f){this.pose.ground=f}get ground(){return this.pose.ground}
 get clip(){return this.pose.name}get time(){return this.pose.t}get over(){return this.pose.over}get pour(){return this.pose.pour}get depth(){return this.pose.depth*this.k}
 on(f){this.fn.push(f);return()=>{this.fn=this.fn.filter(g=>g!==f)}}
 place(x,y,z,face){const r=this.root;r.position.set(x,y,z);if(face!==undefined)r.rotation.y=face;return this}
 lookAt(x,y,z){const p=this.pose;if(x===null||x===undefined)p.to=null;else if(p.to){p.to[0]=x;p.to[1]=y;p.to[2]=z}else p.to=[x,y,z]}
 play(n,o={}){n=WORDS[n]||n;const p=this.pose;if(n==='snap_wind'||n==='turn'){const s=o.side||(this.last=-this.last);n+=s>0?'_l':'_r'}else if(n==='snap')n+=(o.side||(p.side||1))>0?'_l':'_r';if(!CLIPS[n])return 0;if(o.keep&&this.said===n)return CLIPS[n];this.said=n;this.o=o;const m=this.first?n:this.fits(n);return p.play(m,m===n?o:{...o,from:o.from&&LASTS.test(m)?o.from:0})}
 // the clip that belongs where it is now
 fits(n){if(!this.wets)return n;const d=this.pose.depth,now=this.pose.name,W=WET[n],D=DRY[n];/* up on its feet and watching somebody, it stays on them as long as they reach the ground */if(n==='stand'&&this.pose.to&&d<1.12&&now!=='float')return n;if(W){for(let i=W.length-2;i>=0;i-=2)if(d>W[i+1]-(now===W[i]?.10:0))return W[i];return n}if(D&&d<D[1]+(now===D[0]?.10:0))return D[0];if(n==='swim'&&d<.20)return'rush_sand';return n}
 hit(x,z,k=1){this.sore=.14;this.pose.struck(x,z,k)}
 pace(){/* its feet see for themselves how fast it goes */}
 far(on){if(on!==this.thin){this.thin=on;this.b.far(on)}}
 hide(on=true){this.root.visible=!on}
 // awake it blinks as the body does it, each in its own time. In the sun its eyes are narrow, and now and then shut for a while; they shut as the jaws do, and when a blow meets it; dead they stay shut. No clip touches a lid
 eyes(dt,p){const b=this.b,n=p.name,k=p.k;this.woke=(this.woke??p.rnd()*60)+dt;const dead=/^die/.test(n),to=dead?(k-.35)/.3:/^snap_[lr]$/.test(n)?.85:n==='snap_rest'&&k<.12?.85:this.sore>0||n==='shoved'&&k<.4?.9:n==='toppled'?.35:n==='sink'?.5*k:n==='bask'?.38+.62*cl((Math.sin(this.woke*.41)+.6*Math.sin(this.woke*.173+2)-.55)*4):0,w=cl(to);this.sore=Math.max(0,(this.sore||0)-dt);this.shut=this.first&&!dead?w:(this.shut||0)+(w-(this.shut||0))*(1-Math.exp(-dt*(dead?9:n==='bask'?4:26)));const q=/^(snap_wind|surge|slap_wind)/.test(n)||dead||n==='bask'?0/* it stares at him */:b.blink(this.woke);b.lid=dead&&k>.9?1:Math.max(q,this.shut)}
 // it holds still in the ice
 still(){this.b.step(false)}
 reset(){this.pose.reset();this.said='stand';this.first=true;this.lain=0}
 step(dt){const p=this.pose,r=this.root,q=this.now??={x:0,y:0,z:0,yaw:0};q.x=r.position.x;q.y=r.position.y;q.z=r.position.z;q.yaw=r.rotation.y;const dead=/^die/.test(p.name)&&p.over;this.lain=dead?(this.lain||0)+dt:0;
  if(this.lain<3||p.name==='die_water'&&p.level!==null/* the dead go on rocking on the water */){if(dt>0&&!this.first){if(p.over&&p.name==='stand')this.said='stand';/* it has come into the water, or out of it */if(LASTS.test(this.said)&&LASTS.test(p.name)||p.name==='die'&&p.k<.12){const m=this.fits(this.said);if(m!==p.name)p.play(m,{from:/^(float|stand)$/.test(m)?p.rnd():0})}}
   if(this.first){/* where it is first seen it is there already */Object.assign(p.root,q);p.level_();p.ground_(1);p.play(this.fits(this.said),{from:LASTS.test(this.said)?p.rnd():0,...this.o,fade:0})}p.step(dt,q)}
  this.eyes(dt,p);this.b.step(this.first);this.first=false;if(p.pour>.02)for(const [k,n] of [['sail','Sail3'],['belly','Spine'],['jaws','Head'],['tail','Tail4']])p.toW(n,this.at[k]);
  if(this.cam){const d=this.cam.position.distanceTo(r.position);this.far(d>FAR*this.k-(this.thin?2:0))}}
}

/* ---- the kind, for a place that is roamed ---- */
const sea=place=>{const s=place?.sea;return typeof s==='number'||typeof s==='function'?s:place?.id==='shore'?0:null};
export class Herd{
 constructor(L,place){this.all=L;this.place=place;this.root=new Group();this.root.name='surf stalkers';for(const s of L){this.root.add(s.root);s.ground=place?.ground?(x,z)=>place.ground(x,z):null}this.water=sea(place);place?.root?.add(this.root)}
 set water(w){for(const s of this.all)s.water=w}get water(){return this.all[0]?.water}
 body(i){return this.all[i]}
 enter(w){for(const s of this.all){w.join(s.b);w.own?.known?.(s.root);s.cam=w.camera??null}}
 // blows they live through go through the body
 begin(F){this.F=F;return this}
}
// numbers: js/roam-trial.js, the rules' affair. Here only what the body adds to them, and how far it reaches: design/shore/DINOSAURS.md, section 4, for SIZE.stalker 1.1
const A=(n,o)=>{const a=TABLE.attacks.find(q=>q.name===n);return{...a,clip:undefined,...o}},[SNAP,SURGE,SLAP]=[A('snap',{at:.08,clips:['snap_wind','snap','snap_rest'],from:4.4,inner:1.4,reach:4.4}),A('surge',{clips:['surge_wind','surge','surge_rest'],near:4.6,from:7.6,length:8.1,half:.8,nose:3.3}),A('slap',{at:.15,clips:['slap_wind','slap','slap_rest'],from:3.9,inner:1.2,reach:3.9})];
export const STALKER={...TABLE,name:'Surf stalker',rises:CLIPS.get_up,fade:.1,
 moves:{idle:'stand',walk:'walk',run:'rush_sand',rest:'bask',watch:'stand',ready:'stand',circle:'walk',alert:'notice',hurt:'shoved',step:'shoved',fly:'toppled',down:'toppled',up:'get_up',die:'die'},attacks:[SNAP,SURGE,SLAP],
 own:{step(q){const s=q.b;if(!s?.lookAt)return;if(q.pack?.mode==='calm'||!q.lives)s.lookAt(null);else{const h=q.W.hero;s.lookAt(h.x,h.y+1.2,h.z)}}},
 async load({ctx,place,n}){return new Herd(await Promise.all(Array.from({length:n},(_,i)=>create({assets:ctx.assets,seed:i*7+3}))),place)}};
export default STALKER;
