// THE TOWN HEARD WITH NOBODY IN IT: what drips, simmers, creaks and flaps on its five arms, each where it stands. Cut from what the listener picked by tools/vista/sound/green/town.py; files and loop points: snd/place/town/sounds.json. What was wanted: design/GREEN-SOUNDS.md, "The town".
//   wild-snd.js makes it as soon as he comes near the town and lets it go when that is far behind; on the town's own page more-snd.js does. No other file knows of it
//   townSound(ear,{world,at:[x,z] the middle of the lift on the page,root: where its moving things hang})      .step(dt)      .dispose()
// Nothing here keeps a beat of its own. What swings is asked itself when it turns (the shutters, the door), a gull when it flies up; the lift's chains jerk by the clock that shakes them in the picture (gpu/town-stir.js: TAUT); all that hangs asks the wind for its own place, so a gust is heard going down a street. And most of the time there is nothing.
// THE SMITHY and THE CRANE HOUSE on the square are in it as well (works, below): what the falls lift and what the load turns is asked when it turns, and the boards over the shaft sound under his boots.
// Held by parts (unheard.js): see SETS. A place outside the town is written the same way, as a book of its own: road-snd.js.
import {ShorePlaceSound,ss} from './shore-place-snd.js';import {held} from './unheard.js';import {ARMS,on,RUNNELS} from '../gpu/town-bridge.js';import {EVERY,BREATH} from '../gpu/town-stir.js';import {polar} from '../gpu/town-shapes.js';
const DIR=new URL('../snd/place/town/',import.meta.url),R=Math.random,rnd=(a,b)=>a+(b-a)*R(),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),db=x=>10**(x/20),hyp=Math.hypot;
export const SETS={'town-lift':/^chains$/,'town-water':/^(gutter|fall)_/,'town-work':/^(vat|pot|ember|ember_low|pitch|drip|bucket)$/,'town-wind':/^(cloth|cloth_big|creak|scale|chaff|net|door|shutter|shutter_big)$/,'town-gulls':/^(gull|gull_odd|wings)$/,
 'smithy':/^(bellows_in|bellows_out|coals|beam|quench|links)$/,'crane-house':/^(crane_falls|wheel|strain|shaft_drip|planks(_[ab])?)$/};
const open=g=>!Object.entries(SETS).some(([n,r])=>r.test(g)&&held(n));
// LUFS as it leaves the page (the old town's rain lies at -40); ref: metres at which it begins to fall off, far: where nothing is left, gap: seconds between two
const ONCE={chains:{lufs:-26,ref:9,far:95,gap:5},cloth:{lufs:-33,ref:5,far:45,gap:.7},cloth_big:{lufs:-30,ref:6,far:55,gap:6},creak:{lufs:-39,ref:3.5,far:30,gap:1.5},scale:{lufs:-39,ref:3.5,far:28,gap:2},chaff:{lufs:-41,ref:4,far:28,gap:2},net:{lufs:-43,ref:3.5,far:24,gap:4},
 door:{lufs:-36,ref:3.5,far:32,gap:2.4},shutter:{lufs:-34,ref:4,far:42,gap:1.3},shutter_big:{lufs:-31,ref:5,far:55,gap:9},ember:{lufs:-40,ref:2.5,far:18,gap:.12},pitch:{lufs:-39,ref:2.5,far:20,gap:1},drip:{lufs:-41,ref:3,far:22,gap:1},bucket:{lufs:-39,ref:3,far:24,gap:20},
 gull:{lufs:-39,ref:16,far:120,gap:12},gull_odd:{lufs:-41,ref:16,far:110,gap:60},wings:{lufs:-32,ref:4,far:45,gap:.25},
 bellows_in:{lufs:-42,ref:3,far:24,gap:9},bellows_out:{lufs:-41,ref:3,far:24,gap:9},coals:{lufs:-44,ref:2.5,far:18,gap:4},beam:{lufs:-41,ref:3.5,far:26,gap:6},quench:{lufs:-45,ref:2.5,far:18,gap:30},links:{lufs:-40,ref:3.5,far:28,gap:3},
 wheel:{lufs:-38,ref:4,far:34,gap:9},strain:{lufs:-42,ref:3,far:22,gap:6},shaft_drip:{lufs:-46,ref:2.5,far:15,gap:2}};
