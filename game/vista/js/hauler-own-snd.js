// THE HAULERS WITH RECORDINGS OF THEIR OWN (snd/fight/shore/hl-*, cut by tools/vista/sound/green/watch.py from what the listener picked). It hears the same words as hauler-snd.js, so one line in roam-hauler.js switches it on:
//     import('./hauler-own-snd.js')   in the place of   import('./hauler-snd.js')
// The listener has passed them (2027-01-02). Were 'haulers' put back into HELD (unheard.js), this would be hauler-snd.js itself. No voice, no breath in. ONE stamp for the two, on its frame, and the rope's creak right behind it: that is the warning.
import {held} from './unheard.js';import {ShoreSound,hears,R} from './shore-snd.js';import {Sound as Borrowed} from './hauler-snd.js';import {HARD} from './hog-own-snd.js';
export {hears};
export const LIST={'hl-breath':10/* the even ones are the one man's, the odd ones the other's */,'hl-driven':5,'hl-stamp':3,'hl-tight':3,'hl-strain':3,'hl-along':3,'hl-coil':2,'hl-step':12,'hl-soft':8,'hl-cut':3,'hl-shoulder':3,'hl-leaf':4,'hl-down':7/* 0-5 as the breaths, 6 on earth */,'hl-dry':7/* the skirt under each of these */};
export class HaulerSound extends ShoreSound{
 constructor(ear){super(ear,LIST,11);this.men=new Map()}
 hard(at){return!!at&&HARD.has(this.ear.under?.(at[0],this.y??0,at[1])??this.ear.w?.place?.under?.(at[0],at[1]))}
 // which of two he is, and one of his own takes out of n, never the same twice
 his(id,n){let m=this.men.get(id);if(!m)this.men.set(id,m={k:this.men.size&1,was:{}});const c=n>>1;let i=R()*c|0;if(i===m.was[n])i=(i+1)%c;m.was[n]=i;return i*2+m.k}
 // two fall almost together: both bodies are heard, never less than .09 s apart, and the second one's skirt is only half as loud
 falls(id,at,g){const T=this.T,d=T-(this.fell??-9),late=d<.09?.09-d:0,pick=!this.hard(at)&&R()<.35?6:this.his(id,6),o={at,pick,wait:late,gap:0,most:4,far:14,w:.12,must:true};if(this.say('hl-down',{g,...o})){this.say('hl-dry',{g:d<.5?g*.5:g,...o,w:0/* hard and dry: nothing into the echo */,vary:0});this.fell=T+late}}
 hear(name,e={}){const at=e.x===undefined?null:[e.x,e.z],v=e.v||0,a=this.blow(e),S=(n,o)=>this.say(n,{at,far:10,w:.08,...o});
  if(name==='steps')S(this.hard(at)?'hl-step':'hl-soft',{g:e.run?1.0:.55,gap:.03,most:5,far:9,w:this.hard(at)?0:.05,vary:.06});
  else if(name==='breath'){if(v>.3){const pick=this.his(e.id,10);S('hl-breath',{g:.25+.45*v,pick,wait:(pick&1)*.035+.03*R(),gap:.05,most:3,far:8,vary:.04})}}
  else if(name==='draws'){if(a==='shoulder')this.tell(e.id,'hl-driven',{at,g:1.1,far:14,gap:0,most:3})}
  else if(name==='stamp')S('hl-stamp',{g:1.2,gap:.25/* both tell it: the second one is the same stamp */,most:2,far:20,w:0,vary:.02,must:true});
  else if(name==='tight')/* told as it begins to rise, .04 s before the heels come down; it is taut .07 s later, and that is right behind them */S('hl-tight',{g:1.45,wait:.07,gap:0,far:20,w:.1,vary:.02,must:true});
  else if(name==='creaks')S('hl-strain',{g:.6,gap:.35,most:2,far:10,vary:.07});
  else if(name==='drag')S('hl-along',{g:.5,r:.9,gap:.5,most:2,far:7,vary:.06});
  else if(name==='cut')S('hl-cut',{g:1.3,gap:0,far:20,w:.12,vary:.02,must:true});
  else if(name==='swipes'){if(a==='shoulder')S('hl-leaf',{g:1.3,gap:0,must:true})}
  else if(name==='wounds')S('hl-shoulder',{g:1.1,gap:0,far:14,must:true});
  else if(name==='struck'){if(e.iced)return this.met(at,e,.5,1.1);if(e.dies)this.untell(e.id);this.met(at,e,.42,1);if(!e.dies)S('hl-driven',{g:.9,gap:.1,most:2,far:12,must:true})}
  else if(name==='dies')this.untell(e.id);
  else if(name==='lands'||name==='body'||name==='wall'){if(name==='body'||v>1.2)this.falls(e.id,at,name==='body'?1.1:.4+.09*Math.min(8,v))}
  else if(name==='coil')S('hl-coil',{g:.3,gap:.6,most:2,far:6,vary:.08})}
 calm(beasts,dt){this.idle(beasts,dt,12,[1.5,4],L=>{const b=L[R()*L.length|0];if(b?.b?.tied)this.hear('creaks',{x:b.x,z:b.z})})}
}
export const Sound=held('haulers')?Borrowed:HaulerSound;
