// THE PALM THIEVES WITH RECORDINGS OF THEIR OWN (snd/fight/shore/pt-*, cut by tools/vista/sound/green/shellfolk.py from what the listener picked). It hears the same words as palmthief-snd.js, so one line in roam-palmthief.js switches it on:
//     import {Sound,hears} from './palmthief-own-snd.js';      in the place of      './palmthief-snd.js'
// Until the listener has heard it, 'palm-thieves' stands in HELD (unheard.js), and then this file IS palmthief-snd.js.
//   Dry tapping of many legs, and no voice. A group of taps is two to five feet, no two groups alike: never ten equal castanets. THE TAPPING STOPS BEFORE A PINCH (roam-palmthief.js: still_), and nothing in here fills that silence but the one creak of the claw. ONE HARD KNOCK with something low under it warns of the run.
//   Claws and blows send nothing into the place's echo (w:0), as with the Ford crabs.
import {held} from './unheard.js';import {ShoreSound,hears,R} from './shore-snd.js';import {Sound as Borrowed} from './palmthief-snd.js';
export {hears};
export const LIST={'pt-tap':10,'pt-knock':3,'pt-wade':8,'pt-shut':6,'pt-rock':4,'pt-hit':6,'pt-crack':3,'pt-air':6,'pt-fall':3,'pt-joint':4};
export class PalmthiefSound extends ShoreSound{
 constructor(ear){super(ear,LIST,12)}
 hear(name,e={}){const at=e.x===undefined?null:[e.x,e.z],a=this.blow(e),S=(n,o)=>this.say(n,{at,far:11,w:.06,...o});
  /* told for every foot that comes down: one group stands for several of them */if(name==='steps'){const g=.45+.55*R();if(e.wet)S('pt-wade',{g:.55*g,gap:.10+.11*R(),most:3,far:8,vary:.10});else S('pt-tap',{w:0,g:.62*g,gap:.10+.12*R(),most:3,far:11,vary:.08})}
  else if(name==='taps')S('pt-knock',{w:0,g:1.1,gap:.05,most:3,far:16,must:true,vary:.03});
  else if(name==='draws'){if(a==='pinch')this.tell(e.id,'pt-joint',{at,g:.95,far:14,gap:0,most:3})}
  /* loudest .1 s on, just before the claw shuts */else if(name==='swipes'){if(a==='pinch')S('pt-air',{g:.7,gap:.03,most:3,far:12,w:0,must:true})}
  else if(name==='claps'){this.untell(e.id);S('pt-shut',{w:0,g:1,gap:.03,most:3,far:14,must:true,vary:.05})}
  else if(name==='rocks')S('pt-rock',{w:0,g:.7,gap:.14,most:2,far:10,vary:.08});
  else if(name==='struck'){if(e.iced)return this.met(at,e,.4,1.25);if(e.dies)this.untell(e.id);S('pt-hit',{g:.85,gap:.03,most:3,far:14,w:0,must:true});this.met(at,e,.28,1.3,'horn')}
  else if(name==='dies'){this.untell(e.id);if(!e.iced)S('pt-crack',{w:.03,g:.9,gap:.05,far:16,must:true})}
  else if(name==='lands'||name==='body'||name==='wall')S('pt-fall',{g:.85,gap:.25/* one landing, and no second */,most:2,far:14,w:.03,must:true})}
 calm(beasts,dt){this.idle(beasts,dt,12,[1.2,3.4],L=>{const b=L[R()*L.length|0];this.say('pt-tap',{w:0,at:[b.x,b.z],g:.22+.2*R(),far:8,gap:.3,most:2,vary:.08})})}
}
export const Sound=held('palm-thieves')?Borrowed:PalmthiefSound;
