// THE SHELL DIVERS WITH RECORDINGS OF THEIR OWN (snd/fight/shore/sd-*, cut by tools/vista/sound/green/shellfolk.py from what the listener picked). It hears the same words as shelldiver-snd.js, so one line in roam-shelldiver.js switches it on (load):
//     import('./shelldiver-own-snd.js')      in the place of      import('./shelldiver-snd.js')
// Until the listener has heard it, 'shell-divers' stands in HELD (unheard.js), and then this file IS shelldiver-snd.js.
//   No word, no shout. THE WARNING OF THE RISE is .85 s of bubbles that grow thicker, and it ends as he is out. THE WARNING OF THE PUSH is the rim of the shell ground forward, .7 s. Steel on the shell is one dull knock, without a ring and without echo.
//   STILL BORROWED: the step of a wet bare foot on stone (court/step_slab). No clean one has been found; a little water of a real one lies over it (sd-film). The short blade's air is what was good of a passage she did not like as a whole.
import {held} from './unheard.js';import {ShoreSound,hears,R} from './shore-snd.js';import {Sound as Borrowed} from './shelldiver-snd.js';
export {hears};
export const LIST={'sd-up':4,'sd-runs':4,'sd-rise':4,'sd-breath':3,'sd-rim':4,'sd-block':8,'sd-break':3,'sd-stone':2,'sd-sand':2,'sd-drops':2,'sd-air':5,'sd-ram':3,'sd-wade':9,'sd-film':7,'sd-fall':3,'sd-splash':2};
export class ShelldiverSound extends ShoreSound{
 constructor(ear){super(ear,LIST,12);const n=12;this.list.sd_step=n;for(let i=0;i<n;i++)fetch(new URL(`../snd/court/step_slab_${String(i+1).padStart(2,'0')}.mp3`,import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b)this.raw['sd_step'+i]=b}).catch(()=>{})}
 hear(name,e={}){const at=e.x===undefined?null:[e.x,e.z],v=e.v||0,a=this.blow(e),S=(n,o)=>this.say(n,{at,far:11,w:.08,...o});
  if(name==='steps'){if(e.wet)S('sd-wade',{g:.75,gap:.16,most:3,far:10,vary:.06});else{S('sd_step',{g:.36,r:.96,gap:.05,most:3,far:8,vary:.08});if(R()<.7)S('sd-film',{g:.4+.4*R(),gap:.05,most:3,far:7,vary:.08})}}
  else if(name==='dives'){S('sd-breath',{g:.6,gap:.3,most:2,far:11});S('sd-up',{g:.35,r:.94,gap:.1,most:2,far:12,wait:.16})}
  else if(name==='surfaces'){this.untell(e.id);S('sd-up',{g:a==='rise'?1.1:.65,r:a==='rise'?.95:1.05,gap:0,far:18,must:true});S('sd-runs',{g:.75,gap:.1,most:2,far:12,wait:.35})}
  else if(name==='draws'){if(a==='rise')this.tell(e.id,'sd-rise',{at,g:1.1,far:17,gap:0,most:2});else if(a==='push')this.tell(e.id,'sd-rim',{at,g:1.1,far:15,gap:0,most:2});else if(a)this.tell(e.id,'sd-breath',{at,g:.6,r:1.3,far:11,gap:0,most:2})}
  else if(name==='sets')S('sd-rim',{w:0,g:.5,r:.9,gap:.1,far:13,must:true});
  /* loudest .1 s on, just before it lands */else if(name==='swipes'){if(a==='rim')S('sd-air',{g:.9,gap:0,far:14,must:true});else if(a==='push')S('sd-air',{g:.95,r:.8,gap:0,far:14,must:true})}
  else if(name==='wounds'){if(a==='push')S('sd-ram',{w:0,g:1,gap:0,far:14,must:true})}
  else if(name==='blocks')S('sd-block',{w:0,g:1,gap:.02,most:3,far:16,must:true,vary:.05});
  else if(name==='breaks'){this.untell(e.id);S('sd-break',{w:.03,g:1.05,gap:0,far:22,must:true})}
  else if(name==='shard')S(e.wet?'sd-drops':R()<.6?'sd-sand':'sd-stone',{w:0,g:.3+.12*Math.min(5,v),gap:.07,most:3,far:12,vary:.10});
  else if(name==='struck'){if(e.iced)return this.met(at,e,.5,1.1);if(e.dies)this.untell(e.id);this.met(at,e,.42,1)}
  else if(name==='dies')this.untell(e.id);
  else if(name==='lands'||name==='body'||name==='wall'){if(name==='body'||v>1.2)S(e.wet?'sd-splash':'sd-fall',{g:name==='body'?.95:.4+.07*Math.min(8,v),gap:.2,most:2,far:14,w:.06,must:true})}}
 calm(){}// nothing while they lie under water: that is the point of them
}
export const Sound=held('shell-divers')?Borrowed:ShelldiverSound;
