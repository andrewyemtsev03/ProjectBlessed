// The stage of lastdoor.html: the real shrine with the Last Door standing in it. The page's import map hands this file to main.js in place of place-shrine.js, so main.js boots as it is.
// Buttons and keys play every state; "hunt me" lets him loose with the painted game's steering and choices, without wounds. No rules of the fight here, only enough to see him move.
import * as THREE from 'three';
import {build as shrine} from './place-shrine.js';import {createLastDoor,DOOR} from './lastdoor.js';import {DoorLight} from './lastdoor-light.js';import {MAXL} from './glsl.js';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),HOME=[-9.4,-5.4,.55];
export async function build(ctx){const place=await shrine(ctx),d=await createLastDoor({assets:ctx.assets});place.lights=[...d.lamps,...place.lights.slice(0,MAXL-2-d.lamps.length)];const st=place.start,up=place.update,D=window.DOOR=new Driver(d);place.start=W=>{st?.(W);D.start(W)};place.update=(t,dt,W)=>{up?.(t,dt,W);D.step(dt,W)};return place}
class Driver{
 constructor(d){this.d=d;this.mode='';this.log=[];this.cool=0;this.last='';this.chain=0;d.onEvent(e=>{this.log.unshift(`${e.t.toFixed(2).padStart(5)}  ${e.clip.padEnd(10)}${e.name}${e.cue?'  ('+e.cue+')':''}`);this.log.length=Math.min(9,this.log.length);const p=document.getElementById('log');if(p)p.textContent=this.log.join('\n');
   if(e.name==='footstep'&&e.x!==undefined)this.W?.trail?.press(e.x,e.z,.20,.8);if(e.name==='may_follow'&&this.mode==='hunt'){const h=this.W.subject?.p,p=d.root.position,D=Math.hypot(h.x-p.x,h.z-p.z),off=turn(Math.atan2(h.x-p.x,h.z-p.z),d.root.rotation.y);if(D<(e.combo?3.1:2.6)&&this.chain<(d.fury?2:1)){this.chain++;d.play((Math.abs(off)<.25?e.clip==='kick_west':off>0)?'kick_east':'kick_west',{combo:!!e.combo})}}if(e.name==='rests'){this.cool=.25+Math.random()*.35;this.chain=0}})}
 start(W){this.W=W;this.home();this.d.enter(W);this.light=new DoorLight(W,this.d)}
 home(p=HOME){const d=this.d;d.reset();d.root.position.set(p[0],this.W.ground(p[0],p[1])??0,p[1]);d.root.rotation.y=p[2];this.mode='';d.play('idle');d.squat=0;d.update(0)}
 open(x,z){const y=this.W.ground(x,z);if(y==null||Math.abs(y-this.d.root.position.y)>.45)return false;for(const s of this.W.place.solids||[])if(s.length===3?Math.hypot(x-s[0],z-s[1])<s[2]+.9:x>s[0]-.8&&x<s[2]+.8&&z>s[1]-.8&&z<s[3]+.8)return false;return true}
 show(n){const d=this.d;if(n==='again'){const f=d.fury;this.home();d.fury=f;return}if(d.state==='die')this.home();this.mode='';if(n==='hunt'){this.mode='hunt';this.cool=.8;d.play('idle');return}if(n==='walk'){this.mode='round';d.play('walk');return}if(n==='combo'){d.play('kick_west',{then:null});this.mode='combo';return}d.play(n)}
 step(dt,W){if(dt<=0)return;const d=this.d,p=d.root.position,h=W.subject?.p,S=d.state,dx=h?h.x-p.x:0,dz=h?h.z-p.z:0,D=Math.hypot(dx,dz),off=turn(Math.atan2(dx,dz),d.root.rotation.y),hunt=this.mode==='hunt'&&h;let go=0,om=0;this.cool=Math.max(0,this.cool-dt);
  if(hunt&&(S==='idle'||S==='walk')){om=cl(off/dt,-1,1)*(Math.abs(off)>1.4?DOOR.turnWide:DOOR.turn);if(Math.abs(off)<dt*2.4)om=off/dt;if(D>1.9&&Math.abs(off)<.9)go=(d.fury?DOOR.walkFury:DOOR.walk)*cl((D-1.7)/.8);
   if(this.cool<=0){const A=[];if(D<2.7&&Math.abs(off)>1.25)A.push(['stamp',4]);if(D<2.55&&Math.abs(off)<1.2)A.push(['kick',3]);if(D<5.1&&Math.abs(off)<.3)A.push(['pull',D>2.4?3:1.3]);if(D<6.6&&Math.abs(off)<.45)A.push(['beam',(d.fury?3:1.6)*(D>2.2?1:.4)]);for(const a of A)if(a[0]===this.last)a[1]*=.3;let w=A.reduce((s,a)=>s+a[1],0)*Math.random();for(const a of A)if((w-=a[1])<=0){this.last=a[0];d.play(a[0]==='kick'?((Math.abs(off)<.22?Math.random()<.5:off<0)?'kick_west':'kick_east'):a[0]);break}}}
  else if(this.mode==='round'){go=DOOR.walk*.8;om=1.05}
  else if(this.mode==='combo'){if(d.ct>=1.8&&S==='kick_west')d.play('kick_east',{combo:true})}
  if(hunt){const t=DOOR.turnIn[S.startsWith('kick')?'kick':S];if(t&&d.ct<t[0])om=cl(off/dt,-t[1],t[1])}
  d.root.rotation.y+=om*dt;const f=d.root.rotation.y;if(go>0){const x=p.x+Math.sin(f)*go*dt,z=p.z+Math.cos(f)*go*dt;if(this.open(x+Math.sin(f)*.5,z+Math.cos(f)*.5)||this.mode==='round'&&this.open(x,z)){p.x=x;p.z=z}}
  const y=W.ground(p.x,p.z);if(y!=null)p.y+=(y-p.y)*Math.min(1,dt*10);d.update(dt,{wind:W.wind,near:h?cl((5.2-D)/3):0});this.light.step(dt)}
}
