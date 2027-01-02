// How the Glass wings sound (id glasswing): dry wings, paper and thin glass. No hum, no tone, no voice. Never musical. EVERY RECORDING IN HERE IS BORROWED, until the sound engineer has real ones; what is wanted stands beside each line.
//   hear(name,{id,x,z,..})   what the place tells (ROAM.md: hears), and from the flight (roam-glasswing.js): jumps beats darts breaks pane crawls draws struck dies lands
import {ShoreSound,hears} from './shore-snd.js';
export {hears};
export const LIST={
 'flyer-wind':2,    // wanted: gw-pass 4: a body as long as a man goes by at chest height, dry air torn, .3 s, no whistle
 'runner-body':3};  // wanted: gw-falls 3: a light long body comes down on a hand of water, .4 s
const MORE={
 gw_dry:['ribbon_flutter_',7],             // wanted: THE WARNING OF THE DART: gw-rattle 5: four stiff paper wings folded back and shaken faster and faster, 1.0 s, it climbs in pace and loudness and never in pitch; stops dead at the end
 gw_snap:['ribbon_snap_',8],               // wanted: gw-jump 8: the same wings take one hard stroke and the body is three metres on, .12 s; and gw-beat 12: one dry stroke, very quiet
 gw_shards:['glassworks/shard_scatter_',10],// wanted: gw-break 5: a dozen thin panes fall out of a dry frame: mica more than window glass, .8 s, light, no ring
 gw_drop:['glassworks/glass_drop_',14],    // wanted: gw-pane 6: one thin pane lands on shallow water: a tick, and a drop
 gw_slide:['glassworks/shard_slide_',9]};  // wanted: gw-crawl 6: an empty wing dragged through mud, dry wire
export class Sound extends ShoreSound{
 constructor(ear){super(ear,LIST,12);for(const [k,[f,n]] of Object.entries(MORE)){this.list[k]=n;for(let i=0;i<n;i++)fetch(new URL(`../snd/${f}${String(i+1).padStart(2,'0')}.mp3`,import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b)this.raw[k+i]=b}).catch(()=>{})}}
 hear(name,e={}){const at=e.x===undefined?null:[e.x,e.z],S=(n,o)=>this.say(n,{at,far:11,w:.06,...o});
  if(name==='beats')S('gw_snap',{w:0,g:.10,r:1.7,gap:.10,most:3,far:6,vary:.12});
  else if(name==='jumps')S('gw_snap',{w:0,g:.34,r:1.35,gap:.07,most:3,far:10,vary:.1});
  else if(name==='draws')this.tell(e.id,'gw_dry',{at,g:1.5,r:1.5,gap:0,far:18,most:3});
  else if(name==='darts'){this.untell(e.id);S('flyer-wind',{off:.12,g:1.1,r:1.5,gap:0,far:18,must:true});S('gw_snap',{w:0,g:.8,r:1.1,gap:0,far:16,must:true})}
  else if(name==='breaks'){this.untell(e.id);S('gw_shards',{w:0,g:.75,r:1.3,gap:.04,most:3,far:15,must:true})}
  else if(name==='pane')S('gw_drop',{w:0,g:.16,r:1.5,gap:.09,most:3,far:7,vary:.15});
  else if(name==='crawls')S('gw_slide',{g:.25,r:1.3,gap:.3,most:2,far:8,vary:.1});
  else if(name==='struck'){if(e.iced)return this.met(at,e,.5,1.2);this.untell(e.id);this.met(at,e,.35,1.3)}
  else if(name==='lands'||name==='wall')S('runner-body',{g:.45,r:1.35,gap:.08,most:2,far:13,must:true})}
 calm(){}
}
