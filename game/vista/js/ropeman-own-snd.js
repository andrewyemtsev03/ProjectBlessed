// THE ROPE MEN WITH RECORDINGS OF THEIR OWN (snd/fight/shore/rm-*, cut by tools/vista/sound/green/watch.py from what the listener picked). It hears the same words as ropeman-snd.js, so one line in roam-ropeman.js switches it on:
//     import('./ropeman-own-snd.js')   in the place of   import('./ropeman-snd.js')
// Released in the fifth round; 'ropemen' in HELD (unheard.js) would make it ropeman-snd.js again. Only the third take of the hook over the stone still waits ('rope-drag-third'). Thin and light, everything of theirs: a cord through the air once a turn, a small hook. Their only voice is a breath driven out.
import {held} from './unheard.js';import {ShoreSound,hears,R} from './shore-snd.js';import {Sound as Borrowed} from './ropeman-snd.js';import {HARD} from './hog-own-snd.js';
export {hears};
export const LIST={'rm-slow':6,'rm-quick':8,'rm-loose':3,'rm-stone':6/* 3: one clean knock */,'rm-hit':3,'rm-drag':held('rope-drag-third')?2:3,'rm-back':2,'rm-cord':2,'rm-jerk':3,'rm-creak':2,'rm-shove':3,'rm-effort':6,'rm-step':12,'rm-soft':8,'rm-scuff':5,'rm-fall':3};
const FLIES=.25;/* seconds the hook is on its way: NUMBERS.hook.flies in roam-ropeman.js. Then the cord is out */
export class RopemanSound extends ShoreSound{
 constructor(ear){super(ear,LIST,11);this.feet=new Map();this.ends=new Map()}
 hard(at){return!!at&&HARD.has(this.ear.under?.(at[0],this.y??0,at[1])??this.ear.w?.place?.under?.(at[0],at[1]))}
 // before him they go backward: then the sole is drawn over the ground, very short and far quieter, just before the next foot comes down. When that is, the last two feet say
 foot(e,at){const g=.56,F=this.feet.get(e.id),T=this.T,dt=F?T-F.T:9;this.say(this.hard(at)?'rm-step':'rm-soft',{at,g,gap:.04,most:3,far:8,w:.05,vary:.07});
  if(dt>.2&&dt<.9&&this.far(...at)>this.far(F.x,F.z)+.05)this.say('rm-scuff',{at,g:g*.7,wait:Math.max(0,dt-.09),gap:.04,most:2,far:6,w:.04,vary:.1});this.feet.set(e.id,{T,x:at[0],z:at[1]})}
 hear(name,e={}){const at=e.x===undefined?null:[e.x,e.z],v=e.v||0,a=this.blow(e),S=(n,o)=>this.say(n,{at,far:10,w:.08,...o});
  if(name==='steps')this.foot(e,at);
  else if(name==='round'){const q=Math.min(1,Math.max(0,(e.rate-1.2)/1.8));if(e.rate<2)S('rm-slow',{g:.26+.24*q,r:.80+.10*(e.rate-1.2),gap:.05,most:3,far:10,vary:.05});else/* the last turns before it flies stand out, also when Haulers are at work: up to 3 dB more */S('rm-quick',{g:(.26+.28*q)*(1+.413*Math.min(1,(e.rate-2)/.6)),r:.80+.14*Math.min(1.2,e.rate-2),gap:.05,most:3,far:10,vary:.05})}
  else if(name==='draws'){if(a!=='sling')this.tell(e.id,'rm-effort',{at,g:.8,far:12,gap:0,most:3})}
  else if(name==='looses'){S('rm-loose',{g:1.0,gap:0,far:16,must:true});S('rm-effort',{g:.35,r:1.08,gap:0,most:2})}
  else if(name==='stone'){if(e.hit)S('rm-hit',{gap:0,far:14,w:.1,must:true});else if(a==='hook')/* the hook comes down at the end of its cord */S('rm-stone',{g:.55,r:1.15,pick:3,gap:0,far:12,must:true});else S('rm-stone',{g:1.1,gap:0,far:14,w:.12,must:true})}
  else if(name==='drag')S('rm-drag',{g:1.0,gap:.25,most:2,far:14,must:true});
  else if(name==='throws'){S('rm-loose',{g:.6,r:.9,gap:0,far:16,must:true});S('rm-cord',{g:1.3,gap:0,far:15,must:true});this.ends.set(e.id,S('rm-jerk',{g:.9,gap:0,far:15,must:true,wait:FLIES}))}
  else if(name==='hooked'){/* it has him before the cord is out: one jerk, this one */const s=this.ends.get(e.id);if(s&&this.own.has(s))this.hush(s,.004);this.ends.delete(e.id);S('rm-hit',{g:.55,r:1.2,gap:0,far:14,must:true});S('rm-jerk',{g:1.15,gap:0,far:16,must:true});S('rm-creak',{g:.6,gap:0,far:12,must:true,wait:.10})}
  else if(name==='hauls')S('rm-back',{g:.55,gap:.3,most:2,far:10});
  else if(name==='shoves')S('rm-shove',{g:.9,gap:0,far:12,must:true});
  else if(name==='struck'){if(e.iced)return this.met(at,e,.5,1.1);if(e.dies)this.untell(e.id);this.met(at,e,.42,1);if(!e.dies)S('rm-effort',{g:.9,r:1.05,gap:.1,most:2,far:12,must:true})}
  else if(name==='dies')this.untell(e.id);
  else if(name==='lands'||name==='body'||name==='wall'){if(name==='body'||v>1.2)this.say('rm-fall',{at,g:name==='body'?1.0:.4+.09*Math.min(8,v),gap:.07,most:3,far:14,w:.12,must:true})}
  else if(name==='coil')S('rm-cord',{g:.25,gap:.6,most:2,far:6,vary:.08})}
 calm(){}// nothing of their own while they idle: the cords tell of themselves (roam-ropeman.js)
}
export const Sound=held('ropemen')?Borrowed:RopemanSound;
