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
import {EYE} from './serpent-body.js';
import {Way,Neck,Spine,five,HEAD,NECK,BELLY,LONG,JOINTS,LINK,ROWS,SEAT,ROOT,STEP,GIRTH,SIT,girth,cl,ss,mix,wrap,TAU} from './serpent-spine.js';
const EL=['ice','fire'],R=Math.random,V=()=>({x:0,y:0,z:0}),out=t=>1-(1-t)**3,E=(t,name)=>({t,name});
/* THE MOVES of a head: how long each part takes, and what is told when. All times count from play(). bite, slam and breath want {head}, else the nearer one takes it */
export const MOVES={
 threat:{T:1.55,events:[E(0,'rears'),E(.42,'hisses')]},
 bite:{wind:.66,go:.20,lie:1.85,rise:.80,T:3.51,reach:15,events:[E(0,'bite_winds'),E(.66,'bite_goes'),E(.86,'bite_hits'),E(.90,'head_lies'),E(2.71,'head_rises')]},
 breath:{wind:.95,hold:3.3,rest:.75,T:5.0,reach:11,half:.24,arc:1.75,events:[E(0,'breath_winds'),E(.95,'breath_on'),E(4.25,'breath_off')]},
 slam:{wind:.92,hang:.16,go:.25,lie:1.25,rise:.8,T:3.38,events:[E(0,'slam_winds'),E(1.08,'slam_goes'),E(1.33,'slam_hits'),E(1.36,'head_lies'),E(2.58,'head_rises')]},
 hurt:{T:.62,events:[E(0,'recoils')]},
 stun:{T:3.6,fall:.55,rise:.9,events:[E(0,'stunned'),E(.55,'head_falls'),E(.6,'head_lies'),E(2.7,'head_rises')]}};
// of the body, and of both together
export const BODY={sweep:{wind:.85,go:.95,after:.55,T:2.35,turn:2.05,back:.85,events:[E(0,'sweep_winds'),E(.85,'sweep_goes'),E(1.8,'sweep_ends')]},loop:{wind:.55,shut:3.1,hold:.65,open:1.15,T:4.9,r:[4.7,3.0],events:[E(0,'loop_winds'),E(.55,'loop_goes')]},swap:{T:2.6},open:{T:1.15,events:[E(0,'uncoils')]}};
export const WAKE={T:8.9,events:[E(0,'tremble'),E(1.7,'ice_head_up'),E(2.9,'ice_eyes_open'),E(3.9,'fire_head_up'),E(4.35,'fire_eyes_open'),E(5.5,'both_see'),E(6.35,'scream'),E(8.1,'scream_ends'),E(8.15,'moving')]};
const SETTLED=1.45;
export const DEATH={T:SETTLED,events:[E(SETTLED,'dead')]};
export const PACE={slither:3.2,chase:6.4,circle:4.6,rush:12.5,home:4.8,push:9,turn:.30,wave:11.5,swing:.50,surge:8.2,mercy:2.0,leash:[26,46]};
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

export class Serpent{
 constructor(skin,o={}){this.skin=skin;this.root=skin?.root;this.o=o;this.way=new Way();this.necks=[new Neck(0),new Neck(1)];this.spine=new Spine();this.count=ROWS;this.body=this.spine.mid;this.speed=new Float32Array(ROWS);this.L=[];this.t=0;this.lair={...LAIR,...(o.lair||{})};this.ground=(x,z)=>0;this.solids=[];this.waves=[];this.hits=[];this.press=[];
  this.heads=EL.map((name,e)=>({name,e,act:'idle',t:0,a:0,p:0,o:{},pos:V(),mouth:V(),snout:V(),dir:V(),eyes:[V(),V()],fangs:[V(),V()],jaw:0,eye:1,throat:0,tongue:0,low:0,open:false,lid:[.9,.6],squint:0,gaze:[[0,0],[0,0]],look:[0,0],held:0,dart:[0,0],blink:2+R()*4,slit:.5,rattle:0,flick:R()*3,beat:R()*9,seed:e*2.1,to:{jaw:0,eye:1,throat:0,lid:0,rattle:0},breath:{on:false,k:0,origin:V(),dir:V(),reach:MOVES.breath.reach,half:MOVES.breath.half}}));this.heads.ice=this.heads[0];this.heads.fire=this.heads[1];
  const lamp=(name,color,power,range)=>({name:'serpent '+name,kind:'steady',on:skin?new skin.root.constructor():null,each:1,pos:[0,-90,0],color,power,radius:.16,range,shadow:false,air:false,up:0});this.lamps=[lamp('ice',[.55,.72,.86],0,1),lamp('fire',[1,.34,.07],0,1)];
  this.hero={x:0,y:0,z:9};this.run={x:0,z:0};this.closed=0;this.puff=1;this.spent=false;this.anger=0;this.breathing=0;this.shiver=0;this.heat=1;this.front=[-2,LONG+2,1,0];this.act='';this.bt=0;this.v=0;this.drive={mode:'still'};this.reset()}
 onEvent(f){this.L.push(f);return()=>{this.L=this.L.filter(q=>q!==f)}}
 tell(name,h,o){const e={name,t:this.t,...(h?{head:h.name,x:h.mouth.x,y:h.mouth.y,z:h.mouth.z}:{}),...o};for(const f of this.L)f(e)}

