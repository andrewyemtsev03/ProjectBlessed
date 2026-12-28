// The two-headed serpent, the boss of the burning field: everything of the fight that is hers alone. How she moves is js/serpent.js, when and how she goes over the ground js/serpent-hunt.js; here stands what it does to him and what he can do to her.
// She sleeps round the post. The fire ring only marks her lair: who crosses it wakes her, and she strikes at nobody before she is awake. No wall but her own body. The heads are the fight: ice and fire, each with a life of its own. After a bite the head lies on the ground and can be struck, after a slam as well, and both hang when she is out of breath.
// A head at nothing falls and lies for a long while; then it gets up once more, broken, and bites for less. When either is badly hurt she turns: the heads change sides, she is quicker, both strike at once, both breaths cross and burst into steam. Both at nothing: they turn on each other.
// Run far enough and she lets him go, goes home and sleeps; what she has lost comes back only slowly.
// Mind: rules. cast: her body. Sound: recordings of others, until she has her own. The interface is fight-foe.js. No shader and nothing of a renderer in here.
/* WHAT A RENDERER CAN GIVE: an object with cold(x,z), burning(x,z), steam(x,z), each 0..1, as world.own.breath, world.own or world. If there is one the rules ask it and lay no ground and no stand-in breath of their own. Until then Ground (below) keeps a plain record, the lanes of the field (gpu/field-lane.js) show it white and black, and grains stand in for the breath */
import {Foe} from './fight-foe.js';import {stage} from './fight-cast.js';import {FightSound} from './fight-snd.js';import {createSerpent,DEATH} from './serpent.js';import {Hunt} from './serpent-hunt.js';
/* ALL HER NUMBERS. Metres, seconds, health; he has 100 and runs 4.6 m/s */
export const RULES={
 hp:{ice:1150,fire:1150},
 /* what a stroke counts for, by where it lands: a head that lies there, a head that does not, the neck behind it, her body */part:{open:1,skull:.4,neck:.22,body:.10},
 /* what a stroke on a head that is down does to the other one: they are one beast */share:.5,
 head:4.6,/* so many metres from the snout count as the head when it lies there */
 late:.25,/* a head that begins to rise is still open so long: a stroke begun in time counts */
 down:9,/* a head at nothing lies so long */broken:.6,/* and then does so much of its harm */
 turn:.45,/* either head below this share of its life: the second half begins */tempo:1.13,/* how much quicker she is from then on */
 dmg:{bite:21,slam:25,sweep:16,shove:9,rush:12,crush:22},throw:{bite:1.25,slam:1.1,sweep:1.35,shove:.9,rush:1.1,crush:.9},
 loop:1.15,/* a loop only hurts from here on: what brushes him before, while she throws herself round, pushes him */
 body:.28,/* how wide he is for all of it */roll:.42,/* a roll goes through or over it that long */
 breath:{every:.25,ice:2,fire:4,from:1.2},
 ground:{cold:14,burn:[3.5,8],/* in the bare ring, in the wheat */every:.45,harm:3,ring:13},
 steam:{T:3,r:2.4,apart:1.7,blind:.35},
 chill:{breath:.95,ground:.42,off:.34,warm:1.6,slow:.42,every:.8,harm:2},/* so much frost a second on him, so much off again, how much slower he is when he is white, and what it then takes from him */
 wake:{ring:13.2,rest:2.6,again:2.0},/* she looks at him so long before the first blow: woken from sleep, woken again */
 rest:[1.0,.55],/* between two blows: first half, second half */alone:2.2,/* and while one head lies there */
 heal:{after:20,a:.015},/* asleep so many seconds, then this share of her life a second */
 /* he only runs and does not strike: he wants out. After so many seconds of it her breath is gone (she hangs her heads and crawls), she lies still, and the way is his: past her, or with a roll over her back */leave:[6,2.5],/* the first time, and again if he is still at it; then so long before she strikes */pause:1.6,/* she lies there so long, unless he strikes */lies:8,/* out in the wheat, where she runs him down, it takes so long, and she lies so long */wild:[10,5],/* pushing against her so long while she lies there, he climbs over her */climb:.35,
 far:46,reach:14};
/* what she chooses from: how likely, from where (metres from the nearer free head), how long until the same again. two: needs both heads. half: 2 only in the second */
const MENU=[{n:'bite',w:4,d:[2.2,13.5]},{n:'breath',w:2.1,d:[3,11.5],again:7},{n:'slam',w:1.7,d:[2,10],again:5},{n:'sweep',w:2,near:4.6,again:6},{n:'loop',w:1.4,d:[5,13],again:15},{n:'twin',w:5.5,d:[2,13.5],two:14.5,half:2,again:6},{n:'cross',w:7,d:[2.5,13.5],two:15,half:2,again:11},{n:'swap',w:.7,d:[2,13],half:2,again:16}];
const R=Math.random,pn=()=>R()*2-1,TAU=Math.PI*2,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},W=RULES,EL=['ice','fire'];

/* ---- her body, her two lamps, where he comes in ---- */
export async function cast({ctx,place}){const s=stage.enemy=await createSerpent({assets:ctx.assets});stage.real.enemy=true;stage.size=1;stage.closed=true;stage.spots={first:[-.6,18.2,Math.PI],again:[-.6,17.2,Math.PI]};s.height=1.7;s.radius=.9;void place;for(const l of s.lamps)Object.assign(l,{full:l.power,power:1e-3,fight:'foe'});return s.lamps}
export const enter=w=>stage.enemy.enter(w);

