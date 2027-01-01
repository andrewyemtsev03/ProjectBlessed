// A BOUGH APE, alive: a lean grey-brown ape, 1.6 m when it stands up. The body is assets/world/foes/boughape/boughape.glb (made 4.6 m tall, as the Quarry King was, so that js/ape-pose.js knows it); its moves are a table of its own (js/ape-clips.js). No rules, no damage, no sounds in here.
//   const a=await create({assets,seed:7});world.join(a.b);world.own?.known?.(a.root);      every picture: a.place(x,y,z,yaw);a.lookAt(x,y,z);a.step(dt)
//  place    where its root is. MOVE IT YOURSELF, at any speed: walk and run follow from how fast that really goes, and nothing slides
//  up       it is off the ground (a trunk, a leap): feet and floor leave each other alone      trunk  metres, how thick the trunk is it holds on to
//  play(name,o) hit(x,z,k) lookAt(x,y,z|null) on(fn) hands() size far(on) cam hide() still() reset()   as for the men (js/hauler.js)
import {loadFoe} from '../assets/shore/foes/body.js';import * as DOES from './ape-clips.js';import {Pose,probe} from './ape-pose.js';import {plain} from '../gpu/hair-shade.js';
const FAR=20,SMALL=1.6/4.6;let many=0;export const WHERE=new URL('../assets/world/foes/',import.meta.url).href;
export async function create({assets,seed=++many,size}={}){return new Ape(await loadFoe({assets,kind:'boughape',from:WHERE,feel:{porous:.15,vary:.14,cloth:.10/* hair */,paint:plain(1,[1.16,1,.80])}}),{seed,size})}
export class Ape{
 constructor(b,{seed=1,size=1}={}){this.b=b;this.root=b.root;this.bones=b.bones;this.points=b.points;this.mesh=b.mesh;this.meshes=b.meshes;this.bend=b.bend;this.trunk=.3;this.up=false;this.fn=[];const A=this,does={...DOES,T:{...DOES.T,...DOES.onTrunk(()=>A.trunk/SMALL/A.k)}},p=this.pose=new Pose(b.bones,probe(b.bend,Object.keys(b.bones)),seed,does,SMALL),R=p.rnd;R();R();p.quick=1+(R()-.5)*.16;this.size=size;p.say=(n,d)=>{if(!this.fn.length)return;const r=this.root,q={x:r.position.x,y:r.position.y,z:r.position.z,yaw:r.rotation.y,clip:p.name,...d};for(const f of this.fn)f(n,q)};p.ground=(x,z)=>this.up?this.root.position.y:this.floor?.(x,z);this.first=true}
 set size(k){this.k=k;this.pose.scale=k*SMALL;this.root.scale.setScalar(k*SMALL)}get size(){return this.k}
 set ground(f){this.floor=f}get ground(){return this.floor}
 get clip(){return this.pose.name}get over(){return this.pose.over}
 on(f){this.fn.push(f);return()=>{this.fn=this.fn.filter(g=>g!==f)}}
 place(x,y,z,yaw){const r=this.root;r.position.set(x,y,z);if(yaw!==undefined)r.rotation.y=yaw;return this}
 lookAt(x,y,z){const p=this.pose;if(x===null||x===undefined)p.to=null;else if(p.to){p.to[0]=x;p.to[1]=y;p.to[2]=z}else p.to=[x,y,z]}
 play(n,o={}){return this.pose.play(n,o)}
 hit(x,z,k=1){this.pose.struck(x,z,k*1.6)}
 thrown(){}pace(){}
 // where what it carries is: between both hands, or in the right one alone
 hands(o=[0,0,0]){const p=this.pose,r=p.toW('RightFingers',this.hr??=[0,0,0]);if(p.name==='carry'){o[0]=r[0];o[1]=r[1];o[2]=r[2];return o}const l=p.toW('LeftFingers',this.hl??=[0,0,0]);for(let i=0;i<3;i++)o[i]=(l[i]+r[i])/2;return o}
 far(on){if(on!==this.thin){this.thin=on;this.b.far(on)}}
 hide(on=true){this.root.visible=!on}
 still(){this.b.step(false)}
 reset(){this.pose.reset();this.first=true;this.lain=0;this.up=false}
 step(dt){const p=this.pose,r=this.root,q=this.now??={};q.x=r.position.x;q.y=r.position.y;q.z=r.position.z;q.yaw=r.rotation.y;p.clings=this.up?DOES.feet(p.name,p.k,this.trunk/SMALL/this.k):null;this.lain=p.dead&&p.over?(this.lain||0)+dt:0;if(this.lain<1.2)p.step(dt,q);this.b.step(this.first);this.first=false;if(this.cam)this.far(this.cam.position.distanceTo(r.position)>FAR-(this.thin?2:0))}
}
