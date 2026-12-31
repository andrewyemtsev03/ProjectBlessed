// The one relic the hero carries: the rules. Plain numbers in, plain numbers out, like weapons.js: nothing here knows three.js, a page or an enemy. What each relic is and does stands in weapons.json (relics).
//   const r=new Relics(json.relics)
//   r.put(id,at) r.near(p) r.take(p) r.lay(at)       relics that lie in the world, {x,y,z}. He carries one: taking another lays down the one he had, where that one lay
//   r.press()                                        he wants to use it. Kept for a moment, as a click is
//   r.step(raw,state,st,strike)                      once a moment. state, st: as for TwoHands.step; strike: hands.now. Gives back the skill that begins now ({id,relic,events,free,end,clip,..}), or null
//   r.due(st)                                        what the skill does, each once when its time has come: {do:'step'|'fire'|'ring'|'cone',...}
//   r.left, r.part                                   seconds until it can be used again, and how much of that is over (1: ready)
// The waiting belongs to the relic, not to the hero: it goes on while the thing lies on the ground, so nothing is gained by changing it for another and back.
import {reaches,single} from './weapons.js';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const KEEP=.25;/* seconds a press is remembered. A relic with "keep" in weapons.json: so long, and struck before it is spent it is asked for once more by itself, as soon as he can again */
export class Relics{
 constructor(kit={},rhythm={after_roll:.36,after_hurt:.30}){this.kit=kit;this.rhythm=rhythm;this.things=[];this.n=0;this.held=null;this.now=null;this.asked=0}
 put(id,at){if(!this.kit[id]?.events)throw Error('relics: there is no '+id);const t={uid:++this.n,id,at:at&&{...at},left:0};this.things.push(t);return t}
 near(p,reach=1.2){let b=null,D=reach;for(const t of this.things){if(!t.at||Math.abs((t.at.y??0)-(p.y??0))>1.2)continue;const d=Math.hypot(t.at.x-p.x,t.at.z-p.z);if(d<D){D=d;b=t}}return b}
 take(p,t=this.near(p)){if(!t||!t.at)return null;const at=t.at,laid=this.held;if(laid)laid.at=at;t.at=null;this.held=t;this.asked=0;return{took:t,laid}}
 lay(at){const t=this.held;if(!t)return null;t.at={...at};this.held=null;this.asked=0;return t}
 // what he carries, as weapons.json has it
 get relic(){return this.held&&this.kit[this.held.id]}get left(){return this.held?.left??0}get part(){const r=this.relic;return r?1-cl(this.left/r.cooldown):0}
 press(){if(!this.held)return'none';this.asked=this.relic.keep??KEEP;return this.left>KEEP?'waits':'ok'}
 drop(){this.asked=0;this.now=null}
 // when a roll may begin, a skill may: not in the middle of a blow, not while his blade is stuck
 may(state,st,n){const R=this.rhythm;return state==='free'||state==='slash'&&!!n&&(st<n.wind*.6||st>n.dodge)||state==='dodge'&&st>R.after_roll||state==='hurt'&&st>R.after_hurt}
 step(raw,state,st,n){for(const t of this.things)t.left=Math.max(0,t.left-raw);if(this.now&&state!=='skill'){const n=this.now;if(n.keep&&state==='hurt'&&n.thing===this.held&&n.events.some((e,i)=>e.spends&&i>=n.done))this.asked=n.keep;this.now=null}const go=this.asked>0&&this.held&&this.left<=0&&this.may(state,st,n);if(!go){this.asked=Math.max(0,this.asked-raw);return null}
  const r=this.relic;this.asked=0;/* an event with "spends" in weapons.json: only when that comes is it used up. Struck before it, he has lost nothing */if(!r.events.some(e=>e.spends))this.held.left=r.cooldown;return this.now={...r,thing:this.held,id:this.held.id,done:0,hand:'r',weapon:'relic',dir:1,sound:'relic',two:false,struck:new Set()}}
 due(st){const n=this.now,out=[];while(n&&n.done<n.events.length&&n.events[n.done].t<=st){const e=n.events[n.done++];if(e.spends)n.thing.left=n.cooldown;out.push(e)}return out}
}