/* ---- where her breath went ---- */
class Ground{
 constructor(){const n=this.n=168;this.c=.75;this.C=new Float32Array(n*n);this.B=new Float32Array(n*n);this.clear()}
 clear(){this.C.fill(-99);this.B.fill(-99);this.S=[];this.t=0}
 id(x,z){const n=this.n,i=Math.floor(x/this.c+n/2),j=Math.floor(z/this.c+n/2);return i<0||j<0||i>=n||j>=n?-1:j*n+i}
 burnT(x,z){return W.ground.burn[Math.hypot(x,z)<W.ground.ring?0:1]}
 cold(x,z){const i=this.id(x,z);return i<0?0:1-ss(.55,1,(this.t-this.C[i])/W.ground.cold)}
 burning(x,z){const i=this.id(x,z);return i<0?0:1-ss(.6,1,(this.t-this.B[i])/this.burnT(x,z))}
 steam(x,z){let k=0;for(const s of this.S){const u=(this.t-s.t)/W.steam.T;k=Math.max(k,(1-ss(.6,1,Math.hypot(x-s.x,z-s.z)/W.steam.r))*ss(0,.08,u)*(1-ss(.7,1,u)))}return k}
 // one round place she breathes on. Gives back a new burst of steam, or nothing
 lay(x,z,r,fire){const c=this.c;let mx=0,mz=0,m=0;for(let a=-r;a<=r;a+=c)for(let b=-r;b<=r;b+=c){if(a*a+b*b>r*r)continue;const X=x+a,Z=z+b,i=this.id(X,Z);if(i<0)continue;const other=fire?this.cold(X,Z):this.burning(X,Z);if(other>.25){this.C[i]=this.B[i]=-99;mx+=X;mz+=Z;m++}else(fire?this.B:this.C)[i]=this.t}
  return m?this.burst(mx/m,mz/m):null}
 burst(x,z){if(this.S.some(s=>this.t-s.t<1.2&&Math.hypot(s.x-x,s.z-z)<W.steam.apart))return null;const s={x,z,t:this.t};this.S.push(s);return s}
 step(dt){this.t+=dt;this.S=this.S.filter(s=>this.t-s.t<W.steam.T)}
}

export class Mind extends Foe{
 constructor(F){super(F);const s=this.s=this.body;this.max=W.hp.ice+W.hp.fire;this.words={over:['Neither fire nor frost','Press R to face her again'],dead:['She coils up again','Every soul comes back']};this.own=new Ground();this.run=F.rule.SPEED;this.next=[];this.lampUp=[0,0];this.hunt=new Hunt(s,{far:W.far});this.lane={samples:Array.from({length:43},()=>[0,0,0,.5]),heavy:1};s.root.userData.lane=this.lane;s.onEvent(e=>this.heard(e));this.bars()}
 reset(){const s=this.s;s.sleep();this.own.clear();this.lay=[0,0];this.climb=false;this.push=0;this.leave=0;this.rests=0;this.let=false;this.seen=new Set();this.through=new Set();this.used={};this.last='';this.phase=1;this.shown2=new Set();this.turning=false;this.wait=0;this.calm=false;this.slept=0;this.chill=0;this.hop=0;this.tick={breath:0,ground:0,frost:0};this.lost=null;this.fresh=true;this.white=0;this.life={ice:{hp:W.hp.ice,down:0,broken:false},fire:{hp:W.hp.fire,down:0,broken:false}};this.F.rule.SPEED=this.run;
  this.F.f={x:0,y:0,z:5,face:0,hp:this.max,state:'sleep',st:0,dead:false,r:.8,hide:.9,head:null,part:'body',near:9};this.F.world.own?.lanes?.clear();this.aim()}
 get ground(){const w=this.world;return this.given??=[w.own?.breath,w.own,w].find(o=>typeof o?.cold==='function'&&typeof o.burning==='function')||this.own}
 get tempo(){return this.phase>1&&this.s.state==='fight'?W.tempo:1}
 get slip(){return this.F.state==='dodge'&&this.F.st<W.roll}
 alive(h){return this.life[h.name].hp>0}
 set(s){if(this.f.state!==s)this.go(s)}

 /* ---- asked by the rules ---- */
 // f.r is what his feet stop at (fight.js adds his own width), a little inside her hide, so that only her hide holds him; steel meets the hide
 reach(){return this.f.hide}
 solid(){const f=this.f;return!f.dead&&f.near-f.hide<(f.part==='open'?5.3:2.6)}
 // her hide is the wall (hold, below), not a circle round the place that can be struck
 shove(){}
 open(){return this.f.part==='open'}mid(){return this.f.part==='open'?.75:.95}shown(){return false/* she has two bars of her own */}
 bulk(){const p=this.pos;return{parts:[{x:p.x,y:p.y,z:p.z,r:1,h:2}],alive:true,see:this.s.hides(this.rig.cam.position,p)}}
 lamps(){return this.s.lamps.map((l,i)=>{l.up=this.lampUp[i];return l})}

