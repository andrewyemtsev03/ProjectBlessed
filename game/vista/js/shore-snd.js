// WHAT THE PACK DINOSAURS OF THE LOST SHORE HAVE IN COMMON WHEN THEY MAKE A SOUND. Each has a class of its own over this one: runner-snd.js, stalker-snd.js, flyer-snd.js. How to attach them: design/shore/SOUNDS.md. Recordings: snd/fight/shore/, made by tools/vista/shore-snd/
// Many of them live at once, so everything goes through say(), which keeps them from becoming one noise:
//   gap   seconds in which the same sound is not begun twice      most   so many of it at once      far   metres at which it has lost 6 dB; beyond 2.6 times that it is not begun at all and takes nobody's place
//   MOST  so many sounds of the whole kind at once. What he must hear (must: a warning, a blow, a death) goes past that
// tell()/untell(): the warning of one animal. It ends when that animal is struck down or frozen
import {FightSound} from './fight-snd.js';import {FLESH,HIDE,HORN,OUT,into} from './blade-snd.js';export {HIDE,HORN};
export const R=Math.random,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
// ear.blades (roam.js: voice): the blades that another kind on the same ground has asked for already. They lie in one list there, and are fetched once
const blades=(ear,L)=>{const had=ear.blades;if(!had)return L;L=Object.fromEntries(Object.entries(L).filter(([k])=>!had.has(k)));for(const k in L)had.add(k);return L};
export class ShoreSound extends FightSound{
 constructor(ear,list,most=12,arms={...FLESH,...OUT}){super(ear,{dir:'shore/',list:{...list,...blades(ear,arms)}});this.MOST=most;this.when={};this.on={};this.own=new Set();this.warned=new Map();this.now=new Map();this.voice=0;this.rest=1+R()*2}
 // seconds by the sound's own clock. Before the storm has begun nothing plays, and nothing is counted
 get T(){return this.c?.currentTime??0}
 far(x,z){return Math.hypot(x-(this.x??0),z-(this.z??0))}
 say(n,{gap=.05,most=3,far=10,must=false,at=null,...o}={}){if(!this.c)return null;const T=this.T;if(T-(this.when[n]??-9)<gap||(this.on[n]||0)>=most||!must&&this.own.size>=this.MOST||at&&this.far(...at)>far*2.6)return null;
  const s=this.play(n,{at,far,...o});if(!s)return null;this.when[n]=T;this.on[n]=(this.on[n]||0)+1;this.own.add(s);const e=s.onended;s.onended=()=>{this.on[n]--;this.own.delete(s);e?.()};return s}
 hush(s,t=.03){if(!s||!this.c)return;const T=this.c.currentTime;s.vol.cancelScheduledValues(T);s.vol.setTargetAtTime(0,T,t);try{s.stop(T+t*7)}catch{}}
 tell(id,n,o){this.untell(id);const s=this.say(n,{must:true,vary:.015,...o});if(s)this.warned.set(id,s);return s}
 untell(id){const s=this.warned.get(id);if(s){this.warned.delete(id);if(this.own.has(s))this.hush(s)}}
 // one throat for all of them: the next voice waits until this one is done, and a breath longer
 speaks(n,o,breath=.25){if(this.T<this.voice)return null;const s=this.say(n,o);if(s)this.voice=this.T+(o?.wait||0)+(s.buffer?.duration||.4)/(s.playbackRate?.value||1)+breath;return s}
 // steel meets it: each weapon has its own sound in flesh, in hide and on horn (blade-snd.js). A.meets says whose blow this is while it lands, A.nth how many it went through before (weapons-fight.js: strike, land). Whoever strikes without a weapon, a relic, has the wood of before, as with the skeletons
 met(at,e,g=.45,r=1.1,on='flesh'){if(!e.iced&&into(this,at,on,{r:1+(r-1)*.35,dies:e.dies}))return;this.play('oak',{at,g:e.dies?g*1.2:g,r,far:10,w:.08})}
 drop(){super.drop();for(const s of this.own||[])this.hush(s,.04);this.warned?.clear();this.voice=0}
 // which blow this is. A place names it only as it begins (draws), so it is remembered for the moment it comes down (swipes)
 blow(e){if(e.attack)this.now.set(e.id,e.attack);return(e.attack??this.now.get(e.id))?.name}
 // how long the wind of this attack is, beside the one the sound was made for: it is played so much faster or slower
 pace(e,made){const w=e.attack?.times?.[0]??e.attack?.wind;return w>0?cl(made/w,.7,1.5):1}
 // once in a while one of them, near enough to be heard, does something. pick(those near) -> says it and returns nothing
 idle(beasts,dt,far,every,pick){/* frozen, thrown or fallen in the middle of its warning: the warning is over (being frozen is not told) */for(const id of this.warned.keys()){const b=beasts.find(b=>b.id===id);if(!b||!b.lives||b.iced||b.fly||b.state==='hurt')this.untell(id)}
  if(!this.c||!(dt>0)||(this.rest-=dt)>0)return;const L=beasts.filter(b=>b.lives&&!b.absent&&!b.iced&&this.far(b.x,b.z)<far);this.rest=every[0]+(every[1]-every[0])*R();if(L.length)pick(L)}
}
// what a place tells of one of them (roam.js: say), with what the ground and the animal itself have to add. In a creature's table: own:{hears}
export function hears(name,b,e,voice){voice?.hear?.(name,{id:b.id,x:b.x,z:b.z,wet:(b.W?.water?.(b.x,b.z)??1)<0,air:!!b.winged,lame:!!b.lame,iced:!!b.iced,...e})}
