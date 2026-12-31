// THE TYRANT, alive. The body is assets/shore/foes/tyrant/tyrant.glb; how it moves is js/tyrant-pose.js (feet, legs, neck, tail), js/tyrant-clips.js (the tables) and js/tyrant-alive.js (weight, breath, its one eye). No rules, no damage, no sounds in here.
//
//   import {create,CLIPS,travel} from './js/tyrant.js';
//   const r=await create({assets,seed:7});        // or new Tyrant(await loadFoe({assets,kind:'tyrant'}))
//   world.join(r.b);world.own?.known?.(r.root);   // once, as for every body
//   every picture:   r.place(x,y,z,yaw); r.lookAt(hero.x,hero.y+1.3,hero.z); r.update(dt);
//
//  place(x,y,z,yaw)     where the root is: on the ground between its feet, metres, radians, 0 looks along +z. MOVE AND TURN IT YOURSELF, as fast as you like: stride and footfalls follow from how it really goes, and planted feet never slide. (A jump of more than 2.5 m in one step is taken as being put down somewhere else.)
//  play(name,o)         one of CLIPS. Returns its seconds. o: {speed; fade seconds; from 0..1; chain:false; keep:true (nothing happens if it is playing already)}. Any clip may follow any other at any moment.
//                       By itself goes on: X_wind > X > X_rest > idle (bite_again > bite; stamp_wind_l > stamp_l > stamp_rest; the same for _r and for tail_), and wake, sniff, roar, kneel, run_rest > idle, run_wind > run. chain:false holds the last picture instead. Saying the next one yourself does no harm.
//                       flinch is laid over whatever plays (as hit() is), and changes nothing else. speed: a tell 10% shorter is play('bite_wind',{speed:1/.9}); lock and strike come that much sooner; what follows by itself runs at its own time again.
//  update(dt)           one moment. Dead and quite still it costs nothing more
//  lookAt(x,y,z) lookAt(null)      what it watches (the hero's chest). By itself it keeps him before its LEFT eye; on its right, from .60 to 2.40 rad, it cannot see him and hunts with nose and ear
//  hit(x,z,k=1)         a blow it lives through, on top of any clip: the way it goes in the world, k .2 (a cut) to 1.5
//  on(fn)               fn(name,{clip,side,x,y,z,yaw,..}) in the picture in which it happens. Returns what takes it off again:
//                         lock   the place no longer changes (.35 .30 .42 .40 .40 .45 .40 s before the end of bite_wind, bite_again, plough_wind, stamp_wind, tail_wind, run_wind, slam_wind)
//                         strike the first picture of bite, plough, stamp, tail, slam: from here the blow counts          hit  where it lands: jaws meet (.112 s into bite), foot on the sand (.115 into stamp), tail across the middle (.20 into tail), shoulder and foot (.17 into slam)
//                         step {foot 'L'|'R', v}  every footfall: v .42 a shuffle, .55 a walk, 1.05 the run, 1.35 the slam, 1.7 the stamp
//                         scrape scrape2 snort snort2 (run_wind)   dig jaw_down (plough_wind)   jaws (bite_wind: they begin to open)   lifts (plough_rest: the head comes up)   breath_in roar roar_ends   nostrils nostrils2 nostrils3 (sniff; the first also in wake)   eye heave up (wake)
//                         gives body_down head_down tail_down eye (die)   knee_down rises (kneel)
//  zones                where it can be struck, following the body, set by update(): legL legR flank head tail, each {x,y,z (its middle, in the world),r,h,on}. head.on only while it is down where a sword reaches; the others while it stands. r and h as in DINOSAURS.md, times SIZE
//  at.head at.body at.jaws at.tail   where these are now, [x,y,z]
//  its eye              sees to itself: b.lid, b.blink of the body; the right one is blind and never shuts. No clip touches LeftLid and RightLid
//  far(on)              the thin form. update does it by itself where it has a camera: r.cam=camera
//  reset() hide(on) still()          as the runner's
//
// WHERE THE ROOT GOES. Any speed goes; walk is made for 2.1 m/s (a stride of 1.8 s), run for 11 (.62 s). Turn it on the spot with turn_l at 1.7 rad/s and turn_r at .9; feet step with it, in any other clip as well.
//   Four clips want the root moved: travel(name,seconds) tells how far by then, metres on the way it looks: plough 3.3 (it drives forward), plough_rest .9 (it slides on), run_rest 4.6 (it brakes from 11 m/s), die 2.3 (two last steps). All others are made in their place: bite reaches forward and slam throws itself to the right over feet that stand.
//   tail_wind_l bows the tail to its RIGHT, and tail_l sweeps from there through behind it to its left; _r the other way: so the rules have it (side 1 is _l; their danger, the marks on the ground and guide.tail begin on its right). stamp_l is the left foot.
//   ground: set r.ground=(x,z)=>height, or its feet and its dead body take the root's height for all of it.
// HOW BIG. SIZE.tyrant in assets/shore/foes/body.js (not there: 1, that is 12.0 m), and nowhere else: strides, footfalls, travel() and zones follow it.
import {SIZE,loadFoe} from '../assets/shore/foes/body.js';import {CLIPS,goes} from './tyrant-clips.js';import {Pose} from './tyrant-pose.js';export {CLIPS};
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=x=>{x=cl(x);return x*x*(3-2*x)},FAR=36/* metres from the camera: beyond, the form with fewer triangles */;
export const travel=(n,t)=>goes(n,t)*(SIZE.tyrant??1);
let many=0;
// the body js/fight-great.js asks for: the same animal behind the rules' root (js/tyrant-great.js)
export const createTyrant=async o=>(await import('./tyrant-great.js')).createTyrant(o);
export async function create({assets,seed=++many}={}){return new Tyrant(await loadFoe({assets,kind:'tyrant',feel:{see:'foe',over:[2.9,4.3]}/* he stands under it: it opens round him, and over what it is about to strike (gpu/see-mark.js) */}),{seed})}
export class Tyrant{
 constructor(b,{seed=1}={}){this.b=b;this.root=b.root;this.bones=b.bones;this.points=b.points;this.mesh=b.mesh;this.meshes=b.meshes;this.bend=b.bend;const z=this.z=b.size??1,rest={};for(const n in b.bones){const p=b.bones[n].position;rest[n]=[p.x/z,p.y/z,p.z/z]}const p=this.pose=new Pose(rest,seed);p.s=z;this.fn=[];p.say=(n,d)=>{for(const f of this.fn)f(n,d)};this.first=true;this.cam=null;this.shut=0;this.sees=seed*1.7;this.sore=0;this.radius=1.3*z;this.height=4.4*z;this.at={head:[0,0,0],body:[0,0,0],jaws:[0,0,0],tail:[0,0,0]};const Z=(r,h)=>({x:0,y:0,z:0,r:r*z,h:h*z,on:true});this.zones={legL:Z(.75,2.4),legR:Z(.75,2.4),flank:Z(.8,2.4),head:Z(.9,1.8),tail:Z(.7,2.4)};this.put_=Object.entries(p.L).filter(([n])=>!/^(root|Breath|LeftEye|RightEye|LeftLid|RightLid)$/.test(n)).map(([n,q])=>[b.bones[n],q])}
 set ground(f){this.pose.ground=f}get ground(){return this.pose.ground}
 get clip(){return this.pose.name}get time(){return this.pose.t}get over(){return this.pose.over}get clips(){return Object.keys(CLIPS)}
 on(f){this.fn.push(f);return()=>{this.fn=this.fn.filter(g=>g!==f)}}
 place(x,y,z,yaw){const r=this.root;r.position.set(x,y,z);if(yaw!==undefined)r.rotation.y=yaw;return this}
 lookAt(x,y,z){const p=this.pose;if(x===null||x===undefined)p.look=null;else if(p.look){p.look[0]=x;p.look[1]=y;p.look[2]=z}else p.look=[x,y,z]}
 play(n,o={}){const p=this.pose;if(o.keep&&p.name===n)return CLIPS[n].len;return p.play(n,o)}
 hit(x,z,k=1){this.sore=.14;const p=this.pose,h=p.h||0,s=Math.sin(h),c=Math.cos(h),l=Math.hypot(x,z)||1;p.life.struck((x*c-z*s)/l,(x*s+z*c)/l,k)}
 far(on){if(on!==this.thin){this.thin=on;this.b.far(on)}}
 reset(){this.pose.reset();this.shut=this.sore=0;this.first=true}
 pace(){/* its feet see for themselves how fast it goes */}
 hide(on=true){this.root.visible=!on}
 step(dt){this.update(dt)}
 update(dt){const p=this.pose,r=this.here??this.root,q=p.root;q.x=r.position.x;q.y=r.position.y;q.z=r.position.z;q.yaw=r.rotation.y;const still=p.asleep>3;if(this.first)/* put down somewhere: it stands there already when it is first seen */{const say=p.say;p.say=()=>{};const t=p.t,k=p.k,c=p.speed;p.speed=1e-6;for(let i=0;i<40;i++)p.step(1/30);p.speed=c;p.t=t;p.k=k;p.told=t>0?k:-1e-9;p.say=say}p.step(dt);this.eyes(dt);if(!still)this.bones_();this.b.step(this.first);this.first=false;if(!still)this.parts();
  if(this.cam){const d=this.cam.position.distanceTo(r.position);this.far(d>FAR*this.z-(this.thin?3:0))}}
 // awake it blinks the one good eye now and then; not while it stares or strikes. Asleep it is shut, in dying it closes last of all
 eyes(dt){const p=this.pose,n=p.name,b=this.b,k=p.k;this.sees+=dt*.8;const to=n==='sleep'?ss((p.t+(this.first||this.shut>.9?9:0)-1.6)/1.0):n==='wake'?1-ss((k-.13)/.09):n==='die'?Math.max(ss((k-.90)/.07),k>.45&&k<.52?.35:0):n==='dazed'?.35+.25*Math.sin(this.sees*2.1):n==='kneel'&&k>.22&&k<.5?.55:this.sore>0?.85:0;this.sore-=dt;const w=to>this.shut?13:n==='wake'?20:7;this.shut=this.first?to:this.shut+(to-this.shut)*(1-Math.exp(-dt*w));const stares=/_wind|_again|^(bite|plough|roar|tail_|stamp_|slam|sleep|wake|die)/.test(n);b.lid=to>.99&&this.shut>.97?1:cl(Math.max(stares?0:b.blink(this.sees),this.shut));
  const e=p.life.eye,o=this.bones.LeftEye;this.ey=(this.ey??0)+(e[0]-(this.ey??0))*(1-Math.exp(-dt*14));this.ep=(this.ep??0)+(e[1]-(this.ep??0))*(1-Math.exp(-dt*14));o.rotation.set(0,this.ey,-this.ep)}
 // it holds still in the ice: nothing smears
 still(){this.b.step(false)}
 // straight into the bones
 bones_(){const p=this.pose,z=this.z,B=this.bones;for(const [b,q] of this.put_){const o=b.quaternion;o._x=q[0];o._y=q[1];o._z=q[2];o._w=q[3]}const h=p.hipsAt,y=p.bellyAt;B.Hips.position.set(h[0]*z,h[1]*z,h[2]*z);B.Belly.position.set(y[0]*z,y[1]*z,y[2]*z);B.Breath.scale.set(...p.breath);B.Belly.scale.set(...p.belly)}
 // where it can be struck, and where things come from
 parts(){const p=this.pose,P=p.P,A=this.at,Z=this.zones,put=(o,h)=>{const w=p.toW(this.w_??=[0,0,0],h);o.x=w[0];o.y=w[1];o.z=w[2]},arr=(o,h)=>p.toW(o,h),v=this.v_??=[0,0,0],lies=p.x.li>.5,mid=(a,b,k)=>{for(let i=0;i<3;i++)v[i]=a[i]+(b[i]-a[i])*k;return v};put(Z.legL,mid(P.LeftLeg,P.LeftToeBase,.6));put(Z.legR,mid(P.RightLeg,P.RightToeBase,.6));put(Z.flank,p.at_('Spine1',[-.75,-.5,0],v));put(Z.tail,mid(P.Tail4,P.Tail6,.4));const h=p.at_('Head',[0,-.25,.95],v);put(Z.head,h);Z.head.on=h[1]<2.35;Z.tail.on=P.Tail5[1]<3.9;Z.legL.on=Z.legR.on=Z.flank.on=true;Z.lies=lies;arr(A.head,h);arr(A.jaws,p.at_('Head',p.mouth,v));arr(A.body,P.Spine2);arr(A.tail,p.tipAt())}
}
