// How the Haulers sound (id hauler): breath in step, the creak of the rope, cord on stone, one stamp. No word and no shout, also not in death. EVERY RECORDING IN HERE IS BORROWED, until the sound engineer has real ones; what is wanted stands beside each line.
//   hear(name,{id,x,z,..})   what the place tells (ROAM.md: hears), and from the body (roam-hauler.js): steps {run} breath {v} stamp tight drag cut coil body
import {ShoreSound,hears,R} from './shore-snd.js';
export {hears};
export const LIST={
 'club-breath':2,   // wanted: a man breathing out hard through a mask, no voice in it, 8 of them, for the run and for standing
 'club-thud':3,     // wanted: a shoulder into a body; and a bare heel stamped on stone by two at once
 'club-air':3,      // wanted: a heavy body that starts suddenly, cloth of dry leaves
 'club-scrape':3,   // wanted: cord dragged over stone, slowly and at a run
 'runner-body':3};  // wanted: a man who falls on stone, dry leaves under him
// the same, from elsewhere in snd/: [folder/name, how many]
const MORE={hl_creak:['ringers/rope_creak_',12]/* wanted: a thick plant rope that jumps tight under two men; and one that creaks with every step */,hl_step:['court/step_slab_',12]/* wanted: bare heavy feet on stone and on earth */,hl_snap:['court/cloth_snap_',8]/* wanted: a taut rope cut through */};
export class Sound extends ShoreSound{
 constructor(ear){super(ear,LIST,11);for(const [k,[f,n]] of Object.entries(MORE)){this.list[k]=n;for(let i=0;i<n;i++)fetch(new URL(`../snd/${f}${String(i+1).padStart(2,'0')}.mp3`,import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b)this.raw[k+i]=b}).catch(()=>{})}}
 hear(name,e={}){const at=e.x===undefined?null:[e.x,e.z],v=e.v||0,a=this.blow(e),S=(n,o)=>this.say(n,{at,far:10,w:.08,...o});
  if(name==='steps')S('hl_step',{g:e.run?1.0:.55,r:e.run?.84:.92,gap:.03,most:5,far:9,vary:.07});
  else if(name==='breath'){if(v>.3)S('club-breath',{g:.25+.45*v,r:1.55,gap:.12,most:3,far:8,vary:.06})}
  else if(name==='draws'){if(a==='shoulder')this.tell(e.id,'club-breath',{at,g:1.1,r:1.35,far:14,gap:0,most:3})}
  else if(name==='stamp')S('club-thud',{g:1.25,r:.82,gap:0,most:3,far:20,w:.14,must:true});
  else if(name==='tight')S('hl_creak',{g:2.0,r:.80,gap:0,far:20,must:true});
  else if(name==='creaks')S('hl_creak',{g:.7,r:.95+.15*R(),gap:.35,most:2,far:10});
  else if(name==='drag')S('club-scrape',{g:.30,r:1.5,gap:.5,most:2,far:7});
  else if(name==='cut'){S('hl_snap',{g:1.8,r:.72,gap:0,far:20,w:.14,must:true});S('hl_creak',{g:1.2,r:1.5,gap:0,far:16,must:true,wait:.03})}
  else if(name==='swipes'){if(a==='shoulder')S('club-air',{g:.9,r:.95,wait:.08,gap:0,must:true})}
  else if(name==='wounds')S('club-thud',{g:1.1,r:1.05,gap:0,far:14,must:true});
  else if(name==='struck'){if(e.iced)return this.met(at,e,.5,1.1);if(e.dies)this.untell(e.id);this.met(at,e,.42,1);if(!e.dies)S('club-breath',{g:.9,r:1.7,gap:.1,most:2,far:12,must:true})}
  else if(name==='dies')this.untell(e.id);
  else if(name==='lands'||name==='body'||name==='wall'){if(name==='body'||v>1.2)this.say('runner-body',{at,g:name==='body'?1.1:.4+.09*Math.min(8,v),r:.78,gap:.07,most:3,far:14,w:.12,must:true})}
  else if(name==='coil')S('club-scrape',{g:.16,r:2,gap:.6,most:2,far:6})}
 calm(beasts,dt){this.idle(beasts,dt,12,[1.5,4],L=>{const b=L[R()*L.length|0];if(b?.b?.tied)this.hear('creaks',{x:b.x,z:b.z})})}
}
