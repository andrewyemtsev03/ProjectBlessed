// What the ringers' gallery (js/place-ringers.js) has and no other place: six ropes with what hangs on them (ringers-ropes.js), a tower clock that goes (ringers-clock.js), blades of moonlight through the shutters (wgsl/ringers-thru.wgsl, ringers-shaft.wgsl) and the dust in them (ringers-air.js).
// main.js loads this file for the gallery alone and hands it to the world, as crypt.js for the crypt: prepare(g) before the first shader, then the world calls start, step and before.
import * as THREE from 'three';import {frame} from './frame.js';import {HOURS} from './look.js';import {Air} from './ringers-air.js';import {Ropes} from './ringers-ropes.js';import {Works} from './ringers-clock.js';import {Open,FILES as OPEN} from './court-open.js';
export const CLOCK='vista-clock-ringers';// its hour is its own
export const FILES=['ringers-thru','ringers-shaft','ringers-mote',...OPEN];
export const prepare=async g=>{g.alias={thru:'ringers-thru','shaft-none':'ringers-shaft'};await g.load(FILES)};
// It is always the same night in here: eleven, and the clock of the world stands still. Whoever sets it going finds the gallery as dark at noon: the shutters are shut
const SAME={sky:1,fog:1,dens:1,snow:1,exp:1,black:1,fire:1,reach:1,soft:1,moon:1,grey:0,dark:.7},NIGHT=23,TABLE=HOURS.map(q=>({...SAME,h:q.h,name:'night'}));
const NEAR=[[0,-1,10.5,0],[-Math.SQRT1_2,-Math.SQRT1_2,17*Math.SQRT1_2,0],[Math.SQRT1_2,-Math.SQRT1_2,17*Math.SQRT1_2,0],[1,0,10.5,3.6],[-1,0,10.5,3.6]];// the walls the camera may stand behind (over() in place-ringers.js)
export class Ringers{
 static weather(w){return new Air(w,w.place)}
 constructor(world){this.w=world;this.p=world.place;this.hours=TABLE;this.open=new Open(world,[],{narrow:1.0,wide:1.0,foe:true});frame.uDraftV.value.set(0,0,1,.017);this.ropes=new Ropes(this.p.hung,this.p.rope,world.weather.calls,this.p.anchors);this.rung=new WeakSet();this.fronts=[];this.cut=false;this.clock=new Works(this.p.works,world.weather.calls);world.clock.set(NIGHT)}
 get soil(){return true}/* what the fight throws up is dust and splinters, no snow (fight-fx.js) */
 start(){const c=this.w.clock;if(!/[?&](time|rate|dark)=/.test(location.search)){c.set(NIGHT);c.pause(true)}/* what is cut open for the camera must never hide things before it is drawn (Lod.behind) */for(const q of this.w.lod.far)if(q.f.material.userData.o.see||q.f.material.userData.o.cutaway){q.whole=false;q.soft=true}this.flames=this.w.fires.fa.slice()}
 // somebody moves close to the weights of the clock
 near(h){const q=this.was??={},o=q[h.id]??=[h.p.x,h.p.z];h.x=o[0];h.z=o[1];q[h.id]=[h.p.x,h.p.z];return h.p.z<-8.4&&h.p.x>3.4&&Math.hypot(h.p.x-h.x,h.p.z-h.z)>.01}
 /* a blow at x z in the direction dx dz, k metres a second: what hangs there swings. For the sword, the chains, a charge. Returns what it met */
 strike(x,z,dx,dz,k=2){const n=this.ropes.strike(x,z,dx,dz,k),l=Math.hypot(dx,dz)||1;return n+(this.clock.push(x,z,dx/l,dz/l,k*.5)?1:0)}
 /* a fight in here (js/fight.js), whoever fights: every ring that runs out goes on through the room to the walls, fainter and fainter, and every stroke of the hero goes into whoever hangs in its way */
 fight(F,dt){for(const w of F.waves)if(!this.rung.has(w)){this.rung.add(w);this.fronts.push({x:w.x,z:w.z,r:.3,k:1.25*(w.big||1)})}
  this.fronts=this.fronts.filter(q=>{const r=q.r;q.r+=13*dt;this.ropes.front(q.x,q.z,r,q.r,q.k*Math.exp(-r/7));const X=4.96-q.x,Z=-9.9-q.z,l=Math.hypot(X,Z)||1;if(l>=r&&l<q.r)for(const x of [4.12,4.68,5.24,5.8])this.clock.push(x,-9.9,X/l,Z/l,.22*q.k);return q.r<18});
  const on=F.state==='slash'&&!!F.did;if(on&&!this.cut){const a=F.face,D=F.sw.dir,x=Math.sin(a),z=Math.cos(a),r=Math.min(1.15,(F.sw.reach||2)*.55);this.strike(F.pos.x+x*r,F.pos.z+z*r,z*D*.8+x*.6,-x*D*.8+z*.6,1.05+.55*(F.sw.weight??1))}this.cut=on}
 resize(){}
 step(dt,t){this.w.weather.step(dt,t);if(dt>0)this.clock.step(Math.min(dt,.05),t);const s=this.w.subject,f=this.w.foe,F=this.w.fx?.f,who=[];if(F&&dt>0)this.fight(F,Math.min(dt,.05));if(s)who.push({id:0,p:s.p,r:.34,h:1.75});if(f?.position&&F?.him?.solid?.()!==false/* the dead push nobody */)who.push({id:1,p:f.position,r:.62,h:2.4});this.ropes.step(Math.min(dt,.05),t,who);for(const h of who)if(this.near(h))this.clock.push(h.p.x,h.p.z,h.p.x-h.x,h.p.z-h.z,.6);this.open.step(dt);this.hide()}
 // a lantern on a wall that is cut away: its light stays, its flame would hang in the air
 hide(){const C=frame.uCam.value,F=this.w.fires;let on=false;this.p.flames.forEach((l,i)=>{const [x,y,z]=l.pos;let gone=false;for(const [a,b,d,n] of NEAR)if(x>-10.6&&C.x*a+C.z*b+d<n-.4&&x*a+z*b+d<.95)gone=true;/* and no glow hangs there in the dust */if(this.w.lamps[i])this.w.lamps[i].mist=gone?.0:1;const h=gone?0:this.flames[i*8+3];if(F.fa[i*8+3]!==h){F.fa[i*8+3]=h;on=true}});if(on)this.w.g.d.queue.writeBuffer(F.fb,0,F.fa)}
 before(e,dt){this.open.before(e)}
 tiles(){}
 get res(){return{}}
}
