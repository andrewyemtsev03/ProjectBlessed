/* THE CAMERA OF THE OPEN COUNTRY: the place cameras of js/views.js (Views: eased, never a cut, the wheel stays the player's), and here the country has more than one. VIEWS.wild in js/views.js is the one everywhere: isometric, as in every other place, and always from the same side: up the screen is south-west (YAW in gpu/wild/main.js). SPOTS names places with a view of their own, in metres of the plan: at, r, and any of pitch dist fov yaw max. The first that holds him counts. still: only while he stands; as soon as he walks the game's view is back. ease: over so many metres beyond r it runs over into the view of the country. Only where the land falls away up the screen is there something far to be seen; none of them may show the sky (pitch more than half of fov, or hills before it).
   yaw: which way the eye looks: 0 north, 90 west, 135 south-west, 180 south
   A hill between the eye and him: the eye goes up over it until it sees him, and comes down again after it. Nothing is ever cut away or seen through
   low: ONLY FOR BUILDING, never the player's: key L brings the eye down behind him, with horizon and sky, and there the right button, Q and R turn it. L again, and it is the game's view */
import * as THREE from 'three';import {Views} from '../views.js';
export const SPOTS=[
 /* the Watchers' Terrace, twenty-four metres over the surf: the first sight of the Hollow Sea and the island. When he stands still at the rim the eye sinks; its upper edge comes to rest three degrees over the horizon: over the crowns of the island (gpu/wild/isle.js) the wooded hills of the far shore stand in the haze, and only over their lowest saddles a hand of pale air */
 {id:'watch',at:[-580,1150],r:12,still:.7,pitch:20.5,dist:22,fov:47,yaw:106},
 /* the town has its own view (design/world/town.json, view): a little farther off and turned by three degrees. Outside its gates it becomes the country's within thirty metres */
 {id:'town',at:[0,0],r:100,ease:30,dist:22,max:24,yaw:138}];
const W=1.7,turn=(a,b)=>((a-b+540)%360+360)%360-180;
export class Eye extends Views{
 constructor(F,land){super(F,'wild','wild');this.land=land;this.low=false;this.by=0;this.dip=0;this.up=0;this.free=0;const r=F.rig;r.lens=(c,o)=>this.over(c,o)}
 // whoever is after him, the eye stays the game's own
 name(){return this.F.him?.hunted?'fight':'rest'}
 stretch(){const p=this.land.plan(this.F.pos.x,this.F.pos.z),v=this.F.v,still=Math.hypot(v.x,v.z)<.3,q=SPOTS.find(s=>{const d=Math.hypot(p[0]-s.at[0],p[1]-s.at[1]);if(d>=s.r+(s.ease||(this.on===s&&!s.still?8:0)))return false;this.part=s.ease?1-Math.max(0,d-s.r)/s.ease:1;return true});/* standing counts from the moment he stops */this.stood=still?(this.stood||0)+(this.dt||.016):0;return this.on=q?.still&&this.stood<q.still?undefined:q}
 aim(){const t=super.aim(),s=this.stretch();if(this.low)for(const k of['pitch','dist','fov','max'])t[k]=this.V.low[k];else{this.by=this.dip=0;if(s&&this.name()==='rest')for(const k of['pitch','dist','fov','max'])if(s[k])t[k]+=(s[k]-t[k])*this.part}/* the short way round */const y=this.home.yaw+(s?turn(s.yaw??this.home.yaw,this.home.yaw)*this.part:0)+this.by;t.yaw=this.F.rig.g.yaw+turn(y,this.F.rig.g.yaw);t.pitch=Math.max(8,Math.min(70,t.pitch+this.dip));return t}
 look(x,y){if(!this.low)return;this.by-=x;this.dip=Math.max(-14,Math.min(40,this.dip+y));this.free=6}
 step(dt){if(this.free>0)this.free-=dt;else{const go=Math.hypot(this.F.v.x,this.F.v.z)>1;if(go){const k=Math.exp(-dt*.25);this.by=turn(this.by,0)*k;this.dip*=k}}this.dt=dt;super.step(dt)}
 over(c,o){const G=this.land,top=(x,z)=>Math.max(G.ground(x,z),G.water(x,z)??-1e9),d=c.position.clone().sub(o),l=d.length(),a0=Math.asin(d.y/l),yaw=Math.atan2(d.x,d.z),sees=a=>{const q=Math.cos(a)*l,s=Math.sin(a)*l;for(let t=.12;t<1.13;t+=.125)if(o.y+s*Math.min(t,1)<top(o.x+Math.sin(yaw)*q*t,o.z+Math.cos(yaw)*q*t)+.3+.55*t)return false;return true};let a=a0;while(a<1.35&&!sees(a))a+=.05;const to=a-a0;this.up+=(to-this.up)*(this.F.rig.cut?1:1-Math.exp(-(this.dt||.016)*(to>this.up?9:2.2)));if(this.up>.002){const b=Math.min(1.4,a0+this.up);c.position.set(o.x+Math.sin(yaw)*Math.cos(b)*l,o.y+Math.sin(b)*l,o.z+Math.cos(yaw)*Math.cos(b)*l);c.lookAt(o)}}
}
