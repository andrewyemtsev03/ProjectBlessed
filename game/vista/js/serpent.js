// The two-headed serpent of the burning field: forty-seven metres of her, a head at each end and no tail. The ice head is end 0, the fire head end 1; between them she freezes, steams and burns.
// Only her body, her two necks and her temper live here, no rules of the fight: nobody is hurt in this file, it says what hits where and when. No sound and no particles either: she tells where they belong.
//   const s = await createSerpent({assets});  s.enter(world);  s.sleep();  every frame: s.update(dt, {hero: {x, y, z}})
//   s.play('wake')   s.play('bite', {head: 'ice'})   s.play('loop')   s.move({mode: 'chase'})   -> play() returns how long it takes, in seconds, or 0 when she cannot just now
// How she bends is js/serpent-spine.js, her armour js/serpent-body.js, how she looks gpu/foes/serpent-gl.js. Metres, seconds, radians; y up; an angle of 0 looks along +Z.
/* WHAT A RENDERER NEEDS, as plain numbers, new every frame:
   s.heads.ice, s.heads.fire   {pos: middle of the skull, mouth, snout, dir: where it looks, eyes: [two places], fangs: [two places], jaw 0 shut .. 1 as wide as it goes, eye 0..1 how bright, throat 0..1 what wells up in it,
                 breath: {on, k 0..1, origin, dir, reach, half}: the cone of fog or flame while it breathes, low: metres of the chin over the ground, act, t, open: it lies there and can be hit}
   s.body        Float32Array, four numbers for each of s.count points from the ice snout to the fire snout: x, y, z, radius. s.speed[i]: how fast that point goes over the ground (m/s): dust, steam, sparks and rasping scales
                 A point's place along her is k = i / (s.count - 1): 0..~.4 is ice, ~.4...6 steams, ~.6..1 burns
   s.press       what she lies on just now, for wheat: list of {x, z, r, dx, dz: the way she goes there, k}. serpent-field.js lays the wheat flat with it and leaves her lane
   s.anger 0..1, s.breathing (sinks and swells, -1..1), s.shiver 0..1 (how much the ground trembles)
   s.lamps       two lamps in the Vista's own form, one in each mouth and eye; put them into place.lights before the World is made
   WHAT A FIGHT NEEDS
   s.state       'sleep' 'wake' 'fight' 'home' 'die' 'dead';  s.heads.x.act  what that head does;  s.act  what the body does ('' 'sweep' 'loop' 'swap' 'open')
   s.onEvent(e => )   e = {name, head: 'ice'|'fire'|undefined, t, ...where}; the names stand in MOVES and in tools/vista/serpent/README.md
   s.hides(eye)       0..1: she stands between the eye and the hero, open her there
   s.blocks(x, z, p)  her hide is a wall, but never a cage: may who stands at p step to x, z?   s.shove(p, dt)  pushes him aside when she slides into him
   s.spent            out of breath from guarding the hole: she hangs her heads and crawls, for some four seconds
   s.ringed(p)        her body lies closed round p. She never keeps that up: after PACE.mercy seconds she springs open by herself (event 'uncoils')
   s.near(x, z)       {d: metres from her hide (negative: inside), s, k, part: 'body'|'ice'|'fire', x, z, nx, nz, y}: what his weapon meets
   s.hits             what is dangerous in this very moment: list of {kind, head, x, z, x2, z2, r, dir: [x, z]}: capsules on the ground, each lives as long as it can hurt. Ask every step, hurt once per `id` */
import {EYE} from './serpent-body.js';import {FACE,NAMES,STATES,OWN,jerks,rest,toward} from './serpent-face.js';
import {Rod,BACK,SOLID,REAR,KS,FREE} from './serpent-neck.js';import {Mass,MIDDLE} from './serpent-mass.js';import {Life,soft,heavy} from './serpent-life.js';import {Gaze} from './serpent-gaze.js';import {Way,Neck,Spine,Flesh,five,HEAD,NECK,BELLY,LONG,JOINTS,LINK,ROWS,SEAT,ROOT,STEP,GIRTH,SIT,girth,cl,ss,mix,wrap,TAU} from './serpent-spine.js';
const R0=Math.random,ROW={},TQ=new Float64Array((JOINTS+1)*3),EL=['ice','fire'],R=Math.random,V=()=>({x:0,y:0,z:0}),out=t=>1-(1-t)**3,E=(t,name)=>({t,name});
/* THE MOVES of a head: how long each part takes, and what is told when. All times count from play(). bite, slam and breath want {head}, else the nearer one takes it */
export const MOVES={
 threat:{T:1.55,events:[E(0,'rears'),E(.42,'hisses')]},
 /* still: the held breath at the end of the wind-up. From there on it goes where he stood then */bite:{wind:1.00,still:.18,go:.10,lie:1.85,rise:1.15,T:4.10,reach:15,events:[E(0,'bite_winds'),E(1.00,'bite_goes'),E(1.10,'bite_hits'),E(1.14,'head_lies'),E(2.95,'head_rises')]},
 breath:{wind:.95,hold:3.3,rest:.75,T:5.0,reach:11,half:.24,arc:1.75,events:[E(0,'breath_winds'),E(.95,'breath_on'),E(4.25,'breath_off')]},
 slam:{wind:.92,hang:.16,go:.25,lie:1.25,rise:.8,T:3.38,events:[E(0,'slam_winds'),E(1.08,'slam_goes'),E(1.33,'slam_hits'),E(1.36,'head_lies'),E(2.58,'head_rises')]},
 hurt:{T:.62,events:[E(0,'recoils')]},
 stun:{T:3.6,fall:.55,rise:.9,events:[E(0,'stunned'),E(.55,'head_falls'),E(.6,'head_lies'),E(2.7,'head_rises')]}};
// of the body, and of both together
export const BODY={sweep:{wind:.85,go:.95,after:.55,T:2.35,turn:2.05,back:.80,/* how much later each metre further out begins, and how long it takes to come round */lag:.024,pass:.62,events:[E(0,'sweep_winds'),E(.85,'sweep_goes'),E(1.8,'sweep_ends')]},loop:{wind:.55,shut:3.1,hold:.65,open:1.15,T:4.9,r:[4.7,3.0],events:[E(0,'loop_winds'),E(.55,'loop_goes')]},swap:{T:2.6},open:{T:1.15,events:[E(0,'uncoils')]}};
export const WAKE={T:8.9,events:[E(0,'tremble'),E(1.7,'ice_head_up'),E(2.9,'ice_eyes_open'),E(3.9,'fire_head_up'),E(4.35,'fire_eyes_open'),E(5.5,'both_see'),E(6.35,'scream'),E(8.1,'scream_ends'),E(8.15,'moving')]};
const SETTLED=1.80;
export const DEATH={T:SETTLED,events:[E(SETTLED,'dead')]};
/* HOW EACH HEAD GOES. land: when its weight is to come down, seconds of hers after the last blow. That blow holds the picture for .16 s, and in die_fire* the throat gives way for a second before the weight: 1.15 s. The burnt one chokes, and its fire goes out in its throat; the pale one goes rigid, and its jaws lock.
   heave: one that lay there already retches once more: not the skull, that stays down, but the neck behind it, so many metres */
const GOES=[{land:.86,heave:.40},{land:.99,heave:.95}],BREATH=2.8/* and so long the last air goes out of her when she is dead */;
export const PACE={slither:3.2,chase:6.4,circle:4.6,rush:12.5,home:4.8,push:7.5,brake:7,turn:.30,wave:11.5,swing:.50,surge:8.2,mercy:1.8,leash:[26,46]};
/* how she hems him in: she goes round the ring of fire, between him and the wheat. r: how far from the middle, further when he stands near the edge himself. She is 47 m long and the way round is 68: what is left open lies between her two heads and travels with her.
   When he makes for it the nearer head comes to shut it, at PACE.surge; but so long a thing has to brake before it can go the other way (turn), and that is his chance. And it takes her breath: every second of running, every second he races her along the ring and every time she throws herself round costs some of it. When it is gone she sags, pants and crawls until she has got enough back; while she is on guard hardly any comes back ('tires', 'recovers', s.spent): nobody guards a hole for ever */
export const HEM={r:[10.8,15],off:3.2,turn:2.3,pace:5.2,run:.24,round:.32,race:.11,back:.15,on:.02,again:.55,slow:1.3};
/* where she sleeps: a little more than one turn round the post, the ice head outside, the fire head within. Both lie on the side he comes from, nose past nose; ice will rise on his left, fire on his right */
export const LAIR={x:0,z:-.3,r:[7.35,5.2],turn:7.4,from:.05};
/* poses of a neck: pitch in radians from where it leaves the ground to the skull */
const POSE={low:[0,0,0,0,0],asleep:[0,0,0,.01,-.02],creep:[.16,.34,.24,-.06,-.22],up:[.42,1.18,1.30,.42,-.16],high:[.62,1.46,1.55,.72,-.18],back:[.60,1.58,1.90,.66,-.36],spent:[.26,.62,.34,-.42,-.66],scream:[.70,1.46,1.52,1.02,.52],drawn:[.55,1.55,1.78,.40,-.75],coil:[.35,.95,.70,-.05,-.30],rear:[.55,1.62,1.92,.62,-.30],thrust:[.30,1.02,.92,.12,-.10],hammer:[.25,1.15,2.00,1.15,.22],limp:[.22,.20,-.12,-.05,0]};
/* the two eyes of either skull: middle, and its own three directions (toward the snout, up, out) */
const FRAME=EL.map(n=>EYE[n].map(([m,d])=>{const l=Math.hypot(...d),u=d.map(v=>v/l),q=[-u[0]*u[1],1-u[1]*u[1],-u[2]*u[1]],r=Math.hypot(...q),b=q.map(v=>v/r);let a=[b[1]*u[2]-b[2]*u[1],b[2]*u[0]-b[0]*u[2],b[0]*u[1]-b[1]*u[0]];if(a[2]<0)a=a.map(v=>-v);return{c:m,a,b,n:u}}));
// how much of the turn towards somebody each part of the neck takes
const TURN=[0,.20,.55,.88,1];

export async function createSerpent({assets}={},o={}){const {Skin,FILE}=await import('../gpu/foes/serpent-gl.js');const url=new URL('../'+FILE,import.meta.url).href;let g;if(assets?.once)g=await assets.once('gserpent',()=>assets.g.loadAsync(url).then(g=>assets.fit(g)));else{const {GLTFLoader}=await import('../lib/addons/loaders/GLTFLoader.js');g=await new GLTFLoader().loadAsync(url)}return new Serpent(new Skin(g),o)}

const NONE={x:0,z:0},ASK=[1e6,1e6,1e6,1e6,1e6];
export class Serpent{
 constructor(skin,o={}){this.skin=skin;this.root=skin?.root;this.o=o;this.way=new Way();this.necks=[new Neck(0),new Neck(1)];this.spine=new Spine();this.flesh=new Flesh();this.count=ROWS;this.body=this.spine.mid;this.speed=new Float32Array(ROWS);this.L=[];this.t=0;this.lair={...LAIR,...(o.lair||{})};this.ground=(x,z)=>0;this.solids=[];this.waves=[];this.hits=[];this.press=[];
  this.heads=EL.map((name,e)=>({name,e,act:'idle',t:0,a:0,p:0,o:{},pos:V(),mouth:V(),snout:V(),dir:V(),eyes:[V(),V()],fangs:[V(),V()],jaw:0,eye:1,throat:0,tongue:0,low:0,open:false,lid:[.9,.6],squint:0,gaze:[[0,0],[0,0]],look:[0,0],held:0,dart:[0,0],blink:2+R()*4,slit:.5,rattle:0,flick:R()*3,beat:R()*9,seed:e*2.1,to:{jaw:0,eye:1,throat:0,lid:0,rattle:0},breath:{on:false,k:0,origin:V(),dir:V(),reach:MOVES.breath.reach,half:MOVES.breath.half}}));for(const h of this.heads){h.rod=new Rod(h.e);h.want={clench:0,skew:0,wide:.42};h.clench=h.skew=h.pouch=h.guard=h.rear=h.sag=h.duck=h.gives=h.crouch=h.sway=h.licks=h.lifts=0;h.wink=0}this.rods=this.heads.map(h=>h.rod);this.mass=new Mass();this.heads.ice=this.heads[0];this.heads.fire=this.heads[1];
  const lamp=(name,color,power,range)=>({name:'serpent '+name,kind:'steady',on:skin?new skin.root.constructor():null,each:1,pos:[0,-90,0],color,power,radius:.16,range,shadow:false,air:false,up:0});this.lamps=[lamp('ice',[.55,.72,.86],0,1),lamp('fire',[1,.34,.07],0,1)];
  this.hero={x:0,y:0,z:9};this.run={x:0,z:0};this.closed=0;this.puff=1;this.spent=false;this.anger=0;this.breathing=0;this.shiver=0;this.heat=1;this.front=[-2,LONG+2,1,0];this.act='';this.bt=0;this.v=0;this.drive={mode:'still'};this.reset()}
 onEvent(f){this.L.push(f);return()=>{this.L=this.L.filter(q=>q!==f)}}
 tell(name,h,o){const e={name,t:this.t,...(h?{head:h.name,x:h.mouth.x,y:h.mouth.y,z:h.mouth.z}:{}),...o};if(name==='struck')this.feels(o);for(const f of this.L)f(e)}
 /* a blow has met her at k (0 ice, 1 fire, between them her body): that head jerks round to who did it, and her other one looks what is the matter. It takes nobody's place away: a head that hangs stays where it hangs */
 feels({k=.5,power=1}={}){for(const h of this.heads){if(h.act!=='idle'||!h.know)continue;const own=h.e?k>.8:k<.2;h.know.start=Math.max(h.know.start,own?1:.7);if(this.t<(h.sore||0))continue;h.sore=this.t+(own?1.1:2.4);const L=h.life;if(own)L.cue('sting',{k:this.spent?0:Math.min(1,power)});else if(!L.act&&!this.spent)L.cue(h.e?'hiss':'stare',{k:.5})}}