/* places: [arm, metres out, metres to the right of whoever looks outward, metres above the paving] */
const ARM=Object.fromEntries(ARMS.map(a=>[a.id,a])),spot=([id,t,s,y=1])=>{const p=on(ARM[id],t,s);return[p[0],p[2],y]},bearing=(b,r,y)=>[...polar(r,b),y];
/* in a hall on the square: its bearing, metres from the middle, metres to the right of whoever looks outward */const inside=(b,r,s,y)=>{const [dx,dz]=polar(1,b);return[dx*r-dz*s,dz*r+dx*s,y]};
// what runs on. ring: metres from the middle of the lift; it is heard from where it is nearest to him
const LOOPS=[{n:'gutter_in',ring:11.0,y:-.1,lufs:-47,ref:1.6,far:24},{n:'gutter_out',ring:19.2,y:-.1,lufs:-45,ref:1.6,far:24},
 /* under the gutters, and no two of the five at the same place of their recording, nor at its speed */...RUNNELS.map((b,i)=>({n:i%2?'fall_b':'fall_a',at:bearing(b,23.4,-2.5),lufs:-45,ref:5,far:42,cut:5200,rate:[1,.95,1.06,1.03,.93][i]})),
 {n:'vat',at:spot(['south',48.9,5.25,.8]),lufs:-44,ref:2.4,far:24},{n:'vat',at:spot(['south',74.4,5.25,.8]),lufs:-44,ref:2.4,far:24,rate:.94},{n:'pot',at:spot(['north',61,-4.35,.8]),lufs:-46,ref:2.2,far:20},{n:'ember_low',at:spot(['north',61,-4.35,.1]),lufs:-50,ref:2,far:13},
 /* the falls far below the Crane House, up through its shaft: only over the gap */{n:'crane_falls',at:inside(114,24.5,-.8,-1),lufs:-47,ref:1.8,far:11,cut:1900}];
/* what stirs: every so many seconds when a full gust stands on it, and in still air so many times slower (calm) */
const STIRS=[...[56.4,59.4,62.5].map(t=>({n:'cloth',at:spot(['south',t,8.4,3.2]),every:[2.2,6],calm:.07,big:'cloth_big'})),
 ...[['south',60.6,7.3,2],['shore',62.6,-7.3,2],['west',61.4,-7.3,2]].map(p=>({n:'creak',at:spot(p),every:[5,15],calm:.18,rate:[.84,1]})),
 {n:'scale',at:spot(['east',60.7,4.45,2]),every:[6,17],calm:.14,rate:[.88,1]},{n:'chaff',at:spot(['east',61.7,-.6,.8]),every:[7,16],calm:.10},
 ...[['shore',57.4,7.9,3.4],['shore',61.6,-7.9,3.4],['shore',59.3,4.45,1]].map(p=>({n:'net',at:spot(p),every:[11,28],calm:.05,rate:[.8,.95]})),
 {n:'ember',at:spot(['north',61,-4.35,.1]),every:[.5,5],calm:.75},{n:'pitch',at:spot(['west',51.75,-4.25,.5]),every:[2.6,8.5],calm:1,rate:[.82,.98]},{n:'drip',at:spot(['west',61.4,-7.35,.2]),every:[5,13],calm:1},{n:'bucket',at:spot(['shore',60,1.4,1.2]),every:[34,85],calm:.4},
 {n:'links',at:inside(330,23,-3.4,2.4),every:[9,24],calm:.06,rate:[.82,.98]},{n:'quench',at:inside(330,22.6,-3.4,.7),every:[45,130],calm:1},
 {n:'strain',at:inside(114,24.4,-.6,1.6),every:[15,42],calm:.8,rate:[.82,.97]},{n:'shaft_drip',at:inside(114,24.3,-.8,-1),every:[6,24],calm:1},
 {n:'gull',low:true,every:[13,42],calm:1}];