// Too long to come out behind them from everywhere: there he stops before the body, and it burns (met), or the step would do nothing
const LONG=/^(tyrant|clubtail)$/;
// Where a step ends that goes from p along yaw. can(x,z): the height of the ground if he can be there, null if there is none or something stands there that he cannot pass. targets: whom he may pass (e.through). He never stops inside of anybody: behind him if there is room, else before him. want: how far he would like to go. Gives back {x,z,far,met:[targets]}
export function stride(p,yaw,e,can,targets,want=9){const s=Math.sin(yaw),c=Math.cos(yaw),B=.42,far=cl(want,e.least??0,e.far),most=e.far+1.2,D=.08;let y=p.y,end=0,past=0,wall=null;const inside=(x,z)=>targets.find(g=>Math.abs(g.y-y)<1.6&&Math.hypot(x-g.x,z-g.z)<g.r+B);
 for(let d=D;d<=most+1e-6;d+=D){const x=p.x+s*d,z=p.z+c*d,h=can(x,z);if(h===null||Math.abs(h-y)>.45)break;y=h;const g=inside(x,z);if(g){if(!e.through)break;if(LONG.test(g.one))wall??=g;continue}if(d<=far+1e-6)end=d;else if(end<far-D*1.5&&!past){/* somebody stood where he wanted to stop */past=end=d;break}else break}
 const met=targets.filter(g=>{const x=g.x-p.x,z=g.z-p.z,k=cl(x*s+z*c,0,end);return Math.abs(g.y-p.y)<2&&Math.hypot(x-s*k,z-c*k)<g.r+B&&k<end});if(wall&&!met.some(g=>g.one===wall.one))met.push(wall);return{x:p.x+s*end,z:p.z+c*end,far:end,met}}

// Fire along the ground from a to b that goes on burning. step gives back whom it meets now for the first time (blow: true) and who still stands in it (every half second)
export class Ground{
 constructor(){this.fires=[]}
 // through: the ids of those he stepped through to lay it. They have the blow even if they are off the line before it burns
 light(a,b,e,through=[]){const f={a:{...a},b:{...b},e,left:e.for,met:new Map(),through:new Set(through)};this.fires.push(f);return f}
 clear(){this.fires=[]}
 step(dt,targets){const out=[];for(const f of this.fires){f.left-=dt;const x=f.b.x-f.a.x,z=f.b.z-f.a.z,L=x*x+z*z||1e-6,on=g=>cl(((g.x-f.a.x)*x+(g.z-f.a.z)*z)/L),off=g=>{const k=on(g);return Math.hypot(g.x-f.a.x-x*k,g.z-f.a.z-z*k)-g.r};/* first whom it can burn at all (a tail held high it passes below), then the best placed of each body */for(const g of single(targets.filter(g=>(f.through.delete(g.id)||off(g)<=f.e.wide)&&Math.abs(g.y-f.a.y-(f.b.y-f.a.y)*on(g))<=1.2),off)){const id=g.one||g.id,m=f.met.get(id);if(m===undefined){f.met.set(id,.5);out.push({fire:f,target:g,blow:true})}else if(m-dt<=0){f.met.set(id,.5);out.push({fire:f,target:g,blow:false})}else f.met.set(id,m-dt)}}
  this.fires=this.fires.filter(f=>f.left>0);return out}
}
// A ring that runs outwards: each it reaches once
export class Rings{
 constructor(){this.all=[]}
 cast(at,e){const r={at:{...at},e,r:e.speed?0:e.reach,met:new Set()};this.all.push(r);return r}
 clear(){this.all=[]}
 step(dt,targets){const out=[];for(const w of this.all){w.r=Math.min(w.e.reach,w.r+(w.e.speed||0)*dt);for(const g of reaches({...w.e,r:w.r},w.at,0,targets))if(!w.met.has(g.one||g.id)){w.met.add(g.one||g.id);out.push({ring:w,target:g})}w.over=w.r>=w.e.reach}this.all=this.all.filter(w=>!w.over);return out}
}
