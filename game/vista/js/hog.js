// THE TUSK HOG, alive: two metres of bristles, shoulder and ivory. The body is assets/world/foes/hog/hog.glb; how it moves is js/hog-pose.js (feet, trunk, neck, throws) and js/hog-clips.js (the tables). No rules, no damage, no sounds in here.
//
//   import {create,CLIPS} from './js/hog.js';
//   const h=await create({assets,seed:7});       // seed: its own dice. Size, tempo and habits differ from one to the next
//   world.join(h.b);world.own?.known?.(h.root);  // once, as for every body
//   every picture:   h.place(x,y,z,yaw); h.lookAt(hero.x,hero.y+1.2,hero.z); h.step(dt);
//
//  place(x,y,z,yaw)     where the root is: on the ground between its feet; metres, radians, 0 looks along +z. MOVE IT YOURSELF, at any speed: walk, trot and gallop follow from how fast it really goes and never slide. More than 2 m in one step is taken as being put down somewhere else
//  play(name,o)         one of CLIPS. Gives back its seconds. o: {side:1|-1; speed; from 0..1; keep; chain:false; fade:0 at the very first}. Any clip may follow any other at any moment. By itself goes on: charge_wind > charge, toss_wind > toss > toss_rest > idle, charge_rest, flinch, reel, up > idle, crash > dazed
//  hit(x,z,k)           a blow it lives through, on top of any clip: the way it goes in the world
//  thrown(vx,vz)        right after play('thrown'): which way it flies, so that it turns over that way. play('land') lays it on the nearer side
//  lookAt(x,y,z|null)   what it watches
//  on(fn)               fn(name,{x,y,z,yaw,..}) in the picture in which it happens: step {foot,v,gait}  scrape scrape2 (the pawing foot)  lock  hooks  knock  skid  squeal snort  snuff shove shove2 chew  shakes  body_down
//  size  far(on)  cam  hide()  still()  reset()   as for the other animals (js/runner.js)
import {loadFoe} from '../assets/shore/foes/body.js';import {CLIPS} from './hog-clips.js';import {Pose,probe} from './hog-pose.js';export {CLIPS};
const FAR=26/* metres from the camera: beyond, the form with fewer triangles */,NEAR=4/* metres: who feels it when one of them is struck */,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));let many=0,clock=0;const ALL=[];
export const WHERE=new URL('../assets/world/foes/',import.meta.url).href;
export async function create({assets,seed=++many,size,kind='hog'/* or barnhog: the same body in another coat */}={}){return new Hog(await loadFoe({assets,kind,from:WHERE,feel:{porous:.1,vary:.14,cloth:.06/* coarse hair mirrors the sun no more than wool does: without it their backs shone silver */}}),{seed,size})}
export class Hog{
 constructor(b,{seed=1,size}={}){this.b=b;this.root=b.root;this.bones=b.bones;this.points=b.points;this.mesh=b.mesh;this.meshes=b.meshes;this.bend=b.bend;const p=this.pose=new Pose(b.bones,probe(b.bend,Object.keys(b.bones)),seed),R=p.rnd;R();R();p.quick=1+(R()-.5)*.2;this.size=size??1+(R()-.5)*.12;this.fn=[];p.say=(n,d)=>{if(!this.fn.length)return;const r=this.root,q={x:r.position.x,y:r.position.y,z:r.position.z,yaw:r.rotation.y,clip:p.name,...d};if(/^scrape/.test(n)){const e=this.bones[(p.side>0?'Left':'Right')+'Fingers'].matrixWorld.elements;q.x=e[12];q.z=e[14]}else if(/^(snuff|shove|chew|snort)/.test(n)){const e=this.points.nose.matrixWorld.elements;q.x=e[12];q.z=e[14]}for(const f of this.fn)f(n,q)};this.first=true;this.sore=0;this.shut=0;this.woke=R()*60;this.seen=clock;for(let i=ALL.length;i--;)if(clock-ALL[i].seen>4000)ALL.splice(i,1);ALL.push(this)}
 set size(k){this.k=k;this.pose.scale=k;this.root.scale.setScalar(k)}get size(){return this.k}
 set ground(f){this.pose.ground=f}get ground(){return this.pose.ground}
 get clip(){return this.pose.name}get over(){return this.pose.over}
 on(f){this.fn.push(f);return()=>{this.fn=this.fn.filter(g=>g!==f)}}
 place(x,y,z,yaw){const r=this.root;r.position.set(x,y,z);if(yaw!==undefined)r.rotation.y=yaw;return this}
 lookAt(x,y,z){const p=this.pose;if(x===null||x===undefined)p.to=null;else if(p.to){p.to[0]=x;p.to[1]=y;p.to[2]=z}else p.to=[x,y,z]}
 play(n,o={}){const b=this.pose.blow;if(n==='reel'&&b&&o.form===undefined)o={...o,form:b[1]<-.6?1:0,side:b[0]>0?-1:1};return this.pose.play(n,o)}
 hit(x,z,k=1){this.sore=.14;this.pose.struck(x,z,k);this.shock(.4+.3*k)}
 thrown(x,z){this.pose.tumbles(x,z);this.shock(1.1)}
 shock(k){const r=this.root.position;for(const o of ALL){if(o===this||clock-o.seen>90||!o.root.visible||o.pose.dead)continue;const q=o.root.position,d=Math.hypot(q.x-r.x,q.z-r.z);if(d<NEAR&&!/^(charge|crash|thrown|land|die|toss)$/.test(o.clip))o.pose.startles(r.x,r.z,k*(1.1-.2*d)*(/_wind3?$/.test(o.clip)?.3:1))}}
 pace(){/* its feet see for themselves how fast it goes */}
 far(on){if(on!==this.thin){this.thin=on;this.b.far(on)}}
 hide(on=true){this.root.visible=!on}
 still(){this.b.step(false)}
 reset(){this.pose.reset();this.first=true;this.lain=0}
 eyes(dt){const p=this.pose,n=p.name;this.woke+=dt;const to=p.dead?cl((p.k-.3)/.3):n==='rest'?cl(.55+Math.sin(this.woke*.5)*1.1):this.sore>0||/^(crash|toss)$/.test(n)?.9:n==='dazed'?.45:0;this.sore-=dt;this.shut+=(to-this.shut)*(1-Math.exp(-dt*(p.dead?9:24)));this.b.lid=p.dead&&this.shut>.95?1:Math.max(/^(charge|notice)/.test(n)||p.dead?0:this.b.blink(this.woke),this.shut)}
 step(dt){const p=this.pose,r=this.root,q=this.now??={};q.x=r.position.x;q.y=r.position.y;q.z=r.position.z;q.yaw=r.rotation.y;this.seen=++clock;this.lain=p.dead&&p.over?(this.lain||0)+dt:0;if(this.lain<1.2){p.step(dt,q);this.eyes(dt)}this.b.step(this.first);this.first=false;if(this.cam){const d=this.cam.position.distanceTo(r.position);this.far(d>FAR-(this.thin?2:0))}}
}
