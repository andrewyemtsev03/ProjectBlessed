// The burning field with the two-headed serpent asleep in the ring: gpu.html?place=field. He comes out of the wheat before it, walks over the line of fire, and she wakes. From then on she hunts by js/serpent-hunt.js; nobody is hurt here, the fight itself is fight.html.
// ?foe=none leaves the field empty, as it was. window.SERPENT.show(name) plays any of SHOW, for tests and stills.
import {build as field} from './place-field.js';import {createSerpent,BODY} from './serpent.js';import {Hunt,RING} from './serpent-hunt.js';import {MAXL,TIERS,frame} from '../gpu/frame.js';
const START=[-.6,17.2,Math.PI+.05];
export const SHOW=['sleep','wake','stand','threat','bite_ice','bite_fire','twin','breath_ice','breath_fire','breath_both','slam_ice','slam_fire','sweep','loop','swap','circle','hem','chase','home','hurt','stun','die','hunt'];
export async function build(ctx){if(/[?&](foe=none|live)(&|$)/.test(location.search))return field(ctx);const [place,s]=await Promise.all([field(ctx),createSerpent({assets:ctx.assets})]);/* as in every fight the picture is worked out a little smaller and sharpened up (?full: not) */if(!/[?&]full\b/.test(location.search))TIERS.High.scale=.82;place.lights=[...s.lamps,...place.lights.slice(0,MAXL-4)];const D=window.SERPENT=new Her(s),st=place.start,up=place.update;
 place.start=w=>{st?.(w);D.start(w)};place.update=(t,dt,w)=>{up?.(t,dt,w);D.step(dt,w)};place.camera={...place.camera,game:{...place.camera.game,start:START.slice(0,2)}};place.spots={...place.spots,first:START,again:START};
 place.views={ring:{game:START.slice(0,2),yaw:START[2]},...place.views};return place}
class Her{
 constructor(s){this.s=s;this.mode='';this.slow=1}
 start(w){this.w=w;const s=this.s,f=w.free;s.enter(w);w.serpent=s;/* her hide stops him */w.free=(x,z)=>f(x,z)&&!s.blocks(x,z,w.subject?.p)}
 again(){this.mode='';this.woken=false;this.s.reset();this.s.air?.clear();this.w.own.lanes?.clear();const p=this.w.subject;if(p){p.p.set(START[0],0,START[1]);p.on=false;p.v.set(0,0,0)}VISTA.rig.cut=true}
 show(n){const s=this.s,[k,h]=n.split('_');this.mode='';this.then=null;if(n==='sleep')return this.again();if(n==='wake'){if(s.state!=='sleep')s.reset();this.woken=true;return s.play('wake')}this.woken=true;if(s.state!=='fight'&&s.state!=='home'){s.reset();s.ready()}
  if(n==='hunt'){this.mode='hunt';this.mind=new Hunt(s);return}if(n==='stand')return s.move({mode:'still'});if(/^(circle|chase|home|hem)$/.test(n))return s.move({mode:n});if(n==='die')return s.play('die');if(BODY[n]){if(n!=='swap')s.move({mode:'still'});return s.play(n)}s.move({mode:'still'});if(h==='both'){s.play(k,{head:'ice'});return s.play(k,{head:'fire'})}return s.play(k,h?{head:h}:{})}
 step(dt,w){const s=this.s,p=w.subject?.p;/* she opens where she would hide him */{const e=frame.uSee.value;e.y+=(s.hides(frame.uCam.value)-e.y)*Math.min(1,dt*9)}if(dt<=0||!p){s.update(Math.max(0,dt),{});return}dt*=this.slow;const h={x:p.x,y:p.y,z:p.z};
  if(s.state==='sleep'&&!this.woken&&Math.hypot(p.x,p.z)<RING){this.woken=true;s.play('wake');this.then='hunt'}if(this.then&&s.state==='fight'){this.mode=this.then;this.then=null;this.mind=new Hunt(s,{wait:2.6})}if(this.mode==='hunt'){/* asleep again: he may wake her once more */if(s.state==='sleep'){this.mode='';this.woken=false}else this.mind.step(dt,h)}s.update(dt,{hero:h});s.shove(p,dt)}
}
