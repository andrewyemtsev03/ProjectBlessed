// THE TOWN HEARD WITH NOBODY IN IT: what drips, simmers, creaks and flaps on its five arms, each where it stands. Cut from what the listener picked by tools/vista/sound/green/town.py; files and loop points: snd/place/town/sounds.json. What was wanted: design/GREEN-SOUNDS.md, "The town".
//   wild-snd.js makes it as soon as he comes near the town and lets it go when that is far behind; on the town's own page more-snd.js does. No other file knows of it
//   townSound(ear,{world,at:[x,z] the middle of the lift on the page,root: where its moving things hang})      .step(dt)      .dispose()
// Nothing here keeps a beat of its own. What swings is asked itself when it turns (the shutters, the door), a gull when it flies up; the lift's chains jerk by the clock that shakes them in the picture (gpu/town-stir.js: TAUT); all that hangs asks the wind for its own place, so a gust is heard going down a street. And most of the time there is nothing.
// Held by parts (unheard.js): see SETS.
import {ShorePlaceSound,ss} from './shore-place-snd.js';import {held} from './unheard.js';import {ARMS,on,RUNNELS} from '../gpu/town-bridge.js';import {EVERY} from '../gpu/town-stir.js';import {polar} from '../gpu/town-shapes.js';
const DIR=new URL('../snd/place/town/',import.meta.url),R=Math.random,rnd=(a,b)=>a+(b-a)*R(),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),db=x=>10**(x/20),hyp=Math.hypot;
export const SETS={'town-lift':/^chains$/,'town-water':/^(gutter|fall)_/,'town-work':/^(vat|pot|ember|ember_low|pitch|drip|bucket)$/,'town-wind':/^(cloth|cloth_big|creak|scale|chaff|net|door|shutter|shutter_big|shutter_odd)$/,'town-gulls':/^(gull|gull_odd|gull_low|wings)$/,'town-squeak':/^squeak$/};
const open=g=>!Object.entries(SETS).some(([n,r])=>r.test(g)&&held(n));
// LUFS as it leaves the page (the old town's rain lies at -40); ref: metres at which it begins to fall off, far: where nothing is left, gap: seconds between two
const ONCE={chains:{lufs:-26,ref:9,far:95,gap:5},cloth:{lufs:-33,ref:5,far:45,gap:.7},cloth_big:{lufs:-30,ref:6,far:55,gap:6},creak:{lufs:-39,ref:3.5,far:30,gap:1.5},scale:{lufs:-39,ref:3.5,far:28,gap:2},chaff:{lufs:-41,ref:4,far:28,gap:2},net:{lufs:-43,ref:3.5,far:24,gap:4},
 door:{lufs:-36,ref:3.5,far:32,gap:2.4},shutter:{lufs:-34,ref:4,far:42,gap:1.3},shutter_big:{lufs:-31,ref:5,far:55,gap:9},shutter_odd:{lufs:-37,ref:4,far:36,gap:30},ember:{lufs:-40,ref:2.5,far:18,gap:.12},pitch:{lufs:-39,ref:2.5,far:20,gap:1},drip:{lufs:-41,ref:3,far:22,gap:1},bucket:{lufs:-39,ref:3,far:24,gap:20},
 gull:{lufs:-39,ref:16,far:120,gap:12},gull_odd:{lufs:-41,ref:16,far:110,gap:60},gull_low:{lufs:-40,ref:16,far:110,gap:8},wings:{lufs:-32,ref:4,far:45,gap:.25},squeak:{lufs:-49,ref:3,far:16,gap:9}};
/* places: [arm, metres out, metres to the right of whoever looks outward, metres above the paving] */
const ARM=Object.fromEntries(ARMS.map(a=>[a.id,a])),spot=([id,t,s,y=1])=>{const p=on(ARM[id],t,s);return[p[0],p[2],y]},bearing=(b,r,y)=>[...polar(r,b),y];
// what runs on. ring: metres from the middle of the lift; it is heard from where it is nearest to him
const LOOPS=[{n:'gutter_in',ring:11.0,y:-.1,lufs:-42,ref:1.6,far:24},{n:'gutter_out',ring:19.2,y:-.1,lufs:-45,ref:1.6,far:24},
 /* under the gutters, and no two of the five at the same place of their recording, nor at its speed */...RUNNELS.map((b,i)=>({n:i%2?'fall_b':'fall_a',at:bearing(b,23.4,-2.5),lufs:-45,ref:5,far:42,cut:5200,rate:[1,.95,1.06,1.03,.93][i]})),
 {n:'vat',at:spot(['south',48.9,5.25,.8]),lufs:-40,ref:2.4,far:24},{n:'vat',at:spot(['south',74.4,5.25,.8]),lufs:-40,ref:2.4,far:24,rate:.94},{n:'pot',at:spot(['north',61,-4.35,.8]),lufs:-41,ref:2.2,far:20},{n:'ember_low',at:spot(['north',61,-4.35,.1]),lufs:-50,ref:2,far:13}];
