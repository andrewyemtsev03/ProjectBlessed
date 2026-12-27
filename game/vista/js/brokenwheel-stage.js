// The stage of brokenwheel.html: the real shrine with the Broken Wheel standing in it. The page's import map hands this file to main.js in place of place-shrine.js, so main.js boots as it is.
// Buttons and keys play every state; "hunt me" lets him loose with the painted game's steering, without wounds. No rules of the fight here, only enough to see him move.
import * as THREE from 'three';
import {build as shrine} from './place-shrine.js';import {createBrokenWheel} from './brokenwheel.js';import {MAXL} from './glsl.js';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),HOME=[-6.6,-3.3,1.03];
// Without ?big, and not on the page of the WebGPU version (?who=wheel), it is the pack that stands here: js/brokenwheel-pack.js
export async function build(ctx){const q=new URLSearchParams(location.search);if(!q.has('big')&&!q.has('who'))return(await import('./brokenwheel-pack.js')).build(ctx);const place=await shrine(ctx),w=await createBrokenWheel({assets:ctx.assets});place.lights=[...place.lights.slice(0,MAXL-3),w.lamp];const st=place.start,up=place.update,D=window.WHEEL=new Driver(w);place.start=W=>{st?.(W);D.start(W)};place.update=(t,dt,W)=>{up?.(t,dt,W);D.step(dt,W)};return place}
class Driver{
 constructor(w){this.w=w;this.mode='';this.v=this.om=0;this.log=[];this.free=true;this.at={};
  w.onEvent(e=>{if(!['cleat','stud','chain'].includes(e.name)){this.log.unshift(`${e.t.toFixed(2).padStart(5)}  ${e.clip.padEnd(7)}${e.name}`);this.log.length=Math.min(7,this.log.length);const p=document.getElementById('log');if(p)p.textContent=this.log.join('\n')}
   const T=this.W?.trail;if(!T)return;if(e.name==='cleat'){const s=Math.sin(e.yaw),c=Math.cos(e.yaw);for(const u of [-.07,.07])T.press(e.x+c*u,e.z-s*u,.13,.55+.4*e.strength)}else if(e.name==='crashes'||e.name==='heave_lands')for(let i=0;i<16;i++){const a=i*.3927,r=1.18;T.press(e.position.x+Math.sin(a)*r,e.position.z+Math.cos(a)*r,.22,.8)}});}
 start(W){this.W=W;this.home();this.w.enter(W)}
 home(p=HOME){const w=this.w;w.reset();w.root.position.set(p[0],this.W.ground(p[0],p[1])??0,p[1]);w.root.rotation.y=p[2];this.v=this.om=0;this.mode='';this.circle=null;w.update(0)}
 // is there room for him. Not the narrow rule for the hero's feet: only whether there is ground and nothing solid
 open(x,z){const y=this.W.ground(x,z);if(y==null||Math.abs(y-this.w.root.position.y)>.5)return false;for(let i=0;i<6;i++)if(this.W.ground(x+Math.cos(i*1.047)*.3,z+Math.sin(i*1.047)*.3)==null)return false;for(const s of this.W.place.solids||[])if(s.length===3?Math.hypot(x-s[0],z-s[1])<s[2]+.35:x>s[0]-.3&&x<s[2]+.3&&z>s[1]-.3&&z<s[3]+.3)return false;return true}
 // one state, or 'attack': wind, charge, fall, down, rise in a row
 show(n){const w=this.w;this.mode='';if(n==='again'){this.home();return}if(n==='hunt'){if(w.state==='die')this.home();this.mode='hunt';this.next('roll',{wake:true});this.cool=1.4;return}if(w.state==='die')this.home();if(n==='roll'){this.mode='round';w.play('roll');return}if(n==='attack'){this.mode='attack';this.next('wind');return}if(n==='rise')w.play('rise',{turn:1.6});else{if(n==='charge')this.mode='attack';w.play(n)}}
 next(n,o){this.w.play(n,o);this.past=false}
 step(dt,W){if(dt<=0)return;const w=this.w,p=w.root.position,h=W.subject?.p,S=w.state;let want=0,push=9,om=0;const hunt=this.mode==='hunt'&&h,dx=hunt?h.x-p.x:0,dz=hunt?h.z-p.z:0,d=Math.hypot(dx,dz),off=hunt?turn(Math.atan2(dx,dz),w.root.rotation.y):0,go=hunt||this.mode==='attack';this.cool=Math.max(0,(this.cool||0)-dt);
  if(S==='roll'){want=hunt?4.2:2.6;om=hunt?cl(off*3.2,-2.5,2.5):this.bend??1.9;if(hunt){this.look=(this.look||0)-dt;if(this.look<=0){this.look=.08;let best=-9;this.way=om;for(let i=-6;i<=6;i++){const o=i*.75,r=this.room(o,2.6,2.6);if(r*2-Math.abs(o-om)*.35>best){best=r*2-Math.abs(o-om)*.35;this.way=o;this.slow=cl(r/2.2,.35,1)}}}om=this.way;want*=this.slow;if(this.cool<=0&&d>2.6&&d<9.5&&Math.abs(off)<.4)this.next('wind')}}
  else if(S==='wind'){want=2.6;om=cl(off*9,-4.2,4.2);if(go&&w.t>=.6)this.next('charge')}
  else if(S==='charge'){want=12;push=30;if(hunt&&!this.past&&Math.abs(off)>1.35){this.past=true;this.pastAt=w.t}om=this.past?0:cl(off*8,-2.7,2.7);if(go&&(this.past&&w.t-this.pastAt>.2||w.t>(hunt?1.7:this.dash??.42)))this.fall()}
  else if(S==='fall'){this.v*=Math.exp(-dt*(w.fell?7:2.4));om=this.om0*Math.exp(-w.t*2);want=this.v;if(go&&w.ended)this.next('down')}
  else if(S==='down'){this.v=0;if(go&&w.ended){const c=w.stance();this.next('rise',{turn:hunt?turn(Math.atan2(h.x-c.x,h.z-c.z),w.root.rotation.y):this.back??2.4})}}
  else if(S==='rise'){this.v=0;if(w.ended){this.cool=1.1;if(hunt)this.next('roll');else w.play('idle')}}
  else if(S==='die'){this.v*=Math.exp(-dt*3);want=this.v}
  if(S!=='fall'&&S!=='die'&&S!=='rise'&&S!=='down'){if(want>this.v)this.v=Math.min(want,this.v+push*dt);else this.v=Math.max(want,this.v-7*dt);this.om+=(om-this.om)*Math.min(1,dt*(S==='charge'?14:9))}else this.om=om;
  if(S!=='rise'){w.root.rotation.y+=this.om*dt;const f=w.root.rotation.y,n=Math.ceil(this.v*dt/.1),s=this.v*dt/(n||1);for(let i=0;i<n;i++){const x=p.x+Math.sin(f)*s,z=p.z+Math.cos(f)*s;if(this.open(x+Math.sin(f)*.5,z+Math.cos(f)*.5)&&this.open(x,z)){p.x=x;p.z=z}else{if(S==='charge'){w.impact(p.x+Math.sin(f)*1.2,p.z+Math.cos(f)*1.2,1);this.v*=.25;this.fall()}else this.v=Math.min(this.v,.8);break}}const y=W.ground(p.x,p.z);if(y!=null)p.y+=(y-p.y)*Math.min(1,dt*14)}
  w.update(dt,{wind:W.wind})}
 fall(){this.om0=cl(this.om+(Math.random()-.5),-2.4,2.4)*1.3;this.next('fall')}
 room(om,sp,len){const p=this.w.root.position;let x=p.x,z=p.z,f=this.w.root.rotation.y;for(let s=.3;s<=len;s+=.3){f+=om/sp*.3;x+=Math.sin(f)*.3;z+=Math.cos(f)*.3;if(!this.open(x,z))return s}return len}
}
