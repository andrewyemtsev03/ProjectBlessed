// How the Bough apes sound (id ape): a low cough, palms on earth, on stone and on bark, leaves; and as the warning a hoot that rises. Never a laugh, never a tune. EVERY RECORDING IN HERE IS BORROWED, until the sound engineer has real ones; what is wanted stands beside each line.
//   hear(name,{id,x,z,..})   what the place tells (ROAM.md: hears), and from the herd (roam-ape.js): steps palms slaps climbs coughs bark leaves swings slams falls looses stone {hit} body draws
import {ShoreSound,hears,R} from './shore-snd.js';
export {hears};
export const LIST={
 'club-breath':2,   // wanted: THE WARNING: one short rough hoot of a lean ape that rises and breaks off as its arms reach the top, .5 s, 6 of them, each at another height; never in a row that could be a laugh
 'tyrant-grunt':2,  // wanted: a low cough of an ape, .2 to .3 s, deep in the chest, 8 of them, from one that has seen something and from one that jumps back; and a short hurt bark, 4
 'club-thud':3,     // wanted: two fists of a light animal into earth, and on stone; a stone as big as a head into earth, on stone, and into a body
 'club-air':3,      // wanted: long arms coming down through the air; the same with leaves, for the drop
 'club-scrape':3,   // wanted: fingers and soles on rough bark, quick, one hand after the other; the trunk of a tree fern shaken, its dry leaves
 'runner-body':3};  // wanted: a light ape that drops five metres onto hands and feet; and one that falls dead
const MORE={ap_palm:['court/step_slab_',12]/* wanted: open palms slapped on earth and on stone, hard, 12 */};
export class Sound extends ShoreSound{
 constructor(ear){super(ear,LIST,11);for(const [k,[f,n]] of Object.entries(MORE)){this.list[k]=n;for(let i=0;i<n;i++)fetch(new URL(`../snd/${f}${String(i+1).padStart(2,'0')}.mp3`,import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b)this.raw[k+i]=b}).catch(()=>{})}}
 hear(name,e={}){const at=e.x===undefined?null:[e.x,e.z],v=e.v||0,a=this.blow(e),S=(n,o)=>this.say(n,{at,far:10,w:.08,...o});
  if(name==='steps')S('ap_palm',{g:e.run?.38:.22,r:1.25,gap:.04,most:4,far:7,vary:.08});
  else if(name==='palms')S('ap_palm',{g:e.run?.55:.32,r:1.08,gap:.04,most:4,far:8,vary:.08});
  else if(name==='slaps')S('ap_palm',{g:1.5,r:1.32,gap:.05,most:3,far:14,vary:.07});
  else if(name==='climbs')S('club-scrape',{g:.55,r:1.9,gap:.06,most:3,far:12,vary:.1});
  else if(name==='coughs')S('tyrant-grunt',{g:.75,r:1.75,gap:.25,most:2,far:14,vary:.08});
  else if(name==='bark')S('tyrant-grunt',{g:1.0,r:2.0,gap:.1,most:2,far:18,must:true});
  else if(name==='leaves'){S('club-scrape',{g:.9,r:2.5,gap:0,far:18,must:true});S('club-scrape',{g:.7,r:2.2,gap:0,far:18,must:true,wait:.22})}
  else if(name==='draws'){if(a)this.tell(e.id,'club-breath',{at,g:1.1,r:a==='stone'?1.5:1.75,far:16,gap:0,most:3})}
  else if(name==='swings')S('club-air',{g:.9,r:1.25,gap:.03,most:3,far:14,must:true});
  else if(name==='slams')S('club-thud',{g:1.1,r:1.1,gap:.03,most:3,far:16,must:true});
  else if(name==='falls'){S('club-thud',{g:1.5,r:.9,gap:0,far:20,w:.12,must:true});S('runner-body',{g:.9,r:1.1,gap:0,far:16,must:true})}
  else if(name==='looses')S('club-air',{g:1.0,r:1.0,gap:0,far:16,must:true});
  else if(name==='stone'){if(e.hit)S('club-thud',{g:1.1,r:1.15,gap:0,far:16,must:true});else{S('club-thud',{g:.9,r:1.5,gap:0,far:16,must:true});S('ap_palm',{g:1.1,r:.8,gap:0,far:14,must:true,wait:.05})}}
  else if(name==='struck'){if(e.iced)return this.met(at,e,.5,1.1);if(e.dies)this.untell(e.id);this.met(at,e,.42,1);if(!e.dies)S('tyrant-grunt',{g:.8,r:2.1,gap:.15,most:2,far:13,must:true})}
  else if(name==='dies')this.untell(e.id);
  else if(name==='lands'||name==='body'||name==='wall'){if(name==='body'||v>1.2)this.say('runner-body',{at,g:name==='body'?.8:.4+.09*Math.min(8,v),r:1.1,gap:.07,most:3,far:13,w:.12,must:true})}}
 calm(beasts,dt){this.idle(beasts,dt,12,[5,11],L=>{const b=L[R()*L.length|0];if(b)this.hear('coughs',{x:b.x,z:b.z})})}
}