/* THE TWO WORKPLACES: what of them moves has its clock in gpu/town-works.js. The bellows go up and down every BREATH seconds, and that is not heard each time: a wheeze every 5.6 s would be all one remembers of the square. One breath in four or so, never two in a row */
const BAG=inside(330,25.2,-4.3,.9),FIRE=inside(330,25.2,-2.3,1),HAMMER=inside(330,25.2,-4.3,2.6),WHEEL=inside(114,24.9,1.6,2.6),turns=t=>.0552*Math.cos(t*.23)+.04575*Math.cos(t*.61+1)+.038*Math.cos(t*1.9);
function works(S){const t=S.w.t,u=((t/BREATH)%1+1)%1,w=S.u??u;S.u=u;
 if(S.sets.bellows_in){const up=u<w,down=w<.3&&u>=.3;if(up)S.heaves=!S.heaves&&R()<.36;if(up&&S.heaves)S.put('bellows_in',BAG,{k:rnd(.6,1),rate:rnd(.84,.94)});if(down&&S.heaves)S.put('bellows_out',BAG,{k:rnd(.6,1),rate:rnd(.84,.94)});
  /* the coals answer a little later, and sometimes by themselves */if(w<.37&&u>=.37&&(S.heaves||R()<.2))S.put('coals',FIRE,{k:S.heaves?1:rnd(.4,.7),rate:rnd(.88,1)});if((up||down)&&!S.heaves&&R()<.2)S.put('beam',HAMMER,{k:rnd(.5,1),rate:rnd(.84,.98)})}
 if(S.sets.wheel){/* it creeps back against its wedges: there it groans, and not every time */const v=turns(t)>0;if(S.v!==undefined&&v!==S.v&&R()<.55)S.put('wheel',WHEEL,{k:rnd(.55,1),rate:rnd(.86,1)});S.v=v}}
