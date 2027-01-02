// THE DROWNED WATCHMEN WITH RECORDINGS OF THEIR OWN (snd/fight/shore/wm-*, cut by tools/vista/sound/green/lostfolk.py from what the listener picked). It hears the same words as watchman-snd.js, so one line in roam-watchman.js switches it on (load):
//     import('./watchman-own-snd.js')      in the place of      import('./watchman-snd.js')
// HELD until she has passed it ('watchmen', unheard.js): so long this is watchman-snd.js itself.
//   He gets up: one heavy splash, and then threads of water out of his sleeves, thinner and thinner. THE WARNING OF THE THRUST is iron drawn over wet stone, .7 s, and it ends as he thrusts. No convincing recording of that has been found; this is a crowbar without its squeal.
//   STILL BORROWED: the butt of the pole on stone, the pole's air, his wading and his feet, the blow on a man, his fall.
import {held} from './unheard.js';import {ShoreSound,hears} from './shore-snd.js';import {Sound as Borrowed} from './watchman-snd.js';
export {hears};
export const LIST={'wm-rise':4,'wm-runs':4,'wm-hook':4,'club-air':3,'club-thud':3,'runner-wade':7,'runner-body':3};
const MORE={wm_step:['court/step_slab_',12]};
export class WatchmanSound extends ShoreSound{
 constructor(ear){super(ear,LIST,12);for(const [k,[f,n]] of Object.entries(MORE)){this.list[k]=n;for(let i=0;i<n;i++)fetch(new URL(`../snd/${f}${String(i+1).padStart(2,'0')}.mp3`,import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b)this.raw[k+i]=b}).catch(()=>{})}}
 hear(name,e={}){const at=e.x===undefined?null:[e.x,e.z],v=e.v||0,a=this.blow(e),S=(n,o)=>this.say(n,{at,far:11,w:.08,...o});
  if(name==='steps'){if(e.wet)S('runner-wade',{g:.34,r:.75,gap:.10,most:3,far:9,vary:.08});else S('wm_step',{g:.36,r:.9,gap:.07,most:3,far:8,vary:.08})}
  else if(name==='digs')S('wm-rise',{g:.85,gap:.1,most:4,far:14,must:true});
  else if(name==='sinks')S('wm-runs',{g:.5,r:.9,gap:.2,most:2,far:12,wait:.9});
  else if(name==='knock'){S('wm_step',{w:0,g:1.1,r:.62,gap:.05,most:3,far:16,must:true,vary:.03});S('club-thud',{w:0,g:.28,r:1.5,gap:.05,most:2,far:12,vary:.03})}
  else if(name==='draws'){if(a==='thrust')this.tell(e.id,'wm-hook',{at,g:.9,far:13,gap:0,most:2});else if(a)this.tell(e.id,'wm-runs',{at,g:1,r:1.15,far:13,gap:0,most:2})}
  else if(name==='swipes'){this.untell(e.id);S('club-air',{g:a==='hook'?1.0:.8,r:a==='hook'?.95:1.35,gap:0,far:14,must:true})}
  else if(name==='wounds')S('club-thud',{w:0,g:.9,r:1.0,gap:0,far:14,must:true});
  else if(name==='struck'){if(e.iced)return this.met(at,e,.5,1.1);if(e.dies)this.untell(e.id);this.met(at,e,.42,.9);S('wm-runs',{g:.35,r:1.1,gap:.1,most:2,far:10})}
  else if(name==='dies')this.untell(e.id);
  else if(name==='lands'||name==='body'||name==='wall'){if(name==='body'||v>1.2)this.say('runner-body',{at,g:name==='body'?.9:.4+.09*Math.min(8,v),r:.85,gap:.07,most:3,far:14,w:.12,must:true})}}
 calm(){}// nothing while they lie there: one does not know that they do
}
export const Sound=held('watchmen')?Borrowed:WatchmanSound;
