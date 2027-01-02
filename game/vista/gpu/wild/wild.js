/* THE OPEN COUNTRY in the game's own renderer: what gpu/shore.js is for the Lost Shore. It has the shore's day (its hours, sun, sky and film: that file's own numbers, asked from there), and everything that was tied to a place with fixed bounds goes along with him instead:
     the sun's two shadow maps         gpu/wild/sun.js
     the light the ground gives back   gpu/wild/probes.js
     the haze, near and over kilometres wgsl/wild-haze.wgsl, wild-medium.wgsl
     the water, near and far           gpu/wild/sea.js
     what grows and stands             gpu/wild/dress.js, leaves.js, grass.js
     his footprints                    gpu/shore-trail.js, as on the shore
     the key light on him              gpu/hero-rim.js (KEYS.wild below): it looks at him alone and knows no bounds
   prepare(g) comes before the first shader, as for every place with files of its own */
import * as THREE from 'three';import {wears} from '../hero-wet.js';import {frame} from '../frame.js';import {Shore} from '../shore.js';import {Tracks,FILES as TRACKS} from '../shore-trail.js';import {Sky,FILES as SKY} from '../shore-sky.js';import {Air as Dust,FILES as AIR} from '../shore-dust.js';import {KEYS} from '../hero-rim.js';import {Sun} from './sun.js';import {Window} from './probes.js';import {Water,FILES as WATER} from './sea.js';import {Leaves,FILES as LEAVES} from './leaves.js';import {Grass,FILES as GRASS} from './grass.js';import {FILES as TOWN} from './town.js';import {FILES as FALLING} from './falls.js';
/* where the open country needs a shared shader to say something else it has a file of its own, and g.alias gives it out under the shared one's name. NEVER look for a line in another topic's shader and change it: on the day that line changes, this page is gone.
     world-at  where a point of the picture lies, from the eye out and not from nought: as exact a kilometre from nought as beside it
     gi        light lent by the points round him, and by none beyond them
     shore-dust  what feet and falling bodies throw up is earth, not the sand of the beach
     join      the air laid over hills that stand two kilometres off
     wax-none  the fine light on him comes from the ground he stands on, not from pale sand */
