// THE CLIFF FLYER, alive. The body is assets/shore/foes/flyer/flyer.glb; how it moves is js/flyer-pose.js (wrists, feet, wings, flight, limp), js/flyer-clips.js (the tables) and js/flyer-alive.js (weight, breath, eyes). No rules, no damage, no sounds in here. The same words as js/runner.js.
//
//   import {create,CLIPS,travel,height} from './js/flyer.js';
//   const f=await create({assets,seed:7});        // seed: its own dice. size, pace, pauses and habits differ by a few percent from one to the next
//   world.join(f.b);world.own?.known?.(f.root);   // once, as for every body
//   f.ground=(x,z)=>height of the sand there;     // wrists, feet and the wing tips keep to it, and from it follows how high it flies
//   every picture:   f.place(x,y,z,yaw); f.lookAt(hero.x,hero.y+1.3,hero.z); f.update(dt);
//
//  place(x,y,z,yaw)     where the root is, metres, radians, 0 looks along +z. On foot: on the ground between its limbs. In the air: THE UNDERSIDE OF ITS BELLY, so sand + 5 is five metres up and sand + .6 is the lowest of the dive. On a ledge: the ledge.
//                       MOVE IT YOURSELF, at any speed, any way. Strides and footfalls, and in the air leaning, pointing down or up and how it beats its wings, follow from how the root really goes. (A jump of more than 1.6 m in one step is taken as being put down somewhere else.)
//                       Turn the root into its flight: it flies the way it looks. On foot it may go to one side: it turns its hips along and keeps its neck on him.
//  play(name,o)         one of CLIPS. Returns its seconds. o: {side:1|-1 its left or right, else by chance; speed; fade seconds; from 0..1; chain:false}. Any clip may follow any other at any moment.
//                       By itself goes on (chain:false holds the last picture instead; saying the next one yourself does no harm):
//                         preen > perch   scream > glide in the air, stalk or perch on its feet   drop_off > flap   land > stalk   take_off > flap
//                         dive_wind > dive (.72 s) > dive_rest > glide or stalk   stab_wind > stab > stab_rest > stalk   wing_wind > wing > wing_rest > flap or stalk   tipped, get_up > stalk   fall > fall_land when it meets the ground (it needs `ground`)
//                       notice, shot_down, die, fall_land hold their end. After shot_down play get_up.
//                       dive_rest and wing_rest know two ends by themselves: with the root in the air they pull out and up, with the root on the sand it runs out on all fours. notice and scream know three: on all fours, on the perch, in the air
//  update(dt)           one moment. Dead and quite still it costs nothing more
//  lookAt(x,y,z) lookAt(null)      what it watches (the hero's chest). Without: it looks about by itself
//  lame=1|-1|0          its left or right wing is broken (`at half health or less`): from then on it drags it in every clip on foot, and lifts that one for the stab. stalk_lame alone does so only while it runs. Do not play take_off, dive or wing then
//  hit(x,z,k=1)         a blow it lives through, on top of any clip: the way it goes in the world, k .3 to 1.5
//  thrown(x,y,z)        optional, right after play('die'|'shot_down'|'tipped'): how it turns over, rad/s round the WORLD's axes. Without: over backwards, the way it is moved
//  on(fn)               fn(name,{clip,side,x,y,z,yaw,..}) in the picture in which it happens:
//                         strike    the moment of the hit: .07 s into stab, .09 s into wing          lock  the place no longer changes (.25, .28 and .40 s before the wind ends). The dive hits by where it is
//                         beat {v} each beat of the wings, at its top   snap the skin opens with a crack   fold (before the dive)   off (it leaves the ground)   scream   out (the beak comes free)   clack   nibble   shake
//                         step {foot:'FL'|'FR'|'HL'|'HR',hand,v 0..1}   drag {v} (the broken wing furrows the sand)   body_down {v}
//  far(on)              the thin form. update does it by itself where it has a camera: f.cam=camera
//  b points bones root mesh         the body as loadFoe gives it (assets/shore/foes/body.js)
//  high                 metres of its belly over the sand     at.head at.body   where head and trunk are now, for blows that look for them
//
// WHERE THE ROOT GOES. stalk is made for 1.1 m/s (1.4 s a stride), stalk_side the same, stalk_lame for .8; up to 2.6 the stride grows and quickens by itself. glide, flap, bank_* for 8. Some clips want the root moved:
//   travel(name,seconds,{dist}) metres forward by then     height(name,seconds,{h}) metres over the sand by then, h: at its beginning (drop_off: how high the ledge is)
//   drop_off 2.6 forward, comes out at the height of the ledge at 7 m/s      take_off 1.1 forward, 1.7 up      land 1.5 forward, down from any height (best from 1 to 3)
//   dive_wind .8 forward, hangs      dive `dist` (10) in .72 s, .6 over the sand from .45 to .62 s      dive_rest 9 forward and up to 3.2 (or leave the root on the sand: 2.2 forward)
//   stab .5      wing_rest: up 1.6 and .8 back, if it is to fly      tipped 1.5 back; die, shot_down: as the blow throws it (js/hit-force.js)
//   In between, high: move it as you like.
//
// FOR js/roam*.js the same body has the words those rules use: place, play, pace, step (= update), hide, size. A table to begin with (times of DINOSAURS.md, section 5; numbers are the rules' affair):
//   moves:{idle:'stalk',walk:'stalk',circle:'stalk_side',rest:'perch',feed:'preen',watch:'perch',ready:'stalk',alert:'notice',lame:'stalk_lame',glide:'glide',land:'land',up_:'take_off',tipped:'tipped',hurt:'tipped',fly:'fall',down:'shot_down',up:'get_up',die:'die'},
//   attacks:[{clip:'dive_wind',times:[1,.4,.72,.9],air:true,shape:'lane',..},{clip:'stab_wind',times:[.7,.25,.1,.9],shape:'lane',..},{clip:'wing_wind',times:[.8,.28,.16,.6],lame:false,..}]
import {CLIPS} from './flyer-clips.js';import {Pose} from './flyer-pose.js';export {CLIPS};
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=x=>{x=cl(x);return x*x*(3-2*x)},FAR=27/* metres from the camera: beyond, the form with fewer triangles */;
const after=(t,a)=>Math.max(0,t-a);
const WAY={drop_off:t=>{const u=after(t,.29);return 3*u+4*u*u},take_off:t=>{const u=after(t,.27);return 2.4*u+3*u*u},land:t=>1.5*(1-(1-cl(t/.55))**2.2),dive_wind:t=>.8*(1-(1-cl(t/.6))**2),dive:(t,{dist=10}={})=>{const k=t/.72;return dist*(k<.2?2.75*k*k:.11+1.1125*(k-.2))},dive_rest:t=>15*t-5.3*t*t,stab:t=>.5*ss(t/.085),wing_rest:t=>-.8*ss(t/.5),tipped:t=>-1.5*(1-(1-cl(t/.42))**2.4)};
const UP={drop_off:(t,h)=>{const u=after(t,.29),v=Math.min(u,.30),w=after(u,.30);return h+.45*ss(u/.24)+.8*v-4.9*v*v-2.1*w+4*w*w},take_off:t=>{const u=after(t,.27);return .30*ss(u/.12)+4.3*u},land:(t,h)=>h*(1-ss(t/.44)),dive_wind:(t,h)=>h+.45*ss(t/.42)-.20*ss((t-.7)/.3),dive:(t,h)=>.6+(h-.6)*(1-ss(t/.45))+.15*ss((t-.62)/.1),dive_rest:(t,h)=>h+(3.2-h)*ss((t-.08)/.85),wing_rest:t=>.05*ss(t/.06)+1.6*ss((t-.02)/.62)};
export const travel=(n,t,o)=>WAY[n]?WAY[n](Math.max(0,t),o):0;
export const height=(n,t,{h=5}={})=>UP[n]?Math.max(0,UP[n](Math.max(0,t),h)):h;
let many=0;
export async function create({assets,seed=++many,size,feel}={}){const {loadFoe}=await import('../assets/shore/foes/body.js');/* whatever stands before the hero opens round him, and up there it is nearer to the camera than he is */return new Flyer(await loadFoe({assets,kind:'flyer',feel:{see:'foe',...feel}}),{seed,size})}
export class Flyer{
 constructor(b,{seed=1,size}={}){this.b=b;this.root=b.root;this.bones=b.bones;this.points=b.points;this.mesh=b.mesh;this.meshes=b.meshes;this.bend=b.bend;const rest={};for(const n in b.bones){if(/Web\d/.test(n))continue;const p=b.bones[n].position;rest[n]=[p.x,p.y,p.z]}const v=n=>b.points[n].position.toArray(),p=this.pose=new Pose(rest,seed,{tipL:v('wingL'),tipR:v('wingR'),nose:v('nose'),crest:v('crest'),mouth:v('mouth')}),R=p.rnd;p.wing=b.wing;R();R();p.quick=1+(R()-.5)*.13;this.size=size??1+(R()-.5)*.09;this.fn=[];p.say=(n,d)=>{for(const f of this.fn)f(n,d)};this.first=true;this.cam=null;this.radius=.45;this.height=1.6;this.at={head:[0,0,0],body:[0,0,0]};this.put_=Object.entries(p.L).filter(([n])=>n!=='root'&&n!=='Breath'&&b.bones[n]).map(([n,q])=>[b.bones[n],q]);p.beat=R()}
 set size(k){this.k=k;this.pose.s=k;this.root.scale.setScalar(k)}get size(){return this.k}
 set ground(f){this.pose.ground=f}get ground(){return this.pose.ground}
 set lame(s){this.pose.lame=s?s<0?-1:1:0}get lame(){return this.pose.lame}
 get clip(){return this.pose.name}get time(){return this.pose.t}get over(){return this.pose.over}get high(){return this.pose.high}get clips(){return Object.keys(CLIPS)}
 on(f){this.fn.push(f);return()=>{this.fn=this.fn.filter(g=>g!==f)}}
 place(x,y,z,yaw){const r=this.root;r.position.set(x,y,z);if(yaw!==undefined)r.rotation.y=yaw;return this}
 lookAt(x,y,z){const p=this.pose;if(x===null||x===undefined)p.look=null;else if(p.look){p.look[0]=x;p.look[1]=y;p.look[2]=z}else p.look=[x,y,z]}
 play(n,o={}){const p=this.pose;if(o.keep&&p.name===n)return CLIPS[n].len;/* it may just have been put somewhere */const r=p.root,q=this.root.position;r.x=q.x;r.y=q.y;r.z=q.z;r.yaw=this.root.rotation.y;if(p.seat===null)p.high=Math.max(0,q.y-p.under(q.x,q.z));return p.play(n,{...o,from:o.from??0})}
 thrown(x,y,z){this.pose.push=[x,y,z]}
 hit(x,z,k=1){const h=this.pose.h||0,s=Math.sin(h),c=Math.cos(h),l=Math.hypot(x,z)||1;this.pose.life.struck((x*c-z*s)/l,(x*s+z*c)/l,k)}
 far(on){if(on!==this.thin){this.thin=on;this.b.far(on)}}
 reset(){this.pose.reset();this.first=true}
 pace(){/* its limbs and wings see for themselves how fast it goes */}
 hide(on=true){this.root.visible=!on}
 step(dt){this.update(dt)}
 update(dt){const p=this.pose,r=this.root,q=p.root;q.x=r.position.x;q.y=r.position.y;q.z=r.position.z;q.yaw=r.rotation.y;const still=p.asleep>1.2;if(this.first&&dt>0){/* put down somewhere: it is there already when it is first seen */for(let i=0;i<10;i++)p.step(1/40)}p.step(dt);if(!still)this.bones_();this.b.step(this.first);if(dt>0)this.first=false;
  if(this.cam){const d=this.cam.position.distanceTo(r.position);this.far(d>FAR-(this.thin?2:0))}}
 // it holds still in the ice: nothing smears
 still(){this.b.step(false)}
 // straight into the bones, as js/runner.js does
 bones_(){const p=this.pose;for(const [b,q] of this.put_){const o=b.quaternion;o._x=q[0];o._y=q[1];o._z=q[2];o._w=q[3]}const h=p.hipsAt;this.bones.Hips.position.set(h[0],h[1],h[2]);const s=p.breathes;this.bones.Breath.scale.set(s[0],s[1],s[2]);p.toW(this.at.head,p.P.Head);p.toW(this.at.body,p.P.Spine1)}
}
