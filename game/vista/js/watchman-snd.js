// How the Drowned watchmen sound (id watchman): wet cloth, water out of a sleeve, a hook over stone. No voice. Never musical. EVERY RECORDING IN HERE IS BORROWED, until the sound engineer has real ones; what is wanted stands beside each line.
//   hear(name,{id,x,z,..})   what the place tells (ROAM.md: hears), and from the herd (roam-watchman.js): digs steps knock sinks body draws
import {ShoreSound,hears} from './shore-snd.js';
export {hears};
export const LIST={
 'surf-part':5,     // wanted: A MAN IN A SOAKED COAT GETS UP OUT OF SHALLOW WATER, 1.7 s: the water runs off him and out of his sleeves, 5
 'surf-hiss':2,     // wanted: water running out of cloth on water, thinner and thinner, 2 s, 4
 'club-scrape':3,   // wanted: THE WARNING OF THE THRUST: an iron spike drawn over wet stone, .7 s, 4
 'club-air':3,      // wanted: a pole of 2.5 m swung round, heavy and slow, 4; and the quick one of the thrust, 3
 'club-thud':3,     // wanted: iron and wood meet a man in a coat, 3
 'runner-wade':7,   // wanted: one man wading over his ankles in a long wet coat, 8
 'runner-body':3};  // wanted: a soaked body falls into a hand of water, 4
const MORE={wm_step:['court/step_slab_',12]/* wanted: the butt of a wooden pole set down on stone under water, one dull knock, no ring, 6; and wet bare feet on stone, 8 */};
export class Sound extends ShoreSound{
 constructor(ear){super(ear,LIST,12);for(const [k,[f,n]] of Object.entries(MORE)){this.list[k]=n;for(let i=0;i<n;i++)fetch(new URL(`../snd/${f}${String(i+1).padStart(2,'0')}.mp3`,import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b)this.raw[k+i]=b}).catch(()=>{})}}
 hear(name,e={}){const at=e.x===undefined?null:[e.x,e.z],v=e.v||0,a=this.blow(e),S=(n,o)=>this.say(n,{at,far:11,w:.08,...o});
  if(name==='steps'){if(e.wet)S('runner-wade',{g:.34,r:.75,gap:.10,most:3,far:9,vary:.08});else S('wm_step',{g:.36,r:.9,gap:.07,most:3,far:8,vary:.08})}
  else if(name==='digs'){S('surf-part',{g:.75,r:.85,gap:.1,most:4,far:14,must:true});S('surf-hiss',{g:.45,r:1.3,gap:.2,most:3,far:12,wait:.5})}
  else if(name==='sinks')S('surf-part',{g:.4,r:.7,gap:.2,most:2,far:12,wait:.9});
  else if(name==='knock'){S('wm_step',{w:0,g:1.1,r:.62,gap:.05,most:3,far:16,must:true,vary:.03});S('club-thud',{w:0,g:.28,r:1.5,gap:.05,most:2,far:12,vary:.03})}
  else if(name==='draws'){if(a==='thrust')this.tell(e.id,'club-scrape',{at,g:.8,r:1.15,far:13,gap:0,most:2});else if(a)this.tell(e.id,'surf-hiss',{at,g:.8,r:1.6,far:13,gap:0,most:2})}
  else if(name==='swipes')S('club-air',{g:a==='hook'?1.0:.8,r:a==='hook'?.95:1.35,gap:0,far:14,must:true});
  else if(name==='wounds')S('club-thud',{w:0,g:.9,r:1.0,gap:0,far:14,must:true});
  else if(name==='struck'){if(e.iced)return this.met(at,e,.5,1.1);if(e.dies)this.untell(e.id);this.met(at,e,.42,.9);S('surf-part',{g:.3,r:1.5,gap:.1,most:2,far:10})}
  else if(name==='dies')this.untell(e.id);
  else if(name==='lands'||name==='body'||name==='wall'){if(name==='body'||v>1.2)this.say('runner-body',{at,g:name==='body'?.9:.4+.09*Math.min(8,v),r:.85,gap:.07,most:3,far:14,w:.12,must:true})}}
 calm(){}// nothing while they lie there: one does not know that they do
}
