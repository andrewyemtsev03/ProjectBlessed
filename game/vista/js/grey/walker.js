// HE WALKS THE GREY WORLD. The same hero (js/hero.js) with the same numbers as in the fights, without the fights: copied from js/fight.js, whose whole fight would come with them. If they change there, change them here:
//   SPEED and ROLL: RULE; SPRINT: the line below it; the run and the roll: hero1; how he is handed over to his legs: pose.
import * as THREE from 'three';import {faces} from '../hero-faces.js';import {pointed} from '../views.js';
const SPEED=4.6,PACE=4.6/6.1,ROLL={cd:.75,len:.44,v:12.5*PACE},SPRINT={k:1.63,up:5.5,down:7,skid:6},cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),diff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
/* ---- where he cannot go ---- metres of water he still wades through; how steep the ground may be that he still goes up (1: 45 degrees) */
export const LIMITS={wade:.62,climb:1.15};
export class Walker{
 constructor(hero,rig,G,places,el){Object.assign(this,{hero,rig,G,places,state:'free',st:0,face:Math.PI,turn:Math.PI,pos:new THREE.Vector3(),aim:new THREE.Vector3(),ray:new THREE.Raycaster(),want:[0,0],vel:[0,0],quick:1,cd:0,raw:0,sw:null,input:{mx:0,my:0,seen:false,act:null},v:new THREE.Vector3(),metres:0,seconds:0,say:'',said:0});this.p=this.pos;
  this.body={ground:(x,z)=>G.ground(x,z),free:()=>true,wind:null,place:{}};addEventListener('pointermove',e=>{this.input.mx=e.clientX;this.input.my=e.clientY;this.input.seen=true});
  addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&!globalThis.SHEET?.on){e.preventDefault();this.input.act='dodge';this.asked=.18}});faces(this,null)}
 reset(){}
 // js/hero-faces.js asks for it
 get sprints(){const K=this.rig.keys;return this.state==='free'&&Math.hypot(...this.want)>.05&&(K.has('ShiftLeft')||K.has('ShiftRight'))}
 put(x,z,face){/* from above: where there is a bridge, onto it */this.pos.y=1e9;this.pos.set(x,this.G.ground(x,z),z);this.face=this.turn=face??this.face;this.vel=[0,0];this.state='free';this.quick=1;this.v.set(0,0,0);const h=this.hero;h.p.copy(this.pos);h.v.set(0,0,0);h.on=false;h.yaw=this.face;h.stop?.(0);this.rig.cut=true;this.metres=this.seconds=0}
 // what stops him from a to b: null, or what it is
 stop(ax,az,bx,bz){const G=this.G,wet=(x,z)=>{const w=G.water(x,z);return w===null?0:w-G.ground(x,z)};const now=wet(bx,bz);if(now>LIMITS.wade&&now>=wet(ax,az)-1e-4)return'deep water';const c=this.places.closed(bx,bz);if(c&&!this.places.closed(ax,az))return c;const n=G.barred(bx,bz);if(n&&!G.barred(ax,az))return n;
  /* how steep the ground itself is there, whichever way he goes over it: else he would zigzag up a cliff. Down he may always */const e=.7,up=Math.hypot(G.ground(bx+e,bz)-G.ground(bx-e,bz),G.ground(bx,bz+e)-G.ground(bx,bz-e))/(2*e);return up>LIMITS.climb&&G.ground(bx,bz)>G.ground(ax,az)+1e-4?'too steep':null}
 move(dx,dz){const p=this.pos,l=Math.hypot(dx,dz);if(l<1e-6)return;const why=this.stop(p.x,p.z,p.x+dx,p.z+dz);if(!why){p.x+=dx;p.z+=dz;return}this.say=why;this.said=1.2;/* along it */for(const a of[.35,-.35,.75,-.75,1.15,-1.15,1.45,-1.45]){const c=Math.cos(a),s=Math.sin(a),x=(dx*c-dz*s)*c,z=(dx*s+dz*c)*c;if(!this.stop(p.x,p.z,p.x+x,p.z+z)){p.x+=x;p.z+=z;return}}}
 step(dt,t,_,ix,iz){this.raw=dt;const h=this.hero,p=this.pos,was=p.clone();this.st+=dt;this.cd-=dt;this.said-=dt;this.asked-=dt;const l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l}this.want=[ix,iz];pointed(this);const goes=l>.05;
  if(this.input.act==='dodge'){if(this.asked<0)this.input.act=null;else if(this.cd<=0&&(this.state==='free'||this.st>.36)){this.input.act=null;const d=goes?Math.atan2(ix,iz):this.face;this.face=d;this.state='dodge';this.st=0;this.cd=ROLL.cd;this.dd=[Math.sin(d),Math.cos(d)];this.lastClip='roll';const s=h.clips.roll?.len??h.clips.roll?.duration??h.film?.roll?.len??ROLL.len;h.play('roll',{fade:.05,speed:s/ROLL.len,rate:s/ROLL.len,loop:false})}}
  const on=this.sprints,to=on?SPRINT.k:1;this.quick=this.state==='free'?this.quick+(to-this.quick)*(1-Math.exp(-dt*(on?SPRINT.up:SPRINT.down))):1;this.faces?.(dt,goes);let vx=0,vz=0;
  const depth=Math.max(0,(this.G.water(p.x,p.z)??-1e9)-this.G.ground(p.x,p.z));
  if(this.state==='dodge'){const q=this.st/ROLL.len;if(q>=1)this.state='free';else{const v=ROLL.v*(1-q*q*.75);vx=this.dd[0]*v;vz=this.dd[1]*v}}
  if(this.state==='free'){const v=SPEED*this.quick*(this.faces?.pace()??1)*(1-.45*cl(depth/LIMITS.wade));vx=ix*v;vz=iz*v;if(goes&&!this.faces?.S.on)this.face+=diff(Math.atan2(ix,iz),this.face)*Math.min(1,dt*14)}
  const ac=this.state==='free'?Math.min(1,dt*(this.quick>1.15&&!goes?SPRINT.skid:14)):1;this.vel[0]+=(vx-this.vel[0])*ac;this.vel[1]+=(vz-this.vel[1])*ac;const n=Math.ceil(Math.hypot(...this.vel)*dt/.1)||1;for(let i=0;i<n;i++)this.move(this.vel[0]*dt/n,this.vel[1]*dt/n);p.y=this.G.ground(p.x,p.z);
  const d=Math.hypot(p.x-was.x,p.z-was.z);this.metres+=d;if(d>dt*.2)this.seconds+=dt;
  /* and his legs: he is handed the way he really went */const T=Math.max(dt,1e-4),now=p.clone(),free=this.state==='free';h.p.copy(was);h.p.y=now.y;h.yaw=this.face;if(!free)h.gone=0;h.drive={x:(now.x-was.x)/T,z:(now.z-was.z)/T,yaw:this.face,asks:this.vel};if(Math.hypot(h.drive.x,h.drive.z)>16)h.drive.x=h.drive.z=0;h.step(dt,t,this.body,0,0,true);const y=h.p.y;h.p.copy(now);h.v.set(this.vel[0]*(free?1:.3),0,this.vel[1]*(free?1:.3));this.v.set((now.x-was.x)/T,0,(now.z-was.z)/T);h.yaw=this.face;h.root.position.set(now.x,y-.022,now.z);h.root.rotation.set(0,this.face,0,'YXZ');h.root.updateMatrixWorld(true)}
}
