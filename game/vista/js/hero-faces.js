// HE FACES THE CURSOR, always: standing, running, striking. Where he runs is the keys' affair; his legs carry him there forward, aside or backward under a chest that stays on the cursor (legs(), below). Only a sprint (shift) faces the way it goes, and a roll.
//   FACES.turn is the one number of it: how quickly he comes round. As it stands any angle is done in about .05 s.
//   It is a control: it turns F.face and F.turn, the facing of the rules, at the start of every step (fight.js: hero1 calls F.faces). Whom a blow meets, which way a shot goes, which way he throws himself is taken from there in the moment it happens, so a blow goes where the cursor is when it lands.
//   Free he faces it at once, whatever the keys say. Sprinting he does not; the moment shift is let go he does. A blow, a shot, a pair's move, a unique, a relic's cast: from its first picture to its last he goes with it. What has to keep the way it began is listed in locked(), and nowhere else.
//   No cursor seen yet, a fight that plays itself (F.auto), the inventory open: nothing here runs, he stands and strikes as he came to.
//   What is seen of it: his body is there as soon as the rules are (hero.js: comes, for what he holds in both hands), his boots are dragged round with him past a small twist and step after that one by one (hero.js: walk). While he walks his head and chest look there.
// ?face=0 leaves all of it away. ?rest=0 does not.
import {aimed} from './scattergun.js';import {SWING} from './unique/hook-rules.js';
import * as THREE from 'three';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},turn=a=>Math.atan2(Math.sin(a),Math.cos(a)),UP=new THREE.Vector3(0,1,0),q=new THREE.Quaternion(),PI=Math.PI;
/* ---- the numbers to try ---- radians, metres, seconds */
export const FACES={
 /* HOW QUICKLY HE TURNS: that share of what is left, a second. 90: a half turn in two or three pictures, as good as at once. 15 would be seen as turning, Infinity is one picture */turn:90,
 /* how fast he runs, by the way he goes against the way he faces: shares of his run (fight.js: 4.6 metres a second). Ahead it is all of it */pace:{side:.85,back:.70},
 /* metres about his own feet in which the cursor says nothing */near:.25,
 /* his boots may be twisted so far under him; past it they are dragged round, and his legs under a blow so far, radians */boots:.60,legs:1.25,
 /* his gaze: how eagerly, how fast at most */gaze:{eager:20,W:15,chest:11},
 /* how far head and chest go: where he stands, and where he walks. Behind him he looks over his shoulder no longer */stand:{most:1.30,chest:.34},walk:{most:.95,chest:.30,back:[1.9,2.9],rest:.12},
 /* what he carries makes his chest stiffer */stiff:{both:.5,giant:0},
 /* now and then his eyes go to who is after him */flick:{every:[2.4,5],lasts:.5,most:.75,from:.35,far:11}};
/* ---- HOW HIS LEGS GO UNDER HIM: THE ONE PLACE THAT SAYS SO ----
   way: which way he runs, seen from where he faces, radians: 0 ahead, +-PI/2 to his left or right, PI straight back. was: what this gave the last time (so that he does not change over and back at the border), or nothing
   Gives back  turn: how far his legs are turned against his chest, radians    back: 1 they run forward, -1 backward    side: 0..1 how much of it is aside, its sign is way's    pace: that share of his run
   Who reads it: F.faces (pace), hero-strafe.js (back), by hero.strafes, which is this function while he runs so and null otherwise.
   What is seen of it is hero-strafe.js: clips of his hips and legs for eight ways, blended by the way he goes, its numbers at its top. turn is for the legs without those clips only (?strafe=0): there his run is turned under his chest as far as TWIST, and played backward (sword-footwork.js: begin). The latest answer stands in F.faces.S.legs. */
const TWIST=1.2,OVER=[1.6,1.9];
export function legs(way,was){const a=Math.abs(way),back=a>OVER[1]?-1:a<OVER[0]?1:was?.back||(a>PI/2?-1:1),P=FACES.pace,side=Math.sin(Math.min(a,PI));
 return{way,turn:cl(back<0?turn(way+PI):way,-TWIST,TWIST),back,side,pace:a<PI/2?1-(1-P.side)*ss(.5,PI/2,a):P.side-(P.side-P.back)*ss(PI/2,2.5,a)}}
