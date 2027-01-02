// How the Palm thieves sound (id palmthief): dry tapping of many legs, a claw that closes, a shell that rocks on its back. THE TAPPING STOPS BEFORE A PINCH (roam-palmthief.js: still_): the silence is the warning. They have no voice. Never musical. EVERY RECORDING IN HERE IS BORROWED, until the sound engineer has real ones; what is wanted stands beside each line.
//   hear(name,{id,x,z,..})   what the place tells (ROAM.md: hears), and from the herd: steps taps claps rocks draws
import {ShoreSound,hears} from './shore-snd.js';
export {hears};
export const LIST={
 'hl-dry':7,        // wanted: THE TAPPING: ten hard pointed feet running over sand and stone, one burst .2 s, dry, 10. And the same foot knocking ONCE, hard, on sand, 4 (three of them warn of the run)
 'runner-wade':7,   // wanted: the same feet in a finger of water, 6
 'club-horn':4,     // wanted: a claw that snaps shut: small, hard, dry, 6; a shell that rocks on a stone, one knock, 6; a blade on a round hard shell, 6
 'club-crack':1,    // wanted: a round shell cracks, hollow, 3 (one dies)
 'club-air':3,      // wanted: one claw swung, 3
 'runner-body':3};  // wanted: a round shell of thirty kilos falls on its back in sand, 3
const MORE={pt_joint:['ringers/rope_creak_',12]/* wanted: a large claw creaks open in the silence, .5 s, 5 */};
export class Sound extends ShoreSound{
 constructor(ear){super(ear,LIST,12);for(const [k,[f,n]] of Object.entries(MORE)){this.list[k]=n;for(let i=0;i<n;i++)fetch(new URL(`../snd/${f}${String(i+1).padStart(2,'0')}.mp3`,import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b)this.raw[k+i]=b}).catch(()=>{})}}
 hear(name,e={}){const at=e.x===undefined?null:[e.x,e.z],a=this.blow(e),S=(n,o)=>this.say(n,{at,far:12,w:.08,...o});
  if(name==='steps'){if(e.wet)S('runner-wade',{g:.22,r:1.6,gap:.06,most:3,far:8,vary:.1});else S('hl-dry',{w:0,g:.38,r:1.65,gap:.045,most:4,far:11,vary:.14})}
  else if(name==='taps')S('hl-dry',{w:0,g:1.25,r:1.05,gap:.05,most:3,far:16,must:true});
  else if(name==='draws'){if(a==='pinch')this.tell(e.id,'pt_joint',{at,g:1.9,r:.9,far:14,gap:0,most:3})}
  else if(name==='swipes'){if(a==='pinch')S('club-air',{g:.7,r:1.5,gap:.03,most:3,far:12,must:true})}
  else if(name==='claps'){this.untell(e.id);S('club-horn',{w:0,g:.95,r:1.9,gap:.03,most:3,far:14,must:true,vary:.08})}
  else if(name==='rocks')S('club-horn',{w:0,g:.34,r:1.15,gap:.08,most:3,far:10,vary:.15});
  else if(name==='struck'){if(e.iced)return this.met(at,e,.4,1.25);if(e.dies)this.untell(e.id);this.met(at,e,.35,1.3,'horn')}
  else if(name==='dies'){this.untell(e.id);if(!e.iced)S('club-crack',{w:0,g:.8,r:1.35,gap:.05,far:16,must:true})}
  else if(name==='lands'||name==='body'||name==='wall')S('runner-body',{g:.55,r:1.3,gap:.08,most:2,far:14,must:true})}
 calm(beasts,dt){this.idle(beasts,dt,12,[.9,2.2],L=>{const b=L[Math.random()*L.length|0];this.say('hl-dry',{w:0,at:[b.x,b.z],g:.3,r:1.8,far:8,gap:.15,most:2,vary:.2})})}
}
