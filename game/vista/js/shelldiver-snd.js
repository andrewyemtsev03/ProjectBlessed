// How the Shell divers sound (id shelldiver): water running out of a shell, its rim on stone, a breath taken before he goes under. No word, no shout. Never musical. EVERY RECORDING IN HERE IS BORROWED, until the sound engineer has real ones; what is wanted stands beside each line.
//   hear(name,{id,x,z,..})   what the place tells (ROAM.md: hears), and from the herd (roam-shelldiver.js): steps dives surfaces sets blocks breaks shard body draws
import {ShoreSound,hears} from './shore-snd.js';
export {hears};
export const LIST={
 'surf-part':5,     // wanted: a man comes up out of waist-deep water with a shell as large as a door, 4; and the quick version, water thrown off it, 3
 'surf-hiss':2,     // wanted: THE WARNING OF THE RISE: bubbles in a ring, .85 s, thicker and thicker, 4. And water running out of a big shell, 1 s, 5
 'club-breath':2,   // wanted: one deep breath through a mask, in, and he is gone under, 4
 'club-scrape':3,   // wanted: THE WARNING OF THE PUSH: the rim of a heavy shell set on sand and stone, and ground forward a hand's breadth, .7 s, 5
 'club-horn':4,     // wanted: steel on a thick shell, dull, no ring, 8
 'club-crack':1,    // wanted: a shell the size of a door breaks in three, 4; and one piece falling on sand, on stone, in water, 3 each
 'club-air':3,      // wanted: a short blade of shell swung over a rim, 4
 'club-thud':3,     // wanted: the shell runs into a man, 3
 'runner-wade':7,   // wanted: one man wading to the waist, slow and quick, 8
 'runner-body':3};  // wanted: a wet man falls, in sand and in water, 3
const MORE={sd_step:['court/step_slab_',12]/* wanted: wet bare feet on sand and stone, a little water with each, 10 */};
export class Sound extends ShoreSound{
 constructor(ear){super(ear,LIST,12);for(const [k,[f,n]] of Object.entries(MORE)){this.list[k]=n;for(let i=0;i<n;i++)fetch(new URL(`../snd/${f}${String(i+1).padStart(2,'0')}.mp3`,import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b)this.raw[k+i]=b}).catch(()=>{})}}
 hear(name,e={}){const at=e.x===undefined?null:[e.x,e.z],v=e.v||0,a=this.blow(e),S=(n,o)=>this.say(n,{at,far:11,w:.08,...o});
  if(name==='steps'){if(e.wet)S('runner-wade',{g:.42,r:.85,gap:.08,most:3,far:10,vary:.08});else S('sd_step',{g:.45,r:1.0,gap:.05,most:3,far:8,vary:.08})}
  else if(name==='dives'){S('club-breath',{g:.55,r:1.25,gap:.3,most:2,far:12});S('surf-part',{g:.45,r:1.2,gap:.1,most:2,far:12,wait:.12})}
  else if(name==='surfaces'){S('surf-part',{g:a==='rise'?1.3:.7,r:a==='rise'?.95:1.1,gap:0,far:18,must:true});S('surf-hiss',{g:.6,r:1.5,gap:.1,most:2,far:12,wait:.2})}
  else if(name==='draws'){if(a==='rise')this.tell(e.id,'surf-hiss',{at,g:1.3,r:1.25,far:17,gap:0,most:2});else if(a==='push')this.tell(e.id,'club-scrape',{at,g:1.2,r:.8,far:15,gap:0,most:2});else if(a)this.tell(e.id,'club-breath',{at,g:.7,r:1.6,far:12,gap:0,most:2})}
  else if(name==='sets')S('club-horn',{w:0,g:.5,r:.7,gap:.1,far:14,must:true});
  else if(name==='swipes'){if(a==='rim')S('club-air',{g:.9,r:1.5,gap:0,far:14,must:true});else if(a==='push')S('club-air',{g:1.0,r:.8,gap:0,far:14,must:true})}
  else if(name==='wounds'){if(a==='push')S('club-thud',{w:0,g:1.1,r:.9,gap:0,far:14,must:true})}
  else if(name==='blocks')S('club-horn',{w:0,g:1.15,r:.85,gap:.02,most:3,far:16,must:true,vary:.06});
  else if(name==='breaks'){this.untell(e.id);S('club-crack',{w:0,g:1.4,r:.8,gap:0,far:22,must:true});S('club-horn',{w:0,g:.9,r:.65,gap:0,far:18,must:true})}
  else if(name==='shard')S('club-horn',{w:0,g:.2+.08*Math.min(5,v),r:1.05,gap:.05,most:3,far:12,vary:.15});
  else if(name==='struck'){if(e.iced)return this.met(at,e,.5,1.1);if(e.dies)this.untell(e.id);this.met(at,e,.42,1)}
  else if(name==='dies')this.untell(e.id);
  else if(name==='lands'||name==='body'||name==='wall'){if(name==='body'||v>1.2)this.say('runner-body',{at,g:name==='body'?1.0:.4+.09*Math.min(8,v),r:.9,gap:.07,most:3,far:14,w:.12,must:true})}}
 calm(){}// nothing while they lie under water: that is the point of them
}