 /* what his blade can meet now: a head that lies there before anything else, else the nearest of her hide */
 aim(){const f=this.f,s=this.s,p=this.pos;let b=null;for(const h of s.heads){if(!this.lies(h))continue;/* her own rows, so many metres from the snout: where they are and how thick she is there */const B=s.body,n=s.count,m=Math.round(W.head/47*(n-1));for(let j=1;j<=m;j++){const i=h.e?n-1-j:j,o=i*4,r=B[o+3],d=Math.hypot(B[o]-p.x,B[o+2]-p.z);if(B[o+1]-r-s.spine.S[i*12+11]<1.7&&(!b||d-r<b.d-b.r))b={x:B[o],z:B[o+2],d,r,h}}}
  if(b&&b.d-b.r<5.3){Object.assign(f,{x:b.x,z:b.z,r:this.climb?-this.F.rule.R0:b.r-.12,hide:b.r,head:b.h,part:'open',near:b.d})}
  else{const q=s.near(p.x,p.z),h=q.k<.5?s.heads.ice:s.heads.fire,l=q.k<.5?q.s:47-q.s;Object.assign(f,{x:q.x,z:q.z,r:s.act==='sweep'||this.climb||this.slip&&s.spent?-this.F.rule.R0:s.body[q.i*4+3]-.12,hide:s.body[q.i*4+3],head:h,part:l<3.7?'skull':l<10.6?'neck':'body',near:Math.max(0,q.d+s.body[q.i*4+3])})}
  f.y=s.ground(f.x,f.z);f.face=Math.atan2(p.x-f.x,p.z-f.z)}
 lies(h){return this.s.state==='fight'&&(h.open||this.F.clock<this.lay[h.e]||this.s.spent&&h.act==='idle'&&h.low<1.5)}
 hurt(dmg,x,z){const f=this.f,s=this.s;if(f.dead||s.state==='die')return;let h=f.head,k=W.part[f.part],L=this.life[h.name];if(L.hp<=0){/* there is nothing left in this one: what it feels the other feels too */k=f.part==='open'?W.share:W.part.body;h=s.heads[1-h.e];L=this.life[h.name]}dmg*=k;L.hp=Math.max(0,L.hp-dmg);f.hp=this.life.ice.hp+this.life.fire.hp;this.fresh=false;this.note('bite',{head:h.name,part:f.part,dmg:+dmg.toFixed(1),hp:Math.round(L.hp)});s.wave(f.head.e?44:3,{k:.35*Math.min(1,k*2)});if(k>=.4)s.shiver=Math.max(s.shiver,.16);void x;void z;
  if(s.state==='sleep')this.rouse();else if(s.state==='home')this.again();if(L.hp<=0)this.fell(h);else if(this.phase===1&&L.hp<W.hp[h.name]*W.turn)this.second()}
 second(){this.phase=2;this.shown2=new Set();this.turning=true;this.note('second');this.next=[]}
 fell(h){const s=this.s,L=this.life[h.name];if(EL.every(e=>this.life[e].hp<=0))return this.kill();L.down=W.down;L.broken=true;this.note('head down',{head:h.name});if(s.act&&s.act!=='open')s.uncoil();s.play('stun',{head:h.name});this.wait=Math.max(this.wait,W.alone);if(this.phase===1)this.second();this.fx.cam.shake=Math.max(this.fx.cam.shake,.8)}
 kill(){const f=this.f,F=this.F;f.dead=true;f.hp=0;this.note('kill');this.s.play('die');this.go('die');F.stop=.16;F.over=1e-3;F.hush=DEATH.T-4;this.chill=0;F.rule.SPEED=this.run;if(this.hud.left<9)this.hud.left=.01}

 /* ---- one moment ---- */
 step(dt,raw){void raw;const f=this.f,s=this.s,F=this.F,p=this.pos;f.st+=dt;this.own.step(dt);for(const k in this.used)this.used[k]-=dt;
  /* in steam she does not see him: she goes for the place where he went into it */if(!this.lost||this.ground.steam(p.x,p.z)<W.steam.blind)this.lost={x:p.x,y:p.y,z:p.z};
  if(!f.dead)this.mind(dt);for(const h of s.heads){const L=this.life[h.name];if(h.open)this.lay[h.e]=F.clock+W.late;if(L.down>0&&h.act==='stun'){L.down-=dt;if(h.t>2.2&&L.down>0)h.t=2.2-.0001}}
  s.update(dt*this.tempo,{hero:this.lost});this.lampUp=s.lamps.map(l=>l.up);if(!f.dead)this.set(s.state);if(dt>0){this.hold(dt);if(!f.dead&&!F.fallen){this.blows();this.breath(dt);this.earth(dt)}}this.tracks();this.aim()}
 // her hide holds him, and pushes him when she comes; but nothing he does by himself gets him through. Over a sweep he can roll, and over her back while she lies there without breath
 hold(dt){const s=this.s,p=this.pos,F=this.F,o=F.pos1,by=s.act==='sweep'?'sweep'+s.sid:s.spent?'back'+Math.round((F.clock-F.st)*10):'',over=this.slip&&by;if(over){const q=s.near(p.x,p.z);if(q.d<.4){this.hop=Math.max(this.hop,q.y+s.body[q.i*4+3]*.8-p.y);if(!this.through.has(by)){this.through.add(by);this.note('through',{by:s.act==='sweep'?'sweep':'back'})}}return}
  const x=p.x,z=p.z;let q=s.near(p.x,p.z);/* she has given in and lies still: who goes on pushing against her climbs over her back */{const w=F.want,l=Math.hypot(w?.[0]||0,w?.[1]||0),r=s.body[q.i*4+3];if(this.let&&s.spent&&l>.1&&q.d<.5&&F.state!=='hurt'){if(!this.climb&&(w[0]*q.nx+w[1]*q.nz)/l<-.35&&(this.push+=dt)>W.climb){this.climb=true;this.note('climbs')}}else{this.climb=false;this.push=0}if(this.climb){const u=(q.d+r)/(r+.35);this.hop=Math.max(0,q.y+r*.8-p.y)*Math.sqrt(Math.max(0,1-u*u));return}}/* a sweep strikes him and goes on over him; it does not carry him along */if(s.act==='sweep'&&q.d<.34&&s.speed[q.i]>4.5)return;if(q.d<.30){const was=s.near(o.x,o.z),go=Math.hypot(p.x-o.x,p.z-o.z);if(q.d<was.d){const k=Math.min(.30-q.d,go);p.x+=q.nx*k;p.z+=q.nz*k}}if((this.aside(dt)||s.shove(p,dt))&&Math.hypot(p.x-x,p.z-z)>dt*1.5&&!(this.pushed>this.clock))this.pushed=this.clock+1,this.note('shoved');if(p.x!==x||p.z!==z)this.arena.keep(p,F.rule.R0,{x,z})}

