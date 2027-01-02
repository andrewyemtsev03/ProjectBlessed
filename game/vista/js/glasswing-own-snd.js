// THE GLASS WINGS WITH RECORDINGS OF THEIR OWN (snd/fight/shore/gw-*, cut by tools/vista/sound/green/lostfolk.py from what the listener picked). It hears the same words as glasswing-snd.js, so one line in roam-glasswing.js switches it on:
//     import {Sound,hears} from './glasswing-own-snd.js'      in the place of      './glasswing-snd.js'
// HELD until she has passed it ('glass-wings', unheard.js): so long this is glasswing-snd.js itself.
//   THE WARNING OF THE DART, 1 s: the wings rattle, break off, rattle again, sooner each time; it stops dead as she goes. It never runs long enough to hum. Of a shorter warning (.8 s) the beginning is left out, never its pitch changed. One crossing for one dart.
//   STILL BORROWED: the body that comes down on the water.
import {held} from './unheard.js';import {ShoreSound,hears,R} from './shore-snd.js';import {Sound as Borrowed} from './glasswing-snd.js';
export {hears};
export const LIST={'gw-rattle':4,'gw-jump':8,'gw-beat':9,'gw-pass':3,'gw-break':6,'gw-pane':6,'gw-crawl':6,'runner-body':3};
export class GlasswingSound extends ShoreSound{
 constructor(ear){super(ear,LIST,12)}
 hear(name,e={}){const at=e.x===undefined?null:[e.x,e.z],S=(n,o)=>this.say(n,{at,far:11,w:.06,...o});
  /* told eight times a second by each of them: only now and then one stroke, or they would run like a motor */if(name==='beats')S('gw-beat',{w:0,g:.20,gap:.28+.8*R()**2,most:2,far:6,vary:.12});
  else if(name==='jumps')S('gw-jump',{w:0,g:.36,gap:.07,most:3,far:10,vary:.1});
  else if(name==='draws'){this.blow(e);const w=e.attack?.times?.[0]??1;this.tell(e.id,'gw-rattle',{at,g:1,off:Math.max(0,1-w),gap:0,far:18,most:3})}
  /* loudest .12 s on */else if(name==='darts'){this.untell(e.id);S('gw-pass',{g:1.1,gap:0,far:18,must:true});S('gw-jump',{w:0,g:.8,r:.95,gap:0,far:16,must:true})}
  else if(name==='breaks'){this.untell(e.id);S('gw-break',{w:0,g:.75,gap:.04,most:3,far:15,must:true,vary:.06})}
  else if(name==='pane')S('gw-pane',{w:0,g:.34,gap:.09,most:3,far:7,vary:.15});
  else if(name==='crawls')S('gw-crawl',{g:.6,gap:.45,most:2,far:8,vary:.1});
  else if(name==='struck'){if(e.iced)return this.met(at,e,.5,1.2);this.untell(e.id);this.met(at,e,.35,1.3)}
  else if(name==='lands'||name==='wall')S('runner-body',{g:.45,r:1.35,gap:.08,most:2,far:13,must:true})}
 calm(){}
}
export const Sound=held('glass-wings')?Borrowed:GlasswingSound;