 /* ---- being there ---- */
 enter(w){this.w=w;w.serpent=this;/* the field dresses her by itself: breath, mist, steam (gpu/place-field.js) */const far=this.far=heights(w),walk=w.ground;/* as it was before anybody widened it */this.ground=this.o.ground||((x,z)=>{const y=walk(x,z);return y==null||y<-50?far(x,z):y});this.solids=(w.place.solids||[]).filter(s=>s.length===3);this.skin?.enter(w);/* the World keeps copies of the lamps it was given: those burn */this.lamps=this.lamps.map(l=>w.lamps.find(q=>q.on&&q.on===l.on)||l);this.reset()}
 // coiled in her lair, or another way
 coil(o={}){const {x,z,r,turn,from}={...this.lair,...o},L=[];let a=0;const n=700,k=LONG/(turn*(r[0]+r[1])/2);for(let i=0;i<=n;i++){a=i/n*turn*1.16-turn*.05;const q=mix(r[0],r[1],a/turn)*k,f=from-a;/* not a circle: nobody lies like a drawn line */const w=1+.035*Math.sin(a*2.3+1)+.02*Math.sin(a*5.1);L.push([x+Math.sin(f)*q*w*1.02,z+Math.cos(f)*q*w])}return L}
 reset(){this.air_=0;this.down=null;this.bristle=this.shiver=0;this.way.lie(this.coil());this.state='sleep';this.act='';this.bt=0;this.v=0;this.drive={mode:'still'};this.front=[-2,LONG+2,1,0];this.heat=.35;this.anger=0;this.waves.length=0;this.flesh.still();this.gone=this.way.gone;this.go_=0;this.sets=[];this.hits.length=0;this.dead=0;this.closed=this.rung=0;this.puff=1;this.spent=false;this.was=null;this.run.x=this.run.z=0;for(const h of this.heads){Object.assign(h,{act:'asleep',t:0,a:0,jaw:0,eye:0,throat:0,tongue:0,open:false});h.breath.on=false;h.breath.k=0;h.rod.on=false;h.dying=null;h.fell=false;h.buck=null;h.due=null;h.loose=false;h.B=null;h.off=null;h.gY=h.dY=undefined;
  // Rebuild the idle pose on encounter reset. Old stance targets and the two
  // stages of the avoidance filters can otherwise swing the snout into him.
  h.life=new Life(h.e);h.know=new Gaze(h.e);
  h.shy=h.way=undefined;
  h.crouch=h.bow=h.aside=h.duck=h.duck_=h.gives=h.gives_=0;
  const N=this.necks[h.e];N.base=this.way.out(h.e);N.w=3;N.z1=1;this.trail(h,N,POSE.asleep);N.set()}this.fresh=true;for(let i=0;i<30;i++)this.way.pile(.1);this.update(0);this.fresh=true}
 sleep(){this.reset()}
 /* lies awake somewhere: along these points [x, z], from where the ice neck leaves the ground to where the fire neck does. One smooth line is laid through them, the necks go straight on from its ends */
 lie(pts){this.reset();const L=[],n=pts.length,q=(i,k)=>pts[Math.max(0,Math.min(n-1,i))][k],end=(a,b,m)=>{const l=Math.hypot(a[0]-b[0],a[1]-b[1])||1;return[a[0]+(a[0]-b[0])/l*m,a[1]+(a[1]-b[1])/l*m]};for(let i=0;i<n-1;i++)for(let j=0;j<16;j++){const t=j/16;L.push([0,1].map(k=>{const a=q(i-1,k),b=q(i,k),c=q(i+1,k),d=q(i+2,k);return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)}))}L.push(pts[n-1]);L.unshift(end(L[0],L[2],ROOT[0]));L.push(end(L.at(-1),L.at(-3),24));this.way.lie(L);for(let i=0;i<30;i++)this.way.pile(.1);for(const h of this.heads){const N=this.necks[h.e];N.base=this.way.out(h.e);this.trail(h,N,POSE.asleep);N.set()}this.fresh=true;this.update(0);this.ready();this.fresh=true;for(let i=0;i<150;i++)this.update(1/50)}
 // stands ready to fight at once, without the waking
 ready(){this.state='fight';this.anger=1;this.heat=1;for(const h of this.heads){h.act='idle';h.eye=1;h.t=0}}

 /* ---- what she can be told ---- */
 pick(o){return o.head===undefined?null:typeof o.head==='object'?o.head:this.heads[o.head]||this.heads[EL.indexOf(o.head)]}
 dist(h,p=this.hero){const N=this.necks[h.e];return Math.hypot(p.x-N.x[0],p.z-N.z[0])}
 // the head that is nearer to him, and free
 nearer(p=this.hero){const L=this.heads.filter(h=>this.free(h));return L.sort((a,b)=>this.dist(a,p)-this.dist(b,p))[0]}
 free(h){return h.act==='idle'||h.act==='threat'||h.act==='hurt'}
 play(n,o={}){if(n==='sleep'){this.reset();return 0}if(this.state==='die'||this.state==='dead')return 0;
  if(n==='wake'){if(this.state!=='sleep')this.reset();this.state='wake';this.bt=0;for(const h of this.heads){h.act='wake';h.t=0}return WAKE.T}
  if(n==='die'){const flung=this.act==='sweep';this.drop(true);this.sets.length=0;this.state='die';this.spent=false;this.waves.length=0;this.shiver=0;this.warm=this.heat;
   for(const h of this.heads){this.lose(h,o.head&&h.name!==o.head,flung);h.act='die';h.t=0;h.open=false;h.breath.on=false;h.breath.k=0}return DEATH.T}
  if(this.state==='sleep'||this.state==='wake')return 0;
  if(n==='twin'){const [a,b]=this.heads;if(!this.free(a)||!this.free(b))return 0;this.begin(a,'bite',{...o,wait:0});this.begin(b,'bite',{...o,wait:.16});this.tell('twin_winds');return MOVES.bite.T+.16}
  if(BODY[n]){if(this.act)return 0;/* he has been in there long enough: first she lets go */if(this.closed>PACE.mercy&&n!=='open')return 0;if(this.heads.some(h=>h.act==='stun'))return 0;const e=o.head!==undefined?this.pick(o).e:n==='sweep'?this.sweeper():n==='loop'?(this.dist(this.heads[0])<this.dist(this.heads[1])?0:1):this.way.lead;if(n==='open'){this.uncoil();return BODY.open.T}for(const h of this.heads)this.lies(h);if(n!=='open')this.way.led=false;this.act=n;this.bt=0;this.B={e,o,p:{...(o.to||this.hero)}};if(n==='loop')this.loopFrom(e);if(n==='sweep')this.sweepFrom(e);return BODY[n].T}
  const h=this.pick(o)||this.nearer();if(!h||!MOVES[n])return 0;if(n==='stun'||n==='hurt'?h.act==='stun'||h.act==='die'||n==='hurt'&&!this.free(h):!this.free(h))return 0;this.begin(h,n,o);return MOVES[n].T}
 begin(h,n,o={}){this.lies(h);h.B=null;h.act=n;h.t=-(o.wait||0);h.o={...o};h.open=false;h.hit=false;h.breath.on=false;h.id=(this.ids=(this.ids||0)+1)}
 /* how she goes over the ground. mode: 'still' | 'go' {to, pace} | 'chase' (after the hero) | 'circle' {r, side} (round him) | 'hem' {at, r} (round the ring of fire, between him and the way out) | 'home' (back to her lair, where she coils and sleeps). lead: which end goes before */
 move(o){if(this.state!=='fight'&&this.state!=='home')return;this.state=o.mode==='home'?'home':'fight';this.drive={...o};if(o.lead!==undefined)this.drive.lead=this.pick({head:o.lead}).e;if(o.mode==='home')this.drive.laid=null}

 /* ---- one moment ---- */
 update(dt,o={}){if(o.hero)this.hero=o.hero;dt=Math.min(dt,.05);this.dt=dt;this.t+=dt;if(this.state==='dead')return this.expires(dt);if(dt>0){const h=this.hero,q=this.was??={x:h.x,z:h.z},k=1-Math.exp(-dt*7),V=this.run,x=(h.x-q.x)/dt,z=(h.z-q.z)/dt,far=Math.hypot(x,z)>14;V.x+=((far?0:x)-V.x)*k;V.z+=((far?0:z)-V.z)*k;q.x=h.x;q.z=h.z;this.closed=!this.down&&(this.state==='fight'||this.state==='home')&&this.act!=='loop'&&this.act!=='open'?Math.max(0,this.closed+((this.rung=this.ringed()||this.pinched()?.5:Math.max(0,(this.rung||0)-dt))>0/* a gap that opens for a moment and closes again is none */?dt:-dt*(this.near(h.x,h.z).d<.6?.04:.4))):0;/* a neck that sways aside for a moment is no way out */if(this.closed>PACE.mercy&&this.act==='')this.uncoil();/* her breath */this.puff=cl(this.puff+dt*(this.drive.mode==='hem'&&this.act===''&&this.v>HEM.pace+.6?-HEM.run:this.drive.mode==='hem'&&!this.spent?Math.hypot(h.x-this.lair.x,h.z-this.lair.z)>7&&Math.hypot(V.x,V.z)>3?-HEM.race:HEM.on:HEM.back));if(this.spent?this.puff>HEM.again||this.state!=='fight':this.state==='fight'&&this.puff<.03){this.spent=!this.spent;this.tell(this.spent?'tires':'recovers',this.heads[this.way.lead])}}const w=this.way,S=this.state;this.bt+=dt;this.shiver=Math.max(0,this.shiver-dt*2.2);if(dt>0)this.hits.length=0;
  // Replacing the entire trail lays a new body. Its old momentum and
  // over/under contacts belong to the discarded trail.
  if(this.trailPoints!==w.P){
   this.trailPoints=w.P;
   if(!this.fresh)for(const h of this.heads){
    const R=h.rod,N=this.necks[h.e],a=N.base=w.out(h.e),p=w.at(w.root(h.e));
    h.loose=R.on=false;N.yaw.fill(a);N.up.fill(0);
    // A dead end has no muscles to bring it to the new root.
    if(h.act!=='asleep')continue;
    Object.assign(R.D,{x:Math.sin(a),y:0,z:Math.cos(a)});
    for(let j=BACK-REAR-2;j<=KS;j++){
     const i=j*3,d=(j-BACK)*LINK;
     R.x[i]=p.x+Math.sin(a)*d;R.x[i+2]=p.z+Math.cos(a)*d;
     R.x[i+1]=this.ground(R.x[i],R.x[i+2])+.78;
    }
   }
   this.fresh=true
  }
  if(S==='wake')this.waking(dt);
  if(this.act)this[this.act](dt);else if(!this.down&&(S==='fight'||S==='home'))this.crawl(dt);if(dt>0)w.pile(dt);
  // breath and temper
  const asleep=S==='sleep',life=S==='die'?1-ss(0,DEATH.T,this.bt):1,pace=asleep?.55:1.5+this.anger*.9+(this.spent?3.2:0);this.lung=(this.lung||0)+dt*pace*life;this.breathing=life*Math.sin(this.lung)*(asleep?1:.7);const want=S==='fight'?1:S==='wake'?ss(.5,6.5,this.bt):asleep?0:S==='home'?.35:0;this.anger+=(want-this.anger)*(1-Math.exp(-dt*1.6));if(S==='die')this.heat=this.warm*life;else{const q=asleep?.38+.16*this.breathing:mix(.6,1.05,this.anger)+.16*this.breathing;this.heat+=(q-this.heat)*(1-Math.exp(-dt*2.5))}
  for(const q of this.waves)q.t+=dt;this.waves=this.waves.filter(q=>q.t<q.T);
  this.work(dt);
  const thick=this.thick=s=>{const k=Math.min(s-SEAT[0],SEAT[1]-s);/* in a waking serpent each end breathes for itself: one sees it in her flanks behind the neck; and where she pushes herself off, her sides are hard */const h=this.heads[s<LONG/2?0:1],br=h.rod.on?.085*(h.life.vol-.42)*ss(2.5,7,k)*ss(21,11,k)+.018*Math.sin(this.lung):(asleep?.030:.014)*Math.sin(this.lung-Math.abs(s-LONG/2)*.10)*ss(1,6,k);const scale=1+life*br+.022*ss(.4,3,this.v)*Math.sin((w.lead?-1:1)*s*1.05+w.laid*1.05)*ss(4,9,k)+.05*this.bump(s)-.62*this.flesh.tense(s);
   // Brace through the fall. Breathing may expand the loaded neck but should
   // not pull the hide inside its resting girth as it displaces someone.
   if(h.act!=='slam'||k>=NECK||scale>=1)return scale;
   const m=MOVES.slam,go=m.wind+m.hang,land=go+m.go;
   return mix(scale,1,ss(m.wind,go,h.t)*ss(land+m.hang,land,h.t)*ss(NECK,NECK-1,k))
  };for(const h of this.heads)this.head(h,dt);this.weigh(dt);
  const j=this.jitter=this.shiver,t=this.t,ang=this.anger,br=this.breathing;this.spine.build(w,this.necks,{rods:this.rods,flesh:this.flesh,ground:this.ground,floor:(x,z,e,d)=>this.floor(x,z,e,d),
   thick,stand:s=>.035*ang+.09*this.flare(s)+.02*Math.max(0,br),lift:s=>.12*this.bump(s,false),shake:s=>{const a=j*.035;return[Math.sin(t*47+s*.9)*a,(.5+.5*Math.sin(t*39+s*1.1))*a*1.3,Math.sin(t*31+s*.7)*a*.5]}});
  if(this.heads.some(h=>h.dying))this.soften();
  const still=S==='die'&&this.bt>=DEATH.T;if(still){this.state='dead';for(const h of this.heads)h.eye=h.throat=h.rattle=h.breath.k=0}this.after(dt);
  for(const h of this.heads)if(h.dying)this.contact(h);
  if(still){this.speed.fill(0);for(const p of this.press)p.dx=p.dz=0;this.tell('dead')}}
 /* what her muscles do along her (js/serpent-spine.js, Flesh). Going, she holds on to the ground in one place after the other: there she is short and thick and hardly moves, between them she is drawn long; the places stay on the ground and she goes through them.
    Lying, a part of her sets itself anew every few seconds, and that runs on through her. Before a blow all behind the neck draws together toward it and braces; getting up she does so again, and it is hard work */
 work(dt){const w=this.way,F=this.flesh,t=this.t,live=this.state==='fight'||this.state==='home',go=ss(.25,2.6,this.v),dir=w.lead?-1:1;const v=dt>0?((w.gone||0)-(this.gone||0))/dt:0;this.gone=w.gone||0;if(!(dt>0)||this.fresh&&!live){this.go_=0;return}const push=cl((v-(this.go_||0))/dt,-16,16);this.go_=v;this.push=(this.push||0)+(push-(this.push||0))*(1-Math.exp(-dt*22));
  const L=this.sets;if(live){this.set_=(this.set_??1)-dt*(1-.7*go);if(this.set_<0){const e=R()<.5?0:1;L.push({s:mix(8,LONG-8,R()),t:0,g:e?1:-1,k:(R()<.7?-1:.8)*mix(.07,.13,R()),v:mix(2.2,5.5,R()),T:mix(1.8,3.4,R())});this.set_=mix(.7,2.6,R())}}for(const q of L)q.t+=dt;if(L.length&&L[0].t>=L[0].T)L.shift();
  const B=this.heads.map(h=>{const b=h.act==='bite'&&h.B,M=MOVES.bite,x=h.t;if(!b)return null;const wind=x<M.wind?ss(M.wind*.10,M.wind-M.still,x):0,u=x-M.wind-M.go,up=ss(M.lie,M.lie+.25,u)*(1-ss(M.lie+.55*M.rise,M.lie+M.rise,u));return{c:-.17*wind-.12*up+.05*(x>=M.wind&&u<0?1:0),near:mix(5,7.5,wind),far:mix(24,30,wind)}}),env=s=>{const k=Math.min(s-SEAT[0],SEAT[1]-s);return ss(2.5,9,k)};
  F.step(dt,this.push,s=>{const x=dir*s+w.laid;let k=go*.115*Math.sin(x*1.05+.7*Math.sin(x*.31+1))*env(s);if(live)k+=(1-go)*.020*(Math.sin(s*.42-t*.9)+.6*Math.sin(s*.71+t*.53+2))*env(s);for(const q of L){const d=(s-q.s-q.g*q.v*q.t)/2.2;k+=q.k*Math.exp(-d*d)*Math.sin(Math.PI*cl(q.t/q.T))*env(s)}for(let e=0;e<2;e++){const b=B[e];if(b&&b.c){const d=e?SEAT[1]-s:s-SEAT[0];k+=b.c*ss(b.near-3,b.near+2,d)*ss(b.far,b.far-9,d)}}return k},live?2.4:3.2)}
 // a blow runs through her: how much of it is at s just now
 wave(s,o={}){this.waves.push({s,t:0,T:1.6,v:17,k:1,...o})}
 bump(s,all=true){let k=0;for(const q of this.waves){if(q.slow&&!all)continue;/* slow: something she swallows, it only swells */const d=Math.abs(s-q.s)-q.v*q.t;k+=q.k*Math.exp(-d*d*(q.slow?1.6:.42))*(1-q.t/q.T)}return k}
 flare(s){let k=this.bristle||0;for(const h of this.heads){const d=h.e?LONG-s:s,a=h.flare||0;k=Math.max(k,a*(1-ss(6,17,d)))}return cl(k+this.bump(s,false)*.6)}
 // how high it is there for a neck: the ground, or her own body if it lies in the way
 floor(x,z,e,d,bare=false){let y=this.ground(x,z);if(bare)return y;const P=this.way.P,r=this.way.root(e),a=GIRTH*2.15,own=this.heads[e].loose||this.heads[e].act==='bite'?BACK*LINK/STEP+3:7;/* what has been laid into a loop does not lie on the way any more */for(let i=1;i<P.length-1;i+=3){const p=P[i],dx=p.x-x,dz=p.z-z,q=dx*dx+dz*dz;if(q<a*a&&Math.abs(i-r)>own){const u=this.way,in_=i>u.u-1&&i<u.root(1)+1;if(!in_)continue;y=Math.max(y,this.ground(p.x,p.z)+p.l+GIRTH*1.80*ss(0,.62,1-Math.sqrt(q)/a))}}return y}

 /* ---- the necks ---- */
 // The slam turns about the same pivot while winding up and coming down.
 // Other heads look from the skull.
 // where a head should look: [turn against the way its neck leaves the ground, pitch]
 aim(h,p,most=2.35,pivot=null){const N=this.necks[h.e],n=JOINTS,x=pivot?.x??N.x[n],z=pivot?.z??N.z[n],far=Math.hypot(p.x-x,p.z-z);let a=wrap(Math.atan2(p.x-x,p.z-z)-N.base);/* close under its chin it does not spin */if(!pivot&&far<1.2)a=wrap(Math.atan2(p.x-N.x[0],p.z-N.z[0])-N.base);/* behind her: it stays on the side it is on */if(Math.abs(a)>2.7&&Math.sign(a)!==Math.sign(h.a||a))a=-Math.sign(a)*2.7;/* and it never whips about faster than so heavy a thing can */a=cl(a,-most,most);h.a+=cl(a-h.a,-this.dt*5.2,this.dt*5.2);h.p=Math.atan2((p.y||0)+1.1-N.y[n],Math.max(1.5,far-1));return h}
 // sets the angles a neck wants. up: pitch, five places from root to skull; a: turn of the skull; o: sway, how it shares the turn
 want(N,up,a,o={}){if(o.ask){/* only asked, nothing is posed: what has the fight laid over it? */o.ask.forcedRear=o.tilt===0&&up[0]>.5&&up[1]<Math.PI;o.ask.bow=cl(1-up[0]/ASK[0]);o.ask.aside=a;return}const n=JOINTS,t=this.t,sw=o.sway||0,q=o.seed||0,S=o.turn||TURN;for(let i=0;i<=n;i++){const u=i/n;N.ty[i]=N.base+a*five(S,u)+sw*Math.sin(t*.95+q-u*2.4)*.34*u*(1-.35*u);N.tu[i]=five(up,u)+sw*(Math.sin(t*.71+q*1.7-u*1.6)*.10*u+this.breathing*.02)+(o.tilt||0)*ss(.55,1,u)}}
 // lies along the way she came: the end that is not leading, and everybody asleep
 trail(h,N,up,raise=1){const w=this.way,e=h.e,g=e?1:-1,r=w.root(e),n=JOINTS;let last=N.base;for(let i=0;i<=n;i++){const u=r+g*i*LINK/STEP,has=u>1.2&&u<w.P.length-2.2,a=has?w.yaw(u)+(e?0:Math.PI):null;last=a===null?last:last+wrap(a-last);N.ty[i]=last;N.tu[i]=five(up,i/n)*raise}}
 // a neck that goes before leans into the bend she is going round
 lean(N,k){const c=this.way.k[N.e]*k;for(let i=1;i<=JOINTS;i++)N.ty[i]+=cl(c*i*LINK,-2.4,2.4)}
 ease(h,k,v,dt,q=9){h[k]+=(v-h[k])*(1-Math.exp(-dt*q))}

 head(h,dt){const N=this.necks[h.e],w=this.way,e=h.e;const M=MOVES[h.act],t0=h.t;h.t+=dt;const t=h.t,lead=this.way.lead===e,to=h.to;to.jaw=.04;to.eye=1;to.throat=0;to.pouch=0;to.tongue=0;to.lid=.14;to.rattle=0;h.fl=0;let slope=0,wq=6,z1=1,qj=9;h.want.skew=h.want.clench=0;h.want.wide=.42;h.focus=null;
  if(M&&!h.dying&&(t0>=0||t>=0))for(const v of M.events)if(v.t<=t&&(v.t>t0||t0<=0&&v.t===0&&t>0&&!h.told)){if(v.t===0)h.told=true;this.beat(h,v.name)}if(M&&t>=M.T){h.act='idle';h.t=0;h.told=false;h.open=false}
  const moving=this.v>.6,far=this.dist(h)>19,A=h.act;
  // Easing a loaded turn unwinds its neighbours under the raised necks.
  if(!h.loose&&!this.act&&dt>0&&!this.limp(h)&&(h.act!=='bite'||h.t>MOVES.bite.wind+MOVES.bite.go+MOVES.bite.lie)&&this.state==='fight'&&!w.P.some(p=>p.l>GIRTH))w.ease(e,BACK*LINK+2,.36,1-Math.exp(-dt*(.7+.25*this.v)));
  // A planned hold supplies a pose for the entire neck, including the way
  // down and up. Keep driving its joints through the mass solver. Only an
  // unsupported head (Stomp, death, or a point grip) falls limp.
  const guided=A==='stun'&&h.o?.lie?.P;
  if(!guided)h.drawn=h.fromGrip=null;
  // Only a fully prescribed upright pose replaces the ASK angles.
  // A partial camera duck still has the large ASK values in it.
  // A forced rear may outlast the threat animation. Respect it until
  // the imposed pose ends, without returning to the hunting posture.
  h.forcedRear=false;
  if((A==='idle'||A==='threat')&&this.want!==Serpent.prototype.want)this.want(N,ASK,0,{ask:h});
  const rear=A==='idle'&&h.forcedRear;
  const living=!guided&&!rear&&this.lives(h),slack=!guided&&!living&&this.limp(h),whips=!living&&!slack&&this.whips(h);if(!living&&h.rod.on){this.lies(h);h.rod.on=false}if(!slack&&h.fell){h.buck=null;h.fell=false;this.lies(h);h.tall=.4}
  if(living)qj=this.alive(h,dt);
  else if(slack){this.slack(h,dt);this.N_(h,w.out(e))}
  else if(whips)qj=this.whip(h,dt);
  else if(A==='asleep'){this.trail(h,N,POSE.asleep);wq=2;to.eye=0;to.lid=1;to.jaw=.02+.02*Math.max(0,this.breathing)}
  else if(A==='wake'){const q=this.scene(h,N,dt);wq=q.w;z1=q.z||1;qj=q.qj||qj;to.lid=to.eye<.5?1:.22;to.rattle=h.fl>.8?.9:0}
  else if(A==='idle'){this.aim(h,this.hero);const back=moving&&!lead;
   if(this.act==='sweep'&&this.B.e===e){const q=this.bt,W=BODY.sweep.wind;/* gathers itself, head up and looking at him over its own back; then all of it comes down and goes round */this.trail(h,N,q<W*.86?POSE.coil:POSE.low);if(q<W*.86)for(let i=6;i<=JOINTS;i++)N.ty[i]+=cl(wrap(N.base+h.a-N.ty[i]),-1.5,1.5)*ss(5,JOINTS,i);const c=this.B.lag||0;for(let i=0;i<=JOINTS;i++){N.ty[i]+=c*(i/JOINTS)**1.5}wq=q<W*.86?6:13;to.jaw=q<W?.5:.25}
   else if(this.spent&&!this.act){/* out of breath: both heads hang and pant */this.want(N,POSE.spent.map((v,i)=>v+(i>2?.09:.02)*this.breathing),h.a*.55,{sway:.6,seed:h.seed});wq=2.6;to.jaw=.42+.16*this.breathing;to.eye=.62;h.fl=0}
   else if(moving&&lead){/* the chase: low, forward, head level like a thrown spear */const near=ss(18,8,this.dist(h));this.want(N,POSE.creep.map((v,i)=>mix(v,POSE.up[i]*.55,near*.55)),h.a*mix(.35,.8,near),{sway:.35,seed:h.seed,tilt:cl(h.p+.1,-.5,.3)*.4});/* the body snakes, the head stays on him */this.lean(N,.40*(1-near*.8));wq=7;to.jaw=.10+.30*near;h.fl=.35}
   else if(back&&(far||this.v>5.4)){this.trail(h,N,POSE.creep,.55);wq=6;to.jaw=.08}
   else if(this.state==='home'){this.trail(h,N,POSE.creep,.6);wq=4;to.eye=.7}
   else{const near=ss(4,9,this.dist(h));this.want(N,POSE.up.map((v,i)=>mix(POSE.back[i],v,near)),h.a,{sway:1,seed:h.seed,tilt:cl(h.p+.58,-.35,.6)*.6});wq=5.2;to.jaw=.10+.06*this.breathing;h.fl=.12}
   /* the tongue */h.flick-=dt;if(h.flick<0){h.flick=1.1+R()*2.6}if(h.flick<.62&&this.state==='fight')to.tongue=1;if(to.tongue)to.jaw=Math.max(to.jaw,.20)}
  else if(rear){this.aim(h,this.hero);this.want(N,POSE.up,h.a);wq=7}
  else if(A==='threat'){this.aim(h,this.hero);const u=t/M.T;/* up and back like a drawn bow, then the open mouth is thrust at him and stays there, shaking */const go=t>.42&&u<.84;this.want(N,t<.42?POSE.rear:go?POSE.thrust:POSE.up,h.a,{sway:go?0:.4,seed:h.seed,tilt:go?cl(h.p+.12,-.5,.3)*.5:0});if(go)for(let i=5;i<=JOINTS;i++){N.ty[i]+=Math.sin(t*41+i*.8)*.020*(i/JOINTS);N.tu[i]+=Math.sin(t*35+i)*.014}wq=t<.42?8.5:t<.7?15:6;qj=14;to.jaw=t<.36?.12:u<.84?1:.25;to.tongue=t>.4&&u<.8?1:0;to.throat=.35;h.fl=ss(0,.35,t)*(1-ss(.8,1,u));to.rattle=h.fl;to.lid=.34}
  else if(A==='breath'){const p=this.hero,H=M.hold;this.aim(h,p);const u=t-M.wind;if(u<0){this.want(N,POSE.back,h.a*.94,{tilt:.35,seed:h.seed});wq=8;to.rattle=.6*ss(.1,.6,t);to.lid=.30;to.jaw=.12+.88*ss(.32,.81,t);to.throat=ss(.04,.72,t);to.pouch=.92*ss(.14,.8,t);h.fl=ss(.2,.8,t);h.side=h.o.side||(R()<.5?-1:1);h.mid=h.a;h.pit=h.p}
   else if(u<H){/* it sweeps from one side of where he stood to the other, and follows him only slowly */const k=u/H,s=(-.5+ss(.06,.94,k))*M.arc*h.side;h.mid+=cl(wrap(h.a-h.mid),-.35,.35)*dt*1.4;h.pit+=(h.p-h.pit)*dt*1.5;this.want(N,[.34,1.02,.98,.16,cl(h.pit+.10,-.42,.15)],h.mid+s,{turn:[0,.24,.62,.92,1]});N.tu[JOINTS]+=Math.sin(t*37)*.012;wq=9;to.jaw=1;to.throat=1;h.fl=.8;h.breath.on=true}
   else{this.want(N,POSE.up,h.a,{sway:.4,seed:h.seed,tilt:-.25});wq=4;to.jaw=.3;to.throat=.25;h.breath.on=false}}
  else if(A==='slam'){const p=h.o.to||this.hero,a=M.wind+M.hang;if(t<a){this.aim(h,p,2.35,w.at(w.root(e),{}));this.want(N,POSE.hammer,h.a,{turn:[0,.45,.9,1,1]});wq=t<M.wind?6.5:12;to.jaw=.65;h.fl=1;to.rattle=.8;to.lid=.38;h.aimed={x:p.x,y:p.y||0,z:p.z};h.shot=null}else if(t<a+M.go+M.lie){if(!h.shot){/* the whole neck falls as a beam, from the root to the chin */
    // Aim from the pivot used by N.step. N.x[0] still holds the loaded,
    // displaced root of the raised neck from the previous mass step.
    const pivot=w.at(w.root(e),{});
    let b=wrap(Math.atan2(h.aimed.x-pivot.x,h.aimed.z-pivot.z)-N.base);if(Math.abs(b)>2.5)b=Math.sign(h.a)*2.5;h.shot={a:cl(b,-2.5,2.5)}}this.want(N,[.10,.02,-.04,-.04,-.02],h.shot.a,{turn:[0,.80,1,1,1]});const u=t-a;wq=u<M.go?17:10;for(let i=1;i<=JOINTS&&u<M.go;i++)N.vu[i]-=dt*46*(i/JOINTS);if(u<M.go+.06)h.due=['slam',1.0];to.jaw=u<M.go?.5:.08+.1*Math.abs(Math.sin(u*4));to.eye=.8}
   else{this.want(N,POSE.up,h.a,{sway:.4,seed:h.seed});this.aim(h,this.hero);wq=4;to.jaw=.2}}
  else if(A==='hurt'){this.aim(h,this.hero);const s=h.o.side||h.side||1;if(!h.hit){/* the blow goes through the neck: the skull is thrown up and aside, the rest whips after it */h.hit=true;for(let i=3;i<=JOINTS;i++){const u=(i/JOINTS)**1.6;N.vy[i]+=s*7.5*u;N.vu[i]+=6.5*u}this.wave(e?LONG-3:3,{k:.7,v:20});this.shiver=Math.max(this.shiver,.55)}this.want(N,POSE.back,h.a+s*.85*(1-ss(.12,.55,t)),{tilt:.8*(1-ss(.08,.45,t))});for(let i=5;i<=JOINTS;i++)N.ty[i]+=Math.sin(t*38+i*.9)*.045*(i/JOINTS)*(1-ss(.1,.45,t));wq=12;z1=.55;to.jaw=t<.4?.85:.2;h.fl=.5;to.eye=.7;to.lid=t<.35?.95:.3}
  else if(A==='stun'){if(t<M.fall){this.want(N,POSE.limp,h.a*.5,{seed:h.seed});wq=5+t*9}else if(t<M.T-M.rise){this.want(N,[.10,.06,-.05,-.04,0],h.a*.5);N.ty[JOINTS]+=Math.sin(t*2.2)*.10;N.ty[JOINTS-4]+=Math.sin(t*1.5+1)*.12;wq=6;to.jaw=.42+.05*Math.sin(t*3);to.tongue=.8}else{this.aim(h,this.hero);this.want(N,POSE.up,h.a,{sway:.5,seed:h.seed});N.tu[JOINTS]+=Math.sin(t*14)*.10*(1-ss(M.T-M.rise,M.T,t));wq=4;to.jaw=.3}to.eye=t<M.T-M.rise?.12+.10*Math.max(0,Math.sin(t*19)*Math.sin(t*7.3)):1;to.lid=t<M.T-M.rise?.72+.2*Math.sin(t*5.1):.2}
  if(!living&&!slack&&!whips){/* where the neck leaves the ground */const p=w.at(w.root(e),{}),g=this.ground(p.x,p.z),from={x:p.x,y:g+p.l+girth(ROOT[e])*this.thick(ROOT[e])*SIT,z:p.z},way=w.out(e);N.w=wq;N.z1=z1;{const q=w.at(w.root(e)+(e?2:-2),{}),g2=this.ground(q.x,q.z)+q.l;slope=Math.atan2(g2-g-p.l,2*STEP)*.6}
    if(h.ti)Object.assign(N.tip,h.ti);if(this.fresh){N.base=way;if(A==='asleep')this.trail(h,N,POSE.asleep);N.set();N.yaw[0]=way}
  // Once the slam direction locks, align the neck with that plane before
  // contact. Otherwise it sweeps sideways as it finishes falling.
  const falling=A==='slam'&&t>=M.wind+M.hang&&t<M.wind+M.hang+M.go;
  N.step(dt,from,way,cl(slope,-.4,.6),(x,z,i,bare)=>this.floor(x,z,e,i,bare),u=>mix(girth(ROOT[e])*SIT,.78,u),falling?2:1);h.ti={...N.tip};
  this.carry(h,dt,wq,falling);
    if(guided||h.forcedRear){
     const R=h.rod;
     for(let j=BACK+1;j<=KS;j++){
      R.w[j]=guided?21:15;R.cap[j]=guided?175:100;R.top[j]=guided?15:12;R.ff[j]=.05
     }
     R.turn.w=12;R.turn.most=4;
     // The trail continues under the necks beyond the real belly.
     // While pinned, only the ground or another turn can support it.
     for(let j=0;j<=BACK;j++){R.lies[j]=1;R.g[j]=1.4}
     if(h.forcedRear&&w.P.some(p=>p.l>2*GIRTH)){
      // Over a high turn the skull can rear away from the
      // pull entirely. Lean into it before the grip closes.
      const i=KS*3,dx=this.hero.x-R.q[i],dz=this.hero.z-R.q[i+2],d=Math.hypot(dx,dz)||1;
      const lean=cl(d-6.5,0,5)/d;
      for(let j=BACK-5;j<=KS;j++){
       const u=lean*ss(BACK-5,KS,j);
       R.q[j*3]+=dx*u;R.q[j*3+2]+=dz*u
      }
      // With both ends planted a skull looking back can tip over its
      // root on the way down. Bow out along the root tangent while
      // she rears, keeping room to turn over the coils.
      // A lone head slides along the neck instead (drawDown).
      if(this.heads[1-e].act!=='asleep'){
       const a=N.base,back=Math.abs(wrap(a-Math.atan2(R.D.x,R.D.z)));
       // Leave the space above the coil clear for the other neck
       // when both have to descend from upper turns.
       const room=1-ss(.5*GIRTH,2*GIRTH,Math.min(w.at(w.root(0),{}).l,w.at(w.root(1),{}).l));
       const bow=4.5*room*ss(1.1,2.2,back),dx=Math.sin(a)*bow,dz=Math.cos(a)*bow;
       for(let j=BACK+1;j<=KS;j++){
        const u=ss(BACK,KS,j);
        R.q[j*3]+=dx*u;R.q[j*3+2]+=dz*u
       }
      }
     }
     if(guided)this.drawDown(h)
    }}
  /* embers: with every breath out they glow up behind its teeth */if(e&&A==='idle'&&this.state==='fight')to.throat=Math.max(to.throat,.10+(h.life.bn===1?.27:0));
  /* in a mouth that stands wide open the tongue lies, it does not hide */to.tongue=Math.max(to.tongue,.55*ss(.45,.85,to.jaw));this.ease(h,'jaw',to.jaw,dt,qj);this.ease(h,'clench',h.want.clench,dt,14);this.ease(h,'skew',h.want.skew,dt,10);this.ease(h,'eye',to.eye,dt,A==='wake'?5:7);this.ease(h,'throat',to.throat,dt,h.dying&&!h.dying.old?24:5);this.ease(h,'pouch',to.pouch,dt,16);this.ease(h,'tongue',to.tongue,dt,13);h.flare=(h.flare||0)+((h.fl||0)-(h.flare||0))*(1-Math.exp(-dt*7));h.beat+=dt*(8+6*h.tongue);const rattle=h.rattle;h.rattle+=(to.rattle-h.rattle)*(1-Math.exp(-dt*(to.rattle>h.rattle?9:3.5)));if(rattle<.25&&h.rattle>=.25)this.tell('rattle',h);this.see(h,dt)}
 /* her eyes. Each looks at him by itself, as far as it can turn; they hold a place and jump to the next like a living thing's. The lids: sleep, blinks, and the narrow look before a bite */
 see(h,dt){const S=this.spine,e=h.e,g=e?1:-1,to=h.to,awake=h.act!=='asleep'&&h.act!=='die'&&this.state!=='dead'&&this.state!=='sleep';h.held-=dt;if(h.held<0){h.held=.35+R()*1.3;h.dart=[(R()-.5)*.16,(R()-.5)*.10]}/* an animal in no hurry blinks slowly, one that is about to strike hardly at all, and quickly */h.blink-=dt*(h.wink>0||h.act==='bite'&&h.t<1.3?0:h.wants?.45:1);if(h.blink<0){h.blink=(e?2.4:4.6)+R()*(e?4:7);h.wink=1e-6;h.winks=(h.wants||h.act!=='idle'?.26:e?.50:.95)*(.85+.3*R())}if(h.wink>0){h.wink+=dt;if(h.wink>h.winks)h.wink=0}const wt=h.wink>0?h.wink/h.winks:0,wink=ss(0,.38,wt)*(1-ss(.52,1,wt)),q=mix(0,1,1-Math.exp(-dt*20));
  const A=this.L0??={},B=this.L1??={};S.point(SEAT[e],0,0,A);const ax=k=>{const o=k===0?S.point(SEAT[e],g,0,B):k===1?S.point(SEAT[e],0,1,B):S.point(SEAT[e]+g,0,0,B);return[o.x-A.x,o.y-A.y,o.z-A.z]},X=ax(0),Y=ax(1),Z=ax(2),q0=h.focus&&h.focus!==this.hero?h.focus:{x:this.hero.x,y:(this.hero.y||0)+1.25,z:this.hero.z},t=[q0.x-A.x,q0.y-A.y,q0.z-A.z],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],p=[dot(t,X),dot(t,Y),dot(t,Z)];
  for(let i=0;i<2;i++){const F=FRAME[e][i],v=[p[0]-F.c[0],p[1]-F.c[1],p[2]-F.c[2]],l=Math.hypot(...v)||1,x=dot(v,F.a)/l,y=dot(v,F.b)/l,z=dot(v,F.n)/l;let a=awake?cl(Math.atan2(x,Math.max(z,.05)),-.45,.62)+h.dart[0]:.1,b=awake?cl(Math.asin(cl(y,-1,1)),-.38,.24)+h.dart[1]*.6:-.15;h.gaze[i][0]+=(a-h.gaze[i][0])*q;h.gaze[i][1]+=(b-h.gaze[i][1])*q}
  h.squint+=(to.lid-h.squint)*(1-Math.exp(-dt*(to.lid>.9?2.2:10)));const c=Math.max(cl(h.squint),awake?wink:0);h.lid[0]=c*1.02;h.lid[1]=c*.66;h.slit+=((h.rod.on?h.want.wide:h.act==='bite'||h.act==='threat'||h.throat>.4?.10:h.act==='stun'?.9:.42)-h.slit)*(1-Math.exp(-dt*(h.rod.on&&h.want.wide<h.slit?14:5)))}

 /* ---- the living neck (js/serpent-neck.js, js/serpent-life.js) ---- */
 // which heads are moved from the skull backwards. The other moves still set the joints of the neck one by one
 lives(h){return this.state==='fight'&&(h.act==='bite'||h.act==='stun'&&h.t>=MOVES.stun.T-MOVES.stun.rise||h.act==='idle'&&!this.whips(h))}
 // the end that sweeps
 whips(h){return this.act==='sweep'&&this.B.e===h.e&&h.act==='idle'&&this.state==='fight'}
 /* the other moves still set the joints of the neck one by one: that is only their wish as well, and her body carries it out (js/serpent-mass.js) */
 // A grip leads with the skull, drawing the base of the neck with it.
 // Save the line of pull once. A fighter running round to the cheek
 // must not drag the head away from his own stroke.
 drawDown(h){
  const R=h.rod,P=h.o.lie.P;
  const [x,z]=P[JOINTS+1],t=h.t,k=ss(.02,.54,t)*ss(3.56,2.71,t);
  if(h.drawn!==h.o){
   h.drawn=h.o;
   const dx=this.hero.x-x,dz=this.hero.z-z,d=Math.hypot(dx,dz)||1;
   const alone=this.heads[1-h.e].act==='asleep';
   // Slide along the outstretched neck, clear of the turn beside it.
   const a=x-P[JOINTS][0],b=z-P[JOINTS][1],l=Math.hypot(a,b)||1;
   const pull=alone?cl(d-4.6,0,6):0;
   const f=ss(.25,.75,(a*dx+b*dz)/(l*d))*mix(.65,.42,ss(9.5,12,d));
   h.drag=[mix(dx/d,a/l,f)*pull,mix(dz/d,b/l,f)*pull]
   // A reared head can already be a long way from the chosen cheek
   // position even when the other head is alive and neither is dragged.
   const sweep=Math.hypot(x+h.drag[0]-h.pos.x,z+h.drag[1]-h.pos.z);
   h.crossing=ss(2,7,sweep)*ss(1,3,P[0][2]-this.ground(P[0][0],P[0][1]));
   h.travel=Math.max(ss(1,4,Math.hypot(...h.drag)),h.crossing);
   h.fromGrip=R.x.slice()
  }
  // Lead a long sideways pull so the jaw clears the passing coil
  // before it bears down. A lone head follows its own sliding path.
  const lead=this.heads[1-h.e].act==='asleep'?0:h.crossing;
  const across=ss(.02,.54-.13*lead,t)*ss(3.56,2.71,t);
  const [dx,dz]=h.drag;
  // Finish the longer sideways pulls above the ground. Otherwise the
  // jaw sweeps across the approach after it has come within sword reach.
  const travel=h.travel,down=ss(.32+.44*travel,.74+.36*travel,t)*ss(3.15,2.68,t);
  // The grip is over the cheek. As the skull turns, compensate at
  // the seat of the skull so its cheek stays over the same spot.
  const seat=P[JOINTS],cx=x-seat[0]-1.3*R.D.x,cz=z-seat[1]-1.3*R.D.z;
  for(let j=BACK-6;j<=KS;j++){
   const i=j*3,u=ss(BACK-6,KS-3,j)*k;
   if(j<=BACK){R.q[i]+=dx*u;R.q[i+2]+=dz*u;continue}
   const a=P[j-BACK];
   const cheek=travel*across*ss(KS-5,KS,j);
   // The neck is still turning out of the rear. Pull across from
   // the captured pose, so that swing cannot take it past the grip.
   const from=h.crossing*ss(.6,.2,t);
   R.q[i]=mix(mix(R.q[i],h.fromGrip[i],from),a[0],across)+dx*u+cx*cheek;
   R.q[i+2]=mix(mix(R.q[i+2],h.fromGrip[i+2],from),a[1],across)+dz*u+cz*cheek;
   const floor=this.ground(R.q[i],R.q[i+2])+.74;
   R.q[i+1]=mix(R.q[i+1],floor+2*(1-down),ss(KS-7,KS,j)*k);
   R.im[j]=mix(1,.06,ss(KS-4,KS,j)*k);
   R.w[j]+=18*ss(KS-4,KS,j)*down;R.cap[j]+=100*down
  }
 }
 carry(h,dt,wq,falling){const R=h.rod,N=this.necks[h.e],n=JOINTS,q=R.q,c=Math.cos(N.up[n]);this.bed(h);const quick=ss(9,16,wq),soft=this.state!=='fight';for(let j=1;j<=n;j++){const k=BACK+j,i=k*3;q[i]=N.x[j];q[i+1]=N.y[j];q[i+2]=N.z[j];R.w[k]=mix(soft?9:13,22,quick);R.g[k]=R.lies[k]=0;R.ff[k]=1;R.im[k]=1;R.cap[k]=mix(soft?40:75,700,quick);R.top[k]=mix(soft?5:8,60,quick)+1.3*this.v}
  R.Q.x=Math.sin(N.yaw[n])*c;R.Q.y=Math.sin(N.up[n]);R.Q.z=Math.cos(N.yaw[n])*c;R.turn.w=mix(9,24,quick);R.turn.most=mix(3.5,16,quick);R.turn.look=.34;{/* while it threatens and gathers breath its neck does what it has to, and the skull holds him, until the moment it lets go */const t=h.t,A=h.act,m=A==='breath'?ss(.05,.25,t)*ss(MOVES.breath.wind,MOVES.breath.wind-.16,t):A==='threat'?ss(.05,.25,t):A==='slam'?ss(.05,.25,t)*ss(MOVES.slam.wind,MOVES.slam.wind-.2,t):A==='hurt'?ss(.25,.55,t):0;if(m>0){const k=KS*3,d=wrap(Math.atan2(this.hero.x-R.x[k],this.hero.z-R.x[k+2])-N.yaw[n]),y=N.yaw[n]+cl(d,-.8,.8)*m*ss(1.0,2.2,Math.hypot(this.hero.x-R.x[k],this.hero.z-R.x[k+2]));R.Q.x=Math.sin(y)*c;R.Q.z=Math.cos(y)*c;R.turn.w=Math.max(R.turn.w,mix(R.turn.w,18,m));R.turn.most=Math.max(R.turn.most,mix(R.turn.most,6,m));R.turn.look=mix(.34,.44,m)}}R.rise=99;R.roll=N.roll;R.twist??=0;
  // The whole neck falls as a beam. At the ordinary acceleration limit the skull
  // trails the neck by a metre and meets a moving body late, at a different angle.
  if(falling){
   for(let k=BACK+1;k<=KS;k++){R.w[k]=90;R.cap[k]=1600}
   R.turn.w=90
  }
 }
 // the part of a half that lies on her way, and the ground under all of it
 bed(h,bow=0,last=BACK){const R=h.rod,e=h.e,busy=this.act?1:0;R.lay(this.way,this.ground,k=>this.thick(e?SEAT[1]-(KS-k)*LINK:SEAT[0]+(KS-k)*LINK),bow);for(let j=0;j<=BACK;j++){R.lies[j]=ss(BACK+.5,BACK-2.5,j);R.w[j]=16;R.g[j]=1.15*R.lies[j];R.ff[j]=1;R.im[j]=1;R.cap[j]=busy?260:55;R.top[j]=(busy?26:3.5)+1.5*this.v}for(let j=0;j<=KS;j++){const i=j*3,g=this.ground(R.x[i],R.x[i+2]),k=e?SEAT[1]-(KS-j)*LINK:SEAT[0]+(KS-j)*LINK;R.F[j]=j<=BACK?Math.min(g+girth(k)*SIT*.98,R.q[i+1]):g+mix(girth(ROOT[e])*SIT,.70,(j-BACK)/JOINTS)}}
 // The cubic skin can turn more sharply than the half-metre links at the
 // skull joint. Spread a tight corner over adjacent rows of the fallen hide.
 soften(){
  const B=this.body,S=this.spine.S,ds=this.spine.ds,last=ROWS-1;
  const a=this.heads[0].dying?1:last>>1,b=this.heads[1].dying?last-1:last>>1;
  for(let pass=0;pass<320;pass++){
   let worst=0;
   for(let j=a;j<=b;j++){
    const r=pass&1?a+b-j:j,i=r*4;
    const x=B[i+4]-B[i-4],y=B[i+5]-B[i-3],z=B[i+6]-B[i-2],l=x*x+y*y+z*z;
    if(l<1e-8)continue;
    const u=((B[i]-B[i-4])*x+(B[i+1]-B[i-3])*y+(B[i+2]-B[i-2])*z)/l;
    const dx=B[i-4]+u*x-B[i],dy=B[i-3]+u*y-B[i+1],dz=B[i-2]+u*z-B[i+2],d=dx*dx+dy*dy+dz*dz;
    const limit=Math.min(r,last-r)*ds<8?2.08:2.60,m=Math.min(l*u*(1-u),ds*ds)/(2*limit);
    if(d<=m*m)continue;
    const gap=Math.sqrt(d)-m,f=1.48*gap/Math.sqrt(d);
    B[i]+=f*dx;B[i+1]+=f*dy;B[i+2]+=f*dz;worst=Math.max(worst,gap)
   }
   if(worst<.00008)break
  }
  // Ease out of any tighter bend inherited from a loaded strike.
  const t=this.state==='die'?this.bt:this.t-(this.heads[0].dying||this.heads[1].dying).start;
  const spread=ss(0,.22,t)*(this.state==='die'?1:ss(2.2,1.95,t));
  for(let j=a;j<=b;j++)for(let c=0;c<3;c++){
   const i=j*4+c,k=j*12+c;S[k]=B[i]=mix(S[k],B[i],spread)
  }
 }
 // The blow interrupts the pull of the muscles. Keep the actual loads and
 // centres of the pieces, including the high side of a crossing coil.
 lose(h,old=false,flung=false){
  const R=h.rod,D=R.D,c=Math.hypot(D.x,D.z)||1,M=this.mass,e=h.e;
  const rest=old||h.low<.36||h.fell&&h.t>MOVES.stun.fall&&h.low<1,side=R.roll<0?-1:1;
  h.dying={start:this.t,old,rest,flung,x:h.pos.x,z:h.pos.z,X:D.x/c,Z:D.z/c,low:h.low,height:h.low,
   roll:R.roll,side,pose:R.x.slice(),pitch:h.pitch??0,look:R.turn.look,jaw:h.jaw};
  if(!old)for(let j=BACK-REAR;j<=KS;j++){
   const i=(e?42+j:40-j)*3,f=ss(BACK-REAR,KS,j);
   M.v[i]*=1-.91*f;M.v[i+2]*=1-.91*f;M.v[i+1]=mix(M.v[i+1],cl(M.v[i+1],-2,flung?-.4:.4),f);
   if(!rest&&!flung)M.v[i+1]+=.88*f
  }
 }
 sag(h){
  /* the last one to die, and it was not lying there dead: its neck holds on as long as its throat still works, and then lets go in time */
  const D=h.dying,T0=this.t-D.start,R=h.rod,x=R.x,k=KS*3,e=h.e,M=this.mass,last=this.state==='die'&&!D.old&&!D.flung/* in the middle of a sweep her neck swings high already: that falls by itself, nothing holds it */,Z=GOES[e],lain=last&&D.rest;
  const wait=!last||lain?0:cl(Z.land-(D.height<1?mix(.24,.635,ss(.35,1,D.height)):.52+.115*D.height),0,.75),t=T0<wait?0:T0-wait,holds=T0<wait?1:0;D.wait=wait;
  const power=D.rest?0:ss(.5,2.4,D.height),hit=D.hit===undefined?-1:this.t-D.hit;
  // Support lets go at the jaw first, then further and further down the neck.
  for(let j=BACK-REAR;j<KS;j++){
   const i=j*3,u=(KS-j)*LINK,free=D.rest?1:ss(0,.16,t-u*.027);
   R.w[j]=10*(1-free);R.ff[j]=0;R.g[j]=free*(1.38+ss(.6,.91,t)*ss(KS-10,KS-3,j)*1.8);R.lies[j]=0;
   R.q[i]=D.pose[i];R.q[i+1]=D.pose[i+1];R.q[i+2]=D.pose[i+2];
   if(holds){/* it trembles all along */const a=ss(BACK-REAR,KS,j)*(e?.05*Math.sin(T0*23+j*.5):.028*Math.sin(T0*61+j*1.7));R.q[i]+=D.Z*a;R.q[i+2]-=D.X*a;R.q[i+1]-=.25*ss(0,wait||1,T0)*ss(BACK,KS,j)}
   if(j<BACK)R.im[j]=1;
   M.stays[e?42+j:40-j]=ss(.75,1.35,t)
  }
  // Brace laterally through the fall, then load the grounded jaw.
  const recoil=power*.22*ss(0,.13,t)*(1-.72*ss(.14,.65,t));
  R.q[k]-=D.X*recoil;R.q[k+2]-=D.Z*recoil;R.q[k+1]=R.F[KS];
  R.im[KS]=.32;R.lies[KS]=1-ss(.65,1.15,t)*.85;R.w[KS]=19;R.cap[KS]=140;R.top[KS]=12;
  R.rise=hit<0?.24:2.5;R.g[KS]=1.48;
  if(holds){/* not yet */R.q[k]=D.pose[k]-D.X*.10*ss(0,.12,T0);R.q[k+1]=D.pose[k+1]-.20*ss(0,wait,T0);R.q[k+2]=D.pose[k+2]-D.Z*.10*ss(0,.12,T0);R.lies[KS]=0;R.g[KS]=0;R.w[KS]=12}
  if(D.rest||lain){
   // A stunned or dragged jaw already bears weight. Keep its foothold.
   R.im[KS]=.08;R.w[KS]=36;R.lies[KS]=0;R.rise=.08;M.stays[e?82:0]=1
  }
  if(lain&&T0<Z.land+.5){/* it retches: an arch runs up the nape, shakes, and falls down with all that hangs on it */
   const fall=Z.land-Math.sqrt(2*Z.heave/13),up=ss(.04,.42,T0)*(T0<fall?1:0)*(D.slack=Math.min(D.slack??1,1-ss(.02,.09,h.low-D.height)))/* a neck that lies stretched has nothing to arch with: it must not lift the skull */,shake=e?1+.22*Math.sin(T0*21):1+.05*Math.sin(T0*67);
   if(T0<fall){R.rise=3.4;for(let j=BACK-4;j<KS;j++){const i=j*3,a=Math.sin(Math.PI*cl((j-BACK+4)/(KS-BACK+4)))**1.3;R.q[i+1]=Math.max(D.pose[i+1],R.F[j]+Z.heave*up*shake*a);R.q[i]-=D.X*.16*up*a;R.q[i+2]-=D.Z*.16*up*a;R.w[j]=13*a+2;R.g[j]=1.1*(1-a);M.stays[e?42+j:40-j]=0}}
   else for(let j=BACK-4;j<KS;j++){R.w[j]=0;R.g[j]=1.38;M.stays[e?42+j:40-j]=ss(0,.30,T0-Z.land)}
  }
  const roll=hit<0?0:Math.sin(hit*16)*Math.exp(-hit*6);
  h.spin=D.side*1.25;R.roll=mix(D.roll,D.old?D.roll:D.side*.425,ss(.09,.95,t))+D.side*.15*roll*power;
  const pitch=mix(D.pitch,-.08-.29*ss(.35,1.7,x[k+1]-R.F[KS]),ss(.06,.54,t))+.095*power*Math.sin(Math.PI*ss(0,.25,t))+.19*roll*power;
  R.Q.x=D.X*Math.cos(pitch);R.Q.z=D.Z*Math.cos(pitch);R.Q.y=Math.sin(pitch);
  R.turn.w=10;R.turn.look=mix(D.look,.34,ss(0,.35,t));
  const to=h.to;to.eye=0;to.lid=1;to.tongue=.48;
  to.jaw=D.old?D.jaw:mix(.54,.24,hit<0?0:ss(0,.34,hit))-.16*roll;
  h.want.skew=.18*D.side;
  if(!D.old)this.fails(h,T0,hit);
 }
 /* its face while its life runs out. Seconds since the blow, and since it lay (-1: not yet). Looks only: no rule asks for jaw, throat or lid */
 fails(h,t,hit){
  const to=h.to,e=h.e,down=Math.max(t-GOES[e].land,hit,0)>0&&t>=GOES[e].land-.02,u=Math.max(0,t-GOES[e].land);
  if(!down){
   if(e){/* twice the throat closes and tears open again; the fire wells up, gutters and is gone */const a=Math.exp(-(((t-.10)/.13)**2)),b=Math.exp(-(((t-.52)/.15)**2)),c=Math.exp(-(((t-.82)/.10)**2)),g=.72+.28*Math.sin(t*47)*Math.sin(t*19+1);
    to.jaw=.34+.72*Math.max(a,b*.95,c*.55)+.05*Math.sin(t*33);to.pouch=.25+.75*Math.max(Math.exp(-(((t-.30)/.13)**2)),Math.exp(-(((t-.68)/.12)**2)));to.throat=g*Math.max(.95*a,.7*b,.3*c,.12)*ss(1,.7,t);h.want.skew=.5*Math.sin(t*9)*h.dying.side;to.eye=.9*ss(.95,.15,t)*(.6+.4*Math.sin(t*41));to.lid=mix(.05,.55,ss(.2,.9,t))}
   else{/* open they stay, as if it had frozen so; only a shiver in them, quicker and smaller */to.jaw=mix(.25,.82,ss(0,.30,t))+.045*Math.sin(t*71)*(1-t);to.pouch=.30*ss(.1,.5,t);to.throat=.8*ss(0,.12,t)*ss(.8,.25,t);h.want.skew=0;to.eye=ss(.80,.30,t);to.lid=mix(0,.35,ss(.4,.85,t));to.tongue=.9}
  }else{/* the weight shuts them, and they fall open again */to.jaw=mix(e?.10:.06,e?.38:.30,ss(.08,.5,u));to.pouch=e?.34:.22;to.eye=0;to.throat=0;to.lid=mix(e?.55:.35,.72,ss(.1,1,u));to.tongue=mix(.15,e?.85:.6,ss(.15,.7,u))}
 }
 /* dead. The air she still had goes out of her: the throat falls in, the jaw gives a little, the lids come down. Her body lies as it lies */
 expires(dt){
  if(!(dt>0)||this.air_>=BREATH)return;const t=this.air_=(this.air_||0)+dt,a=ss(0,.16,t)*ss(1.5,.35,t);
  for(const h of this.heads){const own=h.dying&&!h.dying.old,to=h.to;if(!own)continue;this.ease(h,'jaw',(h.e?.38:.30)+.17*a,dt,9);this.ease(h,'pouch',.34*ss(1.3,.1,t)+.16*a*(h.e?Math.sin(t*37):1),dt,14);to.lid=mix(.72,.94,ss(.4,2.2,t));h.squint+=(to.lid-h.squint)*(1-Math.exp(-dt*4));h.lid[0]=h.squint*1.02;h.lid[1]=h.squint*.66;h.life.vol=mix(.3,1,a);this.ease(h,'tongue',.95,dt,1.2)}
  this.dress(dt)
 }
 contact(h){
  const D=h.dying,t=this.t-D.start;
  if(D.hit!==undefined)return;
  /* one that lay there already: when its nape has come down */const lain=this.state==='die'&&!D.old&&D.rest;if(lain&&t<GOES[h.e].land)return;
  const stopped=t>Math.max(.55,(D.wait||0)+.16)&&h.low>=D.low-.001&&h.low<D.height-.24,slow=h.low>D.low-.02;D.low=h.low;
  if(!D.rest&&h.low>.30&&!stopped&&t<(this.state==='die'&&!lain&&slow?GOES[h.e].land+.17/* across her own coils it does not come down to the ground */:1.30))return;
  D.hit=this.t;if(D.old)return;
  const e=h.e,g=e?1:-1,k=lain?.16:ss(.4,3,D.height-h.low);
  // The jaw checks first. Only a fraction of its fall comes back through the nape.
  for(let j=0;j<5;j++)this.mass.v[(e?82-j:j)*3+1]=2.45*k*(1-j/6);
  const W=this.mass.W[e];W[0]-=D.Z*1.95*k;W[2]+=D.X*1.95*k;
  this.flesh.kick(SEAT[e]-g*6,3.8,-g*(1.3+2.2*k));
  this.wave(SEAT[e]-g*5,{k:.55+.55*k,v:23,T:1.1});
  if(h.act==='stun'&&!D.rest)this.tell('ground_hit',h,{x:h.pos.x,z:h.pos.z,strength:.5,r:1.6})
 }
 /* thrown down, or dead: nothing holds the neck up and nothing tells it where to lie. It falls, and it stays where it has fallen; whoever drags her drags it along */
 limp(h){return h.act==='stun'&&h.t<MOVES.stun.T-MOVES.stun.rise||h.act==='asleep'&&this.state==='fight'||h.act==='die'}
 slack(h,dt){const R=h.rod,e=h.e,to=h.to,D=h.act==='die'?this.down[h.e]:null,dead=h.act==='asleep'||!!D?.resting,t=dead?9:h.t,M=this.mass,x=R.x;this.bed(h);if(!h.fell){h.fell=true;h.loose=h.act!=='asleep';h.spin=(R0()<.5?-1:1)*(.6+.6*R0())}const from=BACK-REAR-2;for(let j=from;j<=KS;j++){const a=cl((j-from)/7),i=j*3;R.w[j]*=(1-a)**2;R.lies[j]=Math.max(R.lies[j]*(1-a),0);R.g[j]=Math.max(j<=BACK?1.15*R.lies[j]:0,a*(!dead&&t<.45?1.9:1.15));R.cap[j]=mix(R.cap[j],160,a);/* whatever swing it still had runs out */R.top[j]=mix(R.top[j],8+40*Math.exp(-t*11),a);/* it has fallen: from now on it stays there */M.limp[e?42+j:40-j]=j>BACK-4?1:0;M.stays[e?42+j:40-j]=h.act==='asleep'?0:a*ss(.65,1.05,t);if(a>=1)for(let c=0;c<3;c++)R.q[i+c]=x[i+c]}
  /* the skull hangs in the line of its neck */const i=KS*3,X=x[i]-x[i-9],Y=x[i+1]-x[i-8],Z=x[i+2]-x[i-7],l=Math.hypot(X,Y,Z)||1;R.Q.x=X/l;R.Q.y=Y/l-.12;R.Q.z=Z/l;const q=Math.hypot(R.Q.x,R.Q.y,R.Q.z)||1;R.Q.x/=q;R.Q.y/=q;R.Q.z/=q;R.turn.w=4.5;R.turn.most=5;R.turn.look=.30;R.rise=D?.10:t<.8?3:1.5;R.roll=.34*h.spin*ss(.2,.9,dead?9:t);
  /* thrown down by the Stomp, or for good: the skull goes straight down on the place it was over, and it is the neck that folds under it */const S0=h.dying||this.down?.[e],to0=!D&&!h.dying&&h.o.to;if(S0&&!to0){M.fallen[e]=true;const k=KS*3,pitch=-.10-.50*ss(.35,1.7,x[k+1]-R.F[KS]),c=Math.cos(pitch);/* wherever it is turned by its neck, it is the skull that keeps its place */R.q[k]=S0.x-(h.pos.x-x[k]);R.q[k+2]=S0.z-(h.pos.z-x[k+2]);R.q[k+1]=R.F[KS];R.w[KS]=42;R.lies[KS]=0;R.cap[KS]=780;R.top[KS]=15;R.ff[KS]=0;R.im[KS]=.06;R.Q.x=S0.X*c;R.Q.z=S0.Z*c;R.Q.y=Math.sin(pitch);/* and an arch of dead weight does not stand: it tips over to the side it leans to, all of it */{const a=(BACK-REAR)*3,dx=x[k]-x[a],dz=x[k+2]-x[a+2],l=Math.hypot(dx,dz)||1,nx=dz/l,nz=-dx/l;if(S0.lean===undefined){let c=0;for(let j=BACK-REAR+1;j<KS;j++)c+=((x[j*3]-x[a])*nx+(x[j*3+2]-x[a+2])*nz)*Math.max(.2,x[j*3+1]-R.F[j]);S0.lean=Math.abs(c)>1?Math.sign(c):Math.sign(h.spin)||1}for(let j=BACK-REAR+1;j<KS-1;j++){const up=x[j*3+1]-R.F[j]-.35;if(up>0){/* it topples, it does not roll on like a wheel */const p=(e?42+j:40-j)*3,f=S0.lean*(up<1?12*up:12+5*Math.min(up-1,4))*ss(.12,.6,t)*dt*cl(1.4-S0.lean*(M.v[p]*nx+M.v[p+2]*nz)/2.2);M.v[p]+=nx*f;M.v[p+2]+=nz*f}}}/* Carry the weight down the nape too. A vertical loop can otherwise balance on its bend while the skull is being pulled off its perch. */
  for(let j=KS-9;j<KS;j++)R.g[j]+=ss(KS-9,KS-2,j)*ss(.2,1.5,x[j*3+1]-R.F[j])*4;
  R.turn.w=8;R.turn.most=3;R.turn.look=.40}else R.im[KS]=1;
  if(h.dying){this.sag(h);return}
  if(S0&&this.down.stomp)this.down.stomp.aim(h);
  /* somebody holds this head down (js/relic-hanged.js): h.o.to {x, z} is where the middle of its skull is pressed to the ground, h.o.held 0..1 how firmly. It bucks against it, and is pushed down again; what lies behind strains and does not get away */
  const to_=!dead&&to0,held=to_?h.o.held??1:0;if(to_){const c=Math.hypot(R.D.x,R.D.z)||1,m=1.25,b=h.buck??={t:.5,k:0,s:0,t0:0},k0=KS*3;b.t-=dt;if(held>.5&&b.t<0){b.t=.75+.6*R0();b.k=.6+.4*R0();b.s=R0()<.5?-1:1;this.flesh.kick(e?SEAT[1]-12:SEAT[0]+12,4,(e?1:-1)*1.1*b.k);this.shiver=Math.max(this.shiver,.12)}const v=b.k?Math.max(0,.36-(b.t0+=dt)):0;if(b.t0>.36){b.k=0;b.t0=0}for(let j=BACK-2;j<KS-3;j++){const a=Math.sin(Math.PI*cl((j-BACK+2)/(KS-3-BACK+2)));if(v>.18)R.jolt[j]+=a*b.k*19*dt;R.side[j]+=a*b.k*b.s*(v>0?9:0)*dt}
   R.q[k0]=to_.x-R.D.x/c*m;R.q[k0+2]=to_.z-R.D.z/c*m;R.q[k0+1]=this.ground(R.q[k0],R.q[k0+2])+.72;R.w[KS]=22;R.cap[KS]=700;R.top[KS]=34;R.lies[KS]=0;R.im[KS]=.2;for(let j=1;j<4;j++){R.top[KS-j]=34;R.cap[KS-j]=500}R.Q.x=R.D.x/c;R.Q.z=R.D.z/c;R.Q.y=-.04;R.turn.w=9}else h.buck=null;
  if(D){to.eye=0;to.lid=1;to.jaw=D.jaw;to.tongue=D.tongue}else if(dead){to.eye=0;to.lid=1;to.jaw=.30;to.tongue=.7}else{const s=t<MOVES.stun.fall;to.jaw=s?.65:.42+.05*Math.sin(t*3);to.tongue=s?.3:.8;to.eye=.12+.10*Math.max(0,Math.sin(t*19)*Math.sin(t*7.3));to.lid=s?.9:.72+.2*Math.sin(t*5.1);if(held>0){to.jaw=mix(to.jaw,.03,held);to.tongue*=1-held;to.eye=mix(to.eye,.8,held);to.lid=mix(to.lid,.25,held);to.throat=.4*held}}}
 /* the end that sweeps: low over the ground, the way the whip bends (swept); it lifts itself over its own back to look at him while it is drawn back, and comes down with the first push */
 whip(h,dt){const R=h.rod,e=h.e,q=R.q,to=h.to,Q=BODY.sweep,t=this.bt,p=this.hero;this.bed(h);const a0=this.way.out(e),up=ss(.05,.5,t)*(1-ss(Q.wind-.10,Q.wind+.16,t)),b=BACK*3,go=ss(Q.wind-.05,Q.wind+.10,t),rest=ss(Q.wind+Q.go+.05,Q.T-.1,t);let x=q[b],y=q[b+1],z=q[b+2],a=a0;const s5=this.swept(6.5,t);
  for(let j=1;j<=JOINTS;j++){const u=j/JOINTS,m=6.5+(j-.5)*LINK,k=BACK+j,i=k*3,P=up*(.62*ss(0,.25,u)*(1-ss(.5,.8,u))-.10*ss(.7,1,u)),c=Math.cos(P);a=a0+this.swept(m,t)-s5;x+=Math.sin(a)*c*LINK;z+=Math.cos(a)*c*LINK;y+=Math.sin(P)*LINK;const low=this.ground(x,z)+mix(girth(ROOT[e])*SIT,.74,u)+.16*Math.sin(Math.PI*u)*go*(1-rest),h0=mix(y,Math.max(low,Math.min(y,low)),1-up);q[i]=x;q[i+1]=Math.max(low,h0);q[i+2]=z;R.w[k]=mix(mix(9,26,go),5,rest);R.g[k]=.4*rest;R.lies[k]=0;R.ff[k]=1;R.im[k]=1;R.cap[k]=mix(mix(70,900,go),90,rest);R.top[k]=mix(mix(9,80,go),10,rest)}
  /* her middle stands like a post, or she would push herself away */for(let j=0;j<=BACK;j++){const f=ss(9,14,j);R.im[j]=mix(.35,1,f);R.w[j]=mix(16,24,f*go);R.cap[j]=mix(260,900,f*go);R.top[j]=mix(26,60,f*go)}
  const i=KS*3,H=wrap(Math.atan2(p.x-x,p.z-z)-a),Y=a+cl(H,-.9,.9)*up,X=mix(-.03,Math.atan2((p.y||0)+1-y,Math.max(2,Math.hypot(p.x-x,p.z-z)-1)),up),c=Math.cos(X);R.Q.x=Math.sin(Y)*c;R.Q.y=Math.sin(X);R.Q.z=Math.cos(Y)*c;R.turn.w=mix(9,24,go);R.turn.most=mix(4,14,go);R.turn.look=mix(.34,.22,go);R.rise=99;/* it lies over into the curve */R.roll=-.20*this.B.s*go*(1-rest);R.twist??=0;void i;
  h.life.step(dt,{calm:1,near:9,pant:.6});to.jaw=t<Q.wind?.18+.35*ss(.2,.7,t):mix(.55,.16,ss(0,.35,t-Q.wind));to.throat=.5*up;to.lid=mix(.42,.6,go*(1-rest));to.rattle=.8*up;h.fl=mix(up,.3,go);h.want.wide=.08;h.tall=.5;h.loose=true;this.N_(h,a0);return 10}
 // the words of the old neck, for whoever reads them while it is the body that moves
 N_(h,a0){const N=this.necks[h.e];N.base=N.base+wrap(a0-N.base);h.rod.tells=true}
 /* what both ends want goes into the one body, and what has become of it is where she is */
 weigh(dt){const M=this.mass,[a]=this.rods,i=MIDDLE*3;if(this.fresh)M.fresh=true;
  // Give the place where the pull began room. Keep it fixed so a
  // fighter approaching either jaw cannot tow the body along.
  const held=this.heads.some(h=>h.act==='stun'&&h.o?.lie?.P||h.forcedRear);
  if(!held)M.gripped=this.down?.stomp?.at||null;
  else if(!M.gripped||M.gripped.stomp)M.gripped={x:this.hero.x,y:this.hero.y||0,z:this.hero.z,body:M.x.slice(),start:this.t};
  for(const R of this.rods)R.give(M);for(let c=0;c<3;c++)M.q[i+c]=a.B[c];M.w[MIDDLE]=16;M.g[MIDDLE]=1.15;M.lies[MIDDLE]=1;M.im[MIDDLE]=1;M.ff[MIDDLE]=1;M.cap[MIDDLE]=a.cap[0];M.top[MIDDLE]=a.top[0];M.F[MIDDLE]=this.ground(a.B[0],a.B[2])+.8;
  // When caught halfway through a loop, the trail is still ahead of
  // the moving flank. Brake against the flank's actual foothold, then
  // ease it back to the trail as the necks rise.
  if(held){
   const {x,z,body,start}=M.gripped;
   const rising=ss(.4,.06,this.t-start);
   let pin=1;
   for(const h of this.heads)if(h.act==='stun')pin=Math.min(pin,ss(MOVES.stun.T,2.7,h.t));
   for(let k=0;k<=2*MIDDLE;k++){
    const j=k*3,neck=ss(JOINTS,JOINTS-4,Math.min(k,2*MIDDLE-k));
    const f=mix(pin,rising,neck)*ss(5,2,Math.hypot(body[j]-x,body[j+2]-z));
    if(!f)continue;
    // A bite breaks upwards before turning, clear of his shoulders.
    if(neck&&rising){
     const brake=Math.exp(-dt*32*f);
     M.v[j]*=brake;M.v[j+2]*=brake;
     M.q[j+1]=Math.max(M.q[j+1],M.F[k]+3*f*neck)
    }
    M.q[j]=mix(M.q[j],body[j],f);M.q[j+2]=mix(M.q[j+2],body[j+2],f);
    M.ff[k]*=1-f;M.cap[k]+=160*f;M.w[k]+=12*f
   }
  }
  /* the last of it runs out before she is dead for good */if(this.state==='die'){
   // A stopped sweep must settle on its actual footprint, not chase the path ahead of it.
   for(let j=BACK;j<=2*MIDDLE-BACK;j++){const i=j*3;M.q[i]=M.x[i];M.q[i+2]=M.x[i+2];M.ff[j]=0;M.lies[j]=1;M.g[j]=1.12;M.w[j]=3;M.stays[j]=ss(.35,1.25,this.bt)}
  }
  M.relax=this.state==='die'?ss(0,.16,this.bt):0;M.calm=this.state==='die'?ss(1,DEATH.T-.08,this.bt):0;M.step(dt,this.ground);M.fallen.fill(false);M.stays.fill(0);M.limp.fill(0);for(const h of this.heads){const R=h.rod,N=this.necks[h.e];R.relax=h.dying?ss(0,.18,h.t)*(h.act==='die'?1:ss(2.2,1.95,h.t)):0;R.take(M);if(R.on||R.tells){R.tells=false;R.tell(N,dt);h.ti={...N.tip};const o=this.way.at(this.way.root(h.e),{});N.x[0]=o.x;N.z[0]=o.z;N.y[0]=this.ground(o.x,o.z)+o.l+girth(ROOT[h.e])*SIT}else R.mark(N);if(h.due){this.danger(h,...h.due);h.due=null}}}
 // her way is where she lies: after a loop has been laid or pulled straight
 lies(h,soft=false){const R=h.rod;if(!h.loose||this.fresh)return;const o=ROW;this.way.commit(h.e,BACK*LINK,(m,p)=>{R.row(m,o);p.x=o.P[0];p.z=o.P[2]});/* soft: she still lies there, nothing may tug at her; the loops open later by themselves */if(!soft)this.way.ease(h.e,BACK*LINK+2,.6,1);R.o.set(R.x);h.loose=false}
 // a place and a look that go over into others without a jump, whatever they were doing: what is left over dies away
 over(h,key,P,Y,X,dt,W=7){const o=h.off??={k:'',t:9,x:new Float64Array(5),v:new Float64Array(5),p:new Float64Array(5),s:new Float64Array(5),n:new Float64Array(5)};const n=o.n;n[0]=P.x;n[1]=P.y;n[2]=P.z;n[3]=Y;n[4]=X;if(o.k!==key){for(let i=0;i<5;i++){let d=o.p[i]-n[i];if(i===3)d=wrap(d);o.x[i]=o.k?d:0;o.v[i]=o.k?cl(o.s[i],-14,14):0}o.k=key;o.t=0;o.W=W}o.t+=dt;const e=Math.exp(-o.W*o.t),r=[];for(let i=0;i<5;i++){const v=n[i]+(o.x[i]+(o.v[i]+o.W*o.x[i])*o.t)*e;if(dt>0){let d=v-o.p[i];if(i===3)d=wrap(d);o.s[i]=d/dt}o.p[i]=v;r.push(v)}P.x=r[0];P.y=r[1];P.z=r[2];return r}
 // it goes on from where the skull really is just now, as fast as it goes
 seat(h){const R=h.rod,N=this.necks[h.e],o=h.off;if(!o)return;for(let i=0;i<3;i++){o.p[i]=R.x[KS*3+i];o.s[i]=R.v[KS*3+i]}o.p[3]=N.yaw[JOINTS]+wrap(Math.atan2(R.D.x,R.D.z)-N.yaw[JOINTS]);o.p[4]=Math.asin(cl(R.D.y,-1,1));o.s[3]=o.s[4]=0;o.k='seat'}
 alive(h,dt){const R=h.rod,L=h.life,e=h.e,g=e?1:-1,w=this.way,p=this.hero,N=this.necks[e],to=h.to,M=MOVES.bite,t=h.t,bite=h.act==='bite',K=L.k,q=R.q,b0=BACK*3,seatS=k=>e?SEAT[1]-(KS-k)*LINK:SEAT[0]+(KS-k)*LINK,fat=k=>this.thick(seatS(k)),pm=()=>R0()*2-1;
  const spent=this.spent&&!bite&&this.act!=='loop'&&this.act!=='swap',races=(this.act==='loop'&&this.B.e===e||this.act==='swap'&&w.lead===e);soft(h,'sag',spent?1:0,spent?2.4:1.6,dt);/* the fight bends the posed necks down and aside when they would hide him (it wraps want()): a living head asks the same want() how much */if(h.act!=='idle'&&this.want!==Serpent.prototype.want)this.want(N,ASK,0,{ask:h});/* it would hang before the eye (h.bow, h.aside: the fight): it does not duck and come up again like a puppet. It goes down on its belly, heavily, and stays there for a while and stalks him from below */h.crouch=(h.bow||0)>.5?3.4:Math.max(0,(h.crouch||0)-dt);soft(h,'duck',h.crouch>0?1:0,h.crouch>0?4.2:.9,dt);soft(h,'gives',h.aside||0,Math.abs(h.aside||0)>.05?2.6:.8,dt);const lead=w.lead===e,go=this.v>.12,sis=this.heads[1-e];if(!R.on){R.on=true;h.off=null;h.gY=undefined;h.dY=N.yaw[JOINTS]+wrap(Math.atan2(R.D.x,R.D.z)-N.yaw[JOINTS]);h.dP=Math.asin(cl(R.D.y,-1,1));h.dYv=h.dPv=0;if(!this.fresh){this.over(h,'taken',{x:R.x[KS*3],y:R.x[KS*3+1],z:R.x[KS*3+2]},h.dY,h.dP,0);const s=h.off.s;for(let i=0;i<3;i++)s[i]=R.v[KS*3+i];s[3]=s[4]=0}h.B=null;h.b=h.b_=0;h.face=undefined;R.lay_=null;h.pull=h.pull_=0;h.first=h.first_=lead?1:0;h.run=h.run_=this.v}
  if(bite&&!h.B){/* one blow, and none like the other */const k=wrap(w.yaw(w.root(e))-w.yaw(w.root(e)-g*8));h.B={sgn:(Math.abs(k)>.08?-Math.sign(k*g):pm()<0?-1:1),bow:0,adv:0,at:null,roll:pm(),heave:[.62+.25*R0(),1.18+.30*R0()],rise:R0()<.5?'yawn':R0()<.5?'shake':'hiss',drag:.6+.8*R0(),lift:pm(),seed:R0()*99};L.act='';if(h.b>.001)this.seat(h);h.b=h.b_=0}
  const B=bite?h.B:null,hit=M.wind+M.go,u=t-hit,down=B&&u>=0,rest=B?ss(M.wind*.15,M.wind-M.still,t):0,calm=!B?.7*(h.room||0):t<M.wind-M.still?.55*rest+.35:u<M.lie+.35?1:.5,near=Math.hypot(p.x-R.x[KS*3],p.z-R.x[KS*3+2]);
  soft(h,'guard',!B&&(sis.open||sis.act==='stun')?1:0,2.4,dt);L.step(dt,{calm,near,guard:h.guard,anger:this.anger,pant:h.sag>.3?1:down?1-.6*ss(M.lie,M.lie+M.rise,u):B?0:.25*this.anger*e});for(const n of L.told){if(n==='gulp')h.gulp_=0;if(n==='gulp')this.wave(e?LONG-1.5:1.5,{k:1.1,v:3.4,T:3.2,wide:.9,slow:true})}
  /* one head feels what the other one does */const S=this.heads[1-e];if(S.life.act&&S.life.at<=dt*1.5&&/hiss|feint|snap/.test(S.life.act)&&!L.act&&!B&&Math.hypot(S.pos.x-h.pos.x,S.pos.z-h.pos.z)<14)h.heard=(e?.12:.34)+.2*R0();if(S.open!==h.saw){h.saw=S.open;if(S.open)h.heard=.12+(e?.1:.5)*R0()}if(h.heard>0&&(h.heard-=dt)<=0&&!B)L.cue(S.open?(e?'hiss':'stare'):e&&R0()<.4?'hiss':'sister');
  /* --- throws herself after him while the skull hangs back: the body comes up behind it, and the neck gets its loops --- */
  if(B&&t<M.wind){const o=h.o.to||p;if(t<M.wind-M.still||!h.aimed)h.aimed={x:o.x,y:o.y||0,z:o.z};if(B.dash===undefined){const r=w.at(w.root(e),{});B.dash=cl(Math.hypot(h.aimed.x-r.x,h.aimed.z-r.z)-9.2,0,5.4)}const k=B.dash*ss(0,M.wind-M.still*.45,t),s=k-B.adv;if(s>0&&!this.act){if(!B.adv)w.led=false;B.adv=k;w.slide(e,s,(x,z,y)=>cl(wrap(Math.atan2(h.aimed.x-x,h.aimed.z-z)-y)*1.2,-.34,.34))}}
  /* what the blow has pulled out of her stays where it has come to lie */if(down&&u>=.5)this.lies(h,true);
  /* --- the ground part --- *//* the coil behind the neck: it is drawn up, and it is this that fires the blow: it straightens, and what it gives away is what the skull goes forward. When that stands, the rest of her still runs up on it and folds a little, and then it lies there slack */const laid=B&&u<.5?B.sgn*1.12*(t<M.wind?ss(M.wind*.06,M.wind-M.still*1.1,t):u<0?mix(1,.34,cl((u+M.go)/M.go)**1.15):.34+.20*ss(0,.26,u)):0;if(laid)h.loose=true;R.lay(w,this.ground,fat,laid);const rx=q[b0],ry=q[b0+1],rz=q[b0+2],a0=w.out(e),A=Math.atan2(p.x-rx,p.z-rz);
  /* --- how it stands --- */{/* he may walk round behind her: she turns after him as far as she can, and then the other way round, over the front. What is heavy keeps its place in the world while the rest of her moves */let d=wrap(A-a0);if(Math.abs(d)>2.5&&h.face!==undefined&&d*wrap(h.face-a0)<0&&Math.abs(wrap(h.face-a0))>.5)d=Math.sign(wrap(h.face-a0))*2.1;/* the end that is drawn along behind the other can look back only a little */const wide=B?2.1:lead?mix(2.1,1.0,ss(1.6,4.2,this.v)):mix(2.1,1.15,ss(1.2,3.6,this.v));d=cl(d*.82,-wide*.82,wide*.82);if(h.face===undefined){h.face=a0+d;h.facev=0}else{const rel=cl(wrap(h.face-a0),-2.45,2.45);h.face=a0+rel;heavy(h,'face',h.face+d-rel,e?2.6:1.8,B?e?1.35:.85:e?2.6:1.9,e?4:2.6,dt)}}h.trail??=0;h.since_=go?(h.since_||0)+dt:0;soft(h,'trail',go&&!lead&&!B&&h.since_<3.2?1:0,h.since_<3.2?2.4:1.1,dt);/* the end that is drawn along takes its neck in when she sets out: all of her comes past there */const face=a0+cl(wrap(h.face-a0)+(B&&u<M.lie?0:h.gives),-2.45,2.45),back=ss(1.1,2.1,Math.abs(wrap(face-a0))),Kn=h.know,/* where the skull has to be to see him (serpent-gaze.js) */spot=Kn.room(dt,face,Math.max(2.4,L.f+L.df+L.hz-(h.trail>0?1.2*h.trail:0)),A,Math.hypot(p.x-rx,p.z-rz),a0,h.turned||0,(B||races?0:1)*(1-.4*h.sag/* out of breath the neck comes along slowly */)),sf=Math.sin(spot.a),cf=Math.cos(spot.a),F=spot.f,Sd=(L.s+L.ds+L.hx)*(1-.75*Math.max(Kn.back,Math.min(1,Math.abs(Kn.aside)))),P={x:rx+sf*F+cf*Sd,y:0,z:rz+cf*F-sf*Sd};P.y=this.ground(P.x,P.z)+Math.max(e?1.0:1.5,L.u+L.du+L.hy)+.9*back+(B?0:.55*Kn.start+.5*Kn.back);/* after a blow she is tired: she heaves herself up push by push, and is up only a good while later */if(down&&u<M.lie)h.tall=.5;else if(h.tall<7){h.tall+=dt*(e?2.7:1.9)*(1+.75*Math.sin(h.tall*2.6));const y=this.ground(P.x,P.z)+.9+h.tall,d=P.y-y;if(d>-.8)P.y-=d>.8?d:(d+.8)**2/3.2}/* its sister lifts herself like a hammer, a whole neck is about to come down there: it gets up out of the way */h.room??=0;soft(h,'room',!B&&sis.act==='slam'&&sis.t<MOVES.slam.T-MOVES.slam.rise?1:0,5,dt);if(h.room>.001)P.y=mix(P.y,Math.max(P.y,this.ground(P.x,P.z)+4.5),h.room);/* it would hang between the eye and him: down, along the ground, and to the side (h.bow 0..1 and h.aside, radians: the fight says so) */{/* out of breath it hangs there, and every breath lifts it a little */if(h.sag>.01)P.y=mix(P.y,Math.min(P.y,this.ground(P.x,P.z)+(e?1.0:1.25)+.30*(L.vol-.4)),h.sag)}{const k=h.duck*(1-h.room)*(1-.45*Kn.start);if(k>.01&&!(down&&u<M.lie))P.y=mix(P.y,Math.min(P.y,this.ground(P.x,P.z)+(e?.95:1.15)+.10*cl(L.hy*6,-1,1)),k)}{/* a neck that has to turn back at its end does not reach so far, and one that has too much to lay into its S reaches further */soft(h,'pull',cl(R.over*1.5+Math.max(0,h.pull)*.85,0,.45)-cl((R.spare-.45)*.4,0,.4),5,dt);const k=1-(h.pull<0?h.pull*(1-Math.max(Kn.back,Math.min(1,Math.abs(Kn.aside)*2))):h.pull);P.x=rx+(P.x-rx)*k;P.z=rz+(P.z-rz)*k;P.y=ry+(P.y-ry)*mix(1,k,.7)}
  /* --- what it looks at: looks, waits until that has gone too far, looks again --- *//* what the one has lost the other one takes: it does not look away meanwhile, and it hurries */if(!B&&(S.know.gone>.35&&S.act!=='die'&&!S.dying))Kn.start=Math.max(Kn.start,.7);/* and as long as neither has him this one does all it can: it is alone when the other strikes, lies there or is dead */if(!B&&Kn.gone>.15&&(S.act!=='idle'||S.know.gone>.15||this.act&&this.B.e===S.e))Kn.start=1;const eye=L.eyes==='sister'&&near>11&&!(S.know.gone>0)?{x:sis.pos.x,y:sis.pos.y-1.1,z:sis.pos.z}:p;h.focus=eye;{const k=KS*3;/* from where the skull is, not from where it wants to be */Kn.wish(dt,{x:R.x[k],y:mix(P.y,R.x[k+1],.5),z:R.x[k+2]},eye,eye===p?this.run:NONE,L,B?1:.58);h.gY=h.gY===undefined?Kn.y:h.gY+wrap(Kn.y-h.gY);h.gP=Kn.x;if(h.dY===undefined){h.dY=h.gY;h.dP=h.gP}{/* the further the neck is stretched the less it can look back along itself; and from the one shoulder to the other it comes round over the front, never through its own back */const bx=P.x-rx,bz=P.z-rz,b=Math.atan2(bx,bz),far=Math.hypot(bx,P.y-ry,bz),most=B?mix(2.5,1.1,ss(4.4,6.4,far)):mix(3.05,1.25,ss(4.1,6.6,far));let to=h.dY+wrap(h.gY-h.dY);h.turned=wrap(h.gY-b);if(!B){h.dY=b+wrap(h.dY-b);to=b+Kn.round(dt,wrap(h.gY-b),wrap(h.dY-b),most)}{const g=Kn.k,q=1+.5*Kn.start-.3*h.sag;heavy(h,'dY',to,g.gain*2,g.most*q,g.pull*q,dt);if(!B)Kn.leash(dt,h,'dY',Math.atan2(R.D.x,R.D.z))}h.keen??=0;soft(h,'keen',ss(.12,.45,Math.abs(wrap(h.dY-Math.atan2(R.D.x,R.D.z)))),9,dt);Kn.sees(dt,wrap(h.gY-Math.atan2(R.D.x,R.D.z)),near,calm>.3||!!B||h.sag>.5);if(Kn.found===.5&&!B)L.lick=-1}heavy(h,'dP',h.gP,K.turn*2,e?3.8:2.2,e?24:11,dt)}
  /* the ice end lifts a good part of her forebody off the ground with its neck; the fire end keeps its own down, but for a moment */soft(h,'rear',down?0:B?(e?.30:1):lead&&go?0:e?.35*h.guard:lead?1:mix(1,.35,ss(1,4,this.v)),B?2.6:lead&&go?3.4:1.5,dt);const rear=h.rear,solid=rear>.02&&!down?BACK-REAR-3:SOLID;
  let hv_=0,Y=h.dY+L.dy+L.hY,X=h.dP+L.dp+L.hP,roll=L.roll+L.dr+L.hR,key='stands',W=6,up=99,hold=true,sub=4,sure=12,drag=.6,exact=solid,rub=.1,ff=.5,z=1;const wn=R.w,gn=R.g;for(let k=0;k<=KS;k++){const j=cl((k-BACK)/JOINTS);wn[k]=k<=solid?9:k<=BACK?mix(mix(30,12,cl((k-SOLID)/(BACK-SOLID))),7,rear):(mix(4.4,10,j*j)+14*ss(.72,1,j))*(e?1.3:1);gn[k]=0}
  /* --- on the move: along the way the head has drawn, low, the skull steady over it --- */const lies=races||/* winding tight round him: both ends belong to the ring, or it never shuts; they look in at him from there */this.drive.mode==='circle'&&(this.drive.r||9)<5.5&&this.v>1.2||(lead?this.v>6.1:this.v>(this.act==='loop'?5.4:6.6));soft(h,'b',!B&&lies&&w.paved(e,NECK+3)?1:0,lead?2.6:2.2,dt);if(h.b>.001&&!w.paved(e,NECK+.6)){this.seat(h);h.b=h.b_=0}soft(h,'first',lead?1:0,2.2,dt);soft(h,'run',this.v,4,dt);const m=B?0:h.b,o={},fo=h.first;
  to.jaw=.045+L.jaw;to.tongue=L.tongue;to.throat=L.throat;to.pouch=L.pump+.55*L.throat;to.lid=.13+L.lid;to.eye=1;h.fl=.10+.5*L.throat;h.want={clench:L.clench,skew:L.skew,wide:.42};let qj=L.act?20:9,curve=true;if(!B)to.jaw=Math.max(to.jaw,.85*(h.mime?.jaw||0));if(h.sag>.01&&!B){const v=h.sag;to.jaw=mix(to.jaw,.36+.22*L.vol,v);to.eye=mix(1,.62,v);to.lid=mix(to.lid,.42,v);to.tongue=Math.max(to.tongue,.5*v);X-=.20*v}if(races&&!B){to.jaw=Math.max(to.jaw,.5);to.lid=.3;h.fl=Math.max(h.fl,.7);h.want.wide=.08}
  if(B&&t<M.wind){/* gathers: the skull draws back over its own loops and grows still */const k=ss(0,M.wind-M.still,t),a=Math.atan2(h.aimed.x-rx,h.aimed.z-rz);if(B.ca===undefined){B.ca=face;B.cav=h.facev||0}heavy(B,'ca',B.ca+wrap(face+cl(wrap(a-face),-1.9,1.9)-B.ca),9,2.7,20,dt);const c=B.ca,f=2.5,y=(e?2.35:3.35)+.4*B.lift,x=rx+Math.sin(c)*f+Math.cos(c)*B.sgn*.55,v=rz+Math.cos(c)*f-Math.sin(c)*B.sgn*.55;P.x=mix(P.x,x,k);P.z=mix(P.z,v,k);P.y=mix(P.y,this.ground(x,v)+y,k);/* it looks at him from where it is, not from where it wants to be. When he stands under her neck it is past him already: it draws back over him as quickly as it can, and is turned the way the neck comes, or it would look over its own back when it is there */const sx=h.aimed.x-R.x[KS*3],sz=h.aimed.z-R.x[KS*3+2],past=1-ss(.6,3.2,sx*Math.sin(c)+sz*Math.cos(c)),dx=mix(mix(h.aimed.x-P.x,sx,.6),h.aimed.x-rx+Math.sin(c),past),dz=mix(mix(h.aimed.z-P.z,sz,.6),h.aimed.z-rz+Math.cos(c),past),l=Math.hypot(dx,dz)||1;B.past=Math.max(B.past||0,past);if(B.ya===undefined){B.ya=h.dY;B.yav=h.dYv||0}/* he may run away under her: she turns after him, she does not whirl */heavy(B,'ya',B.ya+(l>1.2?wrap(Math.atan2(dx,dz)-B.ya):0),14,5.2,42,dt);Kn.leash(dt,B,'ya',Math.atan2(R.D.x,R.D.z));Y=B.ya+L.dy;X=mix(X,Math.atan2(.6-P.y,Math.max(2.5,l-2)),ss(.1,.8,k));roll*=1-k;/* strung like a bow it trembles */const s=ss(.75,1,k)*.011;P.x+=Math.sin(t*71)*s;P.y+=Math.sin(t*63+1)*s;key='gathers';W=4.5+4*(B.past||0);ff=.55;for(let j=1;j<=BACK;j++)wn[j]=9;exact=0;to.jaw=.04+.12*ss(.80,.95,k)+.06*L.jaw;to.tongue=0;to.throat=.55*ss(.3,.9,k);to.lid=mix(.15,.42,k);to.rattle=.55*ss(.35,.8,k);h.fl=ss(.2,.9,k);h.want.wide=mix(.42,.05,k);h.want.clench=.55*k;h.pin=null}
  else if(B&&t<hit){/* and lets go. The skull goes straight at the place it has looked at; everything behind it is pulled along */if(!B.p0){/* from where it really is */const n=[R.x[KS*3],R.x[KS*3+1],R.x[KS*3+2],h.off.p[3]+wrap(Math.atan2(R.D.x,R.D.z)-h.off.p[3]),Math.asin(cl(R.D.y,-1,1))],far=Math.hypot(h.aimed.x-rx,h.aimed.z-rz),l=Math.hypot(h.aimed.x-n[0],h.aimed.z-n[2])||1;/* a neck that is pulled out straight strikes in its own line: from where it stands when the coil has fired, not from where that has drawn it to */const o=w.at(w.root(e),{});let y1=Math.atan2(h.aimed.x-n[0],h.aimed.z-n[2]);y1+=cl(wrap(Math.atan2(h.aimed.x-o.x,h.aimed.z-o.z)-y1),-.10,.10)*ss(8.5,11,far);/* it strikes where it looks. Whoever has got out of there it misses */y1=n[3]+cl(wrap(y1-n[3]),-.75,.75);const dx=Math.sin(y1)*l,dz=Math.cos(y1)*l,x=mix(-.78,-.24,ss(3.5,8,l));B.p0=[n[0],n[1],n[2],n[3],n[4]];B.dir=[dx/l,dz/l];B.x1=x;const c=2.1*Math.cos(x);B.p1=[n[0]+dx-dx/l*c,0,n[2]+dz-dz/l*c];B.p1[1]=this.ground(...[B.p1[0],B.p1[2]])+.66-2.2*Math.sin(x);B.y1=y1}
   const k=cl((t-M.wind+dt)/M.go),s=k**1.65,a=B.p0,c=B.p1;P.x=mix(a[0],c[0],s);P.z=mix(a[2],c[2],s);P.y=mix(a[1],c[1],s**1.35)+.25*Math.sin(Math.PI*s);Y=a[3]+wrap(B.y1-a[3])*ss(0,.6,k);X=mix(a[4]+.14*Math.sin(Math.PI*k),B.x1,ss(.35,1,k));roll=0;key='goes';W=60;exact=0;to.jaw=k<.12?.25:1.32;qj=48;to.throat=.7;to.lid=.30;h.fl=.8;h.want.wide=.04;h.want.clench=0}
  else if(B){/* it has struck the ground, and the blow comes back through her */if(!B.p1){/* somebody has set it into the middle of a blow it never dealt: it lies where it is */const i=KS*3,y=N.yaw[JOINTS];B.p1=[R.x[i],R.x[i+1],R.x[i+2]];B.p0=[...B.p1,y,h.p];B.y1=y;B.x1=-.05;B.dir??=[Math.sin(y),Math.cos(y)]}if(!B.p2){B.p2=[B.p1[0],B.p1[1],B.p1[2],B.p0[3]+wrap(B.y1-B.p0[3]),B.x1];/* it lies where it has really come down. If something was in its way, that is short of the place, and nothing drags it on */const i=KS*3,a=R.x[i]-B.p1[0],b=R.x[i+2]-B.p1[2];if(Math.hypot(a,b)>.45){B.p2[0]=R.x[i];B.p2[2]=R.x[i+2];B.p2[3]=h.off.p[3]+wrap(Math.atan2(R.D.x,R.D.z)-h.off.p[3])}B.high=R.x[i+1]-B.p1[1]>.8}/* where the other skull has just come down there is no room for this one: it glances off and comes to lie beside it */if(sis.B?.p2&&u<1.1){const O=sis.B.p2,A=B.dir,C=sis.B.dir;let n=2.15,X=0,Z=0;for(let a=0;a<4;a++)for(let c=0;c<4;c++){const m=a*.95+.62,o=c*.95+.62,x=B.p2[0]+A[0]*m-O[0]-C[0]*o,z=B.p2[2]+A[1]*m-O[2]-C[1]*o,l=Math.hypot(x,z);if(l<n)n=l}if(n<2.15){/* aside, away from its middle */X=B.p2[0]+A[0]*2-O[0]-C[0]*2;Z=B.p2[2]+A[1]*2-O[2]-C[1]*2;let l=Math.hypot(X,Z);if(l<.15){X=A[1]*(e?1:-1);Z=-A[0]*(e?1:-1);l=1}const s=Math.min((2.15-n)*.6,5.5*dt);B.p2[0]+=X/l*s;B.p2[2]+=Z/l*s}}const dx=B.dir[0],dz=B.dir[1],D=B.p2,out=1-Math.exp(-u*11),sk=.62*out,T=u-M.lie,wob=B.seed,c=B.c=(B.c??u)+(B.c===undefined?0:dt);/* c: its own clock. The rules may hold it down for longer (h.t stands still), its flesh goes on. */if(T<-.9&&c>B.heave.at(-1)+.75)B.heave.push(c+.25+.6*R0());
   /* it tries to get up, twice, and falls back */let hv=0;hv_=0;for(const [i,b] of B.heave.entries()){const v=c-b;if(v>0&&v<.62){const a=ss(0,.30,v)*(1-ss(.34,.50,v));hv=hv_=Math.max(hv,a*(i?1:.6));if(v>=.47&&v-dt<.47){this.shiver=Math.max(this.shiver,i?.24:.14);this.wave(e?LONG-2:2,{k:.35,v:12,T:.9})}}}
   const x=D[0]+dx*sk,v=D[2]+dz*sk,gy=this.ground(x,v),bounce=.34*Math.exp(-u*7)*Math.abs(Math.sin(u*13)),lie={x:x-dx*.28*ss(.2,1.5,u),y:gy+.72+bounce+hv*.55+.02*Math.sin(c*5+wob),z:v-dz*.28*ss(.2,1.5,u)},ly=D[3]+.16*B.roll*ss(.05,.5,u)+.045*Math.sin(c*2.9+wob)*ss(.4,.9,u)+.09*hv*B.roll,lx=mix(D[4],-.015,ss(0,.16,u))+.10*bounce*3+hv*.20,lr=.24*B.roll*ss(.02,.30,u)+.03*Math.sin(c*2.1+wob);
   const wk=.5+.5*Math.sin(c*6.1+wob+Math.sin(c*2.3)*1.6),work=ss(.30,.7,u);to.jaw=u<.05?.10:mix(.20,.12+.42*wk*wk,work)+.25*hv;h.want.skew=Math.sin(c*4.7+wob)*work*.9;h.want.clench=(1-wk)*work*.7+(u<.25?1-u*4:0);to.tongue=.28*ss(.35,.8,u);to.throat=.25*hv;to.lid=mix(.95,.42,ss(.10,.75,u))+.25*Math.max(0,Math.sin(c*3.3+wob))*work-.2*hv;to.eye=mix(.55,1,ss(.2,1,u));h.want.wide=mix(1,.55,ss(.3,1.4,u));h.fl=.3*(1-ss(0,.7,u))+.35*hv;qj=u<.09?55:8;
   if(T<0){P.x=lie.x;P.y=lie.y;P.z=lie.z;Y=ly;X=lx;roll=lr;key='lies';W=300;exact=u<.5?0:SOLID;/* its muscles let go, and then only its weight counts */for(let j=1;j<=KS;j++){const a=(j-BACK)/JOINTS;wn[j]=mix(34,3,ss(.05,.5,u));gn[j]=(j>BACK-REAR?mix(2.5,1.25,ss(.35,.8,u))-1.8*hv*Math.sin(Math.PI*cl(a)):mix(2.5,1.3,ss(.35,.8,u)))}/* the ground throws the blow back into her: a hump that runs from the skull toward her middle, lower and slower the further it gets, and is gone before it is there */for(let j=0;j<=KS;j++){const s=(KS-j)*LINK,at=(u+.02)/(.045+.0022*s)-s,w=1.5;if(at>0&&at<w){const k=Math.exp(-s/7.5)*Math.sin(Math.PI*at/w)*dt*(B.sister?.6:1);R.jolt[j]=62*k;R.side[j]=B.sgn*26*k*Math.cos(s*.9)}}up=hv>.02?99:mix(3,4,ss(.3,.9,u))}
   else{/* gets up: first the neck lifts, it drags the skull along with it over the earth, and that comes up last, shakes itself, and looks for him */const k=ss(.04,1,T/M.rise),y=ss(.22,1,T/M.rise),over=1-Math.exp(-T*3);const back=B.drag*ss(0,.4,T);P.x=mix(lie.x-dx*back,P.x,k);P.z=mix(lie.z-dz*back,P.z,k);P.y=mix(lie.y,P.y,y)+.45*Math.sin(Math.PI*cl(T/M.rise))*y;/* the eyes come first: it looks for him, not at the hole it has bitten */Y=ly+wrap(Y-ly)*ss(.10,.60,T/M.rise);X=mix(mix(lx,-.36,ss(.15,.65,T/M.rise)),X,ss(.55,1,T/M.rise));roll=mix(lr,roll,ss(.2,.8,T/M.rise));key='rises';W=9;void over;for(let j=1;j<=KS;j++){const a=cl((j-BACK)/JOINTS),r=ss(a*.26,a*.26+.34,T);if(j>BACK){wn[j]*=r*.9;gn[j]=1-r}}ff=.4;to.jaw=mix(to.jaw,.10,ss(.2,.8,T));to.tongue*=1-ss(0,.5,T);to.lid=mix(to.lid,.16,ss(.3,1,T));h.want.wide=mix(.55,.3,cl(T));h.fl=.35*Math.sin(Math.PI*cl(T/M.rise));L.side=L.side_=L.Side=B.sgn>0?.55:Math.PI-.55;if(T>=M.rise*.86&&!B.done){B.done=1;L.cue(B.rise)}}}
  /* the free one leans in between him and the one that lies there */if(h.guard>.01){const T=S.rod.x,i=KS*3,mx=(p.x*.45+T[i]*.55)-P.x,mz=(p.z*.45+T[i+2]*.55)-P.z,l=Math.hypot(mx,mz)||1,k=Math.min(l,e?2.0:1.3)*h.guard/l;P.x+=mx*k;P.z+=mz*k}
  /* two heads never stand in the same air: the one that has nothing to do gives way */{const a=h.way??={x:0,z:0,x_:0,z_:0};let ax=0,az=0;if(!B){const T=S.rod.x,i=KS*3,u=S.act==='bite',[dx,dz,dy]=(()=>{/* from skull to snout, both of them: where they are nearest to each other */let b=[9,9,9],n=99;/* and where they will be in a moment */const A=R.v,B=S.rod.v,f=.22,vx=cl(A[i]-B[i],-9,9)*f,vz=cl(A[i+2]-B[i+2],-9,9)*f;for(let a=0;a<4;a++)for(let c=0;c<4;c++){const m=a*1.05,o=c*1.05,x=P.x+R.D.x*m-T[i]-S.rod.D.x*o+vx,z=P.z+R.D.z*m-T[i+2]-S.rod.D.z*o+vz,y=P.y+R.D.y*m-T[i+1]-S.rod.D.y*o,l=Math.hypot(x,z);if(l<n){n=l;b=[x,z,y]}}return b})(),l=Math.hypot(dx,dz)||1,r=u?4.6:3.7,k=ss(4.5,1.5,Math.abs(dy))*Math.max(0,r-l)*(lead&&!u?.45:1.15);let nx=dx/l,nz=dz/l;/* aside of his way, not toward him */const hx=p.x-P.x,hz=p.z-P.z,hl=Math.hypot(hx,hz)||1,d=(nx*hx+nz*hz)/hl;if(d>0){nx-=hx/hl*d;nz-=hz/hl*d;const q=Math.hypot(nx,nz)||1;nx/=q;nz/=q}ax=nx*k;az=nz*k;/* nor does a snout poke into the other one's neck */let q=2.7,X=0,Z=0;for(let c=0;c<4;c++){const m=c*1.05,x=P.x+R.D.x*m,y=P.y+R.D.y*m,z=P.z+R.D.z*m;for(let k=BACK-8;k<KS-1;k+=2){const i=k*3,f=.30,dx=x-T[i]-cl(S.rod.v[i]-R.v[KS*3],-9,9)*f,dz=z-T[i+2]-cl(S.rod.v[i+2]-R.v[KS*3+2],-9,9)*f,d=Math.hypot(dx,y-T[i+1],dz);if(d<q){q=d;const l=Math.hypot(dx,dz)||1;X=dx/l;Z=dz/l}}}ax+=X*(2.7-q)*1.3;az+=Z*(2.7-q)*1.3}soft(a,'x',ax,3.2,dt);soft(a,'z',az,3.2,dt);P.x+=a.x*(1-m*.6);P.z+=a.z*(1-m*.6)}
  /* and he has to come to it: as long as it does not strike, its snout does not push him about */{const a=h.shy??={x:0,z:0,x_:0,z_:0};let ax=0,az=0;if(!B){const dx=P.x-p.x+cl(R.v[KS*3],-12,12)*.16,dz=P.z-p.z+cl(R.v[KS*3+2],-12,12)*.16,l=Math.hypot(dx,dz)||1,f=cl(-(dx*R.D.x+dz*R.D.z)/l),r=mix(mix(2.3,5.0,f),1.6,ss(3.6,5.6,P.y-(p.y||0)));if(l<r){ax=dx/l*(r-l);az=dz/l*(r-l)}}soft(a,'x',ax,11,dt);soft(a,'z',az,11,dt);P.x+=a.x;P.z+=a.z}
  /* out of breath it does not give way to him either: when he comes up to it, or goes over it, it stays where it is and only its look goes after him */{const k=KS*3,on=!B&&h.sag>.5&&near<(h.stay?4.4:3.6);if(on&&!h.stay)h.stay=[R.x[k],R.x[k+2]];else if(!on&&h.stay&&!(h.stays>.02))h.stay=null;h.stays??=0;soft(h,'stays',on?1:0,on?14:3,dt);if(h.stay){P.x=mix(P.x,h.stay[0],h.stays);P.z=mix(P.z,h.stay[1],h.stays)}}
  if(!(m>0))h.round=0;const v5=this.over(h,key,P,Y,X,dt,W);Y=v5[3];X=v5[4];
  /* --- on the way --- */if(m>0){const r=w.root(e),G2=mix(.35,mix(2.0,1.15,ss(2,6.5,h.run))+(L.u-4)*.22+L.hy,fo)*(1-.66*h.sag)/* out of breath it drags its head along just over the ground */,s=TQ;for(let j=1;j<=JOINTS;j++){w.at(r+g*j*LINK/STEP,o);const c=j/JOINTS;s[j*3]=o.x;s[j*3+2]=o.z;s[j*3+1]=this.ground(o.x,o.z)+o.l+mix(girth(ROOT[e])*SIT,.74,c)+G2*ss(.12,1,c)}const i=JOINTS*3;P.x=mix(P.x,s[i],m);P.y=mix(P.y,s[i+1],m);P.z=mix(P.z,s[i+2],m);const u=Math.min(r+g*(NECK+1.7)/STEP,w.P.length-4),y=w.yaw(Math.max(2,u))+(e?0:Math.PI),eye=.30*fo;{let d=wrap(y+(races?1.1*Math.sin(wrap(Y-y))*eye:cl(wrap(Y-y),-1.3,1.3))-Y);/* the way round it has begun it goes on */if(h.round&&d*h.round<0&&Math.abs(d)>1.9)d+=h.round*TAU;else h.round=Math.sign(d);Y+=d*m}X=mix(X,-.05-.16*h.sag+.35*cl(X,-.4,.2)*fo+L.dp,m);roll*=1-.6*m}
  /* when both strike the one that comes later lies over the other */const late=B&&S.B&&(t<S.t||t===S.t&&e);/* the skull keeps clear of the ground and of her own back */{/* it sees what it comes upon */const see=(x,z,i)=>B?Math.max(this.floor(x,z,e,i),R.loops(x,z,u<-M.go),late?S.rod.loops(x,z,true,KS+1):-9):Math.max(this.floor(x,z,e,i),this.floor(x+cl(R.v[KS*3],-9,9)*.24,z+cl(R.v[KS*3+2],-9,9)*.24,e,i),over(x,z)),/* and the one that goes before lifts itself over its sister */over=(x,z)=>{let y=-9;if(lead)for(let c=-2;c<4;c++){const T=S.rod.x,i=KS*3,o=c*1.0,d=Math.hypot(T[i]+S.rod.D.x*o-x-cl(R.v[i]-S.rod.v[i],-9,9)*.2,T[i+2]+S.rod.D.z*o-z-cl(R.v[i+2]-S.rod.v[i+2],-9,9)*.2);y=Math.max(y,T[i+1]+S.rod.D.y*o<P.y+.6?mix(-1,T[i+1]+S.rod.D.y*o+.95,ss(3.4,1.7,d)):-9)}return y},y0=P.y,X0=X,lo=see(P.x,P.z,9)+(B?.70:.88);P.y=Math.max(P.y,lo);const c=Math.cos(X),H=HEAD[e],x=P.x+Math.sin(Y)*c*H,z=P.z+Math.cos(Y)*c*H,f=see(x,z,10)+(B?.62:.92);if(P.y+Math.sin(X)*H<f){const from=Math.asin(cl((R.x[KS*3+1]-R.x[KS*3-11])/(4*LINK),-1,1)),most=B&&u>=0?.22:cl(from+.6,.05,.55),need=Math.asin(cl((f-P.y)/H,-1,.8));if(need>X){X=Math.max(X,Math.min(need,most));P.y=Math.max(P.y,Math.min(f-Math.sin(X)*H,lo+2))}}/* she lifts it over, it does not hop */const dy=P.y-y0,dX=X-X0;if(B&&t<hit+.1||h.ly===undefined){h.ly=h.ly_=dy;h.lx=h.lx_=dX}else{soft(h,'ly',dy,dy>h.ly?22:7,dt);soft(h,'lx',dX,dX>h.lx?22:7,dt);P.y=y0+h.ly;X=X0+h.lx}/* and lying there it is no higher than the neck behind it can have come */if(down&&u<M.lie&&h.ly>.05){const q=Math.max(y0,R.x[KS*3-8]+.30);if(P.y>q){P.y=q;h.ly=q-y0}}}
  {const w=B&&t>M.wind*.6&&u<.5;soft(R,'look',w?.36:B||races?.24:.40,w?14:3,dt)}const c=Math.cos(X);R.Q.x=Math.sin(Y)*c;R.Q.y=Math.sin(X);R.Q.z=Math.cos(Y)*c;R.roll=roll;if(m>0){/* and the neck comes along with it */const d=P.y-TQ[JOINTS*3+1];for(let j=1;j<=JOINTS;j++)TQ[j*3+1]+=d*(j/JOINTS)**1.6*m}
  if(curve){/* lying it folds to the side, and no more over the ground than its own thickness */const s0=B?mix(.55,.02,down&&u<M.lie?1:0):0,sd=B?(B.sgn>0?s0:Math.PI-s0):L.side;soft(h,'sway',B?0:1,B?5:1.6,dt);R.rip=(e?.34:.42)*(1-.7*L.still);R.ph=(R.ph+dt*(e?1.25:.62)*(.55+.75*L.vol)*(1-.8*L.still))%TAU;if(rear<.98)R.curve(P,R.Q,sd,B&&u>-M.go&&u<M.lie?Math.atan2(q[b0]-q[b0-6],q[b0+2]-q[b0-4]):a0,B&&u>=0&&u<M.lie?.02:.14,BACK,1,h.sway);/* reared up: the same from further back, and steeper out of the ground */if(rear>.02){const k0=BACK-REAR,i=k0*3;R.curve(P,R.Q,sd,Math.atan2(q[i]-q[i-6],q[i+2]-q[i-4]),.62,k0,ss(0,1,rear),h.sway)}/* half way between two shapes a neck would be too short: it bows by itself until it is nearly there */if(m>0){const M=ss(.6,1,m);for(let j=1;j<=JOINTS;j++){const i=(BACK+j)*3;for(let a=0;a<3;a++)q[i+a]=mix(q[i+a],TQ[j*3+a],M);wn[BACK+j]=mix(wn[BACK+j],17,m)}}}else for(let j=1;j<JOINTS;j++){const i=(BACK+j)*3;for(let a=0;a<3;a++)q[i+a]=R.x[i+a]}
  /* nor does one neck go through the other, or a skull through its own */if(!B){const T=S.rod.x,U=R.x,near=(i,a,b,c)=>{const dx=U[i]-a,dy=U[i+1]-b,dz=U[i+2]-c,d=Math.hypot(dx,dy,dz);if(d<n){n=d;x=dx/(d||1);y=dy/(d||1);z=dz/(d||1)}};let x,y,z,n;for(let j=BACK+2;j<KS;j++){const i=j*3;x=y=z=0;n=1.95;for(let u=BACK-4;u<=KS;u++)near(i,T[u*3],T[u*3+1],T[u*3+2]);for(let u=j+7;u<=KS+5;u++){const k=Math.min(u,KS)*3,o=(u-Math.min(u,KS))*LINK;near(i,U[k]+R.D.x*o,U[k+1]+R.D.y*o,U[k+2]+R.D.z*o)}if(n<1.95){const f=(1.95-n)*1.15*ss(0,3,j-BACK);q[i]+=x*f;q[i+1]+=Math.max(0,y)*f;q[i+2]+=z*f}/* her neck bends round him */const hx=q[i]-p.x,hz=q[i+2]-p.z,hd=Math.hypot(hx,hz)||1,r=2.3*ss(3.6,2.4,q[i+1]-(p.y||0))*ss(0,4,j-BACK);if(hd<r){q[i]+=hx/hd*(r-hd);q[i+2]+=hz/hd*(r-hd)}}}
  for(let j=1;j<4;j++){/* the neck goes into the skull in the skull's own direction */const i=(KS-j)*3,f=[1,.7,.35][j-1];q[i]=mix(q[i],P.x-R.Q.x*LINK*j,f);q[i+1]=mix(q[i+1],P.y-R.Q.y*LINK*j,f);q[i+2]=mix(q[i+2],P.z-R.Q.z*LINK*j,f)}
  q[KS*3]=P.x;q[KS*3+1]=P.y;q[KS*3+2]=P.z;ff=mix(ff,1,m);
  {const goes=B&&t>=M.wind&&t<hit,just=down&&u<.12,T=u-M.lie,G=1.1*this.v;for(let j=0;j<=KS;j++){const i=j*3,g0=this.ground(R.x[i],R.x[i+2]);R.F[j]=j<=BACK?Math.min(g0+girth(seatS(j))*SIT*.98,q[i+1]):g0+mix(girth(ROOT[e])*SIT,.70,(j-BACK)/JOINTS);const lies=j<=exact;if(lies){wn[j]=16;gn[j]=1.15}R.lies[j]=lies?1:0;R.ff[j]=lies?1:ff;R.im[j]=1;R.cap[j]=lies?50:B?70:58+30*Kn.start*(1-.6*h.sag);R.top[j]=(lies?3.2:(e?6.2:4.6)+(B?0:2.6*Kn.start*(1-.8*h.sag)))+(B?t<M.wind?4:1:0)+G;
    if(B&&u<M.lie){/* gathering, striking, lying: what is on the ground stays on it. How much of her has a part in the blow: her middle is the anchor, it does not stir */const f=ss(5,15,j),low=j<=(t<M.wind&&rear>.02?BACK-REAR:BACK);if(low&&!lies){R.lies[j]=1;gn[j]=down?mix(2.6,1.2,ss(.3,.7,u)):1.15}if(goes||just){wn[j]=mix(16,mix(60,130,ss(BACK,KS,j)),f);R.cap[j]=mix(200,3200,f);R.top[j]=mix(6,95,f);R.ff[j]=1;R.im[j]=mix(.25,1,f);if(!low)gn[j]=.25}else if(down&&!lies){const k=ss(.12,.5,u);wn[j]=mix(16,wn[j],f);R.cap[j]=mix(200,mix(700,140,k),f);R.top[j]=mix(6,mix(45,9,k),f);if(!low)R.lies[j]=ss(.08,.35,u)*(1-hv_)}}}
   /* the skull is led, and the rest hangs on it */if(goes||just){R.im[KS]=.15;wn[KS]=170}else if(down&&u<M.lie)wn[KS]=mix(90,26,ss(.12,.5,u));/* on top of her sister it only slides down as she falls */if(B&&down&&u<M.lie&&(B.high&&=R.x[KS*3+1]-q[KS*3+1]>.35)){R.lies[KS]=1;gn[KS]=2;wn[KS]=20;R.cap[KS]=200}R.rise=up<99||goes||just?up:7+.6*this.v;Object.assign(R.turn,goes||just?{w:90,most:40}:down&&u<M.lie?{w:26,most:9}:B&&t<M.wind?{w:20,most:6.5}:races?{w:e?13:9,most:e?3.6:2.4}:/* it is quick when he has got away from it, and steady when it has him: the neck under it is never quite still */{w:mix(e?11:9,e?22:18,h.keen),most:(e?6:5)*(1-.4*h.sag)});R.turn.look=R.look*1.1}
  N.base=N.base+wrap(a0-N.base);if(B&&t>=M.wind&&t<hit+.034)h.due=['bite',1.15];h.a=wrap(h.dY-N.base);h.p=h.dP;return qj}

 /* the shape a neck has to take so that the snout comes down on p. Its way in (a) and its arch are searched for; the length of it stays what it is */
 shoot(h,p,dash=0){const N=this.necks[h.e],b=N.base,x=p.x-N.x[0]-Math.sin(b)*dash,z=p.z-N.z[0]-Math.cos(b)*dash,want=Math.hypot(x,z),dir=wrap(Math.atan2(x,z)-b),y=(p.y||0)+.75-N.y[0],turn=[0,.42,.92,1.0,1];const up=(A,B)=>[0,1,2,3].map(i=>A*1.15*Math.cos(Math.PI*i/4)+B+(i?0:.10)).concat([-.16-.22*A]);let best=null,a=dir;
  for(let k=0;k<5;k++){const side=turn.map(v=>v*a);let lo=0,hi=1.8,u,q;const level=A=>{let c=-1,d=1;for(let i=0;i<10;i++){const B=(c+d)/2;q=N.try(up(A,B),side,0,.35);if(q.y>y)d=B;else c=B}u=up(A,(c+d)/2);return Math.hypot(q.x,q.z)};for(let i=0;i<9;i++){const A=(lo+hi)/2;if(level(A)>want)lo=A;else hi=A}const err=wrap(dir-Math.atan2(q.x,q.z));best={up:u,a,turn,d:Math.hypot(q.x,q.z)};if(Math.abs(err)<.01)break;a=cl(a+err,-2.6,2.6)}return best}

 // what is told, and what it does to her
 beat(h,name){const m=h.mouth,k=girth(0);void k;this.tell(name,h);
  if(name==='bite_goes'){/* what is thrown forward pushes back */const g=h.e?1:-1;this.flesh.kick(h.e?SEAT[1]-13:SEAT[0]+13,4,-g*1.5)}
  if(name==='bite_hits'){/* the skull stands, and all that comes behind it runs up on it: that goes back through her and dies away */const g=h.e?1:-1;this.flesh.kick(h.e?SEAT[1]-6:SEAT[0]+6,4.5,g*3.4);this.wave(h.e?LONG:0,{k:.8});this.shiver=Math.max(this.shiver,.35);this.tell('ground_hit',h,{strength:.6,r:1.6})}
  if(name==='slam_hits'){this.wave(h.e?LONG-3:3,{k:1.3});this.shiver=1;const N=this.necks[h.e],n=JOINTS;this.tell('ground_hit',h,{strength:1,r:2.6,x:N.x[n],z:N.z[n],x2:N.x[4],z2:N.z[4]})}
  if(name==='head_falls'){this.wave(h.e?LONG-2:2,{k:.6});this.shiver=Math.max(this.shiver,.4);this.tell('ground_hit',h,{strength:.5,r:1.6})}
  if(name==='head_lies')h.open=true;if(name==='head_rises')h.open=false;if(name==='breath_off')h.breath.on=false;void m}
 // a capsule that hurts now, from the neck to the snout
 danger(h,kind,r){const N=this.necks[h.e],n=JOINTS;let ex=N.tip.x,ez=N.tip.z,sx=N.x[n],sz=N.z[n];if(kind==='bite'&&h.B){/* so quick a snout is a metre further on in every picture: the blow comes from where it met him on its way, not from beside him where it is already */const w=h.B.tip,p=this.hero,q=h.B.tip=[ex,ez];if(w&&p)for(let u=0;u<1;u+=.1){const x=mix(w[0],q[0],u),z=mix(w[1],q[1],u);if(Math.hypot(x-p.x,z-p.z)<r+.25){sx+=x-ex;sz+=z-ez;ex=x;ez=z;break}}}this.hits.push({id:h.id,kind,head:h.name,x:kind==='slam'?N.x[3]:sx,z:kind==='slam'?N.z[3]:sz,x2:ex,z2:ez,y:Math.min(N.tip.y,N.y[n]),r,dir:[Math.sin(N.yaw[n]),Math.cos(N.yaw[n])]})}

 /* ---- over the ground ---- */
 // turns the way she goes: towards a direction, with the snaking on it, round what stands there
 steer(want,o={}){const {wave=PACE.swing,most=PACE.turn,gain=.55}=o;return(x,z,yaw,e)=>{const w=this.way,A=wave*Math.sin(w.laid/PACE.wave*TAU);let to=want(x,z,yaw,e),k=wrap(to-yaw);k=cl((k+A)*gain,-most,most);
   /* the cart, the post, the farm things: she goes round them */const sx=Math.sin(yaw),cz=Math.cos(yaw);let near=9;for(const s of this.solids){if(s[2]>2.5)continue;const dx=s[0]-x,dz=s[1]-z,f=dx*sx+dz*cz,l=dx*cz-dz*sx,r=s[2]+GIRTH*1.35;if(f>-.5&&f<6.5&&Math.abs(l)<r&&f<near){near=f;const q=ss(6.5,2.0,f)*cl((r-Math.abs(l))/.8);k=-(l>=0?1:-1)*most*1.15*q+k*(1-q)}}return k}}
 // the head that goes before draws the way, and the rest of her goes where it went: so far ahead of the root of its neck, in points
 ahead(e){return this.lives(this.heads[e])?Math.ceil((NECK+HEAD[e])/STEP)+3:0}
 crawl(dt){const D=this.drive,w=this.way,h=this.hero;let v=0,want=null,o={};if(D.mode==='still'||!D.mode){/* thrown down she stops where she is */if(this.heads.some(h=>h.act==='stun'&&this.limp(h)))this.v*=Math.exp(-dt*9);this.v+=(0-this.v)*(1-Math.exp(-dt*3));if(this.v>.05)w.slide(w.lead,this.v*dt,this.last,this.ahead(w.lead));else w.led=false/* the next way begins where she lies then */;return}
  // which end goes before: the one that is nearer to where she wants to be, unless told
  const goal=D.mode==='go'?D.to:D.mode==='home'?this.lair:h,rx=e=>w.at(w.root(e),{}),side=e=>{const p=rx(e);return Math.hypot(goal.x-p.x,goal.z-p.z)};if(D.lead===undefined){const l=w.lead,a=side(l),b=side(1-l);D.lead=b<a-(w.led?6:0)?1-l:l}if(D.mode==='chase'&&this.v<9){this.turnAt=(this.turnAt||0)-dt;const a=side(D.lead),b=side(1-D.lead);if(b<a-9&&this.turnAt<0&&this.heads.every(q=>this.free(q))){D.lead=1-D.lead;this.turnAt=2.5;this.v*=.35;this.tell('turns_round',this.heads[D.lead])}}
  const e=D.lead,p=rx(e),d=Math.hypot(goal.x-p.x,goal.z-p.z),busy=this.heads[e].act!=='idle'&&this.heads[e].act!=='threat';
  if(D.mode==='chase'){/* her snout is at him long before the rest of her: she aims through him, or she would throw herself about whenever he is close */const ax=h.x+(h.x-p.x)/(d||1)*8,az=h.z+(h.z-p.z)/(d||1)*8;want=(x,z)=>Math.atan2(ax-x,az-z);v=PACE.chase*(this.spent?.5:1)*mix(.25,1,ss(6.5,12,d))*mix(1,.62,ss(...PACE.leash,Math.hypot(h.x-this.lair.x,h.z-this.lair.z)));if(d<6.5)v=0;o={gain:.6}}
  else if(D.mode==='circle'){const r=D.r||9.5,s=this.sideOf(D,e);want=(x,z)=>{const dx=x-h.x,dz=z-h.z,q=Math.hypot(dx,dz)||1,a=Math.atan2(dx,dz)+s*(Math.PI/2);return a+s*cl((q-r)*.22,-1.1,1.25)};v=D.pace||PACE.circle;o={wave:.30,gain:.7}}
  else if(D.mode==='hem'){const q=this.hem(D,e,dt);if(!q)return;want=q.want;v=q.v;o={wave:.20,gain:.8,most:.34}}
  else if(D.mode==='go'){/* via: places to pass on the way there. What counts is where the head is */const V=D.via||[],t=this.necks[e].tip,far=V.length?9:Math.hypot(goal.x-t.x,goal.z-t.z);want=(x,z)=>{while(V.length&&Math.hypot(V[0].x-x,V[0].z-z)<3)V.shift();const g=V[0]||goal;return Math.atan2(g.x-x,g.z-z)};v=(D.pace||PACE.slither)*mix(.22,1,ss(.5,4.5,far));D.best=Math.min(D.best??99,far);if(!V.length&&(far<1||far>D.best+.8&&D.best<4))D.mode='still'}
  else if(D.mode==='home'){const L=this.lair;if(e!==1){D.lead=1;return}if(D.laid==null){want=(x,z)=>{/* she comes in along the outer turn */const dx=x-L.x,dz=z-L.z,q=Math.hypot(dx,dz),a=Math.atan2(dx,dz);if(q<L.r[0]+.5)return a-Math.PI/2;return Math.atan2(-dx,-dz)+Math.asin(cl(L.r[0]/q,-1,1))};v=PACE.home;o={wave:PACE.swing*ss(10,20,d),gain:.8};if(d<L.r[0]+.7)D.laid=0}
   else{const u=cl(D.laid/LONG),r=mix(L.r[0],L.r[1],u);want=(x,z)=>{const dx=x-L.x,dz=z-L.z,q=Math.hypot(dx,dz)||1;return Math.atan2(dx,dz)-Math.PI/2-cl((q-r)*.6,-.8,.8)};v=PACE.home*mix(.9,.35,u);o={wave:0,gain:1.1,most:.36};D.laid+=this.v*dt;if(D.laid>LONG*.97){this.settle();return}}}
  if(busy)v=this.heads[e].act==='bite'||this.heads[e].act==='slam'||this.heads[e].act==='stun'?0:v*.35;const other=this.heads[1-e].act;if(other==='stun')v*=.25;/* she does not crawl off while one of her heads strikes or lies there: it would be torn along by its neck */if(other==='bite')v=0;
  // A loaded spiral has to feed the lower turn out before it can
  // accelerate. Otherwise the trail runs away from the pinned root.
  const load=!busy&&w.P.some(p=>p.l>2*GIRTH)?ss(TAU,1.4*TAU,Math.abs(w.mean())*BELLY):0;
  this.v+=cl(v-this.v,-PACE.brake*dt,PACE.push*Math.min(1,.25+this.v*.3)*dt*(1-.35*load));const S=this.last=this.steer(want,o);if(this.v>.02)w.slide(e,this.v*dt*(1+.13*Math.sin(w.laid/PACE.wave*2*TAU)*ss(.5,2,this.v)),S,this.ahead(e));
  /* whoever stands before a running head is run over *//* before her, on the way she goes: her head may look aside at him, that alone runs nobody over */if(this.v>3.8&&!busy&&(!w.paved(e,NECK)||(q=>{const N=this.necks[e],p=this.hero,X=q.x-N.x[2],Z=q.z-N.z[2],u=cl(((p.x-N.x[2])*X+(p.z-N.z[2])*Z)/(X*X+Z*Z||1));return Math.hypot(p.x-N.x[2]-X*u,p.z-N.z[2]-Z*u)<1.35})(w.at(w.root(e)+(e?1:-1)*NECK/STEP,{})))){const N=this.necks[e];this.hits.push({id:'shove'+Math.floor(this.t/1.3),kind:'shove',head:EL[e],x:N.x[2],z:N.z[2],x2:N.tip.x,z2:N.tip.z,y:N.tip.y,r:.95,dir:[Math.sin(N.yaw[JOINTS]),Math.cos(N.yaw[JOINTS])]})}}
 hem(D,e,dt){const c=D.at||this.lair,h=this.hero,w=this.way,at=(x,z)=>Math.atan2(x-c.x,z-c.z),up=a=>((a%TAU)+TAU)%TAU,tip=e=>{const t=this.necks[e].tip;return at(t.x,t.z)};if(D.is!==e){D.is=e;const p=w.at(w.root(e),{});D.way=Math.sin(w.out(e)-at(p.x,p.z))>=0?1:-1}
  const s=D.way,rh=Math.hypot(h.x-c.x,h.z-c.z),R=D.r||cl(rh+HEM.off,...HEM.r),t=at(h.x+this.run.x*.7,h.z+this.run.z*.7),gap=up(s*(tip(1-e)-tip(e))),on=up(s*(t-tip(e))),back=gap-on,open=on<gap;D.gap=gap;D.open=open;D.turn=(D.turn??0)-dt;
  /* he makes for the hole: the head that is nearer to it goes. If that is the other one she has to stop first. While he stands and waits she goes on her way, and the hole comes past him */if(!this.spent&&open&&back<on-.35&&Math.hypot(this.run.x,this.run.z)>1.8&&D.turn<0&&this.heads.every(q=>this.free(q))){D.lead=1-e;D.turn=HEM.turn;this.v*=.15;this.puff=Math.max(0,this.puff-HEM.round);this.tell('turns_round',this.heads[D.lead]);return null}
  const v=this.spent?HEM.slow:open&&on<2.8?mix(HEM.pace,PACE.surge,ss(3.5,7.5,rh)):HEM.pace;return{v:D.pace||v,want:(x,z)=>{const q=Math.hypot(x-c.x,z-c.z);return at(x,z)+s*(Math.PI/2)+s*cl((q-R)*.24,-1.05,1.2)}}}
 sideOf(D,e){if(D.side)return D.side;const p=this.way.at(this.way.root(e),{}),a=this.way.out(e),dx=p.x-this.hero.x,dz=p.z-this.hero.z;return D.side=(Math.sin(a)*dz-Math.cos(a)*dx)>0?1:-1}
 settle(){this.state='sleep';this.drive={mode:'still'};this.v=0;for(const h of this.heads){h.act='asleep';h.t=0}this.tell('sleeps')}

 /* ---- what the whole body does ---- */
 // the end whose flank he stands beside
 sweeper(){return this.dist(this.heads[0])<this.dist(this.heads[1])?0:1}
 sweepFrom(e){const w=this.way,B=this.B,u=w.root(e)-(e?1:-1)*5/STEP,p=w.at(u,{}),a=w.out(e,u),h=B.p;/* towards the side he stands on */const s=wrap(Math.atan2(h.x-p.x,h.z-p.z)-a);B.s=B.o.side||(s>=0?1:-1);B.done=[]}
 /* A WHIP. m metres outward of the pivot, how far she has turned at time t. First all of it is drawn back, the further out the more, till she lies bent like a bow; then she throws her weight round at the pivot, and that turn runs outward through her: while the pivot is almost round the skull still hangs back, and comes last and fastest */
 swept(m,t){const Q=BODY.sweep,far=ss(4,13.5,m),q=(t-Q.wind-m*Q.lag)/Q.pass,back=(Q.back+.75*far)*ss(0,1,(t-m*.018)/(Q.wind*.82)),go=q<=0?0:q<1?q*q*(3-2*q):1+.035*Math.sin(cl((q-1)/.9)*Math.PI)*far;return(-back+(Q.turn+Q.back+.95*far)*go)*ss(-.5,6.5,m)*this.B.s}
 sweep(dt){const Q=BODY.sweep,B=this.B,t=this.bt,w=this.way,e=B.e,a=t-dt;this.stage(Q,a,t,this.heads[e]);this.v*=Math.exp(-dt*6);
  if(t<Q.wind+Q.go+.35){let last=0;w.bend(e,6.5,m=>{const d=this.swept(m,t)-this.swept(m,a),k=d-last;last=d;return k})}
  this.bristle=ss(0,.6,t)*(1-ss(Q.T-.6,Q.T,t));if(t>Q.wind*.5&&t<Q.wind)this.shiver=Math.max(this.shiver,.25);
  if(t>Q.wind&&t<Q.wind+Q.go){const N=this.necks[e],V=this.heads[e].rod.v,p=w.at(w.root(e)-(e?1:-1)*5/STEP,{}),n=JOINTS,id='sweep'+(this.sid||0);const q=[[p.x,p.z],[N.x[0],N.z[0]],[N.x[7],N.z[7]],[N.tip.x,N.tip.z]];for(let i=0;i<3;i++)/* what has not set out yet, or has come to rest, strikes nobody */if(Math.hypot(V[[BACK,BACK+7,KS][i]*3],V[[BACK,BACK+7,KS][i]*3+2])>5)this.hits.push({id,kind:'sweep',head:EL[e],x:q[i][0],z:q[i][1],x2:q[i+1][0],z2:q[i+1][1],y:0,r:1.05,dir:[Math.cos(N.yaw[n])*B.s,-Math.sin(N.yaw[n])*B.s]})}
  if(t>=Q.T){this.act='';this.heads[e].loose=false;this.bristle=0;this.sid=(this.sid||0)+1}}
 loopFrom(e){const B=this.B,p=this.way.at(this.way.root(e),{}),h=B.p,a=this.way.out(e);B.a0=Math.atan2(p.x-h.x,p.z-h.z);const side=wrap(a-(B.a0+Math.PI));B.s=B.o.side||(side>=0?1:-1);B.r0=Math.hypot(p.x-h.x,p.z-h.z);B.turned=0;B.was=B.a0;B.done=[];B.shut=false}
 // she throws herself round him: the leading head races along a spiral that closes. He has until 'loop_shuts' to be out of it
 loop(dt){const Q=BODY.loop,B=this.B,t=this.bt,w=this.way,h=B.p,s=B.s,e=B.e;this.stage(Q,t-dt,t,this.heads[e]);this.bristle=.6*ss(0,.4,t);if(t<Q.wind){this.v*=Math.exp(-dt*5);return}
  const top=PACE.rush*(B.shut?1-ss(0,.7,t-B.at):1);this.v+=cl(top-this.v,-22*dt,42*dt);w.slide(e,this.v*dt,(x,z,yaw)=>{const dx=x-h.x,dz=z-h.z,q=Math.hypot(dx,dz)||1,a=Math.atan2(dx,dz);/* the head draws the way, so it is a neck further round him than her root */B.tip=(B.tip??0)+(B.tipA===undefined?0:wrap(a-B.tipA)*s);B.tipA=a;const r=mix(Q.r[0],Q.r[1],cl((B.tip-2.2)/4.6));const to=a+s*Math.PI/2+s*cl((q-r)*.42,-1.0,1.35);return cl(wrap(to-yaw)*1.5,-.43,.43)},this.ahead(e));
  const p=w.at(w.root(e),{}),a=Math.atan2(p.x-h.x,p.z-h.z);B.turned+=wrap(a-B.was)*s;B.was=a;B.now=cl(B.turned/(TAU*.93-2.15));this.shiver=Math.max(this.shiver,.22);const N=this.necks[e];this.hits.push({id:'loop'+(this.lid||0),kind:'rush',head:EL[e],x:N.x[2],z:N.z[2],x2:N.tip.x,z2:N.tip.z,y:N.tip.y,r:1.0,dir:[Math.sin(N.yaw[JOINTS]),Math.cos(N.yaw[JOINTS])]});
  if(!B.shut&&B.turned>TAU*.93-2.15){B.shut=true;B.at=t;this.tell('loop_shuts',this.heads[e],{x:h.x,z:h.z,r:Q.r[1]-GIRTH});this.shiver=.8;this.wave(LONG/2,{k:.7});this.hits.push({id:'shut'+(this.lid||0),kind:'crush',x:h.x,z:h.z,x2:h.x,z2:h.z,y:0,r:Q.r[1]-GIRTH,dir:[0,0]})}if(!B.shut&&t>5)B.shut=true,B.at=t;
  /* and lets go again: her coils spring open, nobody is kept in there */if(B.shut&&t-B.at>Q.hold){if(!B.wide){B.wide=true;this.lid=(this.lid||0)+1;this.drive.lead=e;this.tell('loop_opens',this.heads[e])}const u=t-B.at-Q.hold;this.spring(u,Q.open,dt);if(u>=Q.open){this.act='';this.bristle=0}}}
 // her coils spring open: u seconds of T
 spring(u,T,dt){this.v*=Math.exp(-dt*8);const m=this.way.mean()*.30;this.way.curl(()=>m,1-Math.exp(-dt*3.2*ss(0,.35,u)*(1-ss(T-.35,T,u))))}
 uncoil(){for(const h of this.heads)this.lies(h);const was=this.act;this.act='open';this.bt=0;this.closed=0;this.B={e:this.way.lead,o:{},p:{...this.hero},was}}
 open(dt){/* thrown down with her heads she does not spring open: that would drag them over the field. Only when she lies closed round him she lets go */if(this.heads.some(h=>h.act==='stun'&&this.limp(h))&&(this.B.must??=this.B.was!=='sweep'&&this.ringed())===false){this.act='';return}/* and no further than he needs */if(this.B.must){this.B.free=this.ringed()?0:(this.B.free||0)+dt;if(this.B.free>.15){this.act='';return}}const T=BODY.open.T,t=this.bt;this.stage(BODY.open,t-dt,t,this.heads[this.B.e]);this.spring(t,T,dt);if(t>=T)this.act=''}
 // slides half round him at full speed, so that the other head stands where this one stood
 swap(dt){const B=this.B,t=this.bt,w=this.way,h=this.hero,e=B.e;if(t-dt<=0){this.tell('swap_goes',this.heads[e]);w.led=w.led&&w.lead===e}const D=B.d??={side:B.o.side};const s=this.sideOf(D,e),r=8.6;this.v+=cl(PACE.rush*.86*(1-ss(BODY.swap.T-.7,BODY.swap.T,t))-this.v,-20*dt,26*dt);w.slide(e,this.v*dt,this.steer((x,z)=>{const dx=x-h.x,dz=z-h.z,q=Math.hypot(dx,dz)||1;return Math.atan2(dx,dz)+s*(Math.PI/2)+s*cl((q-r)*.22,-1,1.2)},{wave:.22,gain:1,most:.36}),this.ahead(e));this.bristle=.4;if(t>=BODY.swap.T){this.act='';this.bristle=0;this.tell('swap_ends',this.heads[e])}}
 stage(Q,a,t,h){for(const v of Q.events)if(v.t<=t&&(v.t>a||v.t===0&&a<=0&&!this.B['e'+v.name])){this.B['e'+v.name]=1;this.tell(v.name,h)}}

 /* ---- waking ---- */
 waking(dt){const t=this.bt,a=t-dt,W=WAKE;for(const v of W.events)if(v.t<=t&&(v.t>a||v.t===0&&a<=0)){this.tell(v.name,v.name.startsWith('ice')?this.heads[0]:v.name.startsWith('fire')?this.heads[1]:null);if(v.name==='fire_head_up'){this.wave(LONG-6,{k:1.2});this.shiver=1}if(v.name==='ice_head_up')this.wave(6,{k:.6,v:8});if(v.name==='scream'){this.wave(LONG/2,{k:.8,v:26})}
    if(v.name==='moving'){this.state='fight';for(const h of this.heads){h.act='idle';h.t=0}this.anger=1;this.move({mode:'hem',lead:0})}}
  this.shiver=Math.max(this.shiver,t<1.7?.15+.55*ss(0,1.4,t):t<4.6?.35:t>6.35&&t<8.1?.75:.12);this.bristle=Math.max(.9*ss(.1,.6,t)*(1-ss(1.2,1.9,t)),ss(6.2,6.5,t)*(1-ss(7.6,8.6,t)));
  /* before she lifts anything her coils draw together, once, like a fist */const k=Math.sin(cl(t/1.7)*Math.PI);if(t<1.7&&dt>0)this.way.bend(1,13,m=>-.00005*k*dt*60*(m<8?1:0))}
 scene(h,N,dt){const t=this.bt,e=h.e,to=h.to;const up=e?3.9:1.7,see=5.5,cry=6.35,end=8.15;this.aim(h,this.hero);if(t<up){this.trail(h,N,POSE.asleep);to.eye=0;to.jaw=.03;return{w:2}}
    if(t<see){const u=t-up;if(e){/* tears itself out of the ground: up in one heave, too far, back */this.want(N,POSE.high,cl(h.a*.35,-.5,.5),{sway:.4,seed:1,tilt:.25});to.eye=t<4.35?0:1;to.jaw=u<.35?.2:u<1.1?.85:.25;to.throat=ss(.2,.7,u)*.6;h.fl=ss(0,.3,u);return{w:7.5,z:.42,qj:7}}
     /* slow, heavy, link by link, the skull last */const q=ss(0,1.0,u),rise=POSE.high.map((v,i)=>v*ss(i*.10,1.0+i*.24,u)-(i===4?.55*(1-ss(1.2,2.4,u)):0));this.want(N,rise,h.a*.25*ss(1,2.6,u),{sway:.35*q,seed:0});to.eye=t<2.9?0:1;to.jaw=.04+.25*ss(2.0,2.8,u);to.throat=.3*ss(1.2,2.4,u);h.fl=.35*q;return{w:3.1}}
    if(t<cry){this.want(N,POSE.up,h.a,{tilt:cl(h.p+.42,-.7,.6)*.8});to.jaw=.14;h.fl=.2;to.throat=.4;return{w:9,z:.8}}
    if(t<end-.05){const u=t-cry;this.want(N,u<.28?POSE.back:POSE.scream,h.a,{tilt:cl(h.p+.1,-.5,.3)*.5});for(let i=4;i<=JOINTS;i++){N.ty[i]+=Math.sin(t*43+i*.8+e)*.022*(i/JOINTS);N.tu[i]+=Math.sin(t*37+i+e*2)*.016}to.jaw=u<.22?.3:1;to.tongue=u>.3?1:0;to.throat=1;h.fl=1;return{w:u<.28?10:12,qj:16}}
    return{w:6}}
 /* The Stomp and the last blow both stop the travelling body where it is: whatever held her up lets go at once, she falls as she is (slack) and nothing drags her on. this.down stands until the fight lets her rise again */
 drop(final=false){this.act='';this.v=this.bt=this.closed=this.rung=this.bristle=0;this.drive={mode:'still'};this.clear=null;this.hits.length=0;this.way.led=false;
  /* the blow takes all the way out of her: nothing slides on, nothing is flung up any more */{const M=this.mass,v=M.v;for(let i=0;i<v.length;i+=3){v[i]*=.08;v[i+2]*=.08;v[i+1]=Math.min(0,v[i+1])}for(const W of M.W)W.fill(0)}
  this.down=this.heads.map(h=>{this.lies(h);const asleep=h.act==='asleep',D=h.rod.D,c=Math.hypot(D.x,D.z)||1;return{/* the place it falls on is the one it was over */x:h.pos.x,z:h.pos.z,X:D.x/c,Z:D.z/c,resting:final&&(asleep&&h.low<.8||h.fell&&h.t>MOVES.stun.fall),jaw:asleep?h.jaw:cl(h.jaw,.14,.34),tongue:asleep?h.tongue:.12}})}
 /* ---- her face ---- (js/serpent-face.js) which of its six states belongs to what this head does. A blow, a wound: at once. Between watching and hunting each head changes in its own time, the pale one slowly. Breath, blinks, tongue and swallowing are the head's own (js/serpent-life.js) */
 mood(h){const A=h.act,t=h.t,B=MOVES.bite,S=MOVES.stun,hit=B.wind+B.go,L=h.life,W=this.act&&this.B?.e===h.e;if(this.state==='sleep'||A==='asleep'&&this.state!=='fight')return['watching',0,2];if(A==='die'||h.dying){const d=h.dying,x=d&&!d.old?this.t-d.start:9;return x<(h.e?.80:.45)?h.e?['threat',.9,15]:['pain',.45,13]:['dying',.8,h.e?5:3]}if(A==='asleep')return['dying',.9,1.6];
  if(A==='wake')return this.bt>6.5&&this.bt<8.1?['threat',1,12]:this.bt>5.5?['hunting',.8,3]:['watching',1,3];
  if(A==='stun')return t<.5?['pain',1,16]:t<S.T-S.rise?['dying',.7,2.2]:['watching',1,3];if(A==='hurt')return['pain',1,18];
  if(A==='bite')return t<B.wind-.12?['hunting',1,6]:t<hit+.05?['strike',1,30]:t<hit+.55?['pain',.75,14]:t<hit+B.lie?['dying',.35,3]:['watching',1,3];
  if(A==='slam')return t<.75?['hunting',1,6]:t<1.45?['strike',.8,20]:t<1.9?['pain',.7,14]:['watching',1,3];if(A==='threat'||A==='breath')return['threat',1,10];
  if(this.spent)return['dying',.30,2];if(L.act==='hiss')return['threat',.8,9];if(L.act==='flinch')return['pain',.8,14];if(W)return['hunting',1,7];return['',1,h.e?6:3]}
 mien(h,dt){const e=h.e,L=h.life,m=h.mime??=Object.assign(rest(),{jaw:0}),f=h.face_??=rest();let [n,k,w]=this.mood(h);
  if(!n){/* it only stands there: how much does it want him just now? */const d=this.dist(h),far=h.wants?14:11.5,want=d<far&&(d<7||L.act==='stare'||L.act==='creep'||L.act==='feint'||h.guard>.4||(h.hunger??=R0())>.45);if(want!==!!h.wants){h.slow=(h.slow??(e?.1+.5*R0():.5+1.1*R0()))-dt;if(h.slow<0){h.wants=want;h.slow=undefined;h.hunger=R0()}}else{h.slow=undefined;if((h.turn_=(h.turn_??4)-dt)<0){h.turn_=(e?2:4)+(e?4:7)*R0();h.hunger=R0()}}n=h.wants?'hunting':'watching'}
  const S=STATES[n],Z=this.state==='sleep'?null:OWN[e][n],twitch=e&&(n==='watching'||n==='hunting')?jerks(this.t+e*7):0;for(const i of NAMES){const r=FACE[i][1];m[i]+=(mix(r,Z?.[i]??S[i]??r,k)-m[i])*(1-Math.exp(-dt*w*(i==='slack'?.4:i==='brow'||i==='spread'?.7:1)))}m.jaw+=((Z?.jaw??S.jaw)*k-m.jaw)*(1-Math.exp(-dt*w));
  for(const i of NAMES)f[i]=m[i];if(twitch){f.lip=cl(f.lip+.6*twitch);f.skew=cl(f.skew+.35*twitch,-1,1);f.squeeze=cl(f.squeeze+.3*twitch)}const c=cl((h.lid[0]/1.02-.14)/.86);f.lid=Math.max(m.lid,c);f.under=Math.max(m.under,c*.8);f.pupil=n==='dying'?m.pupil:mix(m.pupil,h.slit,.5);f.muscle=Math.max(m.muscle,h.clench);f.skew=cl(m.skew+h.skew,-1,1);f.throat=Math.max(m.throat,h.pouch,.5*h.throat);f.nostril=cl(m.nostril+.7*(L.vol-.35),-1,1);
  if(h.gulp_>=0){h.gulp_+=dt/1.9;if(h.gulp_>=1)h.gulp_=-1}f.swallow=Math.max(0,h.gulp_??-1);/* it tastes toward him, and the tongue is heavy: it comes after */const T=toward(h,this.hero);soft(h,'licks',T.side,7,dt);soft(h,'lifts',T.rise,7,dt);f.side=h.licks;f.rise=n==='dying'?m.rise:cl(h.lifts+m.rise,-1,1);f.tongue=n==='strike'?0:Math.max(h.tongue,m.tongue);return f}

 /* ---- what the others ask for ---- */
 after(dt){const S=this.spine,b=this.body,o=S.old,n=JOINTS;if(dt>0&&!this.fresh)for(let i=0;i<ROWS;i++){const v=Math.hypot(b[i*4]-o[i*4],b[i*4+1]-o[i*4+1],b[i*4+2]-o[i*4+2])/dt;this.speed[i]+=(v-this.speed[i])*.5}else if(this.fresh)this.speed.fill(0);this.fresh=false;
  for(const h of this.heads){const e=h.e,g=e?1:-1,N=this.necks[e],D=h.rod.D,cp=Math.hypot(D.x,D.z)||1,sp=D.y,sy=D.x/cp,cy=D.z/cp,at=(z,x,y,q)=>S.point(SEAT[e]+g*z,x,y,q);h.dir.x=D.x;h.dir.y=D.y;h.dir.z=D.z;at(1.3,0,.1,h.pos);at(2.05,0,-.50,h.mouth);at(HEAD[e],0,0,h.snout);h.yaw=N.yaw[n]+wrap(Math.atan2(D.x,D.z)-N.yaw[n]);h.pitch=Math.asin(cl(D.y,-1,1));
   for(const i of[0,1]){const v=EYE[h.name][i][0];at(v[2],v[0]*g,v[1],h.eyes[i])}at(e?2.44:2.47,.34,-1.08,h.fangs[0]);at(e?2.44:2.47,-.34,-1.08,h.fangs[1]);h.low=h.pos.y-.6-this.ground(h.pos.x,h.pos.z);
   const B=h.breath;B.k+=((B.on?1:0)-B.k)*(1-Math.exp(-dt*(B.on?9:6)));B.origin.x=h.mouth.x;B.origin.y=h.mouth.y;B.origin.z=h.mouth.z;/* a little lower than it looks: out of the open mouth */const q=N.up[n]-.13;B.dir.x=sy*Math.cos(q);B.dir.y=Math.sin(q);B.dir.z=cy*Math.cos(q);if(B.on){const l=B.reach;this.hits.push({id:'breath'+h.id,kind:'breath',head:h.name,x:h.mouth.x,z:h.mouth.z,x2:h.mouth.x+B.dir.x*l,z2:h.mouth.z+B.dir.z*l,y:0,r:.6,half:B.half,reach:l,dir:[sy,cy]})}
   const L=this.lamps[e];L.up=e?.10*h.eye+.9*h.throat*h.jaw+(this.state==='dead'?0:.03):.07*h.eye+.80*h.throat*h.jaw;if(L.on){L.on.position.set(h.mouth.x+h.dir.x*.55,h.mouth.y+.05,h.mouth.z+h.dir.z*.55);L.on.updateMatrixWorld?.()}}
  // what lies on the ground
  const P=this.press;P.length=0;for(let i=3;i<ROWS-3;i+=2){const x=b[i*4],y=b[i*4+1],z=b[i*4+2],r=b[i*4+3],g=S.S[i*12+11];if(y-r-g>.55)continue;const j=i*4;P.push({x,z,r,dx:(b[j]-o[j])/Math.max(dt,1e-3),dz:(b[j+2]-o[j+2])/Math.max(dt,1e-3),ax:b[j+4]-b[j-4],az:b[j+6]-b[j-2],k:i/(ROWS-1)})}
  this.dress(dt)}
 // what the skin has to know: the faces, and where she is
 dress(dt){const S=this.spine,face=this.heads.map(h=>this.mien(h,dt));this.skin?.pose(S,{face,jaw:this.heads.map(h=>h.jaw),tongue:this.heads.map(h=>h.tongue),beat:this.heads.map(h=>h.beat),curl:this.heads.map(h=>-.25*h.tongue),eyes:this.heads.map(h=>h.eye*(.94+.06*Math.sin(this.t*13+h.e*2))),throat:this.heads.map(h=>h.throat),lid:this.heads.flatMap(h=>h.lid),gaze:this.heads.flatMap(h=>h.gaze),slit:this.heads.map(h=>h.slit),rattle:this.heads.map(h=>h.rattle),gulp:this.heads.map(h=>h.throat*(.75+.25*Math.sin(this.t*9+h.e*2))),heat:this.heat,front:this.front,t:this.t})}
 // how far she stands between an eye and the hero, 0..1: then her hide should open round him (frame.uSee.y, SEE.foe). A head that comes down on him from the other side stays whole all the same: only what is nearer to the eye than he is opens (gpu/wgsl/see.wgsl)
 hides(eye,p=this.hero){const b=this.body,x=p.x-eye.x,z=p.z-eye.z,l=Math.hypot(x,z)||1,ux=x/l,uz=z/l,tall=(eye.y-p.y)/l,r0=.35;let k=0;for(let i=0;i<ROWS;i+=3){const dx=p.x-b[i*4],dz=p.z-b[i*4+2],f=dx*ux+dz*uz,y=b[i*4+1]-p.y,r=b[i*4+3]*1.35,near=f+(y-.9)*tall;if(near<r0||f>l)continue;const q=Math.abs(dx*uz-dz*ux),low=f*tall;if(y+r<low||y-r>low+1.9)continue;k=Math.max(k,ss(r+1.4,r+.6,q)*ss(r0,.9,near))}return k}
 /* does she lie closed round p? What hangs higher than a man is no wall. Seen from p her low part has to go nearly all the way round, and one of its ends has to touch the rest */
 ringed(p=this.hero){const b=this.body,S=this.spine.S,low=i=>b[i*4+1]-b[i*4+3]-S[i*12+11]<1.7;let i0=0,i1=ROWS-1;while(i0<i1&&!low(i0))i0++;while(i1>i0&&!low(i1))i1--;let W=0,l=null;const A=this.seen??=new Float32Array(ROWS);for(let i=i0;i<=i1;i++){const a=Math.atan2(b[i*4]-p.x,b[i*4+2]-p.z);if(l!==null)W+=wrap(a-l);l=a;A[i]=W}if(Math.abs(W)<TAU*.86)return false;
  for(const [e,from] of[[i0,0],[i1,W]])for(let i=i0;i<=i1;i++)if(Math.abs(A[i]-from)>Math.PI*1.2&&Math.hypot(b[i*4]-b[e*4],b[i*4+2]-b[e*4+2])-b[i*4+3]-b[e*4+3]<.75)return true;return false}
 // is he wedged between two of her coils?
 pinched(p=this.hero){const q=this.near(p.x,p.z);if(q.d>.5)return false;const b=this.body,S=this.spine.S;for(let i=0;i<ROWS;i++){const j=i*4;if(b[j+1]-b[j+3]-S[i*12+11]>1.7)continue;const x=p.x-b[j],z=p.z-b[j+2],l=Math.hypot(x,z)||1;if(l-b[j+3]<.5&&(x*q.nx+z*q.nz)/l<-.35)return true}return false}
 blocks(x,z,p){if(this.state==='die'||this.state==='dead')return false;const a=this.near(x,z).d;return a<=.30&&(!p||a<=this.near(p.x,p.z).d+.0005)}
 shove(p,dt){if(this.state==='die'||this.state==='dead')return false;const n0=this.near(p.x,p.z),d=n0.d;/* a head that strikes does not push him before it: it hits him or it does not. Only out of the skull itself */if(d<.34&&d>-.25){const h=this.heads[n0.i<ROWS/2?0:1],M=MOVES.bite;if(h.act==='bite'&&h.t>=M.wind&&h.t<M.wind+M.go+.02&&(n0.i<ROWS/2?n0.s<SEAT[0]+2:n0.s>SEAT[1]-2))return false}if(d>=.05)this.clear=null;if(d>=.34)return false;/* out of one coil and not into the next: a few small rounds. As quick as she comes, or she would go through him */if(!this.clear)for(let n=0;n<4;n++){const q=this.near(p.x,p.z);if(q.d>=.34)break;const k=Math.min(.34-q.d,dt*Math.max(7,this.speed[q.i]*1.15+1,-q.d*26)*(n?.5:1));p.x+=q.nx*k;p.z+=q.nz*k}
  /* still in her: two coils have closed on him from both sides, and each would only push him into the other. Then he is thrown clear, to the nearest place that is free */if(dt>0&&(this.clear||this.near(p.x,p.z).d<-.10)){if(!this.clear||this.near(this.clear.x,this.clear.z).d<.10){this.clear=null;const free=(x,z)=>!this.solids?.some(w=>{/* not into a wall, and not through one */const X=x-p.x,Z=z-p.z,u=cl(((w[0]-p.x)*X+(w[1]-p.z)*Z)/(X*X+Z*Z));return Math.hypot(p.x+X*u-w[0],p.z+Z*u-w[1])<w[2]+.2});for(let r=.5;r<4&&!this.clear;r+=.5)for(let i=0,b=.2;i<14;i++){const a=i/14*TAU+r,x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r,d=this.near(x,z).d;if(d>b&&free(x,z)){b=d;this.clear={x,z}}}}const c=this.clear;if(c){const x=c.x-p.x,z=c.z-p.z,l=Math.hypot(x,z)||1,k=Math.min(1,dt*Math.max(14,l*10,/* a coil thrown round him comes quicker than that */this.act==='loop'&&n0.part==='body'?this.speed[n0.i]*1.3:0)/l);p.x+=x*k;p.z+=z*k}}return true}
 near(x,z){const b=this.body;let d=1e9,q=0;for(let i=0;i<ROWS;i++){const y=b[i*4+1]-b[i*4+3]-this.spine.S[i*12+11];if(y>1.7)continue;const l=Math.hypot(b[i*4]-x,b[i*4+2]-z)-b[i*4+3];if(l<d){d=l;q=i}}const s=q*this.spine.ds,nx=x-b[q*4],nz=z-b[q*4+2],l=Math.hypot(nx,nz)||1;return{d,s,i:q,k:s/LONG,part:s<SEAT[0]+.6?'ice':s>SEAT[1]-.6?'fire':'body',x:b[q*4],y:b[q*4+1],z:b[q*4+2],nx:nx/l,nz:nz/l}}
}
// how high the ground lies out in the wheat, where nobody could walk before she came: read off the ground's own triangles, half a metre a step
export function heights(w,R=66,q=.5){const N=Math.ceil(2*R/q)+1,H=new Float32Array(N*N).fill(NaN),v=[0,1,2].map(()=>null);w.place?.root?.traverse(m=>{if(!m.isMesh||!/^(ground_(nw|ne|sw|se|wheat))/.test(m.name||'')&&!/^(ground_(nw|ne|sw|se|wheat))/.test(m.parent?.name||''))return;m.updateWorldMatrix(true,false);const p=m.geometry.attributes.position,I=m.geometry.index,E=m.matrixWorld.elements,n=I?I.count:p.count,X=i=>{const a=p.getX(i),b=p.getY(i),c=p.getZ(i);return[E[0]*a+E[4]*b+E[8]*c+E[12],E[1]*a+E[5]*b+E[9]*c+E[13],E[2]*a+E[6]*b+E[10]*c+E[14]]};
  for(let i=0;i<n;i+=3){for(let k=0;k<3;k++)v[k]=X(I?I.getX(i+k):i+k);const [a,b,c]=v,D=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(Math.abs(D)<1e-9)continue;const x0=Math.ceil((Math.min(a[0],b[0],c[0])+R)/q),x1=Math.floor((Math.max(a[0],b[0],c[0])+R)/q),z0=Math.ceil((Math.min(a[2],b[2],c[2])+R)/q),z1=Math.floor((Math.max(a[2],b[2],c[2])+R)/q);for(let j=Math.max(0,z0);j<=Math.min(N-1,z1);j++)for(let k=Math.max(0,x0);k<=Math.min(N-1,x1);k++){const x=k*q-R,z=j*q-R,l=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/D,m2=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/D;if(l<-1e-4||m2<-1e-4||l+m2>1.0001)continue;const y=l*a[1]+m2*b[1]+(1-l-m2)*c[1],o=j*N+k;if(!(H[o]>y))H[o]=y}}});
 const at=(i,j)=>{const y=H[cl(j,0,N-1)*N+cl(i,0,N-1)];return y===y?y:0};return(x,z)=>{const u=(x+R)/q,v=(z+R)/q,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j;return(at(i,j)*(1-f)+at(i+1,j)*f)*(1-g)+(at(i,j+1)*(1-f)+at(i+1,j+1)*f)*g}}