 // a head that runs brushes him to the side; it does not carry him along on its nose
 aside(dt){const s=this.s,p=this.pos;if(s.v<5&&!(s.act==='loop'&&!s.B?.shut))return false;const q=s.near(p.x,p.z),e=q.k<.5?0:1,run=s.act?s.B.e:s.drive.lead??s.way.lead;if(q.d>=.34||e!==run||(e?47-q.s:q.s)>10.6)return false;const N=s.necks[e],n=N.x.length-1,i=Math.max(1,Math.min(n,Math.round((e?q.s-36.5:10.5-q.s)/.5))),x=(N.x[i]-N.x[i-1]),z=(N.z[i]-N.z[i-1]),l=Math.hypot(x,z)||1,ux=z/l,uz=-x/l,c=(p.x-q.x)*ux+(p.z-q.z)*uz,w=this.F.want,mid=s.act==='loop'&&Math.abs(c)<.7*s.body[q.i*4+3],/* she throws a loop and meets him full on: who runs is thrown out of it, who stands there into it */out=mid?((p.x-s.B.p.x)*ux+(p.z-s.B.p.z)*uz>=0?1:-1)*(this.F.state==='dodge'||w&&(w[0]||w[1])?1:-1):c<0?-1:1,k=out*Math.min(dt*9,mid?1:.34-q.d+.1);p.x+=ux*k;p.z+=uz*k;return true}