export function faces(F,A){if(new URLSearchParams(globalThis.location?.search||'').get('face')==='0')return null;const hero=F.hero,N=FACES;if(!hero.body||!hero.rot)return null;
 const S={N,sees:false,goal:null,w:0,way:0,k:0,rel:0,chest:0,flick:0,locks:null,legs:null};let yawWas,next=3,left=0,seed=23;const R=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32;/* its own dice */
 // where it points, seen from him. Once in every step of the rules; null: he is not to look for it
 const reads=()=>{if(F.auto||!F.input.seen||globalThis.SHEET?.on||F.fallen){S.goal=null;return S.sees=false}const x=F.aim.x-F.pos.x,z=F.aim.z-F.pos.z;if(Math.hypot(x,z)>N.near)S.goal=Math.atan2(x,z);else S.goal??=F.face;return S.sees=true};
 // right behind him he goes on round the way he is going
 const round=(d,v)=>Math.abs(d)>2.5&&v*d<0&&Math.abs(v)>.4?d-Math.sign(d)*2*PI:d;
 const step=F.step;F.step=function(dt,...a){S.fresh=true;return step.call(this,dt,...a)};
 const now=dt=>{if(S.fresh){S.fresh=false;reads()}return S.sees};
 /* THE MOVES THAT KEEP THE WAY THEY BEGAN, and from when to when. Everything else goes with the cursor all through */
 const locked=s=>{const t=F.st,W=F.combo?.chain?.MOVES?.[s.chain],l=W?.leap,K=A?.hook;
  if(s.spins?.())return'he goes round with it';/* unique/twinblade.js: the spin turns him itself */
  if(s.own)return'out of a roll';/* hero-moves.js: as they were */
  if(s.how==='giant')return t>=s.hit?'the giant\'s blow is down':'';
  if(s.air&&t>=s.air[0]&&t<(W?.falls?s.flow:s.lands))return'in the air';
  if(!s.air&&l&&(l.past||l.through)&&t>=l.from&&t<l.to)return'the dash';
  if(W?.down&&t>=W.down[0]&&t<W.down[1])return'what he holds is in the ground';
  if(s.buries&&t>=s.buries&&t<s.frees)return'the blade is in the ground';
  if(s.does==='call')return'he takes the hammer out of the air';
  if(K?.on&&K.s===s&&(K.move==='dash'||K.S&&K.t<SWING.sweep))return K.move==='dash'?'after his own iron':'the iron is out';
  return''};
 const casts=()=>{const K=A?.skills,n=K?.relic.now;return!n||K.go||n.events?.some(e=>e.do==='frost'&&F.st>=e.t)?'the cast':''};
 // he comes round, and his boots and his legs under him
 const round_=(to,dt,runs)=>{const d=turn(to-S.way),e=Math.abs(d)<.002?d:d*(1-Math.exp(-dt*N.turn));S.way=turn(S.way+e);S.w+=(cl(e/Math.max(dt,.004),-12,12)-S.w)*(Math.abs(e)>.01?1:1-Math.exp(-dt*9));const U=hero.under;if(U?.on&&!U.whirl){const o=turn(U.yaw-S.way);if(Math.abs(o)>N.legs)U.yaw=turn(U.yaw-(o-cl(o,-N.legs,N.legs)))}
  const Y=U?.on?U.yaw:S.way,p=F.pos;if(hero.paces?!(hero.go>.3)/* he walks: hero.js lets go of a boot that is twisted too far */:!runs||U?.on)for(const f of hero.feet||[]){if(!f.down&&!(f.step>=0))continue;const o=turn(f.yaw-Y),a=-(o-cl(o,-N.boots,N.boots));if(Math.abs(a)<1e-4)continue;f.yaw=turn(f.yaw+a);const c=Math.cos(a),s=Math.sin(a);for(const q of [f.lock,f.step>=0?f.from:null])if(q){const x=q.x-p.x,z=q.z-p.z;q.x=p.x+x*c+z*s;q.z=p.z-x*s+z*c}}};
 // his facing in the rules. Called by fight.js at the start of every step of his
 F.faces=Object.assign((dt,goes)=>{const st=F.state,s=st==='slash'?F.sw:null,raw=F.raw>0?Math.min(F.raw,.05):dt;S.on=false;S.locks=null;hero.spins=0;hero.strafes=null;const of=S.of;S.of=null;if(!now(dt)||F.tow||!(dt>0))return;S.of=of;const a=hero.act;
  if(st==='free'){if(goes&&(F.sprints||A?.pick)||a&&!a.only&&(goes?!/skid/.test(a.name):a.name!==F.lastClip))return}else if(s){if(S.locks=locked(s)||null){S.of=null;return}}else if(st==='skill'){if(S.locks=casts()||null)return}else return;
  S.on=true;if(!s||S.of!==s)S.way=F.face;/* a whirl of his own (hero-chain.js, hero-moves.js) lies on top of it */S.of=s;
  /* the shot goes exactly there, in the picture it goes off; if the cursor lies on somebody's body, at him */let to=S.goal;if(s?.gun&&!s.fired){if(!s.chain&&A)to=aimed(A,s,to);if(F.st>=s.hit-.001){round_(to,1e3);hero.spins=S.w;F.face=F.turn=S.way;return}}
  round_(to,raw,st==='free'&&goes);hero.spins=S.w;F.face=S.way;if(st!=='free')F.turn=S.way;
  /* he runs: his legs find their own way under him */if(st==='free'&&goes){S.legs=legs(turn(Math.atan2(F.want[0],F.want[1])-F.face),S.legs);hero.strafes=legs}else S.legs=null},
 {S,/* that share of his run he has in the way he goes now */pace:()=>S.on&&S.legs?S.legs.pace:1});
 /* what he holds in both hands comes round with him, not after him */const comes=hero.comes;if(comes)hero.comes=function(dt,a,yaw,jump){if(!S.on||jump||!(this.both||this.giant_)||this.under?.whirl)return comes.call(this,dt,a,yaw,jump);this.turnV=0;const d=turn(yaw-(this.shown??yaw));return this.shown=yaw-d*Math.exp(-dt*N.turn)};
 // and what is seen of it before his body gets there
 const looks=(dt,go)=>{now(dt);if(F.state!=='free'||go>.5)hero.spins=0;const y=hero.yaw,dy=yawWas===undefined?0:turn(y-yawWas);yawWas=y;S.rel=cl(S.rel-dy,-1.35,1.35);S.chest=cl(S.chest-dy,-1.35,1.35);const on=S.sees&&F.state==='free'&&!F.tow&&!(hero.act&&!hero.act.only)&&!F.over,to=on?1-ss(.04,.45,hero.dash||0):0;S.k+=(to-S.k)*(1-Math.exp(-dt*(to>S.k?8:F.state==='free'?14:34)));if(!S.sees||S.k<.002){S.k=S.k<.002?0:S.k;S.rel*=Math.exp(-dt*12);S.chest*=Math.exp(-dt*12);if(!S.k)return}
  const g=ss(.25,.8,go),G=N.gaze,A=N.stand,B=N.walk,mix=(a,b)=>a+(b-a)*g;let d=S.sees?round(turn(S.goal-y),S.rel):0;/* over his shoulder */const back=mix(1,1-(1-B.rest)*ss(...B.back,Math.abs(d))),most=mix(A.most,B.most);
  /* his eyes: a moment to who is after him, and back to the work */const foe=F.rest?.foe,K=N.flick;next-=dt;left-=dt;let look=d;if(foe&&foe.d<K.far){const o=turn(Math.atan2(foe.o.x-F.pos.x,foe.o.z-F.pos.z)-y-d);if(next<0){next=K.every[0]+(K.every[1]-K.every[0])*R();if(Math.abs(o)>K.from&&Math.abs(d)<.6)left=K.lasts}if(left>0)look=d+cl(o,-K.most,K.most)}S.flick=left>0?1:0;
  const goes=(v,to,e,W)=>v+cl((to-v)*(1-Math.exp(-dt*e)),-W*dt,W*dt);S.rel=goes(S.rel,cl(look,-most,most)*back,G.eager,G.W);S.chest=goes(S.chest,cl(d,-most,most)*back,G.chest,G.W);
  const stiff=hero.giant?N.stiff.giant:hero.both?N.stiff.both:1,c=S.chest*mix(A.chest,B.chest)*stiff*S.k,/* with ?rest=0 his idle clip looks about by itself */m=!F.rest&&hero.b.Head.matrixWorld.elements,h=S.rel*S.k-c-(m?turn(Math.atan2(m[8],m[10])-y)*S.k*(1-g):0),rot=(n,a)=>{if(Math.abs(a)>1e-5)hero.rot(hero.b[n],q.setFromAxisAngle(UP,a))};for(const n of ['Spine','Spine1','Spine2'])rot(n,c/3);rot('Neck',h*.4);rot('Head',h*.6)};
 const body=hero.body;hero.body=function(dt,world,want,go,...a){const r=body.call(this,dt,world,want,go,...a);if(this.taken?.on)S.k=0;else if(dt>0)looks(dt,go);return r};
 const reset=F.reset;F.reset=function(...a){yawWas=undefined;S.goal=null;S.k=S.rel=S.chest=S.w=0;return reset.apply(this,a)};
 return S}
