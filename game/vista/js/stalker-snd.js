// How the Surf stalkers sound (id stalker, files snd/fight/shore/surf-*). Slow, deep and wet. Water or sand: `wet` in what is told (shore-snd.js: hears asks the place).
//   hear(name,{id,x,z,wet,..})   what the place tells (ROAM.md: hears) and, for its body (stalker.js), when a clip has it:  parts  rises  sinks  slides  hisses  rattles  beats (the tail, before a surge)
//   calm(beasts,dt)              every picture from the herd's step: now and then a rattle, water that moves, a hiss from the one that lies with its jaws open
// THREE TELLS, told apart by ear: the side snap rattles in the chest, the surge hisses while the tail beats the water twice, the tail slap lets water run from the lifted tail.
import {held} from './unheard.js';
import {ShoreSound,hears,R,cl} from './shore-snd.js';
export {hears};
export const LIST={'surf-part':5,'surf-runoff':2,'surf-rattle':held('stalker-rattles')?2:4,'surf-hiss':2,'surf-jaws':3,'surf-belly':2,'surf-tail':3,'surf-choke':5,'surf-fallsand':1,'surf-fallwater':1,'runner-body':3/* something falls in sand: it is the same sand */};
export class StalkerSound extends ShoreSound{
 constructor(ear){super(ear,LIST,10)}
 hear(name,e={}){const at=e.x===undefined?null:[e.x,e.z],v=e.v||0,wet=!!e.wet,S=(n,o)=>this.say('surf-'+n,{at,far:14,w:.1,gap:.2,...o}),a=this.blow(e),own=(n,o)=>this.tell(e.id,'surf-'+n,{at,far:20,w:.1,gap:0,...o});
  if(name==='calls'){this.speaks('surf-rattle',{at,g:1.6,far:22,w:.14,must:true});if(wet)S('part',{g:1.5,far:18,wait:.25})}
  else if(name==='alert'){if(wet)S('runoff',{gap:.22,most:2,far:18});this.speaks('surf-hiss',{at,g:.8,far:20,w:.14,wait:.3},.8)}
  else if(name==='gives_up')this.speaks('surf-hiss',{at,g:.6,r:.86,far:20,w:.14});
  else if(name==='steps'||name==='parts')wet||name==='parts'?S('part',{g:e.run?1.25:.8,r:e.run?1.2:.95,gap:.4,most:3,far:10,w:.06,vary:.09}):S('belly',{g:e.run?.6:.4,gap:.75,most:2,far:10,w:.05,vary:.09});
  else if(name==='draws'){const k=e.attack?.times?.[0]??e.attack?.wind??.9;
   if(a==='surge'){own('hiss',{off:.12,g:1,r:this.pace(e,.95)*1.12});for(const q of [.22,.56])S(wet?'tail':'belly',{g:wet?.4:.7,r:wet?1.25:1.2,wait:q*k,gap:0,most:4,must:true})}
   else if(a==='slap')own('runoff',{off:.08,g:1.7,r:this.pace(e,.8)*1.15});
   else{own('rattle',{off:.22,g:1.9,r:this.pace(e,.85)*1.22});if(wet)S('runoff',{g:.45,r:1.3,gap:.3,most:2})}}
  /* told .12 s before the blow comes down: the jaws have .03 s of their own before they meet */else if(name==='swipes'){if(a==='surge'){S(wet?'part':'belly',{g:wet?2.6:1.5,r:1.35,gap:0,most:5,far:20,must:true});S('belly',{g:1,r:1.2,wait:.22,gap:0,most:4,far:18,must:true})}else if(a==='slap')wet?S('tail',{wait:.11,gap:0,far:22,w:.16,must:true}):this.say('runner-body',{at,g:1.5,r:.72,wait:.11,gap:0,far:18,must:true});else S('jaws',{wait:.08,gap:0,far:20,w:.12,must:true})}
  else if(name==='struck'){this.met(at,e,.42,.85);if(e.iced)return;if(e.dies)this.untell(e.id);else S('choke',{g:.95,gap:.14,most:2,must:true,vary:.06})}
  else if(name==='dies'){this.untell(e.id);if(e.iced)return;S('choke',{g:1,r:.88,gap:.1,most:2,must:true});S(wet?'fallwater':'fallsand',{wait:.32,far:20,w:.14,gap:.1,most:2,must:true,vary:.05})}
  else if((name==='lands'||name==='wall')&&v>1)wet?S('tail',{g:.3+.09*Math.min(7,v),r:.9,gap:.15,most:2,must:true}):this.say('runner-body',{at,g:.5+.12*Math.min(7,v),r:.7,far:16,gap:.15,most:2,must:true});
  else if(name==='rises')S('runoff',{most:2,far:16});else if(name==='sinks')S('part',{g:.6,r:.82,far:10});else if(name==='slides')S('belly',{g:.7});else if(name==='hisses')this.speaks('surf-hiss',{at,g:.5,far:14,w:.1});else if(name==='rattles')this.speaks('surf-rattle',{at,far:14,w:.1});else if(name==='beats')S('tail',{g:.4,r:1.25})}
 calm(beasts,dt){this.idle(beasts,dt,18,beasts.some(b=>b.lives&&b.pack?.mode==='hunt')?[3,6]:[4,10],L=>{const b=L[R()*L.length|0],wet=(b.W?.water?.(b.x,b.z)??1)<0,hunt=b.pack?.mode==='hunt';if(hunt&&b.striking)return;this.hear(hunt?'rattles':wet?R()<.6?'parts':'rattles':R()<.5?'rattles':'hisses',{x:b.x,z:b.z,wet})})}
}
export {StalkerSound as Sound};