 /* ---- what she does ---- */
 rouse(){const s=this.s;if(s.state!=='sleep')return;if(this.fresh){s.play('wake');this.wait=W.wake.rest;this.calm=true;this.note('wakes')}else this.again()}
 // she was here a moment ago and has not forgotten him: no slow waking
 again(){const s=this.s;if(s.state==='sleep')s.ready();s.state='fight';s.move({mode:'hem',lead:0});for(const h of s.heads)s.play('threat',{head:h.name});s.wave(23,{k:.8,v:26});s.shiver=1;this.wait=W.wake.again;this.leave=0;this.let=false;s.puff=1;this.calm=true;this.slept=0;this.note('wakes',{again:true})}
 mind(dt){const s=this.s,p=this.pos,F=this.F,L=s.lair,far=Math.hypot(p.x-L.x,p.z-L.z),gone=!!F.fallen;
  if(s.state==='sleep'){if(!gone&&far<W.wake.ring)return this.rouse();if(this.fresh)return;this.slept+=dt;if(this.slept>W.heal.after){let full=true;for(const e of EL){const q=this.life[e];q.down=0;q.hp=Math.min(W.hp[e],q.hp+W.hp[e]*W.heal.a*dt);if(q.hp>W.hp[e]*.5)q.broken=false;full&&=q.hp>=W.hp[e]}this.f.hp=this.life.ice.hp+this.life.fire.hp;if(this.phase>1&&EL.every(e=>this.life[e].hp>W.hp[e]*(W.turn+.2)))this.phase=1;if(full){this.fresh=true;this.note('healed')}}return}
  if(s.state==='wake')return;
  if(gone){/* it is over: she looks down at him, and does nothing more */if(!s.act&&s.drive.mode!=='still')s.move({mode:'still'});return}
  if(s.state==='home'){if(far<30&&Math.min(...s.heads.map(h=>s.dist(h,p)))<18){s.move({mode:'chase'});this.wait=1;this.note('turns back')}return}
  if(far>W.far){if(s.act)return;s.move({mode:'home'});this.hunt.in=null;this.slept=0;this.note('gives up',{far:+far.toFixed(1)});return}
  this.mercy(dt,far);const [a,b]=s.heads,down=s.heads.some(h=>h.act==='stun');this.wait-=dt;if(!s.act){if(down||this.let)s.drive.mode==='still'||s.move({mode:'still'});else this.hunt.ground(this.lost,far,Math.min(s.dist(a,p),s.dist(b,p)))}
  if(this.wait<=0)this.calm=false;if(this.wait>0||s.act||s.spent||this.ground.steam(p.x,p.z)>=W.steam.blind&&R()>dt*.5)return;
  if(this.turning){if(!down&&s.free(a)&&s.free(b)&&s.play('swap')){this.turning=false;this.wait=2.8;this.note('turns')}return}
  if(s.heads.some(h=>!s.free(h)&&h.act!=='stun'))return;
  const n=this.next.length?this.next[0]:this.choose(down);if(!n)return;const T=this.strike(n);if(!T)return;if(this.next.length)this.next.shift();this.last=n;this.used[n]=MENU.find(m=>m.n===n)?.again||0;this.wait=T/this.tempo*(n==='loop'?.95:.82)+(down?W.alone:W.rest[this.phase-1]*(.8+.5*R()));this.note('does',{n})}
 // hard to leave is right, walled in is not
 mercy(dt,far){const F=this.F,p=this.pos,o=F.pos1,s=this.s;if(!s.spent&&this.let){this.let=false;this.wait=Math.max(this.wait,W.pause)}const out=far>17,most=out?W.wild[0]:W.leave[0];if(F.state!=='slash'&&this.let&&(this.rests+=dt)<(out?W.wild[1]:W.lies))s.puff=Math.min(s.puff,.2);if(F.state==='slash'||s.spent){this.leave=F.state==='slash'?0:W.leave[0]-W.leave[1];return}const v=Math.hypot(p.x-o.x,p.z-o.z)/dt;this.leave=Math.max(0,this.leave+((F.want?.[0]||F.want?.[1])&&(v>2.2||s.near(p.x,p.z).d<.45)?dt:-dt*.7));if(this.leave>most&&!s.act){this.leave=0;s.puff=0;this.let=true;this.rests=0;this.note('lets him go')}}
 // the nearer head that is free, but not always the same
 head(){const s=this.s,p=this.pos,L=s.heads.filter(h=>s.free(h));if(L.length>1&&s.dist(L[0],p)<12.5&&s.dist(L[1],p)<12.5){const far=this.turnOf===undefined?null:1-this.turnOf;return L.find(h=>h.e===far)||L[0]}return L.sort((a,b)=>s.dist(a,p)-s.dist(b,p))[0]}
 choose(down){const s=this.s,p=this.pos,h=this.head();if(!h)return null;const d=s.dist(h,p),near=s.near(p.x,p.z).d,broken=this.life[h.name].broken,L=[];let sum=0;for(const m of MENU){if((m.half||1)>this.phase||(this.used[m.n]||0)>0||m.n===this.last&&m.n!=='bite')continue;if(m.d&&(d<m.d[0]||d>m.d[1])||m.near&&near>m.near)continue;if(down&&!['bite','slam','breath'].includes(m.n)||broken&&m.n==='breath')continue;if(m.two&&s.heads.some(h=>s.dist(h,p)>m.two))continue;/* never a coil round one who has just been in one */if(m.n==='loop'&&s.closed>.2)continue;sum+=m.w;L.push(m)}
  /* what the second half is about he sees as soon as it can be */const due=L.find(m=>m.two&&!this.shown2.has(m.n));if(due){this.shown2.add(due.n);return due.n}
  let r=R()*sum;for(const m of L)if((r-=m.w)<0)return m.n;return null}
 strike(n){const s=this.s;if(n==='cross'){const a=s.play('breath',{head:'ice',side:1});if(!a)return 0;s.play('breath',{head:'fire',side:1,wait:.35});return a+.35}if(n==='bite'||n==='slam'||n==='breath'){const h=this.head();if(!h)return 0;this.turnOf=h.e;return s.play(n,{head:h.name})}return s.play(n)}

