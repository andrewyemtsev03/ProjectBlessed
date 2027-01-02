// THE FORD CRABS WITH RECORDINGS OF THEIR OWN (snd/fight/shore/fc-*, cut by tools/vista/sound/green/crabs.py from what the listener picked). It hears the same words as fordcrab-snd.js, so one line in roam-fordcrab.js switches it on:
//     import {Sound,hears} from './fordcrab-own-snd.js';      in the place of      './fordcrab-snd.js'
// Released in the seventh round ('fordcrabs' in HELD, unheard.js, would make it fordcrab-snd.js again).
//   They have no voice. THE WARNING OUT OF THE SAND is .9 s, as long as NUMBERS.sand.warns: what moves deep down, and then the pull, strongest right before it is out; the burst ends it. THE WARNING OF BOTH CLAWS: the joints creak open and stop as the claws swing. Eight feet are heard as small groups of splashes, no two the same size, never as eight clicks.
//   The ring that trembles has no sound of its own: it would blur the warning. Nor has one that only stands there: no froth she heard was one.
//   CLAWS AND BLOWS SEND NOTHING INTO THE PLACE'S ECHO (w:0): the walls of the court and of the open country give a hard short knock back blow by blow, and that was a voice to her: ong, ong, ong. One closure, then silence.
import {held} from './unheard.js';import {ShoreSound,hears,R} from './shore-snd.js';import {Sound as Borrowed} from './fordcrab-snd.js';
export {hears};
export const LIST={'fc-suck':4,'fc-burst':4,'fc-dig':1,'fc-close':2,'fc-wade':9,'fc-rush':3,'fc-shell':7,'fc-clap':6,'fc-joint':5,'fc-air':3,'fc-hit':6,'fc-break':3,'fc-fall':3};
export class FordcrabSound extends ShoreSound{
 constructor(ear){super(ear,LIST,11)}
 hear(name,e={}){const at=e.x===undefined?null:[e.x,e.z],a=this.blow(e),S=(n,o)=>this.say(n,{at,far:10,w:.08,...o});
  if(name==='steps'){/* told for every second foot that comes down: one group stands for several of them */const g=.35+.65*R();if(!e.wet)S('fc-shell',{g:.5*g,gap:.10+.10*R(),most:2,far:8,vary:.08});else if(R()<.2)S('fc-rush',{g:.5*g,gap:.9,most:1,far:9,vary:.08});else S('fc-wade',{g:.62*g,gap:.09+.12*R(),most:3,far:8,vary:.10})}
  else if(name==='draws'){if(a==='out')this.tell(e.id,'fc-suck',{at,g:1.15,far:16,gap:0,most:2});else if(a)this.tell(e.id,'fc-joint',{at,g:1.1,far:14,gap:0,most:3,wait:.01})}
  else if(name==='bursts'){this.untell(e.id);S('fc-burst',{g:1.0,gap:0,far:18,w:.12,must:true})}
  /* loudest .1 s on, just before the claws meet */else if(name==='swipes'){if(a==='claws'){this.untell(e.id);S('fc-air',{g:.9,gap:.03,most:3,far:14,w:0,must:true})}}
  else if(name==='claps')S('fc-clap',{g:1.1,gap:.03,most:3,far:16,w:0,must:true,vary:.05});
  else if(name==='digs')S('fc-dig',{g:.8,gap:.25,vary:.1,most:2,far:12});
  else if(name==='closes')S('fc-close',{g:.7,gap:.1,vary:.08,most:2,far:10});
  else if(name==='struck'){if(e.iced)return this.met(at,e,.5,1.1);if(e.dies)this.untell(e.id);S('fc-hit',{g:.9,gap:.03,most:3,far:14,w:0,must:true});this.met(at,e,.30,1.1,'horn')}
  else if(name==='dies'){this.untell(e.id);if(!e.iced)S('fc-break',{g:1.0,gap:.05,far:16,w:.03,must:true})}
  else if(name==='lands'||name==='body'||name==='wall')S('fc-fall',{g:.9,gap:.25/* one landing, and no second */,most:2,far:14,w:.03,must:true})}
 calm(){}
}
export const Sound=held('fordcrabs')?Borrowed:FordcrabSound;
