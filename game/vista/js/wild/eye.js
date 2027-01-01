/* THE CAMERA OF THE OPEN COUNTRY: the place cameras of js/views.js (Views: eased, never a cut, the wheel stays the player's), and here the country has more than one. VIEWS.wild in js/views.js is the one everywhere; SPOTS names stretches with their own, in metres of the plan: at, r, and any of pitch dist fov yaw max lift. The first that holds him counts.
   yaw: which way he looks over his shoulder: 0 north, 90 west, 135 south-west, 180 south
   Two things more than in a place with a floor:
     a hill between the eye and him: the eye goes up over it until it sees him, and comes down again after it. Nothing is ever cut away or seen through
     the player may turn the view (right button, or Q and R); when he walks on for a while it goes gently back */
import * as THREE from 'three';import {Views} from '../views.js';
export const SPOTS=[
 {id:'town',at:[0,0],r:58,pitch:30,dist:15,fov:48,yaw:135},
 {id:'shore',at:[-575,1140],r:120,pitch:15,dist:12.2,fov:56,yaw:112},
 {id:'mouth',at:[-488,1668],r:90,pitch:19,dist:12.5,fov:54,yaw:125}];
const W=1.7,turn=(a,b)=>((a-b+540)%360+360)%360-180;
export class Eye extends Views{
 constructor(F,land){super(F,'wild','wild');this.land=land;this.by=0;this.dip=0;this.up=0;this.free=0;const r=F.rig;r.lens=(c,o)=>this.over(c,o)}
 stretch(){const p=this.land.plan(this.F.pos.x,this.F.pos.z),q=SPOTS.find(s=>Math.hypot(p[0]-s.at[0],p[1]-s.at[1])<s.r+(this.on===s?8:0));return this.on=q}
 aim(){const t=super.aim(),s=this.stretch();if(s&&this.name()==='rest')for(const k of['pitch','dist','fov','max'])if(s[k])t[k]=s[k];/* the short way round */const y=(s?.yaw??this.home.yaw)+this.by;t.yaw=this.F.rig.g.yaw+turn(y,this.F.rig.g.yaw);t.pitch=Math.max(8,Math.min(70,t.pitch+this.dip));return t}
 look(x,y){this.by-=x;this.dip=Math.max(-14,Math.min(40,this.dip+y));this.free=6}
 step(dt){if(this.free>0)this.free-=dt;else{const go=Math.hypot(this.F.v.x,this.F.v.z)>1;if(go){const k=Math.exp(-dt*.25);this.by=turn(this.by,0)*k;this.dip*=k}}this.dt=dt;super.step(dt)}
 over(c,o){const G=this.land,top=(x,z)=>Math.max(G.ground(x,z),G.water(x,z)??-1e9),d=c.position.clone().sub(o),l=d.length(),a0=Math.asin(d.y/l),yaw=Math.atan2(d.x,d.z),sees=a=>{const q=Math.cos(a)*l,s=Math.sin(a)*l;for(let t=.12;t<1.13;t+=.125)if(o.y+s*Math.min(t,1)<top(o.x+Math.sin(yaw)*q*t,o.z+Math.cos(yaw)*q*t)+.3+.55*t)return false;return true};let a=a0;while(a<1.35&&!sees(a))a+=.05;const to=a-a0;this.up+=(to-this.up)*(this.F.rig.cut?1:1-Math.exp(-(this.dt||.016)*(to>this.up?9:2.2)));if(this.up>.002){const b=Math.min(1.4,a0+this.up);c.position.set(o.x+Math.sin(yaw)*Math.cos(b)*l,o.y+Math.sin(b)*l,o.z+Math.cos(yaw)*Math.cos(b)*l);c.lookAt(o)}}
}