 /* ---- what it does to him ---- */
 blows(){const s=this.s,p=this.pos,F=this.F;/* just awake she pushes him aside, but that is all */if(this.calm)return;for(const q of s.hits){if(q.kind==='breath'||this.seen.has(q.id)||q.kind==='rush'&&s.bt<W.loop)continue;if(q.y-p.y>1.7)continue;/* a head that runs hurts with the skull; the neck behind it only pushes, or no roll would be long enough */const X=q.x2-q.x,Z=q.z2-q.z,u=cl(((p.x-q.x)*X+(p.z-q.z)*Z)/(X*X+Z*Z||1),q.kind==='rush'||q.kind==='shove'?.6:0),dx=p.x-q.x-X*u,dz=p.z-q.z-Z*u,d=Math.hypot(dx,dz)||.01;if(d>=q.r+W.body&&!(q.kind==='crush'&&s.ringed(p)))continue;
   if(this.slip){if(!this.through.has(q.id)){this.through.add(q.id);this.note('through',{by:q.kind})}continue}
   const L=this.life[q.head],dmg=Math.round(W.dmg[q.kind]*(L?.broken?W.broken:1)),k=q.kind==='sweep'||q.kind==='rush'||q.kind==='shove'?.8:.25;let x=dx/d*(1-k)+(q.dir[0]||0)*k,z=dz/d*(1-k)+(q.dir[1]||0)*k;const l=Math.hypot(x,z)||1;this.seen.add(q.id);if(F.wound(x/l,z/l,{big:W.throw[q.kind],dmg,again:false,as:{bite:'flung',sweep:'flung',slam:'crushed',crush:'crushed'}[q.kind]}))this.note('hit',{by:q.kind,head:q.head,hp:F.hp});return}}
 // harm that does not stop him; the last of it does
 scald(n,by,x,z){const F=this.F,X=this.fx;if(F.safe>0||F.over||this.slip)return;if(F.hp<=n){if(F.wound(x,z,{big:.5,dmg:n+1,again:true}))this.note('hit',{by,hp:F.hp});return}F.hp-=n;X.stun=Math.max(X.stun,.3);X.side??=[1,0];if(by!=='breath_ice'&&by!=='frost')X.gut=Math.max(X.gut,.3);this.note('burn',{by,hp:F.hp})}
 // in the cone: a sector, from the mouth out
 inCone(b,x,z){const dx=x-b.origin.x,dz=z-b.origin.z,d=Math.hypot(dx,dz),l=Math.hypot(b.dir.x,b.dir.z)||1;return d>W.breath.from&&d<b.reach&&Math.abs(Math.atan2(dx*b.dir.z-dz*b.dir.x,dx*b.dir.x+dz*b.dir.z))<b.half+W.body/d&&l>0}
 breath(dt){const s=this.s,p=this.pos,G=this.ground;this.cone=null;this.tick.breath-=dt;for(const h of s.heads){const b=h.breath;if(!b.on||b.k<.35)continue;const fire=h.e===1,l=Math.hypot(b.dir.x,b.dir.z)||1,ux=b.dir.x/l,uz=b.dir.z/l;
   /* what it leaves on the ground */if(G===this.own)for(let m=2.6;m<b.reach;m+=1.5){const q=G.lay(b.origin.x+ux*m,b.origin.z+uz*m,Math.max(.5,m*Math.tan(b.half)*.9),fire);if(q){this.note('steam',{x:+q.x.toFixed(1),z:+q.z.toFixed(1)});this.steams(q)}}
   if(this.inCone(b,p.x,p.z)&&!this.slip){this.cone=h.name;if(!fire)this.chill=Math.min(1,this.chill+dt*W.chill.breath);if(this.tick.breath<=0){this.tick.breath=W.breath.every;this.scald(fire?W.breath.fire:W.breath.ice,'breath_'+h.name,ux,uz)}}}}
 // cold ground, burning ground, and the frost on him
 earth(dt){const p=this.pos,F=this.F,G=this.ground,T=this.tick,c=G.cold(p.x,p.z),b=G.burning(p.x,p.z);this.on={c,b};T.ground-=dt;T.frost-=dt;if(b>.3&&T.ground<=0){T.ground=W.ground.every;this.scald(W.ground.harm,'ground',0,1)}
  if(this.cone!=='ice'){if(c>.2)this.chill=Math.min(1,this.chill+dt*W.chill.ground*c);else this.chill=Math.max(0,this.chill-dt*(b>.2||this.cone==='fire'?W.chill.warm:W.chill.off))}if(this.chill>=.99&&T.frost<=0){T.frost=W.chill.every;this.scald(W.chill.harm,'frost',0,1)}F.rule.SPEED=this.run*(1-W.chill.slow*ss(.05,1,Math.max(this.chill,c*.35)))}

