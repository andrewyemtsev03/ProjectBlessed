// THE CARRION RUNNER, alive. The body is assets/shore/foes/runner/runner.glb; how it moves is js/runner-pose.js (feet, legs, neck, tail, limp), js/runner-clips.js (the tables) and js/runner-alive.js (weight, breath, eyes). No rules, no damage, no sounds in here.
//
//   import {create,CLIPS,travel} from './js/runner.js';
//   const r=await create({assets,seed:7});        // seed: its own dice. size, pace, pauses and habits differ by a few percent from one to the next
//   world.join(r.b);world.own?.known?.(r.root);   // once, as for every body
//   every picture:   r.place(x,y,z,yaw); r.lookAt(hero.x,hero.y+1.3,hero.z); r.update(dt);
//
//  place(x,y,z,yaw)     where the root is: on the ground between its feet, metres, radians, 0 looks along +z. MOVE IT YOURSELF, at any speed, any way: stride and footfalls follow from how it really goes and never slide.
//                       (A jump of more than 2 m in one step is taken as being put down somewhere else.) To one side it turns its hips along and keeps its neck on him.
//  play(name,o)         one of CLIPS. Returns its seconds. o: {side:1|-1 its left or right, else by chance; speed; fade seconds; from 0..1; chain:false}. Any clip may follow any other at any moment.
//                       By itself goes on: nip_wind > nip > nip_rest > idle, leap_wind > leap > leap_rest > idle, and hop_back, turn_*, flinch, reel, squabble > idle. chain:false holds the last picture instead. Saying the next one yourself does no harm.
//                       notice, call and land_* hold their end until something else is played. play('land') picks the one of the three that is nearest to how it is just turning
//  update(dt)           one moment. Dead and quite still it costs nothing more
//  lookAt(x,y,z) lookAt(null)      what it watches (the hero's chest). Without: it looks about by itself
//  alert=true|false     idle becomes the low, bobbing stance of the ring. notice, call, circle and the attacks set it, feed, guard and sleep take it away
//  eat(x,y,z) eat(null) where the food is: in feed and feed_tug its mouth holds that very place, however body and neck pull. Within 1.2 to 1.7 m before it and up to .8 m high
//  hit(x,z,k=1)         a blow it lives through, on top of any clip: the way it goes in the world, k .3 to 1.5
//  thrown(x,y,z)        optional, right after play('thrown'): how it turns over, rad/s round x (nose over tail: minus is backwards), y, z (its own length)
//  on(fn)               fn(name,{clip,side,x,y,z,yaw,..}) in the picture in which it happens:
//                         strike    the moment of the hit: .06 s into nip, at the end of leap          lock  the place no longer changes (.18 and .25 s before the wind ends)
//                         step {foot,v 0..1}  scrape {foot} (sand thrown back)  plough {foot,v}        bark  bite  tear tear2 tear3  swallow  snap snap2        body_down tail_down {v}
//  its eyes             see to themselves: it blinks awake, shuts them asleep and dead (b.lid, b.blink of the body). No clip touches LeftLid and RightLid
//  far(on)              the thin form. update does it by itself where it has a camera: r.cam=camera
//  b points bones root mesh         the body as loadFoe gives it (assets/shore/foes/body.js)
//  joints(o) at.head at.body        where head and trunk are now, for blows that look for them
//
// HOW BIG. SIZE.runner in assets/shore/foes/body.js, and nowhere else: strides, footfalls, travel() and reaches follow it. `size` (here and for the rules) is only how much one differs from the next, about 1. The metres in this text are for 1.3.
//
// WHERE THE ROOT GOES. Any speed goes; walk is made for 1.6 m/s, run for 7, circle for about 2.4 to one side. The bigger, the longer the stride at the same speed, not the faster the legs: at 1.3 a stride is 1.5 m in .97 s walking, 3.5 m in .50 s running (.8 and .42 s at the first size). Some clips want the root moved: travel(name,seconds) tells how far by then, metres on the way it looks (minus: back):
//   nip .72 forward   leap_rest 1.0 forward (it slides)   hop_back -1.24   flinch -.59   reel -.39        travel('leap',t) is 0..1 of the way to the spot. It jumps by itself; keep y on the ground.
//   turn_l, turn_r: turn the root by up to 1.8 rad within the .25 s.
//   thrown: y is the ground and what the body flies above it, as js/roam-beast.js does it (GROUND.mid - GROUND.lies is taken off within .22 s). When it is down: land_a, _b or _c and let it slide.
//   land_*: it lies along the slope under it and stays so until something else is played; a dead one needs nothing more. One that lives is up again in about .4 s, whatever is played.
//   ground: set r.ground=(x,z)=>height, or feet and dead bodies take the root's height for all of it.
//
// FOR js/roam*.js the same body has the words those rules use: place, play, pace, step (= update), hide, size. A table to begin with (times of DINOSAURS.md, section 3; numbers are the rules' affair):
//   pace:{walk:1.6,run:7,turn:7}, stride:{walk:1.6,run:7}, moves:{idle:'idle',walk:'walk',run:'run',rest:'sleep',feed:'feed',watch:'guard',ready:'circle',alert:'notice',hurt:'reel',fly:'thrown',down:'land',die:'land'},
//   attacks:[{clip:'nip_wind',hit:.66,len:1.4,lock:.24,step:.72,over:.08,..},{clip:'leap_wind',hit:1.15,len:1.95,lock:.65,..}]
import {SIZE,loadFoe} from '../assets/shore/foes/body.js';import {CLIPS,goes} from './runner-clips.js';import {Pose} from './runner-pose.js';export {CLIPS};
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=x=>{x=cl(x);return x*x*(3-2*x)},FAR=27/* metres from the camera: beyond, the form with fewer triangles */;
export const travel=(n,t,k=1)=>goes(n,t,SIZE.runner*k);
let many=0;
export async function create({assets,seed=++many,size}={}){return new Runner(await loadFoe({assets,kind:'runner'}),{seed,size})}
export class Runner{
 constructor(b,{seed=1,size}={}){this.b=b;this.root=b.root;this.bones=b.bones;this.points=b.points;this.mesh=b.mesh;this.meshes=b.meshes;this.bend=b.bend;const z=this.z=b.size??1,rest={};for(const n in b.bones){const p=b.bones[n].position;rest[n]=[p.x/z,p.y/z,p.z/z]}/* the poses are made in the metres of the file; how big it is comes in at the way from and to the world, and at the hips */const p=this.pose=new Pose(rest,seed),R=p.rnd;R();R();p.quick=1+(R()-.5)*.11;this.size=size??1+(R()-.5)*.09;this.fn=[];p.say=(n,d)=>{for(const f of this.fn)f(n,d)};this.first=true;this.cam=null;this.shut=0;this.quiet=0;this.sees=seed*1.7;this.sore=0;this.radius=.32*z;this.height=1.1*z;this.at={head:[0,0,0],body:[0,0,0]};this.put_=Object.entries(p.L).filter(([n])=>!/^(root|Breath|LeftLid|RightLid)$/.test(n))/* the lids are the body's own: eyes() */.map(([n,q])=>[b.bones[n],q]);p.life.t+=seed*3.7;this.walks()}
 // three.js goes over every joint of everybody in the place once more for each picture, the dead and the hidden too. Here they are laid when the bones are, and again only if somebody else has moved the root; and what never turns in its parent is not worked out anew
 walks(){const r=this.root,w=r.updateMatrixWorld,e=[NaN,0,0,0,0],L=new Set([r,this.mesh,this.bones.Hips,this.bones.Breath,this.bones.LeftLid,this.bones.RightLid,...this.put_.map(q=>q[0])]);r.traverse(o=>{if(!L.has(o)){o.updateMatrix();o.matrixAutoUpdate=false}});r.updateMatrixWorld=f=>{const p=r.position,y=r.rotation.y,k=r.scale.x;if(!this.lays&&p.x===e[0]&&p.y===e[1]&&p.z===e[2]&&y===e[3]&&k===e[4])return;e[0]=p.x;e[1]=p.y;e[2]=p.z;e[3]=y;e[4]=k;w.call(r,f)}}
 laid(jump){this.lays=true;this.b.step(jump);this.lays=false}
 set size(k){this.k=k;this.pose.s=k*this.z;this.root.scale.setScalar(k)}get size(){return this.k}
 set ground(f){this.pose.ground=f}get ground(){return this.pose.ground}
 set alert(b){this.pose.alerted=b}get alert(){return this.pose.alert}
 get clip(){return this.pose.name}get time(){return this.pose.t}get over(){return this.pose.over}get clips(){return Object.keys(CLIPS)}
 on(f){this.fn.push(f);return()=>{this.fn=this.fn.filter(g=>g!==f)}}
 place(x,y,z,yaw){const r=this.root;r.position.set(x,y,z);if(yaw!==undefined)r.rotation.y=yaw;return this}
 lookAt(x,y,z){const p=this.pose;if(x===null||x===undefined)p.look=null;else if(p.look){p.look[0]=x;p.look[1]=y;p.look[2]=z}else p.look=[x,y,z]}
 eat(x,y,z){this.pose.food=x===null||x===undefined?null:[x,y,z]}
 play(n,o={}){const p=this.pose;if(n==='land')n=this.nearest();if(o.keep&&p.name===n)return CLIPS[n].len;if(p.asleep)this.first=false;return p.play(n,{...o,from:o.from??0})}
 // which of the three landings is the shortest way from how it is turned now
 nearest(){const q=this.pose.li?.q;if(!q)return'land_c';const up=1-2*(q[0]*q[0]+q[2]*q[2]),side=2*(q[0]*q[1]+q[3]*q[2])*this.pose.side;return up>.55?'land_c':side>0?'land_a':'land_b'}
 thrown(x,y,z){this.pose.throwSpin=[x,y,z]}
 hit(x,z,k=1){this.sore=.12;const h=this.pose.h||0,s=Math.sin(h),c=Math.cos(h),l=Math.hypot(x,z)||1;this.pose.life.struck((x*c-z*s)/l,(x*s+z*c)/l,k)}
 far(on){if(on!==this.thin){this.thin=on;this.b.far(on)}}
 reset(){this.pose.reset();this.shut=this.sore=0;this.first=true}
 pace(){/* its feet see for themselves how fast it goes */}
 hide(on=true){this.root.visible=!on}
 step(dt){this.update(dt)}
 update(dt){const p=this.pose,r=this.root,q=p.root;q.x=r.position.x;q.y=r.position.y;q.z=r.position.z;q.yaw=r.rotation.y;const still=p.asleep>2;if(this.first){/* put down somewhere: it stands there already when it is first seen */for(let i=0;i<8;i++)p.step(1/30)}p.step(dt);this.eyes(dt);if(still&&this.shut>.97)this.still();else{if(!still)this.bones_();this.quiet=0;this.laid(this.first)}this.first=false;this.tells_(this.at.head,this.bones.Head);this.tells_(this.at.body,this.bones.Spine1);
  if(this.cam){const d=this.cam.position.distanceTo(r.position);this.far(d>FAR*this.z-(this.thin?2:0))}}
 tells_(o,b){const e=b.matrixWorld.elements;o[0]=e[12];o[1]=e[13];o[2]=e[14]}
 // awake it blinks as the body does it, each in its own time; not while it stares or strikes. A blow shuts them for a moment, asleep and dead they stay shut
 eyes(dt){const p=this.pose,n=p.name,b=this.b;if(!b.blink)return;this.sees+=dt;const dead=/^land_/.test(n),to=n==='sleep'?ss((p.t+(this.first||this.shut>.9?9:0)-1.3)/.9):dead?ss((p.t+(p.over?9:0)-.25)/.45):n==='thrown'?.35:/^(flinch|reel)$/.test(n)&&p.t<.16||this.sore>0?.9:0;this.sore-=dt;const k=to>this.shut?14:n==='notice'||to>0?16:7;this.shut=this.first?to:this.shut+(to-this.shut)*(1-Math.exp(-dt*k));const w=b.blink(this.sees),stares=/^(notice|call|nip|nip_wind|leap|leap_wind|thrown|land_.)$/.test(n);b.lid=to>.99&&this.shut>.97?1:cl(Math.max(stares?0:w,this.shut))}
 // it holds still in the ice: nothing smears. A dead one that has lain on one spot for some pictures is not laid and bent again (some: until the picture before is the same as this one)
 still(){const p=this.root.position,l=this.lay_??=[NaN,0,0];if(p.x===l[0]&&p.y===l[1]&&p.z===l[2]){if(++this.quiet>8)return}else{l[0]=p.x;l[1]=p.y;l[2]=p.z;this.quiet=0}this.laid(false)}
 // straight into the bones: forty a body, two dozen bodies, and nobody wants the angles three.js would work out from each
 bones_(){const p=this.pose;for(const [b,q] of this.put_){const o=b.quaternion;o._x=q[0];o._y=q[1];o._z=q[2];o._w=q[3]}const h=p.hipsAt,z=this.z;this.bones.Hips.position.set(h[0]*z,h[1]*z,h[2]*z);const s=p.breathes;this.bones.Breath.scale.set(s[0],s[1],s[2]);}
}