 /* ---- being there ---- */
 enter(w){this.w=w;w.serpent=this;/* the field dresses her by itself: breath, mist, steam (gpu/place-field.js) */const far=this.far=heights(w),walk=w.ground;/* as it was before anybody widened it */this.ground=this.o.ground||((x,z)=>{const y=walk(x,z);return y==null||y<-50?far(x,z):y});this.solids=(w.place.solids||[]).filter(s=>s.length===3);this.skin?.enter(w);/* the World keeps copies of the lamps it was given: those burn */this.lamps=this.lamps.map(l=>w.lamps.find(q=>q.on&&q.on===l.on)||l);this.reset()}
 // coiled in her lair
 coil(){const {x,z,r,turn,from}=this.lair,L=[];let a=0;const n=700,k=LONG/(turn*(r[0]+r[1])/2);for(let i=0;i<=n;i++){a=i/n*turn*1.16-turn*.05;const q=mix(r[0],r[1],a/turn)*k,f=from-a;/* not a circle: nobody lies like a drawn line */const w=1+.035*Math.sin(a*2.3+1)+.02*Math.sin(a*5.1);L.push([x+Math.sin(f)*q*w*1.02,z+Math.cos(f)*q*w])}return L}
 reset(){this.down=null;this.bristle=this.shiver=0;this.way.lie(this.coil());this.state='sleep';this.act='';this.bt=0;this.v=0;this.drive={mode:'still'};this.front=[-2,LONG+2,1,0];this.heat=.35;this.anger=0;this.waves.length=0;this.hits.length=0;this.dead=0;this.closed=0;this.puff=1;this.spent=false;this.was=null;this.run.x=this.run.z=0;for(const h of this.heads){Object.assign(h,{act:'asleep',t:0,a:0,jaw:0,eye:0,throat:0,tongue:0,open:false});h.breath.on=false;h.breath.k=0;const N=this.necks[h.e];N.base=this.way.out(h.e);N.w=3;N.z1=1;this.trail(h,N,POSE.asleep);N.set()}this.fresh=true;for(let i=0;i<30;i++)this.way.pile(.1);this.update(0);this.fresh=true}
 sleep(){this.reset()}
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
  if(n==='die'){this.drop(true);this.state='die';this.spent=false;this.waves.length=0;this.shiver=0;this.warm=this.heat;
   for(const h of this.heads){h.act='die';h.t=0;h.open=false;h.breath.on=false;h.breath.k=0}return DEATH.T}
  if(this.state==='sleep'||this.state==='wake')return 0;
  if(n==='twin'){const [a,b]=this.heads;if(!this.free(a)||!this.free(b))return 0;this.begin(a,'bite',{...o,wait:0});this.begin(b,'bite',{...o,wait:.16});this.tell('twin_winds');return MOVES.bite.T+.16}
  if(BODY[n]){if(this.act)return 0;/* he has been in there long enough: first she lets go */if(this.closed>PACE.mercy&&n!=='open')return 0;if(this.heads.some(h=>h.act==='stun'))return 0;const e=o.head!==undefined?this.pick(o).e:n==='sweep'?this.sweeper():n==='loop'?(this.dist(this.heads[0])<this.dist(this.heads[1])?0:1):this.way.lead;if(n==='open'){this.uncoil();return BODY.open.T}this.act=n;this.bt=0;this.B={e,o,p:{...(o.to||this.hero)}};if(n==='loop')this.loopFrom(e);if(n==='sweep')this.sweepFrom(e);return BODY[n].T}
  const h=this.pick(o)||this.nearer();if(!h||!MOVES[n])return 0;if(n==='stun'||n==='hurt'?h.act==='stun'||h.act==='die'||n==='hurt'&&!this.free(h):!this.free(h))return 0;this.begin(h,n,o);return MOVES[n].T}
 begin(h,n,o={}){h.act=n;h.t=-(o.wait||0);h.o={...o};h.open=false;h.hit=false;h.breath.on=false;h.id=(this.ids=(this.ids||0)+1)}
 /* how she goes over the ground. mode: 'still' | 'go' {to, pace} | 'chase' (after the hero) | 'circle' {r, side} (round him) | 'hem' {at, r} (round the ring of fire, between him and the way out) | 'home' (back to her lair, where she coils and sleeps). lead: which end goes before */
 move(o){if(this.state!=='fight'&&this.state!=='home')return;this.state=o.mode==='home'?'home':'fight';this.drive={...o};if(o.lead!==undefined)this.drive.lead=this.pick({head:o.lead}).e;if(o.mode==='home')this.drive.laid=null}

 /* ---- one moment ---- */
 update(dt,o={}){if(o.hero)this.hero=o.hero;dt=Math.min(dt,.05);this.dt=dt;this.t+=dt;if(this.state==='dead')return;if(dt>0){const h=this.hero,q=this.was??={x:h.x,z:h.z},k=1-Math.exp(-dt*7),V=this.run,x=(h.x-q.x)/dt,z=(h.z-q.z)/dt,far=Math.hypot(x,z)>14;V.x+=((far?0:x)-V.x)*k;V.z+=((far?0:z)-V.z)*k;q.x=h.x;q.z=h.z;this.closed=!this.down&&(this.state==='fight'||this.state==='home')&&this.act!=='loop'&&this.act!=='open'?Math.max(0,this.closed+(this.ringed()||this.pinched()?dt:-dt*.4)):0;/* a neck that sways aside for a moment is no way out */if(this.closed>PACE.mercy&&this.act==='')this.uncoil();/* her breath */this.puff=cl(this.puff+dt*(this.drive.mode==='hem'&&this.act===''&&this.v>HEM.pace+.6?-HEM.run:this.drive.mode==='hem'&&!this.spent?Math.hypot(h.x-this.lair.x,h.z-this.lair.z)>7&&Math.hypot(V.x,V.z)>3?-HEM.race:HEM.on:HEM.back));if(this.spent?this.puff>HEM.again||this.state!=='fight':this.state==='fight'&&this.puff<.03){this.spent=!this.spent;this.tell(this.spent?'tires':'recovers',this.heads[this.way.lead])}}const w=this.way,S=this.state;this.bt+=dt;this.shiver=Math.max(0,this.shiver-dt*2.2);if(dt>0)this.hits.length=0;
  if(S==='wake')this.waking(dt);
  if(this.act)this[this.act](dt);else if(!this.down&&(S==='fight'||S==='home'))this.crawl(dt);if(dt>0)w.pile(dt);
  // breath and temper
  const asleep=S==='sleep',life=S==='die'?1-ss(0,DEATH.T,this.bt):1,pace=asleep?.55:1.5+this.anger*.9+(this.spent?3.2:0);this.lung=(this.lung||0)+dt*pace*life;this.breathing=life*Math.sin(this.lung)*(asleep?1:.7);const want=S==='fight'?1:S==='wake'?ss(.5,6.5,this.bt):asleep?0:S==='home'?.35:0;this.anger+=(want-this.anger)*(1-Math.exp(-dt*1.6));if(S==='die')this.heat=this.warm*life;else{const q=asleep?.38+.16*this.breathing:mix(.6,1.05,this.anger)+.16*this.breathing;this.heat+=(q-this.heat)*(1-Math.exp(-dt*2.5))}
  for(const q of this.waves)q.t+=dt;this.waves=this.waves.filter(q=>q.t<q.T);
  const thick=this.thick=s=>{const k=Math.min(s-SEAT[0],SEAT[1]-s);return 1+life*(asleep?.030:.014)*Math.sin(this.lung-Math.abs(s-LONG/2)*.10)*ss(1,6,k)+.05*this.bump(s)};for(const h of this.heads)this.head(h,dt);
  const j=this.jitter=this.shiver,t=this.t,ang=this.anger,br=this.breathing;this.spine.build(w,this.necks,{ground:this.ground,floor:(x,z,e,d)=>this.floor(x,z,e,d),
   thick,stand:s=>.035*ang+.09*this.flare(s)+.02*Math.max(0,br),lift:s=>.12*this.bump(s),shake:s=>{const a=j*.035;return[Math.sin(t*47+s*.9)*a,(.5+.5*Math.sin(t*39+s*1.1))*a*1.3,Math.sin(t*31+s*.7)*a*.5]}});
  const still=S==='die'&&this.bt>=DEATH.T;if(still){this.state='dead';for(const h of this.heads)h.eye=h.throat=h.rattle=h.breath.k=0}this.after(dt);
  if(still){this.speed.fill(0);for(const p of this.press)p.dx=p.dz=0;this.tell('dead')}}
 // a blow runs through her: how much of it is at s just now
 wave(s,o={}){this.waves.push({s,t:0,T:1.6,v:17,k:1,...o})}
 bump(s){let k=0;for(const q of this.waves){const d=Math.abs(s-q.s)-q.v*q.t;k+=q.k*Math.exp(-d*d*.42)*(1-q.t/q.T)}return k}
 flare(s){let k=this.bristle||0;for(const h of this.heads){const d=h.e?LONG-s:s,a=h.flare||0;k=Math.max(k,a*(1-ss(6,17,d)))}return cl(k+this.bump(s)*.6)}
 // how high it is there for a neck: the ground, or her own body if it lies in the way
 floor(x,z,e,d,bare=false){let y=this.ground(x,z);if(bare)return y;const P=this.way.P,r=this.way.root(e),a=GIRTH*2.15;for(let i=1;i<P.length-1;i+=3){const p=P[i],dx=p.x-x,dz=p.z-z,q=dx*dx+dz*dz;if(q<a*a&&Math.abs(i-r)>7+0*d){const u=this.way,in_=i>u.u-1&&i<u.root(1)+1;if(!in_)continue;y=Math.max(y,this.ground(p.x,p.z)+p.l+GIRTH*1.80*ss(0,.62,1-Math.sqrt(q)/a))}}return y}

 /* ---- the necks ---- */
 // where a head should look: [turn against the way its neck leaves the ground, pitch]
 aim(h,p,most=2.35){const N=this.necks[h.e],n=JOINTS,x=N.x[n],z=N.z[n],far=Math.hypot(p.x-x,p.z-z);let a=wrap(Math.atan2(p.x-x,p.z-z)-N.base);/* close under its chin it does not spin */if(far<1.2)a=wrap(Math.atan2(p.x-N.x[0],p.z-N.z[0])-N.base);/* behind her: it stays on the side it is on */if(Math.abs(a)>2.7&&Math.sign(a)!==Math.sign(h.a||a))a=-Math.sign(a)*2.7;/* and it never whips about faster than so heavy a thing can */a=cl(a,-most,most);h.a+=cl(a-h.a,-this.dt*5.2,this.dt*5.2);h.p=Math.atan2((p.y||0)+1.1-N.y[n],Math.max(1.5,far-1));return h}
 // sets the angles a neck wants. up: pitch, five places from root to skull; a: turn of the skull; o: sway, how it shares the turn
 want(N,up,a,o={}){const n=JOINTS,t=this.t,sw=o.sway||0,q=o.seed||0,S=o.turn||TURN;for(let i=0;i<=n;i++){const u=i/n;N.ty[i]=N.base+a*five(S,u)+sw*Math.sin(t*.95+q-u*2.4)*.34*u*(1-.35*u);N.tu[i]=five(up,u)+sw*(Math.sin(t*.71+q*1.7-u*1.6)*.10*u+this.breathing*.02)+(o.tilt||0)*ss(.55,1,u)}}
 // lies along the way she came: the end that is not leading, and everybody asleep
 trail(h,N,up,raise=1){const w=this.way,e=h.e,g=e?1:-1,r=w.root(e),n=JOINTS;let last=N.base;for(let i=0;i<=n;i++){const u=r+g*i*LINK/STEP,has=u>1.2&&u<w.P.length-2.2,a=has?w.yaw(u)+(e?0:Math.PI):null;last=a===null?last:last+wrap(a-last);N.ty[i]=last;N.tu[i]=five(up,i/n)*raise}}
 // a neck that goes before leans into the bend she is going round
 lean(N,k){const c=this.way.k[N.e]*k;for(let i=1;i<=JOINTS;i++)N.ty[i]+=cl(c*i*LINK,-2.4,2.4)}
 ease(h,k,v,dt,q=9){h[k]+=(v-h[k])*(1-Math.exp(-dt*q))}

 head(h,dt){const N=this.necks[h.e],w=this.way,e=h.e;const M=MOVES[h.act],t0=h.t;h.t+=dt;const t=h.t,lead=this.way.lead===e,to=h.to;to.jaw=.04;to.eye=1;to.throat=0;to.tongue=0;to.lid=.14;to.rattle=0;h.fl=0;let slope=0,wq=6,z1=1,qj=9;
  if(M&&t0>=0||M&&t>=0)for(const v of M.events)if(v.t<=t&&(v.t>t0||t0<=0&&v.t===0&&t>0&&!h.told)){if(v.t===0)h.told=true;this.beat(h,v.name)}if(M&&t>=M.T){h.act='idle';h.t=0;h.told=false;h.open=false}
  const moving=this.v>.6,far=this.dist(h)>19,A=h.act;
  if(A==='die'){to.eye=0;to.lid=1;to.jaw=this.down[e].jaw;to.tongue=this.down[e].tongue;qj=5}
  else if(A==='asleep'){this.trail(h,N,POSE.asleep);wq=2;to.eye=0;to.lid=1;to.jaw=.02+.02*Math.max(0,this.breathing)}
  else if(A==='wake'){const q=this.scene(h,N,dt);wq=q.w;z1=q.z||1;qj=q.qj||qj;to.lid=to.eye<.5?1:.22;to.rattle=h.fl>.8?.9:0}
  else if(A==='idle'){this.aim(h,this.hero);const back=moving&&!lead;
   if(this.act==='loop'&&this.B.e===e||this.act==='swap'&&lead){this.want(N,POSE.creep,0,{seed:h.seed});this.lean(N,1);wq=5.5;to.jaw=.5;h.fl=.7}
   else if(this.act==='sweep'&&this.B.e===e){const q=this.bt,W=BODY.sweep.wind;/* gathers itself, head up and looking at him over its own back; then all of it comes down and goes round */this.trail(h,N,q<W*.86?POSE.coil:POSE.low);if(q<W*.86)for(let i=6;i<=JOINTS;i++)N.ty[i]+=cl(wrap(N.base+h.a-N.ty[i]),-1.5,1.5)*ss(5,JOINTS,i);const c=this.B.lag||0;for(let i=0;i<=JOINTS;i++){N.ty[i]+=c*(i/JOINTS)**1.5}wq=q<W*.86?6:13;to.jaw=q<W?.5:.25}
   else if(this.spent&&!this.act){/* out of breath: both heads hang and pant */this.want(N,POSE.spent.map((v,i)=>v+(i>2?.09:.02)*this.breathing),h.a*.55,{sway:.6,seed:h.seed});wq=2.6;to.jaw=.42+.16*this.breathing;to.eye=.62;h.fl=0}
   else if(moving&&lead){/* the chase: low, forward, head level like a thrown spear */const near=ss(18,8,this.dist(h));this.want(N,POSE.creep.map((v,i)=>mix(v,POSE.up[i]*.55,near*.55)),h.a*mix(.35,.8,near),{sway:.35,seed:h.seed,tilt:cl(h.p+.1,-.5,.3)*.4});/* the body snakes, the head stays on him */this.lean(N,.40*(1-near*.8));wq=7;to.jaw=.10+.30*near;h.fl=.35}
   else if(back&&(far||this.v>5.4)){this.trail(h,N,POSE.creep,.55);wq=6;to.jaw=.08}
   else if(this.state==='home'){this.trail(h,N,POSE.creep,.6);wq=4;to.eye=.7}
   else{const near=ss(4,9,this.dist(h));this.want(N,POSE.up.map((v,i)=>mix(POSE.back[i],v,near)),h.a,{sway:1,seed:h.seed,tilt:cl(h.p+.58,-.35,.6)*.6});wq=5.2;to.jaw=.10+.06*this.breathing;h.fl=.12}
   /* the tongue */h.flick-=dt;if(h.flick<0){h.flick=1.1+R()*2.6}if(h.flick<.62&&this.state==='fight')to.tongue=1;if(to.tongue)to.jaw=Math.max(to.jaw,.20)}
  else if(A==='threat'){this.aim(h,this.hero);const u=t/M.T;/* up and back like a drawn bow, then the open mouth is thrust at him and stays there, shaking */const go=t>.42&&u<.84;this.want(N,t<.42?POSE.rear:go?POSE.thrust:POSE.up,h.a,{sway:go?0:.4,seed:h.seed,tilt:go?cl(h.p+.12,-.5,.3)*.5:0});if(go)for(let i=5;i<=JOINTS;i++){N.ty[i]+=Math.sin(t*41+i*.8)*.020*(i/JOINTS);N.tu[i]+=Math.sin(t*35+i)*.014}wq=t<.42?8.5:t<.7?15:6;qj=14;to.jaw=t<.36?.12:u<.84?1:.25;to.tongue=t>.4&&u<.8?1:0;to.throat=.35;h.fl=ss(0,.35,t)*(1-ss(.8,1,u));to.rattle=h.fl;to.lid=.34}
  else if(A==='bite'){const p=h.o.to||this.hero;to.tongue=0;if(t<M.wind){/* it draws back like a bow: the wind-up is as long as it is far */this.aim(h,p);this.want(N,POSE.drawn,h.a,{seed:h.seed,tilt:cl(h.p+.5,-.6,.5)*.7});wq=9.5;to.rattle=.55*ss(.05,.3,t);to.lid=.40;to.jaw=t<.22?.15:1;h.fl=ss(.1,.5,t);to.throat=.5*ss(.2,.6,t);h.aimed={x:p.x,y:p.y||0,z:p.z};h.shot=null}
   else if(t<M.wind+M.go+M.lie){if(!h.shot){/* a body behind it: when he stands too far she throws herself after it */const d=this.dist(h,h.aimed);h.dash=cl(d-8.3,0,5.2);h.dashed=0;h.shot=this.shoot(h,h.aimed,h.dash)}const u=t-M.wind;if(h.dashed<h.dash&&this.act===''){const k=h.dash*out(cl(u/.26)),s=k-h.dashed;h.dashed=k;if(s>0){const l=this.way.lead;this.way.slide(e,s,(x,z,y)=>cl(wrap(Math.atan2(h.aimed.x-x,h.aimed.z-z)-y)*1.3,-.36,.36));void l}h.shot=this.shoot(h,h.aimed,h.dash-h.dashed)}
    this.want(N,h.shot.up,h.shot.a,{turn:h.shot.turn});if(u<M.go+.05){wq=30;to.jaw=u<M.go*.75?1:.12;qj=34;this.danger(h,'bite',1.15)}else{/* the teeth are in the ground. It heaves, and cannot get up yet */wq=11;const v=u-M.go;to.jaw=.16+.10*Math.abs(Math.sin(v*5.3))*ss(.4,.8,v);N.ty[JOINTS]+=Math.sin(v*9)*.05*ss(.35,.6,v);N.ty[JOINTS-3]+=Math.sin(v*4.4+1)*.10*ss(.35,.7,v)}h.fl=.3}
   else{this.aim(h,this.hero);this.want(N,POSE.up,h.a,{sway:.5,seed:h.seed});wq=4.2;to.jaw=.35}}
  else if(A==='breath'){const p=this.hero,H=M.hold;this.aim(h,p);const u=t-M.wind;if(u<0){this.want(N,POSE.back,h.a*.94,{tilt:.35,seed:h.seed});wq=8;to.rattle=.6*ss(.1,.6,t);to.lid=.30;to.jaw=t<.5?.25:.9;to.throat=ss(.1,.95,t);h.fl=ss(.2,.8,t);h.side=h.o.side||(R()<.5?-1:1);h.mid=h.a;h.pit=h.p}
   else if(u<H){/* it sweeps from one side of where he stood to the other, and follows him only slowly */const k=u/H,s=(-.5+ss(.06,.94,k))*M.arc*h.side;h.mid+=cl(wrap(h.a-h.mid),-.35,.35)*dt*1.4;h.pit+=(h.p-h.pit)*dt*1.5;this.want(N,[.34,1.02,.98,.16,cl(h.pit+.10,-.42,.15)],h.mid+s,{turn:[0,.24,.62,.92,1]});N.tu[JOINTS]+=Math.sin(t*37)*.012;wq=9;to.jaw=1;to.throat=1;h.fl=.8;h.breath.on=true}
   else{this.want(N,POSE.up,h.a,{sway:.4,seed:h.seed,tilt:-.25});wq=4;to.jaw=.3;to.throat=.25;h.breath.on=false}}
  else if(A==='slam'){const p=h.o.to||this.hero,a=M.wind+M.hang;if(t<a){this.aim(h,p);this.want(N,POSE.hammer,h.a,{turn:[0,.45,.9,1,1]});wq=t<M.wind?6.5:12;to.jaw=.65;h.fl=1;to.rattle=.8;to.lid=.38;h.aimed={x:p.x,y:p.y||0,z:p.z};h.shot=null}else if(t<a+M.go+M.lie){if(!h.shot){/* the whole neck falls as a beam, from the root to the chin */let b=wrap(Math.atan2(h.aimed.x-N.x[0],h.aimed.z-N.z[0])-N.base);if(Math.abs(b)>2.5)b=Math.sign(h.a)*2.5;h.shot={a:cl(b,-2.5,2.5)}}this.want(N,[.10,.02,-.04,-.04,-.02],h.shot.a,{turn:[0,.80,1,1,1]});const u=t-a;wq=u<M.go?17:10;for(let i=1;i<=JOINTS&&u<M.go;i++)N.vu[i]-=dt*46*(i/JOINTS);if(u<M.go+.06)this.danger(h,'slam',1.0);to.jaw=u<M.go?.5:.08+.1*Math.abs(Math.sin(u*4));to.eye=.8}
   else{this.want(N,POSE.up,h.a,{sway:.4,seed:h.seed});this.aim(h,this.hero);wq=4;to.jaw=.2}}
  else if(A==='hurt'){this.aim(h,this.hero);const s=h.o.side||h.side||1;if(!h.hit){/* the blow goes through the neck: the skull is thrown up and aside, the rest whips after it */h.hit=true;for(let i=3;i<=JOINTS;i++){const u=(i/JOINTS)**1.6;N.vy[i]+=s*7.5*u;N.vu[i]+=6.5*u}this.wave(e?LONG-3:3,{k:.7,v:20});this.shiver=Math.max(this.shiver,.55)}this.want(N,POSE.back,h.a+s*.85*(1-ss(.12,.55,t)),{tilt:.8*(1-ss(.08,.45,t))});for(let i=5;i<=JOINTS;i++)N.ty[i]+=Math.sin(t*38+i*.9)*.045*(i/JOINTS)*(1-ss(.1,.45,t));wq=12;z1=.55;to.jaw=t<.4?.85:.2;h.fl=.5;to.eye=.7;to.lid=t<.35?.95:.3}
  else if(A==='stun'){if(this.down&&t<M.T-M.rise){to.jaw=.36+.045*Math.sin(this.t*3+e);to.tongue=.7}else if(t<M.fall){this.want(N,POSE.limp,h.a*.5,{seed:h.seed});wq=5+t*9}else if(t<M.T-M.rise){this.want(N,[.10,.06,-.05,-.04,0],h.a*.5);N.ty[JOINTS]+=Math.sin(t*2.2)*.10;N.ty[JOINTS-4]+=Math.sin(t*1.5+1)*.12;wq=6;to.jaw=.42+.05*Math.sin(t*3);to.tongue=.8}else{this.aim(h,this.hero);this.want(N,POSE.up,h.a,{sway:.5,seed:h.seed});N.tu[JOINTS]+=Math.sin(t*14)*.10*(1-ss(M.T-M.rise,M.T,t));wq=4;to.jaw=.3}to.eye=t<M.T-M.rise?.12+.10*Math.max(0,Math.sin(t*19)*Math.sin(t*7.3)):1;to.lid=t<M.T-M.rise?.72+.2*Math.sin(t*5.1):.2}
  /* where the neck leaves the ground, now that a lunge has moved it */const p=w.at(w.root(e),{}),g=this.ground(p.x,p.z),from={x:p.x,y:g+p.l+girth(ROOT[e])*this.thick(ROOT[e])*SIT,z:p.z},way=w.out(e);N.w=wq;N.z1=z1;{const q=w.at(w.root(e)+(e?2:-2),{}),g2=this.ground(q.x,q.z)+q.l;slope=Math.atan2(g2-g-p.l,2*STEP)*.6}
  if(this.fresh){N.base=way;if(A==='asleep')this.trail(h,N,POSE.asleep);N.set();N.yaw[0]=way}
  if(this.down)this.slacken(N,this.down[e],from,dt);
  N.step(dt,from,way,cl(slope,-.4,.6),(x,z,i,bare)=>this.floor(x,z,e,i,bare),u=>mix(girth(ROOT[e])*SIT,.78,u));
  /* in a mouth that stands wide open the tongue lies, it does not hide */to.tongue=Math.max(to.tongue,.55*ss(.45,.85,to.jaw));this.ease(h,'jaw',to.jaw,dt,qj);this.ease(h,'eye',to.eye,dt,A==='wake'?5:7);this.ease(h,'throat',to.throat,dt,5);this.ease(h,'tongue',to.tongue,dt,13);h.flare=(h.flare||0)+((h.fl||0)-(h.flare||0))*(1-Math.exp(-dt*7));h.beat+=dt*(8+6*h.tongue);const rattle=h.rattle;h.rattle+=(to.rattle-h.rattle)*(1-Math.exp(-dt*(to.rattle>h.rattle?9:3.5)));if(rattle<.25&&h.rattle>=.25)this.tell('rattle',h);this.see(h,dt)}
 /* her eyes. Each looks at him by itself, as far as it can turn; they hold a place and jump to the next like a living thing's. The lids: sleep, blinks, and the narrow look before a bite */
 see(h,dt){const S=this.spine,e=h.e,g=e?1:-1,to=h.to,awake=h.act!=='asleep'&&h.act!=='die'&&this.state!=='dead'&&this.state!=='sleep';h.held-=dt;if(h.held<0){h.held=.35+R()*1.3;h.dart=[(R()-.5)*.16,(R()-.5)*.10]}h.blink-=dt;if(h.blink<0)h.blink=2.4+R()*5;const wink=h.blink<.16?Math.sin(h.blink/.16*Math.PI):0,q=mix(0,1,1-Math.exp(-dt*20));
  const A=this.L0??={},B=this.L1??={};S.point(SEAT[e],0,0,A);const ax=k=>{const o=k===0?S.point(SEAT[e],g,0,B):k===1?S.point(SEAT[e],0,1,B):S.point(SEAT[e]+g,0,0,B);return[o.x-A.x,o.y-A.y,o.z-A.z]},X=ax(0),Y=ax(1),Z=ax(2),t=[this.hero.x-A.x,(this.hero.y||0)+1.25-A.y,this.hero.z-A.z],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],p=[dot(t,X),dot(t,Y),dot(t,Z)];
  for(let i=0;i<2;i++){const F=FRAME[e][i],v=[p[0]-F.c[0],p[1]-F.c[1],p[2]-F.c[2]],l=Math.hypot(...v)||1,x=dot(v,F.a)/l,y=dot(v,F.b)/l,z=dot(v,F.n)/l;let a=awake?cl(Math.atan2(x,Math.max(z,.05)),-.45,.62)+h.dart[0]:.1,b=awake?cl(Math.asin(cl(y,-1,1)),-.38,.24)+h.dart[1]*.6:-.15;h.gaze[i][0]+=(a-h.gaze[i][0])*q;h.gaze[i][1]+=(b-h.gaze[i][1])*q}
  h.squint+=(to.lid-h.squint)*(1-Math.exp(-dt*(to.lid>.9?2.2:10)));const c=Math.max(cl(h.squint),awake?wink:0);h.lid[0]=c*1.02;h.lid[1]=c*.66;h.slit+=((h.act==='bite'||h.act==='threat'||h.throat>.4?.10:h.act==='stun'?.9:.42)-h.slit)*(1-Math.exp(-dt*8))}

 /* the shape a neck has to take so that the snout comes down on p. Its way in (a) and its arch are searched for; the length of it stays what it is */
 shoot(h,p,dash=0){const N=this.necks[h.e],b=N.base,x=p.x-N.x[0]-Math.sin(b)*dash,z=p.z-N.z[0]-Math.cos(b)*dash,want=Math.hypot(x,z),dir=wrap(Math.atan2(x,z)-b),y=(p.y||0)+.75-N.y[0],turn=[0,.42,.92,1.0,1];const up=(A,B)=>[0,1,2,3].map(i=>A*1.15*Math.cos(Math.PI*i/4)+B+(i?0:.10)).concat([-.16-.22*A]);let best=null,a=dir;
  for(let k=0;k<5;k++){const side=turn.map(v=>v*a);let lo=0,hi=1.8,u,q;const level=A=>{let c=-1,d=1;for(let i=0;i<10;i++){const B=(c+d)/2;q=N.try(up(A,B),side,0,.35);if(q.y>y)d=B;else c=B}u=up(A,(c+d)/2);return Math.hypot(q.x,q.z)};for(let i=0;i<9;i++){const A=(lo+hi)/2;if(level(A)>want)lo=A;else hi=A}const err=wrap(dir-Math.atan2(q.x,q.z));best={up:u,a,turn,d:Math.hypot(q.x,q.z)};if(Math.abs(err)<.01)break;a=cl(a+err,-2.6,2.6)}return best}

 // what is told, and what it does to her
 beat(h,name){const m=h.mouth,k=girth(0);void k;this.tell(name,h);
  if(name==='bite_hits'){this.wave(h.e?LONG:0,{k:.8});this.shiver=Math.max(this.shiver,.35);this.tell('ground_hit',h,{strength:.6,r:1.6})}
  if(name==='slam_hits'){this.wave(h.e?LONG-3:3,{k:1.3});this.shiver=1;const N=this.necks[h.e],n=JOINTS;this.tell('ground_hit',h,{strength:1,r:2.6,x:N.x[n],z:N.z[n],x2:N.x[4],z2:N.z[4]})}
  if(name==='head_falls'){this.wave(h.e?LONG-2:2,{k:.6});this.shiver=Math.max(this.shiver,.4);this.tell('ground_hit',h,{strength:.5,r:1.6})}
  if(name==='head_lies')h.open=true;if(name==='head_rises')h.open=false;if(name==='breath_off')h.breath.on=false;void m}
 // a capsule that hurts now, from the neck to the snout
 danger(h,kind,r){const N=this.necks[h.e],n=JOINTS;this.hits.push({id:h.id,kind,head:h.name,x:kind==='slam'?N.x[3]:N.x[n],z:kind==='slam'?N.z[3]:N.z[n],x2:N.tip.x,z2:N.tip.z,y:Math.min(N.tip.y,N.y[n]),r,dir:[Math.sin(N.yaw[n]),Math.cos(N.yaw[n])]})}

 /* ---- over the ground ---- */
 // turns the way she goes: towards a direction, with the snaking on it, round what stands there
 steer(want,o={}){const {wave=PACE.swing,most=PACE.turn,gain=.55}=o;return(x,z,yaw,e)=>{const w=this.way,A=wave*Math.sin(w.laid/PACE.wave*TAU);let to=want(x,z,yaw,e),k=wrap(to-yaw);k=cl((k+A)*gain,-most,most);
   /* the cart, the post, the farm things: she goes round them */const sx=Math.sin(yaw),cz=Math.cos(yaw);let near=9;for(const s of this.solids){if(s[2]>2.5)continue;const dx=s[0]-x,dz=s[1]-z,f=dx*sx+dz*cz,l=dx*cz-dz*sx,r=s[2]+GIRTH*1.35;if(f>-.5&&f<6.5&&Math.abs(l)<r&&f<near){near=f;const q=ss(6.5,2.0,f)*cl((r-Math.abs(l))/.8);k=-(l>=0?1:-1)*most*1.15*q+k*(1-q)}}return k}}
 crawl(dt){const D=this.drive,w=this.way,h=this.hero;let v=0,want=null,o={};if(D.mode==='still'||!D.mode){this.v+=(0-this.v)*(1-Math.exp(-dt*3));if(this.v>.05)w.slide(w.lead,this.v*dt,this.last);return}
  // which end goes before: the one that is nearer to where she wants to be, unless told
  const goal=D.mode==='go'?D.to:D.mode==='home'?this.lair:h,rx=e=>w.at(w.root(e),{}),side=e=>{const p=rx(e);return Math.hypot(goal.x-p.x,goal.z-p.z)};if(D.lead===undefined){const l=w.lead,a=side(l),b=side(1-l);D.lead=b<a-(w.led?6:0)?1-l:l}if(D.mode==='chase'&&this.v<9){this.turnAt=(this.turnAt||0)-dt;const a=side(D.lead),b=side(1-D.lead);if(b<a-9&&this.turnAt<0&&this.heads.every(q=>this.free(q))){D.lead=1-D.lead;this.turnAt=2.5;this.v*=.35;this.tell('turns_round',this.heads[D.lead])}}
  const e=D.lead,p=rx(e),d=Math.hypot(goal.x-p.x,goal.z-p.z),busy=this.heads[e].act!=='idle'&&this.heads[e].act!=='threat';
  if(D.mode==='chase'){want=(x,z)=>Math.atan2(h.x-x,h.z-z);v=PACE.chase*(this.spent?.5:1)*mix(.25,1,ss(6.5,12,d))*mix(1,.62,ss(...PACE.leash,Math.hypot(h.x-this.lair.x,h.z-this.lair.z)));if(d<6.5)v=0;o={gain:.6}}
  else if(D.mode==='circle'){const r=D.r||9.5,s=this.sideOf(D,e);want=(x,z)=>{const dx=x-h.x,dz=z-h.z,q=Math.hypot(dx,dz)||1,a=Math.atan2(dx,dz)+s*(Math.PI/2);return a+s*cl((q-r)*.22,-1.1,1.25)};v=D.pace||PACE.circle;o={wave:.30,gain:.7}}
  else if(D.mode==='hem'){const q=this.hem(D,e,dt);if(!q)return;want=q.want;v=q.v;o={wave:.20,gain:.8,most:.34}}
  else if(D.mode==='go'){want=(x,z)=>Math.atan2(goal.x-x,goal.z-z);v=(D.pace||PACE.slither)*ss(.5,3,d);if(d<.8)D.mode='still'}
  else if(D.mode==='home'){const L=this.lair;if(e!==1){D.lead=1;return}if(D.laid==null){want=(x,z)=>{/* she comes in along the outer turn */const dx=x-L.x,dz=z-L.z,q=Math.hypot(dx,dz),a=Math.atan2(dx,dz);if(q<L.r[0]+.5)return a-Math.PI/2;return Math.atan2(-dx,-dz)+Math.asin(cl(L.r[0]/q,-1,1))};v=PACE.home;o={wave:PACE.swing*ss(10,20,d),gain:.8};if(d<L.r[0]+.7)D.laid=0}
   else{const u=cl(D.laid/LONG),r=mix(L.r[0],L.r[1],u);want=(x,z)=>{const dx=x-L.x,dz=z-L.z,q=Math.hypot(dx,dz)||1;return Math.atan2(dx,dz)-Math.PI/2-cl((q-r)*.6,-.8,.8)};v=PACE.home*mix(.9,.35,u);o={wave:0,gain:1.1,most:.36};D.laid+=this.v*dt;if(D.laid>LONG*.97){this.settle();return}}}
  if(busy)v=this.heads[e].act==='bite'||this.heads[e].act==='slam'||this.heads[e].act==='stun'?0:v*.35;const other=this.heads[1-e].act;if(other==='stun'||other==='bite'&&this.heads[1-e].open)v*=.25;
  this.v+=cl(v-this.v,-16*dt,PACE.push*dt);const S=this.last=this.steer(want,o);if(this.v>.02)w.slide(e,this.v*dt,S);
  /* whoever stands before a running head is run over */if(this.v>3.8&&!busy){const N=this.necks[e];this.hits.push({id:'shove'+Math.floor(this.t/1.3),kind:'shove',head:EL[e],x:N.x[2],z:N.z[2],x2:N.tip.x,z2:N.tip.z,y:N.tip.y,r:.95,dir:[Math.sin(N.yaw[JOINTS]),Math.cos(N.yaw[JOINTS])]})}}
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
 // m metres outward of the pivot, how far she has turned at time t: first back, then round like a whip, the end of it late
 swept(m,t){const Q=BODY.sweep,q=t-Q.wind-m*.012;const back=-Q.back*ss(0,Q.wind*.9,t-m*.01),u=cl(q/(Q.go+.10)),go=q<=0?0:.45*out(u)+.55*ss(0,1,u);return(back+(Q.turn+Q.back)*go)*ss(-.5,6.5,m)*this.B.s}
 sweep(dt){const Q=BODY.sweep,B=this.B,t=this.bt,w=this.way,e=B.e,a=t-dt;this.stage(Q,a,t,this.heads[e]);this.v*=Math.exp(-dt*6);
  if(t<Q.wind+Q.go+.35){const from=6.5;let last=0;w.bend(e,from,m=>{const d=this.swept(m,t)-this.swept(m,a),k=d-last;last=d;return k});B.lag=-(this.swept(16,t)-this.swept(16,a))/Math.max(dt,1e-3)*.020}else B.lag=0;
  this.bristle=ss(0,.6,t)*(1-ss(Q.T-.6,Q.T,t));if(t>Q.wind*.5&&t<Q.wind)this.shiver=Math.max(this.shiver,.25);
  if(t>Q.wind&&t<Q.wind+Q.go*.85){const N=this.necks[e],p=w.at(w.root(e)-(e?1:-1)*5/STEP,{}),n=JOINTS,id='sweep'+(this.sid||0);const q=[[p.x,p.z],[N.x[0],N.z[0]],[N.x[7],N.z[7]],[N.tip.x,N.tip.z]];for(let i=0;i<3;i++)this.hits.push({id,kind:'sweep',head:EL[e],x:q[i][0],z:q[i][1],x2:q[i+1][0],z2:q[i+1][1],y:0,r:1.05,dir:[Math.cos(N.yaw[n])*B.s,-Math.sin(N.yaw[n])*B.s]})}
  if(t>=Q.T){this.act='';this.bristle=0;this.sid=(this.sid||0)+1}}
 loopFrom(e){const B=this.B,p=this.way.at(this.way.root(e),{}),h=B.p,a=this.way.out(e);B.a0=Math.atan2(p.x-h.x,p.z-h.z);const side=wrap(a-(B.a0+Math.PI));B.s=B.o.side||(side>=0?1:-1);B.r0=Math.hypot(p.x-h.x,p.z-h.z);B.turned=0;B.was=B.a0;B.done=[];B.shut=false}
 // she throws herself round him: the leading head races along a spiral that closes. He has until 'loop_shuts' to be out of it
 loop(dt){const Q=BODY.loop,B=this.B,t=this.bt,w=this.way,h=B.p,s=B.s,e=B.e;this.stage(Q,t-dt,t,this.heads[e]);this.bristle=.6*ss(0,.4,t);if(t<Q.wind){this.v*=Math.exp(-dt*5);return}
  const top=PACE.rush*(B.shut?1-ss(0,.7,t-B.at):1);this.v+=cl(top-this.v,-22*dt,42*dt);w.slide(e,this.v*dt,(x,z,yaw)=>{const dx=x-h.x,dz=z-h.z,q=Math.hypot(dx,dz)||1,a=Math.atan2(dx,dz),r=mix(Q.r[0],Q.r[1],cl(B.turned/4.6));const to=a+s*Math.PI/2+s*cl((q-r)*.42,-1.0,1.35);return cl(wrap(to-yaw)*1.5,-.43,.43)});
  const p=w.at(w.root(e),{}),a=Math.atan2(p.x-h.x,p.z-h.z);B.turned+=wrap(a-B.was)*s;B.was=a;B.now=cl(B.turned/(TAU*.93-2.15));this.shiver=Math.max(this.shiver,.22);const N=this.necks[e];this.hits.push({id:'loop'+(this.lid||0),kind:'rush',head:EL[e],x:N.x[2],z:N.z[2],x2:N.tip.x,z2:N.tip.z,y:N.tip.y,r:1.0,dir:[Math.sin(N.yaw[JOINTS]),Math.cos(N.yaw[JOINTS])]});
  if(!B.shut&&B.turned>TAU*.93-2.15){B.shut=true;B.at=t;this.tell('loop_shuts',this.heads[e],{x:h.x,z:h.z,r:Q.r[1]-GIRTH});this.shiver=.8;this.wave(LONG/2,{k:.7});this.hits.push({id:'shut'+(this.lid||0),kind:'crush',x:h.x,z:h.z,x2:h.x,z2:h.z,y:0,r:Q.r[1]-GIRTH,dir:[0,0]})}if(!B.shut&&t>5)B.shut=true,B.at=t;
  /* and lets go again: her coils spring open, nobody is kept in there */if(B.shut&&t-B.at>Q.hold){if(!B.wide){B.wide=true;this.lid=(this.lid||0)+1;this.drive.lead=e;this.tell('loop_opens',this.heads[e])}const u=t-B.at-Q.hold;this.spring(u,Q.open,dt);if(u>=Q.open){this.act='';this.bristle=0}}}
 // her coils spring open: u seconds of T
 spring(u,T,dt){this.v*=Math.exp(-dt*8);const m=this.way.mean()*.30;this.way.curl(()=>m,1-Math.exp(-dt*3.2*ss(0,.35,u)*(1-ss(T-.35,T,u))))}
 uncoil(){this.act='open';this.bt=0;this.closed=0;this.B={e:this.way.lead,o:{},p:{...this.hero}}}
 open(dt){const T=BODY.open.T,t=this.bt;this.stage(BODY.open,t-dt,t,this.heads[this.B.e]);this.spring(t,T,dt);if(t>=T)this.act=''}
 // slides half round him at full speed, so that the other head stands where this one stood
 swap(dt){const B=this.B,t=this.bt,w=this.way,h=this.hero,e=B.e;if(t-dt<=0){this.tell('swap_goes',this.heads[e]);w.led=w.led&&w.lead===e}const D=B.d??={side:B.o.side};const s=this.sideOf(D,e),r=8.6;this.v+=cl(PACE.rush*.86*(1-ss(BODY.swap.T-.7,BODY.swap.T,t))-this.v,-20*dt,26*dt);w.slide(e,this.v*dt,this.steer((x,z)=>{const dx=x-h.x,dz=z-h.z,q=Math.hypot(dx,dz)||1;return Math.atan2(dx,dz)+s*(Math.PI/2)+s*cl((q-r)*.22,-1,1.2)},{wave:.22,gain:1,most:.36}));this.bristle=.4;if(t>=BODY.swap.T){this.act='';this.bristle=0;this.tell('swap_ends',this.heads[e])}}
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

 /* Stomp and the last blow both stop the travelling body. Take the pose on
    contact, including a lunge halfway through its dash, before changing acts. */
 drop(final=false){this.act='';this.v=this.bt=this.closed=this.bristle=0;this.drive={mode:'still'};this.clear=null;this.hits.length=0;
  this.down=this.heads.map(h=>{const N=this.necks[h.e],x=h.pos.x-N.x[0],z=h.pos.z-N.z[0];
   N.vy.fill(0);N.vu.fill(0);N.v.fill(0);
   const resting=final&&(h.act==='asleep'&&h.low<.8||this.down&&h.act==='stun'&&h.t>=MOVES.stun.fall),r=Math.hypot(x,z);
   return{x:h.pos.x,z:h.pos.z,up:N.up.slice(),resting,jaw:h.act==='asleep'?h.jaw:cl(h.jaw,.14,.34),tongue:h.act==='asleep'?h.tongue:.12,
    arch:.48*ss(8.4,5.6,r)*ss(.25,1.4,h.low),weight:ss(.4,2,h.low)}})}
 // A straightened neck would put the skull several metres past the blow.
 // Fold the spare length into the bend instead. Each joint turns the whole
 // length beyond it, so its horizontal lever arm gives both derivatives.
 slacken(N,D,from,dt){const n=JOINTS,a=N.ty,p=N.tu,t=this.bt,T=this.state==='die'?.83:MOVES.stun.fall;
  if(D.stomp)return D.stomp();
  a.set(N.yaw);if(D.resting){p.set(D.up);N.up.set(p);return}
  const f=cl(t/T)**1.7,settle=.026*D.weight*Math.sin(Math.PI*ss(T,T+.21,t));
  // The impact may have lowered the ground under the chin since the blow.
  const slope=cl((this.ground(D.x,D.z)+.76-from.y)/(NECK+1.3),-.24,.16);
  for(let i=0;i<=n;i++)p[i]=mix(D.up[i],D.arch*Math.sin(TAU*i/n)+slope,f)+settle*i/n;
  if(dt>0&&t<T+dt){const X=N.x,Z=N.z;
   // Damped least squares in the ground plane. Scratch space is reused
   // until Neck.step lays the joints on the terrain immediately below.
   for(let pass=0;pass<8;pass++){
    let x=from.x,z=from.z;
    for(let i=1;i<=n;i++){const b=(a[i-1]+a[i])/2,l=LINK*Math.cos((p[i-1]+p[i])/2),dx=l*Math.sin(b),dz=l*Math.cos(b);X[i]=x+dx*.5;Z[i]=z+dz*.5;x+=dx;z+=dz}
    const l=1.3*Math.cos(p[n])-.1*Math.sin(p[n]);x+=l*Math.sin(a[n]);z+=l*Math.cos(a[n]);
    const ex=D.x-x,ez=D.z-z;if(Math.hypot(ex,ez)<.01)break;
    let xx=1,xz=0,zz=1;
    for(let i=1;i<=n;i++){const u=z-Z[i],v=X[i]-x;xx+=u*u;xz+=u*v;zz+=v*v}
    const det=xx*zz-xz*xz,u=(zz*ex-xz*ez)/det,v=(xx*ez-xz*ex)/det;
    for(let i=n;i>0;i--){const k=cl((z-Z[i])*u+(X[i]-x)*v,-.035,.035);a[i]=cl(a[i]-a[i-1]+k,-LINK/2,LINK/2)}
    for(let i=1;i<=n;i++)a[i]+=a[i-1]
   }}
  N.yaw.set(a);N.up.set(p)}

 /* ---- what the others ask for ---- */
 after(dt){const S=this.spine,b=this.body,o=S.old,n=JOINTS;if(dt>0&&!this.fresh)for(let i=0;i<ROWS;i++){const v=Math.hypot(b[i*4]-o[i*4],b[i*4+1]-o[i*4+1],b[i*4+2]-o[i*4+2])/dt;this.speed[i]+=(v-this.speed[i])*.5}else if(this.fresh)this.speed.fill(0);this.fresh=false;
  for(const h of this.heads){const e=h.e,g=e?1:-1,N=this.necks[e],sy=Math.sin(N.yaw[n]),cy=Math.cos(N.yaw[n]),sp=Math.sin(N.up[n]),cp=Math.cos(N.up[n]),at=(z,x,y,q)=>S.point(SEAT[e]+g*z,x,y,q);h.dir.x=sy*cp;h.dir.y=sp;h.dir.z=cy*cp;at(1.3,0,.1,h.pos);at(2.05,0,-.50,h.mouth);at(HEAD[e],0,0,h.snout);h.yaw=N.yaw[n];h.pitch=N.up[n];
   for(const i of[0,1]){const v=EYE[h.name][i][0];at(v[2],v[0]*g,v[1],h.eyes[i])}at(e?2.44:2.47,.34,-1.08,h.fangs[0]);at(e?2.44:2.47,-.34,-1.08,h.fangs[1]);h.low=h.pos.y-.6-this.ground(h.pos.x,h.pos.z);
   const B=h.breath;B.k+=((B.on?1:0)-B.k)*(1-Math.exp(-dt*(B.on?9:6)));B.origin.x=h.mouth.x;B.origin.y=h.mouth.y;B.origin.z=h.mouth.z;/* a little lower than it looks: out of the open mouth */const q=N.up[n]-.13;B.dir.x=sy*Math.cos(q);B.dir.y=Math.sin(q);B.dir.z=cy*Math.cos(q);if(B.on){const l=B.reach;this.hits.push({id:'breath'+h.id,kind:'breath',head:h.name,x:h.mouth.x,z:h.mouth.z,x2:h.mouth.x+B.dir.x*l,z2:h.mouth.z+B.dir.z*l,y:0,r:.6,half:B.half,reach:l,dir:[sy,cy]})}
   const L=this.lamps[e];L.up=e?.10*h.eye+.9*h.throat*h.jaw+(this.state==='dead'?0:.03):.07*h.eye+.80*h.throat*h.jaw;if(L.on){L.on.position.set(h.mouth.x+h.dir.x*.55,h.mouth.y+.05,h.mouth.z+h.dir.z*.55);L.on.updateMatrixWorld?.()}}
  // what lies on the ground
  const P=this.press;P.length=0;for(let i=3;i<ROWS-3;i+=2){const x=b[i*4],y=b[i*4+1],z=b[i*4+2],r=b[i*4+3],g=S.S[i*12+11];if(y-r-g>.55)continue;const j=i*4;P.push({x,z,r,dx:(b[j]-o[j])/Math.max(dt,1e-3),dz:(b[j+2]-o[j+2])/Math.max(dt,1e-3),ax:b[j+4]-b[j-4],az:b[j+6]-b[j-2],k:i/(ROWS-1)})}
  this.skin?.pose(S,{jaw:this.heads.map(h=>h.jaw),tongue:this.heads.map(h=>h.tongue),beat:this.heads.map(h=>h.beat),curl:this.heads.map(h=>-.25*h.tongue),eyes:this.heads.map(h=>h.eye*(.94+.06*Math.sin(this.t*13+h.e*2))),throat:this.heads.map(h=>h.throat),lid:this.heads.flatMap(h=>h.lid),gaze:this.heads.flatMap(h=>h.gaze),slit:this.heads.map(h=>h.slit),rattle:this.heads.map(h=>h.rattle),gulp:this.heads.map(h=>h.throat*(.75+.25*Math.sin(this.t*9+h.e*2))),heat:this.heat,front:this.front,t:this.t})}
 // how far she stands between an eye and the hero, 0..1: then her hide should open round him (frame.uSee.y, SEE.foe). A head that comes down on him from the other side stays whole
 hides(eye,p=this.hero){const b=this.body,x=p.x-eye.x,z=p.z-eye.z,l=Math.hypot(x,z)||1,ux=x/l,uz=z/l,tall=(eye.y-p.y)/l,busy=this.heads.map(h=>h.act==='bite'||h.act==='slam'||h.act==='breath');let k=0;for(let i=0;i<ROWS;i+=3){const s=i*this.spine.ds;if(s<ROOT[0]?busy[0]:s>ROOT[1]&&busy[1])continue;const dx=p.x-b[i*4],dz=p.z-b[i*4+2],f=dx*ux+dz*uz,y=b[i*4+1]-p.y,r=b[i*4+3]*1.35,near=f+(y-.9)*tall;if(near<.7||f>l)continue;const q=Math.abs(dx*uz-dz*ux),low=f*tall;if(y+r<low||y-r>low+1.9)continue;k=Math.max(k,ss(r+1.4,r+.4,q)*ss(.7,1.4,near))}return k}
 /* does she lie closed round p? What hangs higher than a man is no wall. Seen from p her low part has to go nearly all the way round, and one of its ends has to touch the rest */
 ringed(p=this.hero){const b=this.body,S=this.spine.S,low=i=>b[i*4+1]-b[i*4+3]-S[i*12+11]<1.7;let i0=0,i1=ROWS-1;while(i0<i1&&!low(i0))i0++;while(i1>i0&&!low(i1))i1--;let W=0,l=null;const A=this.seen??=new Float32Array(ROWS);for(let i=i0;i<=i1;i++){const a=Math.atan2(b[i*4]-p.x,b[i*4+2]-p.z);if(l!==null)W+=wrap(a-l);l=a;A[i]=W}if(Math.abs(W)<TAU*.86)return false;
  for(const [e,from] of[[i0,0],[i1,W]])for(let i=i0;i<=i1;i++)if(Math.abs(A[i]-from)>Math.PI*1.2&&Math.hypot(b[i*4]-b[e*4],b[i*4+2]-b[e*4+2])-b[i*4+3]-b[e*4+3]<.75)return true;return false}
 // is he wedged between two of her coils?
 pinched(p=this.hero){const q=this.near(p.x,p.z);if(q.d>.5)return false;const b=this.body,S=this.spine.S;for(let i=0;i<ROWS;i++){const j=i*4;if(b[j+1]-b[j+3]-S[i*12+11]>1.7)continue;const x=p.x-b[j],z=p.z-b[j+2],l=Math.hypot(x,z)||1;if(l-b[j+3]<.5&&(x*q.nx+z*q.nz)/l<-.35)return true}return false}
 blocks(x,z,p){if(this.state==='die'||this.state==='dead')return false;const a=this.near(x,z).d;return a<=.30&&(!p||a<=this.near(p.x,p.z).d+.0005)}
 shove(p,dt){if(this.state==='die'||this.state==='dead')return false;const d=this.near(p.x,p.z).d;if(d>=.05)this.clear=null;if(d>=.34)return false;/* out of one coil and not into the next: a few small rounds. As quick as she comes, or she would go through him */if(!this.clear)for(let n=0;n<4;n++){const q=this.near(p.x,p.z);if(q.d>=.34)break;const k=Math.min(.34-q.d,dt*Math.max(7,this.speed[q.i]*1.15+1,-q.d*26)*(n?.5:1));p.x+=q.nx*k;p.z+=q.nz*k}
  /* still in her: two coils have closed on him from both sides, and each would only push him into the other. Then he is thrown clear, to the nearest place that is free */if(dt>0&&(this.clear||this.near(p.x,p.z).d<-.10)){if(!this.clear||this.near(this.clear.x,this.clear.z).d<.10){this.clear=null;for(let r=.5;r<4&&!this.clear;r+=.5)for(let i=0,b=.2;i<14;i++){const a=i/14*TAU+r,x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r,d=this.near(x,z).d;if(d>b){b=d;this.clear={x,z}}}}const c=this.clear;if(c){const x=c.x-p.x,z=c.z-p.z,l=Math.hypot(x,z)||1,k=Math.min(1,dt*Math.max(14,l*10)/l);p.x+=x*k;p.z+=z*k}}return true}
 near(x,z){const b=this.body;let d=1e9,q=0;for(let i=0;i<ROWS;i++){const y=b[i*4+1]-b[i*4+3]-this.spine.S[i*12+11];if(y>1.7)continue;const l=Math.hypot(b[i*4]-x,b[i*4+2]-z)-b[i*4+3];if(l<d){d=l;q=i}}const s=q*this.spine.ds,nx=x-b[q*4],nz=z-b[q*4+2],l=Math.hypot(nx,nz)||1;return{d,s,i:q,k:s/LONG,part:s<SEAT[0]+.6?'ice':s>SEAT[1]-.6?'fire':'body',x:b[q*4],y:b[q*4+1],z:b[q*4+2],nx:nx/l,nz:nz/l}}
}
// how high the ground lies out in the wheat, where nobody could walk before she came: read off the ground's own triangles, half a metre a step
export function heights(w,R=66,q=.5){const N=Math.ceil(2*R/q)+1,H=new Float32Array(N*N).fill(NaN),v=[0,1,2].map(()=>null);w.place?.root?.traverse(m=>{if(!m.isMesh||!/^(ground_(nw|ne|sw|se|wheat))/.test(m.name||'')&&!/^(ground_(nw|ne|sw|se|wheat))/.test(m.parent?.name||''))return;m.updateWorldMatrix(true,false);const p=m.geometry.attributes.position,I=m.geometry.index,E=m.matrixWorld.elements,n=I?I.count:p.count,X=i=>{const a=p.getX(i),b=p.getY(i),c=p.getZ(i);return[E[0]*a+E[4]*b+E[8]*c+E[12],E[1]*a+E[5]*b+E[9]*c+E[13],E[2]*a+E[6]*b+E[10]*c+E[14]]};
  for(let i=0;i<n;i+=3){for(let k=0;k<3;k++)v[k]=X(I?I.getX(i+k):i+k);const [a,b,c]=v,D=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(Math.abs(D)<1e-9)continue;const x0=Math.ceil((Math.min(a[0],b[0],c[0])+R)/q),x1=Math.floor((Math.max(a[0],b[0],c[0])+R)/q),z0=Math.ceil((Math.min(a[2],b[2],c[2])+R)/q),z1=Math.floor((Math.max(a[2],b[2],c[2])+R)/q);for(let j=Math.max(0,z0);j<=Math.min(N-1,z1);j++)for(let k=Math.max(0,x0);k<=Math.min(N-1,x1);k++){const x=k*q-R,z=j*q-R,l=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/D,m2=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/D;if(l<-1e-4||m2<-1e-4||l+m2>1.0001)continue;const y=l*a[1]+m2*b[1]+(1-l-m2)*c[1],o=j*N+k;if(!(H[o]>y))H[o]=y}}});
 const at=(i,j)=>{const y=H[cl(j,0,N-1)*N+cl(i,0,N-1)];return y===y?y:0};return(x,z)=>{const u=(x+R)/q,v=(z+R)/q,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j;return(at(i,j)*(1-f)+at(i+1,j)*f)*(1-g)+(at(i,j+1)*(1-f)+at(i+1,j+1)*f)*g}}