 /* ---- the picture ---- */
 attach(X){this.marks=EL.map((n,i)=>X.world.lanes?.({samples:Array.from({length:6},()=>[0,0,0,i]),heavy:.45,off:true}));void X}
 clear(){this.hop=0}
 // what lies on the ground of her, and what she breathes on, for the wheat (gpu/field-lane.js)
 tracks(){const s=this.s,b=s.body,S=s.spine.S,L=this.lane.samples,calm=s.state==='sleep'||s.state==='dead';L.forEach((q,j)=>{const i=Math.min(s.count-1,j*6+1),o=i*4,k=i/(s.count-1),up=b[o+1]-b[o+3]-S[i*12+11];q[0]=b[o];q[1]=b[o+2];q[2]=up<.4?b[o+3]:0;q[3]=calm?.5:k<.4?.12:k>.62?.95:.5});
  s.heads.forEach((h,e)=>{const m=this.marks?.[e],B=h.breath;if(!m)return;m.off=!B.on||B.k<.35||this.ground!==this.own;if(m.off)return;const l=Math.hypot(B.dir.x,B.dir.z)||1;m.samples.forEach((q,i)=>{const d=2.6+i*1.6;q[0]=B.origin.x+B.dir.x/l*d;q[1]=B.origin.z+B.dir.z/l*d;q[2]=Math.max(.5,d*Math.tan(B.half)*.85)})})}
 near(x,z,R0=20){const p=this.pos;return cl(1-Math.hypot(p.x-x,p.z-z)/R0)}
 dust(x,z,n,r,v=2){const g=this.fx.g,y=this.s.ground(x,z);for(let i=0;i<n;i++){const a=R()*TAU,q=r*(.4+.7*R());g.puff(x+Math.sin(a)*q,y+.12,z+Math.cos(a)*q,Math.sin(a)*v*R(),.3+R()*.9,Math.cos(a)*v*R(),.7+R()*.8,.25+R()*.4,.34,.3)}for(let i=0;i<n*4;i++){const a=R()*TAU,q=r*(.4+.7*R());g.bit(x+Math.sin(a)*q,y+.06,z+Math.cos(a)*q,Math.sin(a)*v*(.4+R()),1+R()*3.4,Math.cos(a)*v*(.4+R()),.5+R()*.7,.006+R()*.008,i%3?4:2,1)}}
 steams(q){const g=this.fx.g,y=this.s.ground(q.x,q.z);this.snd.cue('crow/crowfold',{at:[q.x,q.z],r:.45,g:.8});for(let i=0;i<14;i++){const a=R()*TAU,r=R()*W.steam.r*.7;g.puff(q.x+Math.sin(a)*r,y+.3+R()*.9,q.z+Math.cos(a)*r,Math.sin(a)*1.3,.9+R()*1.2,Math.cos(a)*1.3,1.8+R()*1.4,.7+R()*.6,.62,.1)}}
 show(raw,dt){const s=this.s,g=this.fx.g,p=this.pos,H=this.F.hero;this.hudStep(raw);
  /* over the neck that sweeps by he goes with a leap */this.hop*=Math.exp(-raw*9);if(this.hop>.02){H.root.position.y+=Math.min(1.9,this.hop);H.root.updateMatrixWorld(true)}
  if(!(dt>0))return;
  if(this.ground===this.own)for(const h of s.heads){const b=h.breath;if(!b.on||b.k<.2)continue;const o=b.origin,D=b.dir;if(h.e){for(let i=0;i<12;i++){const a=(R()-.5)*2*b.half,c=Math.cos(a),q=Math.sin(a),v=11+R()*6;g.bit(o.x+pn()*.2,o.y+pn()*.2,o.z+pn()*.2,(D.x*c+D.z*q)*v,D.y*v+pn(),(D.z*c-D.x*q)*v,.45+R()*.45,.02+R()*.04,1,1)}if(R()<dt*26)g.puff(o.x+D.x*4,o.y+D.y*4+.6,o.z+D.z*4,D.x*5,1.6,D.z*5,.9+R()*.6,.5,.4,1)}
   else for(let i=0;i<3;i++){const a=(R()-.5)*2*b.half,c=Math.cos(a),q=Math.sin(a),v=12+R()*8,m=R()*2.5;g.puff(o.x+D.x*m,o.y+D.y*m+pn()*.15,o.z+D.z*m,(D.x*c+D.z*q)*v,D.y*v+.4,(D.z*c-D.x*q)*v,.8+R()*.6,.3+R()*.35,.42,.1)}}
  if(this.chill>.25&&R()<dt*26*this.chill)g.bit(p.x+pn()*.3,p.y+.3+R()*1.5,p.z+pn()*.3,pn()*.3,-.2,pn()*.3,.6+R()*.5,.005,.1,1.6);
  /* where she slides */const P=s.press;if(P.length)for(let k=0;k<3;k++){const q=P[Math.floor(R()*P.length)],v=Math.hypot(q.dx,q.dz);if(v>1.4&&R()<dt*8*cl(v/4))this.dust(q.x,q.z,2,q.r*1.3,1.2)}
  if(s.shiver>.3){const X=this.fx.cam;X.shake=Math.max(X.shake,.34*s.shiver*this.near(s.near(p.x,p.z).x,s.near(p.x,p.z).z,16))}}
 // steel on scales. Ice chips off the one, cinders off the other; on a head that lies there it goes in
 cut(p,o,crit,D){void D;{/* for whoever draws what flies off her */const q=this.s.near(p.x,p.z);this.s.tell('struck',null,{x:p.x,y:p.y,z:p.z,k:q.k,nx:q.nx,nz:q.nz,power:crit?1.4:this.f.part==='open'?1:.5})}const f=this.f,X=this.fx,g=X.g,e=f.head.e,soft=f.part==='open',l=Math.hypot(...o)||1,x=o[0]/l,z=o[1]/l;X.spark=soft?(crit?1.3:.9):.45;stage.hitAt.position.set(p.x+(this.pos.x-p.x)*.35,p.y+.3,p.z+(this.pos.z-p.z)*.35);for(let i=0;i<(soft?44:18);i++){const v=1+R()*5;g.bit(p.x+pn()*.15,p.y+pn()*.2,p.z+pn()*.15,x*v+pn()*1.6,.6+R()*3.4,z*v+pn()*1.6,.5+R()*.8,.006+R()*.009,e?(i%3?2:1):.1,e?1:1.8)}if(soft)for(let i=0;i<7;i++)g.puff(p.x+pn()*.1,p.y+pn()*.1,p.z+pn()*.1,x*1.4+pn()*.5,.4+R()*.6,z*1.4+pn()*.5,.6+R()*.5,.14+R()*.16,.34,e?1:.1);
  X.cam.shake=Math.max(X.cam.shake,crit?.6:soft?.46:.2);X.cam.fv-=crit?16:soft?11:4;const at=[f.x,f.z];this.snd.cue(soft?'wheel/oak':'wheel/stud',{at,g:soft?1:.55,r:soft?.8:.7});if(soft)this.snd.cue(e?'crow/crowhit':'lady/ladychunk',{at,g:.7,r:e?.7:.9});if(crit)this.snd.play('crit',{at,w:.12,far:14})}
 heard(e){if(!this.f)return;const n=e.name,at=e.x===undefined?[this.pos.x,this.pos.z]:[e.x,e.z],X=this.fx,k=this.near(...at),c=(s,o)=>this.snd.cue(s,{at,...o});
  if(n==='ground_hit'){this.dust(e.x2===undefined?e.x:(e.x+e.x2)/2,e.z2===undefined?e.z:(e.z+e.z2)/2,Math.round(18*e.strength),e.r,3);X.cam.shake=Math.max(X.cam.shake,1.1*e.strength*k);X.jolt(0,1,12*e.strength*k);c('door/pound',{g:.6+.5*e.strength,r:.62,w:.16,far:16})}
  else if(n==='bite_winds'||n==='slam_winds')c('lady/ladydrag',{g:.7,r:.6});else if(n==='bite_goes'||n==='slam_goes'||n==='sweep_goes'||n==='loop_goes')c('crow/crowreap',{g:1,r:.5,far:15});else if(n==='sweep_winds'||n==='loop_winds')c('wheel/strain',{g:.8,r:.55});
  else if(n==='breath_on')c(e.head==='fire'?'crow/crowfall':'door/draught',{g:1.1,r:e.head==='fire'?.6:.8,far:17,w:.14});else if(n==='head_falls'||n==='falls'||n==='falls_still')c('door/topple',{g:.9,r:.6,far:18});else if(n==='tremble'||n==='moving')c('wheel/dig',{g:.8,r:.5,far:18});
  else if(n==='scream'){X.cam.shake=Math.max(X.cam.shake,1*k);this.snd.cue('door/hinge',{at,g:1.3,r:.42,far:22,w:.3});this.snd.cue('lady/ladygrind',{at,g:1.1,r:.55,far:22,w:.3})}
  else if(n==='loop_shuts'){X.cam.shake=Math.max(X.cam.shake,.8*k);c('wheel/crash',{g:.7,r:.6})}else if(n==='tires'||n==='recovers')this.note(n);else if(n==='recoils')c('wheel/strain',{g:.6,r:.8});
  if(n==='moving'&&!this.told.met){this.told.met=1;this.hud.caption('The Two-Headed Serpent','Two heads, two lives. When one has bitten into the ground, strike it. Her body only wants to hold you.',6.5)}}

