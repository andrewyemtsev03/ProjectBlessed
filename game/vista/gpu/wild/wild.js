/* THE OPEN COUNTRY in the game's own renderer: what gpu/shore.js is for the Lost Shore. It has the shore's day (its hours, sun, sky and film: that file's own numbers, asked from there), and everything that was tied to a place with fixed bounds goes along with him instead:
     the sun's two shadow maps         gpu/wild/sun.js
     the light the ground gives back   gpu/wild/probes.js
     the haze, near and over kilometres wgsl/wild-haze.wgsl, wild-medium.wgsl
     the water, near and far           gpu/wild/sea.js
     his footprints                    gpu/shore-trail.js, as on the shore
     the key light on him              gpu/hero-rim.js (KEYS.wild below): it looks at him alone and knows no bounds
   prepare(g) comes before the first shader, as for every place with files of its own */
import * as THREE from 'three';import {wears} from '../hero-wet.js';import {frame} from '../frame.js';import {Shore,FILES as SHORE} from '../shore.js';import {Tracks} from '../shore-trail.js';import {Sky} from '../shore-sky.js';import {Air as Dust} from '../shore-dust.js';import {KEYS} from '../hero-rim.js';import {Sun} from './sun.js';import {Window} from './probes.js';import {Water,prepare as water} from './sea.js';
export const FILES=['wild-thru','wild-medium-at','wild-medium','wild-haze','wild-clear'];
/* two of the shared files with a line of them said another way. Whoever changes that line there is told so here, and does not get a wrong picture */
const instead=(g,name,from,list)=>{let s=g.files[from];for(const [a,b] of list){if(!s.includes(a))throw Error(`${from}.wgsl no longer has the line gpu/wild/wild.js changes: ${a}`);s=s.replaceAll(a,b)}g.files[name]=s};
export const prepare=async g=>{frame.uGridC.value=1.2;await g.load([...new Set([...SHORE,...FILES])]);
 /* (gfx.js knows this one by its name, so it is changed in this page's own copy) where a point of the picture lies: from the eye out and not from nought, so that it is as exact a kilometre from nought as beside it */instead(g,'common','common',[['let p=F.uIVP*vec4f(ndc(uv),d,1.);return p.xyz/p.w;','let z=linZ(d);let n=ndc(uv);return F.uCam+m3(F.uIV)*vec3f((n.x+F.uP[2].x)/F.uP[0].x*z,(n.y+F.uP[2].y)/F.uP[1].y*z,-z);']]);
 /* the fine light on him comes from the ground he stands on, not from pale sand */instead(g,'wild-fill','shore-fill',[['return SANDB*','return F.uBankD*']]);
 /* the air is worked out at less than half size and laid over every point from neighbours that lie as far off as it does. Beyond 400 m it took all for one distance, hills and sky: here hills stand two kilometres off */instead(g,'join','join',[['400.','9000.']]);
 water((a,b,l)=>instead(g,a,b,l));
 g.alias={'moon-tap':'court-tap','moon-soft':'court-soft',sight:'court-sight',thru:'wild-thru',air:'wild-haze',medium:'wild-medium','medium-at':'wild-medium-at','wax-none':'wild-fill'}};
// his light in the open: as in the sun court, a little less, for here the sky is all round him
KEYS.wild={to:.66,k:4.6,c:[.95,1,1.07],sheen:.005};
/* the haze over kilometres: how much a metre has at the sea, and how high it reaches */export const FAR={a:.00021,high:620};
const hour=Shore.prototype.hour;
export class Wild{
 static weather(w){return new Dust(w,{...w.place,land:w.place.land})}
 constructor(world){const p=world.place,g=world.g;this.w=world;this.soil=true;this.now={};this.d=new THREE.Vector3();this.fog=p.fog;this.vx=this.vz=this.speed=0;this.mean=[.1,.1,.1];this.tint=[.1,.1,.1];const L=this.land=p.wild.land;this.sun=new Sun(world,(x,z)=>L.ground(x,z),p.wild.squares);this.sun.sets=p.wild.sets;
  {const old=world.probes;const W=world.probes=new Window(g,world.shadows,p.wild.light);for(const t of old.t)t.destroy();W.sets=p.wild.sets;W.who=()=>world.subject?.p||new THREE.Vector3(...p.wild.start)}
  world.trail=new Tracks(g,p,world.tier.trail,()=>world.subject?.p);const c=world.clock;c.hours=14.6;c.haste=1;c.rate=.008;this.sky=new Sky(world);this.sea=new Water(world)}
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
  this.w.weather.step(dt,t);this.sky.step(dt);this.sea.step(dt,t);if(this.w.clock.to!==null)this.jump=.7;else if(this.jump>0)this.jump-=dt;this.w.probes.haste=this.jump>0?2.5:1}
 before(e){this.sky.before(e,frame.uMoonDir.value,frame.uMoonCol.value);this.sea.before(e)}
 late(e){this.sun.draw(e)}
 resize(w,h){this.sea?.resize(w,h)}
 tiles(){}
 water(e,t,room,tD,prev){this.pipe??=this.w.pipe;return this.sea.draw(e,t,tD,this.pipe.g2,t.aoZ[t.taa.indexOf(prev)],this.pipe.g3)}
 // he has been set somewhere else, far off
 leap(){this.level=undefined;this.was=null;this.w.probes.jump()}
}
Wild.prototype.known=Shore.prototype.known;