/* what stirs: every so many seconds when a full gust stands on it, and in still air so many times slower (calm) */
const STIRS=[...[56.4,59.4,62.5].map(t=>({n:'cloth',at:spot(['south',t,8.4,3.2]),every:[2.2,6],calm:.07,big:'cloth_big'})),
 ...[['south',60.6,7.3,2],['shore',62.6,-7.3,2],['west',61.4,-7.3,2]].map(p=>({n:'creak',at:spot(p),every:[5,15],calm:.18,rate:[.84,1]})),
 {n:'scale',at:spot(['east',60.7,4.45,2]),every:[6,17],calm:.14,rate:[.88,1]},{n:'chaff',at:spot(['east',61.7,-.6,.8]),every:[7,16],calm:.10},
 ...[['shore',57.4,7.9,3.4],['shore',61.6,-7.9,3.4],['shore',59.3,4.45,1]].map(p=>({n:'net',at:spot(p),every:[11,28],calm:.05,rate:[.8,.95]})),
 {n:'ember',at:spot(['north',61,-4.35,.1]),every:[.5,5],calm:.75},{n:'pitch',at:spot(['west',51.75,-4.25,.5]),every:[2.6,8.5],calm:1,rate:[.82,.98]},{n:'drip',at:spot(['west',61.4,-7.35,.2]),every:[5,13],calm:1},{n:'bucket',at:spot(['shore',60,1.4,1.2]),every:[34,85],calm:.4},
 {n:'gull',low:true,every:[13,42],calm:1},
 ...[['south',45,5.4,3.5],['east',49.4,5.4,3.5],['north',55.4,-5.4,3.5],['shore',50.6,-5.4,3.5],['shore',66,5.4,3.5],['west',49.6,-5.4,3.5]].map(p=>({n:'squeak',at:spot(p),every:[22,60],calm:0,rate:[.8,.95]}))];