const OWN={'moon-tap':'court-tap','moon-soft':'court-soft',sight:'court-sight',thru:'wild-thru',air:'wild-haze',medium:'wild-medium','medium-at':'wild-medium-at','wax-none':'wild-fill',join:'wild-join',gi:'wild-gi','world-at':'wild-world-at','shore-dust':'wild-dust','town-at':'wild-town-at'};
export const FILES=[...new Set([...Object.values(OWN),'wild-clear',...WATER,...LEAVES,...GRASS,...AIR,...TRACKS,...SKY,...TOWN,...FALLING])];
export const prepare=async g=>{frame.uGridC.value=1.2;await g.load(FILES);g.alias=OWN};
// his light in the open: as in the sun court, a little less, for here the sky is all round him
KEYS.wild={to:.66,k:4.6,c:[.95,1,1.07],sheen:.005};
/* the haze over kilometres: how much a metre has at the sea, and how high it reaches */export const FAR={a:.00032,high:620};
const hour=Shore.prototype.hour;
export class Wild{
 static weather(w){const d=new Dust(w,{...w.place,land:w.place.land}),grain=d.grain;/* the Mason's chips of stone come with 4 or 6 before their size, which only the Sundial's own dust knows (gpu/sundial.js): here each would be a drop of water two metres wide */d.grain=function(x,y,z,vx,vy,vz,s){grain.call(this,x,y,z,vx,vy,vz,s>=4&&s<8?s%2:s)};return d}
 constructor(world){const p=world.place,g=world.g;this.w=world;this.soil=true;this.now={};this.d=new THREE.Vector3();this.fog=p.fog;this.vx=this.vz=this.speed=0;this.mean=[.1,.1,.1];this.tint=[.1,.1,.1];const L=this.land=p.wild.land;this.sun=new Sun(world,(x,z)=>L.ground(x,z),p.wild.squares);this.sun.sets=p.wild.sets;
  {const old=world.probes;const W=world.probes=new Window(g,world.shadows,p.wild.light);for(const t of old.t)t.destroy();W.sets=p.wild.sets;W.who=()=>world.subject?.p||new THREE.Vector3(...p.wild.start)}
  world.trail=new Tracks(g,p,world.tier.trail,()=>world.subject?.p);const c=world.clock;c.hours=14.6;c.haste=1;c.rate=.008;this.sky=new Sky(world);this.sea=new Water(world)}
 /* what grows here (dress.js). From now on the G-buffer is wiped in grow, which three then leaves to it (gpu/pipeline.js) */
 dress(D,tex,dist){this.dressed=D;this.plants=new Leaves(this.w,tex);this.lawn=new Grass(this.w,D.masks,dist,this.land);this.sun.dress=D;this.w.probes.dress=D;this.grow=(e,pipe)=>{const g=this.w.g,p=g.pass(e,'leaves',[pipe.g0,pipe.g1,pipe.g2,pipe.g3,pipe.g4],{depth:g.view(pipe.gD),load:true,clear:true,color:[0,0,0,1]});this.plants.draw(p);this.lawn.draw(p);p.end()}}
 hour(h){const r=hour.call(this,h),F=frame;this.base={exp:this.w.place.look.exp,fog:F.uFog.value.x,haze:F.uFogC.value.toArray()};this.ambient();return r}
 /* a place built by hand has light of its own: how much of it he has follows from how near he is */
 local(p){const b=this.base,F=frame;if(!b)return;let exp=b.exp,fog=b.fog,h=[...b.haze];for(const s of this.w.place.wild.sets){const k=s.reach?.(p)||0,l=s.light;if(!k)continue;exp*=1+((l.exp??1)-1)*k;fog*=1+((l.fog??1)-1)*k;if(l.haze)h=h.map((v,i)=>v+(l.haze[i]-v)*k)}this.w.place.look.exp=exp;F.uFog.value.x=fog;F.uFogC.value.set(...h)}
 // what follows from where he is: the colour of the ground round him, and how high it lies
 ambient(){const F=frame,o=this.now,t=this.tint;if(!o.rock)return;const day=F.uMoonCol.value,up=Math.max(0,F.uMoonDir.value.y),k=.62/Math.PI;F.uBankD.value.set(...t);F.uSunB.value.set(...t.map((v,i)=>v*(day.getComponent(i)*up*k+(o.z[i]+o.s[i])*.28)),0);const s=this.sky.now;if(s)F.uBankC.value.set(...s.low.map((v,i)=>v*.66+s.top[i]*.16));F.uBank.value.set(this.level??0,FAR.a*o.thick,FAR.high,0)}
 tier(t){this.sun.tier(t)}
 get map(){return this.sun.map}
 get air(){return{}}
 eye(){this.sun.fit();return this.sun.A}
 start(){const s=this.w.subject;if(s){wears(s);this.known(s.root)}}
 step(dt,t){const s=this.w.subject;if(s){const p=s.p,q=this.was??={x:p.x,z:p.z},y=this.land.ground(p.x,p.z);this.sun.follow(p);if(dt>0){let vx=(p.x-q.x)/dt,vz=(p.z-q.z)/dt;if(Math.hypot(vx,vz)>14)vx=vz=0;const k=1-Math.exp(-dt*16);this.vx+=(vx-this.vx)*k;this.vz+=(vz-this.vz)*k;this.speed=Math.hypot(this.vx,this.vz);q.x=p.x;q.z=p.z}
   /* asked at one spot after the other round him, so that the colour glides */const n=this.n=(this.n||0)+1,a=n*2.39996,r=2+(n%7)*1.5,c=this.land.hue(p.x+Math.cos(a)*r,p.z+Math.sin(a)*r),k=this.level===undefined?1:1-Math.exp(-Math.max(dt,0)*1.1);for(let i=0;i<3;i++)this.tint[i]+=(c[i]-this.tint[i])*k;this.level=this.level===undefined?y:this.level+(y-this.level)*(1-Math.exp(-Math.max(dt,0)*1.5));this.ambient();this.local(p);this.w.probes.go(p,y)}
  if(s)this.rests(s.p);this.w.weather.step(dt,t);this.sky.step(dt);this.sea.step(dt,t);if(this.w.clock.to!==null)this.jump=.7;else if(this.jump>0)this.jump-=dt;this.w.probes.haste=this.jump>0?2.5:1}
 before(e){this.plants?.cull(e);this.lawn?.cull(e);this.sky.before(e,frame.uMoonDir.value,frame.uMoonCol.value);this.sea.before(e,frame.uMoonCol.value)}
 late(e){this.sun.draw(e)}
 resize(w,h){this.sea?.resize(w,h)}
 tiles(){}
 water(e,t,room,tD,prev){this.pipe??=this.w.pipe;return this.sea.draw(e,t,tD,this.pipe.g2,t.aoZ[t.taa.indexOf(prev)],this.pipe.g3)}
 // he has been set somewhere else, far off
 leap(){this.level=undefined;this.was=null;this.w.probes.jump()}
}
Wild.prototype.known=Shore.prototype.known;Wild.prototype.rests=Shore.prototype.rests;
