// A MASKED MAN of the green region, alive: the Hauler first; whoever else has this body in another mask and gear comes in by `kind`. The body is assets/world/foes/<kind>/<kind>.glb; how he moves is js/man-pose.js and a table of moves of his own (js/hauler-clips.js). No rules, no damage, no sounds in here.
//   const h=await create({assets,seed:7});world.join(h.b);world.own?.known?.(h.root);      every picture: h.place(x,y,z,yaw);h.lookAt(x,y,z);h.step(dt)
//  place    where his root is, on the ground. MOVE HIM YOURSELF, at any speed: walk, trot and run follow from how fast that really goes, and never slide
//  play(name,o)  a clip of the table, gives back its seconds. o: {side:1|-1 the shoulder he has the rope on; dir:1|-1 falls on his face or his back; speed; from 0..1; keep; chain:false}
//  hit(x,z,k)   a blow he lives through     thrown(vx,vz)   after play('thrown'): which way he flies     lookAt(x,y,z|null)     on(fn)  fn(name,{x,y,z,yaw,..}): step {foot,v,gait} breath {v} stamp lock slack body_down ..
//  rope()       {shoulder:[x,y,z],hand:[x,y,z]} on the side he has the rope      size far(on) cam hide() still() reset()   as for the animals
import * as THREE from 'three';import {loadFoe} from '../assets/shore/foes/body.js';import * as DOES from './hauler-clips.js';import {Pose,probe} from './man-pose.js';
const FAR=24;let many=0;export const WHERE=new URL('../assets/world/foes/',import.meta.url).href;const v=new THREE.Vector3();
export async function create({assets,seed=++many,size,kind='hauler',does=DOES}={}){return new Man(await loadFoe({assets,kind,from:WHERE,feel:{porous:.12,vary:.10,cloth:.10/* leaf, cord and dry skin: without it the sun lies on him like on silver */}}),{seed,size,does})}
export class Man{
 constructor(b,{seed=1,size,does=DOES}={}){this.b=b;this.root=b.root;this.bones=b.bones;this.points=b.points;this.mesh=b.mesh;this.meshes=b.meshes;this.bend=b.bend;const p=this.pose=new Pose(b.bones,probe(b.bend,Object.keys(b.bones)),seed,does),R=p.rnd;R();R();p.quick=1+(R()-.5)*.14;this.size=size??1;this.side=1;this.fn=[];p.say=(n,d)=>{if(!this.fn.length)return;const r=this.root,q={x:r.position.x,y:r.position.y,z:r.position.z,yaw:r.rotation.y,clip:p.name,...d};for(const f of this.fn)f(n,q)};this.first=true}
 set size(k){this.k=k;this.pose.scale=k;this.root.scale.setScalar(k)}get size(){return this.k}
 set ground(f){this.pose.ground=f}get ground(){return this.pose.ground}
 get clip(){return this.pose.name}get over(){return this.pose.over}
 on(f){this.fn.push(f);return()=>{this.fn=this.fn.filter(g=>g!==f)}}
 place(x,y,z,yaw){const r=this.root;r.position.set(x,y,z);if(yaw!==undefined)r.rotation.y=yaw;return this}
 lookAt(x,y,z){const p=this.pose;if(x===null||x===undefined)p.to=null;else if(p.to){p.to[0]=x;p.to[1]=y;p.to[2]=z}else p.to=[x,y,z]}
 play(n,o={}){return this.pose.play(n,{side:this.side,...o})}
 // which shoulder has the rope: also in the middle of a clip
 bears(side){if(side===this.side)return;this.side=side;this.pose.side=side}
 hit(x,z,k=1){this.pose.struck(x,z,k)}
 thrown(x,z){this.pose.tumbles(x,z)}
 pace(){}
 far(on){if(on!==this.thin){this.thin=on;this.b.far(on)}}
 hide(on=true){this.root.visible=!on}
 still(){this.b.step(false)}
 reset(){this.pose.reset();this.first=true;this.lain=0}
 rope(o={shoulder:[0,0,0],hand:[0,0,0]}){const c=this.side>0?'L':'R';v.setFromMatrixPosition(this.points['rope'+c].matrixWorld);v.toArray(o.shoulder);v.setFromMatrixPosition(this.points['grip'+c].matrixWorld);v.toArray(o.hand);return o}
 step(dt){const p=this.pose,r=this.root,q=this.now??={};q.x=r.position.x;q.y=r.position.y;q.z=r.position.z;q.yaw=r.rotation.y;this.lain=p.dead&&p.over?(this.lain||0)+dt:0;if(this.lain<1.2)p.step(dt,q);this.b.step(this.first);this.first=false;if(this.cam)this.far(this.cam.position.distanceTo(r.position)>FAR-(this.thin?2:0))}
}