export class TownSound extends ShorePlaceSound{
 constructor(ear,{world,at=[0,0],root=null}){super(ear,{feet:false,calls:false,dir:DIR,once:ONCE,mix:()=>({}),files:()=>fetch(new URL('sounds.json',DIR)).then(r=>r.json()).then(L=>L.filter(l=>open(l.group)))});
  this.w=world;this.o=at;this.loops=LOOPS.filter(l=>open(l.n)).map(l=>({...l}));this.stirs=STIRS.filter(s=>open(s.n)).map(s=>({...s,due:rnd(0,s.every[1])}));this.turned=null;/* so that the loops run even if nothing else is let in */this.sets.none=[];
  /* what moves by itself is asked itself. They are built by js/town-life.js and known by their names */const own=new Map();root?.traverse(m=>{if(m.isMesh&&/^(loose shutter|door ajar|gull on the parapet)$/.test(m.name)&&!own.has(m.parent))own.set(m.parent,{G:m.parent,kind:m.name[0],side:m.name[0]==='d'?1:Math.sign(m.position.x)||1,top:0,still:0})});this.things=[...own.values()].filter(q=>open({l:'shutter',d:'door',g:'wings'}[q.kind]))}
 dispose(){super.dispose();for(const l of this.loops)this.stops(l)}
 wind(x,z){return cl(this.w.wind?.gust?.(x,z)??0)}
 far(at){return hyp(at[0]+this.o[0]-this.p.x,at[2],at[1]+this.o[1]-this.p.z)}
 put(n,at,o){return this.play(n,at[0]+this.o[0],at[1]+this.o[1],{y:at[2],...o})}
 stops(l){if(!l.src)return;try{l.src.stop()}catch{}for(const x of [l.src,l.lp,l.gain,l.side])x.disconnect();l.src=null}
 // one that stands somewhere and runs on
 runs(l,T){const q=this.beds[l.n],c=this.c;if(!q)return;const X=this.p.x-this.o[0],Z=this.p.z-this.o[1];let at=l.at;if(l.ring){const r=hyp(X,Z)||1;at=[X/r*l.ring,Z/r*l.ring,l.y]}const d=this.far(at),past=Math.max(0,d-l.ref),g=d>=l.far?0:db(l.lufs-q.lufs)*l.ref/(l.ref+past)*(1-ss(l.far*.6,l.far,d));
  if(!g){if(l.src){l.gain.gain.setTargetAtTime(0,c.currentTime,.25);if((l.off=(l.off||0)+T)>2)this.stops(l)}return}l.off=0;if(!q.buffer)return this.decode(q);
  if(!l.src){const s=l.src=c.createBufferSource(),[a,b]=q.loop;s.buffer=q.buffer;s.loop=true;s.loopStart=a;s.loopEnd=b;s.playbackRate.value=l.rate??1;l.lp=c.createBiquadFilter();l.lp.type='lowpass';l.lp.Q.value=.3;l.gain=c.createGain();l.gain.gain.value=0;l.side=c.createStereoPanner();s.connect(l.lp);l.lp.connect(l.gain);l.gain.connect(l.side);l.side.connect(this.out);s.start(0,a+R()*(b-a))}
  const now=c.currentTime,x=at[0]-X,z=at[1]-Z;l.gain.gain.setTargetAtTime(g,now,.3);l.lp.frequency.setTargetAtTime(Math.max(700,(l.cut??16000)*Math.exp(-past/18)),now,.3);l.side.pan.setTargetAtTime(cl((x*this.rx+z*this.rz)/(d+(l.ring?5:3)),-1,1)*.75,now,.3)}
 lives(A,{T}){for(const l of this.loops)this.runs(l,T);
  /* the lift: something below takes up the load. Three seconds later it is still again */if(this.sets.chains){const u=((this.w.t/EVERY+.62)%1)*EVERY;if(this.turned!==null&&u<this.turned-1)this.put('chains',[0,0,3],{rate:rnd(.95,1.02),vary:1});this.turned=u}
  for(const s of this.stirs){/* gulls call from below, somewhere off the Shore Arm */const at=s.low?s.at??=spot(['shore',rnd(50,72),(R()<.5?-1:1)*rnd(11,20),-rnd(6,11)]):s.at;if(this.far(at)>=(ONCE[s.n].far))continue;const g=this.wind(at[0]+this.o[0],at[1]+this.o[1]),k=ss(.12,.75,g);if((s.due-=T*(s.calm+(1-s.calm)*k))>0)continue;s.due=rnd(...s.every);
   if(s.low){const q=R();this.put(q<.56?'gull':q<.90?'gull_low':'gull_odd',at,{k:rnd(.45,1),rate:rnd(.93,1.05)});s.at=null;continue}
   this.put(s.big&&g>.72&&R()<.4?s.big:s.n,at,{k:s.calm>.7?rnd(.5,1):.32+.68*k*rnd(.6,1),rate:s.rate?rnd(...s.rate):1})}
  for(const q of this.things){const p=q.G.position,at=[p.x,p.z,q.kind==='g'?1.2:1.6];if(q.kind==='g'){/* from one moment to the next it is gone */const v=q.x===undefined?0:hyp(p.x-q.x,p.z-q.z)/T;q.x=p.x;q.z=p.z;if(v>1.6){if(q.still>.8)this.put('wings',at,{rate:rnd(.95,1.08)});q.still=0}else q.still+=T;continue}
   const y=q.G.rotation.y;if(q.y===undefined){q.y=y;continue}/* how fast it comes back to its wall */const v=(q.v||0)+((y-q.y)/T*q.side-(q.v||0))*.5;q.y=y;if(v>0){if(!(q.v>0)&&q.kind==='d'&&R()<.6)this.put('door',at,{k:rnd(.4,1),rate:rnd(.88,1)});q.top=Math.max(q.top,v)}
   else if(q.v>0){/* it has turned: a shutter has met the wall, as hard as it came */const k=ss(.10,.45,q.top);if(q.kind==='l'&&k>.15&&R()<.25+.45*k)this.put(k>.8&&R()<.3&&this.wind(p.x+this.o[0],p.z+this.o[1])>.5?'shutter_big':R()<.07?'shutter_odd':'shutter',at,{k:.25+.75*k,rate:rnd(.86,1.04)});else if(q.kind==='d'&&R()<.6)this.put('door',at,{k:rnd(.4,1)*(.5+.5*k),rate:rnd(.88,1)});q.top=0}q.v=v}}
}
export const townSound=(ear,o)=>Object.keys(SETS).every(held)?null:new TownSound(ear,o);