/* his boots on the beams of the Crane House (gpu/town-bridge.js: FLOORS) */
const floor=(x,z)=>{const [dx,dz]=polar(1,114),r=x*dx+z*dz,s=z*dx-x*dz;return r>21.4&&r<27.9&&Math.abs(s)<5.2?'planks':null};
const TOWN={dir:DIR,sets:SETS,once:ONCE,loops:LOOPS,stirs:STIRS,more:works,tread:floor};
export class TownSound extends ShorePlaceSound{
 constructor(ear,{world,at=[0,0],root=null,book=TOWN}){const open=g=>{for(const n in book.sets)if(book.sets[n].test(g))return!held(n);return book!==TOWN?false:true},once={...book.once};for(const g of book.grounds||['planks'])for(const f of 'ab')once[g+'_'+f]={lufs:-30,ref:4,far:30,gap:.05,...book.boots?.[g]};
  super(ear,{feet:false,calls:false,dir:book.dir,once,mix:()=>({}),files:()=>(book.files||(()=>fetch(new URL('sounds.json',book.dir)).then(r=>r.json())))().then(L=>L.filter(l=>open(l.group)))});this.book=book;
  this.w=world;this.o=at;this.loops=book.loops.filter(l=>open(l.n)).map(l=>({...l}));this.stirs=book.stirs.filter(s=>open(s.n)).map(s=>({...s,due:rnd(0,s.every[1])}));this.turned=null;/* so that the loops run even if nothing else is let in */this.sets.none=[];/* and made ready as soon as they are here: that empty set alone had already counted as all of them */this.ready.then(()=>{this.warm=false});
  /* what moves by itself is asked itself. They are built by js/town-life.js and known by their names */const own=new Map();root?.traverse(m=>{if(m.isMesh&&/^(loose shutter|door ajar|gull on the parapet)$/.test(m.name)&&!own.has(m.parent))own.set(m.parent,{G:m.parent,kind:m.name[0],side:m.name[0]==='d'?1:Math.sign(m.position.x)||1,top:0,still:0})});this.things=[...own.values()].filter(q=>open({l:'shutter',d:'door',g:'wings'}[q.kind]));
  /* HIS STEPS ON A GROUND OF THIS PLACE'S OWN take the place of those he would have had. tread: metres of the book in, a ground's name out (book.grounds), or nothing */if(book.tread&&ear.tell){const tell=ear.tell,L=this;this.untell=()=>{if(ear.tell===mine)ear.tell=tell};const mine=ear.tell=function(k,a,...o){if(k==='footstep'&&a?.pos&&!L.gone&&L.treads(a))return;return tell.call(this,k,a,...o)}}}
 treads(a){const q=a.pos,x=q[0]??q.x,y=q[1]??q.y??0,z=q[2]??q.z,run=a.gait?a.gait!=='walk':a.weight>1.1,g=this.p&&this.book.tread(x-this.o[0],z-this.o[1],y,a.surface,run,this);if(!g)return false;const s=this.play(g+((a.side??0)>0?'_a':'_b'),x,z,{k:run?1.06:.94,rate:run?1.04:1,vary:1});if(s)this.book.trod?.(this,g,x,z);return!!s}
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
  for(const s of this.stirs){if(s.only&&!s.only(this))continue;/* gulls call from below, somewhere off the Shore Arm */const at=s.low?s.at??=spot(['shore',rnd(50,72),(R()<.5?-1:1)*rnd(11,20),-rnd(6,11)]):s.find?null:s.at;if(at&&this.far(at)>=this.K[s.n].far)continue;const g=at?this.wind(at[0]+this.o[0],at[1]+this.o[1]):this.wind(this.p.x,this.p.z),k=ss(.12,.75,g);if((s.due-=T*(s.calm+(1-s.calm)*k))>0)continue;s.due=rnd(...s.every);
   if(s.low){this.put(R()<.86?'gull':'gull_odd',at,{k:rnd(.45,1),rate:rnd(.93,1.05)});s.at=null;continue}
   /* what is nowhere by itself is looked for round him as it comes: reeds, the water's edge. None there: again in a second */const where=at||s.find(this);if(!where){s.due=1;continue}
   this.put(s.big&&g>.72&&R()<.4?s.big:s.n,where,{k:s.calm>.7?rnd(.5,1):.32+.68*k*rnd(.6,1),rate:s.rate?rnd(...s.rate):1})}
  for(const q of this.things){const p=q.G.position,at=[p.x,p.z,q.kind==='g'?1.2:1.6];if(q.kind==='g'){/* from one moment to the next it is gone */const v=q.x===undefined?0:hyp(p.x-q.x,p.z-q.z)/T;q.x=p.x;q.z=p.z;if(v>1.6){if(q.still>.8)this.put('wings',at,{rate:rnd(.95,1.08)});q.still=0}else q.still+=T;continue}
   const y=q.G.rotation.y;if(q.y===undefined){q.y=y;continue}/* how fast it comes back to its wall */const v=(q.v||0)+((y-q.y)/T*q.side-(q.v||0))*.5;q.y=y;if(v>0){if(!(q.v>0)&&q.kind==='d'&&R()<.6)this.put('door',at,{k:rnd(.4,1),rate:rnd(.88,1)});q.top=Math.max(q.top,v)}
   else if(q.v>0){/* it has turned: a shutter has met the wall, as hard as it came */const k=ss(.10,.45,q.top);if(q.kind==='l'&&k>.15&&R()<.25+.45*k)this.put(k>.8&&R()<.3&&this.wind(p.x+this.o[0],p.z+this.o[1])>.5?'shutter_big':'shutter',at,{k:.25+.75*k,rate:rnd(.86,1.04)});else if(q.kind==='d'&&R()<.6)this.put('door',at,{k:rnd(.4,1)*(.5+.5*k),rate:rnd(.88,1)});q.top=0}q.v=v}
  this.book.more?.(this,T)}
}
export const townSound=(ear,o)=>Object.keys(SETS).every(held)?null:new TownSound(ear,o);
