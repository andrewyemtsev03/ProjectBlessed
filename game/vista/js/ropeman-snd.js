// How the Rope men sound (id ropeman): air cut by a cord, stone on stone, the hook dragging. No word, no shout, no breath to be heard but the effort. EVERY RECORDING IN HERE IS BORROWED, until the sound engineer has real ones; what is wanted stands beside each line.
//   hear(name,{id,x,z,..})   what the place tells (ROAM.md: hears), and from the body (roam-ropeman.js): steps {run} round {rate} looses stone {hit} drag throws hooked hauls shoves coil body
import {ShoreSound,hears,R} from './shore-snd.js';
export {hears};
export const LIST={
 'club-air':3,      // wanted: a weighted cord cutting the air, one turn of it, slow and quick, 6 of each; and the same let go
 'club-breath':2,   // wanted: one short hard breath out through a mask, no voice in it
 'club-thud':3,     // wanted: a fist-sized stone into a body; two flat hands against a chest
 'club-scrape':3,   // wanted: a stone hook dragged over stone slowly, 1 s, and jerked back over it with its rope
 'runner-body':3};  // wanted: a lean man who falls on stone, hooks and cord under him
const MORE={rm_step:['court/step_slab_',12]/* wanted: bare light feet on stone and on earth, going backward */,rm_snap:['court/cloth_snap_',8]/* wanted: a cord that runs out to its end and jumps tight */,rm_creak:['ringers/rope_creak_',12]/* wanted: a thin plant cord under the pull of a man */};
export class Sound extends ShoreSound{
 constructor(ear){super(ear,LIST,11);for(const [k,[f,n]] of Object.entries(MORE)){this.list[k]=n;for(let i=0;i<n;i++)fetch(new URL(`../snd/${f}${String(i+1).padStart(2,'0')}.mp3`,import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b)this.raw[k+i]=b}).catch(()=>{})}}
 hear(name,e={}){const at=e.x===undefined?null:[e.x,e.z],v=e.v||0,a=this.blow(e),S=(n,o)=>this.say(n,{at,far:10,w:.08,...o});
  if(name==='steps')S('rm_step',{g:.45,r:1.12,gap:.04,most:3,far:8,vary:.08});
  else if(name==='round')S('club-air',{g:.16+.20*Math.min(1,Math.max(0,(e.rate-1.2)/1.8)),r:1.25+.22*e.rate,gap:.05,most:3,far:9,vary:.05});
  else if(name==='draws'){if(a!=='sling')this.tell(e.id,'club-breath',{at,g:.8,r:1.6,far:12,gap:0,most:3})}
  else if(name==='looses'){S('club-air',{g:1.0,r:1.55,gap:0,far:16,must:true});S('club-breath',{g:.5,r:1.9,gap:0,most:2})}
  else if(name==='stone'){if(e.hit)S('club-thud',{g:.9,r:1.35,gap:0,far:14,must:true});else{S('rm_step',{g:1.5,r:1.7,gap:0,far:14,must:true});S('club-scrape',{g:.3,r:2.3,gap:0,far:9,wait:.03})}}
  else if(name==='drag')S('club-scrape',{g:.95,r:.80,gap:.25,most:2,far:14,must:true});
  else if(name==='throws'){S('club-air',{g:1.2,r:1.0,gap:0,far:18,must:true});S('rm_snap',{g:.9,r:.95,gap:0,far:15,must:true,wait:.22})}
  else if(name==='hooked'){S('club-thud',{g:1.0,r:1.15,gap:0,far:14,must:true});S('rm_creak',{g:1.4,r:1.2,gap:0,far:14,must:true})}
  else if(name==='hauls')S('club-scrape',{g:.45,r:1.25,gap:.3,most:2,far:10});
  else if(name==='shoves')S('club-thud',{g:.8,r:1.1,gap:0,far:12,must:true});
  else if(name==='struck'){if(e.iced)return this.met(at,e,.5,1.1);if(e.dies)this.untell(e.id);this.met(at,e,.42,1);if(!e.dies)S('club-breath',{g:.9,r:1.8,gap:.1,most:2,far:12,must:true})}
  else if(name==='dies')this.untell(e.id);
  else if(name==='lands'||name==='body'||name==='wall'){if(name==='body'||v>1.2)this.say('runner-body',{at,g:name==='body'?1.0:.4+.09*Math.min(8,v),r:.90,gap:.07,most:3,far:14,w:.12,must:true})}
  else if(name==='coil')S('club-scrape',{g:.14,r:2.1,gap:.6,most:2,far:6})}
 calm(){}// nothing of their own while they idle: the cords tell of themselves (roam-ropeman.js)
}
