// How the Ford crabs sound (id fordcrab): sand that sucks, water that closes, a shell dragged over pebbles, and the two claws that meet: wood on wood. They have no voice. Never musical. EVERY RECORDING IN HERE IS BORROWED, until the sound engineer has real ones; what is wanted stands beside each line.
//   hear(name,{id,x,z,..})   what the place tells (ROAM.md: hears), and from the herd (roam-fordcrab.js): steps trembles bursts claps digs closes body draws
import {ShoreSound,hears} from './shore-snd.js';
export {hears};
export const LIST={
 'surf-hiss':2,     // wanted: THE WARNING OUT OF THE SAND: wet sand sucks and loosens under shallow water, .9 s, growing, 4
 'surf-part':5,     // wanted: a flat shell as broad as a door bursts up out of sand and a hand of water, 4; and the water that closes after it
 'hl-dry':7,        // wanted: a shell dragged over pebbles, short, 6 (it goes sideways on land)
 'club-horn':4,     // wanted: two thick claws that meet: wood on wood, dry, short, 6; and a blade on a thick small shell, 6
 'club-crack':1,    // wanted: a shell breaks, dull and wet, 3 (one dies)
 'club-air':3,      // wanted: two short claws swung in, 3
 'runner-wade':7,   // wanted: eight pointed feet running sideways through shallow water, 8
 'runner-body':3};  // wanted: a crab of sixty kilos thrown on its back in wet sand, 3
const MORE={fc_joint:['ringers/rope_creak_',12]/* wanted: THE WARNING OF BOTH CLAWS: the joints creak open, wet wood, .5 s, rising, 5 */,fc_fizz:['choir/drip_water_',20]/* wanted: froth and bubbles of one that lies in the sand, quiet, 6 */};
export class Sound extends ShoreSound{
 constructor(ear){super(ear,LIST,11);for(const [k,[f,n]] of Object.entries(MORE)){this.list[k]=n;for(let i=0;i<n;i++)fetch(new URL(`../snd/${f}${String(i+1).padStart(2,'0')}.mp3`,import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b)this.raw[k+i]=b}).catch(()=>{})}}
 hear(name,e={}){const at=e.x===undefined?null:[e.x,e.z],a=this.blow(e),S=(n,o)=>this.say(n,{at,far:10,w:.08,...o});
  if(name==='steps'){if(e.wet)S('runner-wade',{g:.26,r:1.45,gap:.07,most:3,far:8,vary:.1});else S('hl-dry',{g:.34,r:1.2,gap:.07,most:3,far:8,vary:.1})}
  else if(name==='draws'){if(a==='out')this.tell(e.id,'surf-hiss',{at,g:1.25,r:1.15,far:16,gap:0,most:2});else if(a)this.tell(e.id,'fc_joint',{at,g:2.0,r:.72,far:14,gap:0,most:3})}
  else if(name==='trembles')S('hl-dry',{g:.5,r:.8,gap:.12,most:2,far:10});
  else if(name==='bursts'){this.untell(e.id);S('surf-part',{g:1.35,r:1.15,gap:0,far:18,w:.12,must:true});S('club-horn',{g:.7,r:1.2,gap:0,far:14,must:true,wait:.05})}
  else if(name==='swipes'){if(a==='claws')S('club-air',{g:.9,r:1.35,gap:.03,most:3,far:14,must:true})}
  else if(name==='claps')S('club-horn',{g:1.15,r:1.5,gap:.03,most:3,far:16,must:true,vary:.06});
  else if(name==='digs')S('surf-hiss',{g:.6,r:1.35,gap:.25,most:2,far:12});
  else if(name==='closes')S('surf-part',{g:.4,r:1.5,gap:.1,most:2,far:10});
  else if(name==='struck'){if(e.iced)return this.met(at,e,.5,1.1);if(e.dies)this.untell(e.id);this.met(at,e,.45,1.1,'horn')}
  else if(name==='dies'){this.untell(e.id);if(!e.iced)S('club-crack',{g:1.0,r:1.15,gap:.05,far:16,must:true})}
  else if(name==='lands'||name==='body'||name==='wall')S('runner-body',{g:.8,r:1.05,gap:.08,most:2,far:14,must:true})}
 calm(beasts,dt){this.idle(beasts,dt,9,[1.2,3],L=>{const b=L[Math.random()*L.length|0];this.say('fc_fizz',{at:[b.x,b.z],g:.7,r:.85,far:7,gap:.2,most:2,vary:.2})})}
}