 /* ---- two bars: the cold head left, the warm one right ---- */
 bars(){const r=this.hud?.r||document.querySelector('#fight'),s=document.createElement('style');s.textContent='#two{position:absolute;left:50%;top:52px;width:min(700px,72vw);transform:translateX(-50%);opacity:0;transition:opacity .8s}#two b{position:absolute;left:0;right:0;bottom:14px;text-align:center;font-weight:500;font-size:23px;letter-spacing:.05em;color:#ddcfae}#two .bar{height:6px;width:47.5%;top:0;left:0}#two .bar+.bar{left:auto;right:0}#two .ice .now{background:linear-gradient(#a9bcc6,#5f7683 60%,#2c3a43)}#two .fire .now{background:linear-gradient(#c4622a,#7c2f10 60%,#3d1507)}#two .low{opacity:.45}.bare #two{display:none}#fight #hp.cold{box-shadow:0 0 0 1px #000,0 0 0 2px #8fa6b3,0 0 16px #9fc0d255}';document.head.append(s);const d=this.two=document.createElement('div');d.id='two';d.innerHTML='<b>The Two-Headed Serpent</b>'+EL.map(e=>`<div class="bar ${e}"><i class="lag"></i><i class="now"></i></div>`).join('');r.append(d);this.rows=EL.map((e,i)=>{const b=d.querySelectorAll('.bar')[i];return{e,b,lag:b.children[0],now:b.children[1],v:1,l:1,t:0}});this.hpBar=r.querySelector('#hp')}
 hudStep(dt){const s=this.s,on=s.state==='fight'||s.state==='wake'&&s.bt>5.5||s.state==='die'&&s.bt<1.4;this.two.style.opacity=on?1:0;if(on)this.hud.keys.style.opacity=0;for(const q of this.rows){const L=this.life[q.e],v=L.hp/W.hp[q.e];if(v<q.v)q.t=.45;q.v=v;q.t-=dt;if(v>q.l)q.l=v;else if(q.t<=0)q.l+=(v-q.l)*(1-Math.exp(-dt*7));q.now.style.transform=`scaleX(${v.toFixed(4)})`;q.lag.style.transform=`scaleX(${q.l.toFixed(4)})`;q.b.classList.toggle('low',v<=0)}this.hpBar.classList.toggle('cold',this.chill>.35)}
}

/* ---- her voice: recordings of the others, deeper, until she has her own ---- */
export class Sound extends FightSound{
 constructor(ear){super(ear,{dir:'',list:{'door/pound':3,'door/draught':1,'door/hinge':3,'door/topple':1,'crow/crowreap':3,'crow/crowhit':3,'crow/crowfall':1,'crow/crowfold':1,'lady/ladychunk':4,'lady/ladydrag':3,'lady/ladygrind':2,'wheel/oak':3,'wheel/stud':6,'wheel/strain':3,'wheel/dig':1,'wheel/crash':2}})}
 cue(n,o={}){return this.play(n,{w:.12,far:13,...o})}
}
