// The Scythecrow: everything of the fight that is his alone. His rules and every timing are the painted game's (origin/feature/enemies-polish: game/js/crow.js): he hops after you, drills himself into the ground and turns once, all the way round.
// Only the ends of his arms cut: between 1.42 and 2.85 metres from the stake. Under his hat you are safe. When the hat drops he was lying: he folds the blades, leaps, and falling straw shows where he comes down. Then he is stuck, and every blow counts half as much again.
// New here is only what the place asks for: the edge of the stone. He needs firm ground for his stake, so no hop and no leap of his ever ends beside it: he will not throw himself off, and he cannot be pushed off. The cut can throw YOU over. The killing blow throws him, and that may be over the edge too; then he burns on his way down.
// Mind: rules, and what the place does about them, all through fight-fx.js with plain numbers. cast: his body (Otto's scythecrow.js, unchanged). Sound: his own recordings. The interface is fight-foe.js. No shader and nothing of WebGL in here.
import * as THREE from 'three';
import {Foe} from './fight-foe.js';import {stage} from './fight-cast.js';import {FightSound} from './fight-snd.js';import {prime} from './fight-fx.js';import {createScythecrow,CROW} from './scythecrow.js';import {Planted,effigy} from './field-crows.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2,R=Math.random,pn=()=>R()*2-1,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),mix=(a,b,k)=>a+(b-a)*k;
const W=CROW,DEEP=15/* how things fall into the crevasse here */;let HOME=[-3.6,-2.0,1.05]/* at the shrine's end of the bridge, facing whoever comes over it. A place of his own says itself where he sleeps (home), where the hero stands (spots), and has no edge to fall from */,rooted=false;
export const look={crow:{eyes:{full:3.4,color:[1,.20,.018]},burn:{full:15,color:[1,.36,.07]},range:9}};

/* ---- his body, his lamp, his crows ---- */
export async function cast({ctx,place}){rooted=place.id==='field'/* there he is a dead effigy on his stake: Rooted, below */;if(place.home){HOME=place.home;stage.spots=place.spots;stage.closed=true}const c=stage.enemy=await(rooted?effigy(ctx):createScythecrow({assets:ctx.assets}));stage.real.enemy=true;stage.size=1;if(!rooted)tame(c);const l=look.crow;return[{...c.lamp,color:[...l.eyes.color],power:1e-3,full:1,range:l.range,wide:true,fight:'foe'}]}
export const enter=w=>{stage.enemy.enter(w);stage.enemy.live=null;/* his lamp is turned up and down by lamps() below */for(const n of stage.enemy.root.children)if(n!==stage.enemy.roost)prime(w,n)/* his crows stay black */};
// His own two crows fly off and are gone. For the fight they stay: as long as c.ring {x,y,z} is set they wheel around it, and burst apart when c.scare() is called. His own code goes on flapping their wings
const tame=c=>{const own=c.fowl.bind(c);c.ring=null;c.scare=()=>{for(const b of c.crows)if(b.c){b.t=0;const l=Math.hypot(b.c.p.x-c.ring.x,b.c.p.z-c.ring.z)||1;b.c.v.x+=(b.c.p.x-c.ring.x)/l*3.5+pn();b.c.v.z+=(b.c.p.z-c.ring.z)/l*3.5+pn();b.c.v.y+=2.6;b.c.hot=1}};
 c.fowl=dt=>{const O=c.ring;for(const b of c.crows)if(!O||b.mode!=='fly')b.c=null;else{b.c??={p:b.p.clone(),v:b.v.clone(),dir:b.i?1:-1,hot:1,bank:0};b.t=Math.min(b.t,5)}own(dt);if(!O)return;for(const b of c.crows){const q=b.c;if(!q)continue;q.hot*=Math.exp(-dt*.9);const X=q.p.x-O.x,Z=q.p.z-O.z,a=Math.atan2(X,Z)+q.dir*.75,r=4.6+b.i*1.3+1.6*q.hot,t=c.clock,tx=O.x+Math.sin(a)*r-q.p.x,ty=O.y+3.3+b.i*.7+.7*Math.sin(t*.9+b.i*2)+1.2*q.hot-q.p.y,tz=O.z+Math.cos(a)*r-q.p.z,l=Math.hypot(tx,ty,tz)||1,sp=5.4+3.4*q.hot,k=1-Math.exp(-dt*(b.t<.6?1.2:2.8));
  q.v.x+=(tx/l*sp+c.wx*.25-q.v.x)*k;q.v.y+=(ty/l*sp-q.v.y)*k;q.v.z+=(tz/l*sp+c.wz*.25-q.v.z)*k;q.p.addScaledVector(q.v,dt);const y=Math.atan2(q.v.x,q.v.z),e=turn(y,b.yaw);b.yaw+=e*(1-Math.exp(-dt*9));q.bank+=(cl(-e*5,-.9,.9)-q.bank)*(1-Math.exp(-dt*5));b.p.copy(q.p);b.v.copy(q.v);b.roll=q.bank;b.pitch=-Math.atan2(q.v.y,Math.hypot(q.v.x,q.v.z))*.55;b.g.position.copy(q.p);b.g.rotation.set(b.pitch,b.yaw,b.roll)}}};

class Hopper extends Foe{
 constructor(F){super(F);this.max=W.hp;this.words.dead[0]='The crows will have you';this.words.over=['Only straw','Press R to fight him again'];this.first=false;const b=this.body;for(const k of b.clips)this.E[k]=k;b.ground=(x,z)=>this.floor(x,z);b.push=(p,r)=>this.off(p,r);b.onEvent(e=>this.heard(e));
  // thrown, he flies as his own code has it. Out over the crevasse he falls as things fall here, so that the eye can follow him down
  const fall=b.fall.bind(b);b.fall=(T,h)=>{this.high=T.p.y;fall(T,h);if(!T.deep&&T.v.y<2&&this.arena.air(T.p.x,T.p.z,this.f.y))T.deep=true;if(T.deep){T.v.y=Math.max(T.v.y+(34-DEEP)*h,-9.5);T.v.x*=1-2.4*h;T.v.z*=1-2.4*h}}}
 reset(){const [x,z,face]=HOME,b=this.body;this.F.f={x,z,y:this.arena.y(x,z)??0,face,hp:W.hp,state:'sleep',st:0,len:9,dead:false,r:.42,air:0,cool:0,hug:0,turns:0,lie:false,from:null,goal:null,cutYou:false,touched:false,gone:0};this.off_=false;b.ring=null;b.reset();b.setGlow(0);b.root.position.set(x,this.f.y,z);b.root.rotation.set(0,face,0);this.act('sleep',{fade:0})}
 get fury(){return this.f.hp<W.hp*W.fury}
 // on another height than he, or fallen: his steel does not reach there
 low(){return Math.abs(this.pos.y-this.f.y)>=1.3||!!this.F.fallen}
 // in a place without a fence the hero may run away from him: too far from his post, or the hero out of his sight, he gives up, hops home and sleeps. And there he is whole again: a fight one stays in never heals him, one that is left starts over (fight-foe.js)
 lost(d,far){return this.off_=!!this.world.place.verge&&(this.off_?d>W.see||far>W.leash:d>W.lose||far>W.leash*1.6)}
 near(){const f=this.f,p=this.pos;return cl(1-Math.hypot(p.x-f.x,p.z-f.z)/18)**1.4}
 jolt(x,z,px){const l=Math.hypot(x,z)||1;this.fx.jolt(x/l,z/l,px*this.near())}
 mid(){const b=this.body;return cl(1.45-.5*b.sink+b.air,.7,2.4)}open(){return false/* the painted dice know no weak moment of his. Stuck, he takes half as much again */}

 /* ---- the ground, for one who stands on a point ---- */
 // what lies under a point. Whole: the stone he stands on and its curb. Dead: whatever there is, however deep
 floor(x,z){const A=this.arena,y=A.y(x,z);if(y!==null)return y;const t=A.top(x,z);if(this.f?.dead)return t<-90?-60:t;return this.f&&Math.abs(t-this.f.y)<.35?t:null}
 // may he set his stake down there?
 firm(x,z,r=.5){const A=this.arena,h=A.y(x,z);if(h===null||Math.abs(h-this.f.y)>=1.3/* as painted. A flight of stairs is no brink */||!A.on(x,z,.5))return false;for(let i=0;i<12;i++)if(A.y(x+Math.cos(i/12*TAU)*r,z+Math.sin(i/12*TAU)*r)===null)return false;return true}
 // a free way from there to there. Not asked of the last half metre at either end: whoever stands close to a brink or a wall must not be out of his reach for that
 sees(ax,az,bx,bz){const l=Math.hypot(bx-ax,bz-az),n=Math.ceil(l/.2),A=this.arena;for(let i=1;i<=n;i++){const s=i/n*l,x=ax+(bx-ax)*i/n,z=az+(bz-az)*i/n;if(s<.6||s>l-.6?A.y(x,z)===null:!A.on(x,z,.14))return false}return true}
 // for his thrown body: out of posts, fire and cliffs, as far as it is not above them
 off(p,r){const A=this.arena,y=this.f.y,top=this.high??y+1;if(top<y+1.7&&top>y-1)for(const s of A.sol){const dx=p.x-s[0],dz=p.z-s[1],d=Math.hypot(dx,dz)||.01,o=s[2]+r*.8-d;if(o>0){p.x+=dx/d*o;p.z+=dz/d*o}}
  for(let n=0;n<10;n++){let a=0,b=0;for(let i=0;i<12;i++){const c=Math.cos(i/12*TAU),s=Math.sin(i/12*TAU);if(A.top(p.x+c*r,p.z+s*r)>Math.max(top+.35,y+.6)){a-=c;b-=s}}const l=Math.hypot(a,b);if(l<.01)break;p.x+=a/l*.06;p.z+=b/l*.06}
  this.slip(p)}
 // his weight lies in the middle of the pole: with less than half a metre of stone around it nothing holds him, and he slides over the lip instead of lying there half in the air
 slip(p){const A=this.arena,y=this.f.y-1.6,low=(x,z)=>A.top(x,z)<y,out=low(p.x,p.z),q=out?.9:.5;let a=0,b=0;for(let i=0;i<12;i++){const c=Math.cos(i/12*TAU),s=Math.sin(i/12*TAU);if(low(p.x+c*q,p.z+s*q)!==out){a+=out?-c:c;b+=out?-s:s}}const l=Math.hypot(a,b);if(l<.01)return false;p.x+=a/l*.022;p.z+=b/l*.022;return true}

 /* ---- being hit ---- */
 hurt(dmg,x,z){const f=this.f;if(f.dead)return;const was=this.fury,soft=f.state==='stuck';if(soft)dmg*=W.soft;f.hp-=dmg;this.note('bite',{dmg,soft});if(this.iced){if(f.hp>0){this.woke=true;this.snd.cue('crowhit');return}this.iced=false}this.body.flinch(x,z,1);this.snd.cue('crowhit');if(f.hp<=0)return this.kill();if(f.state==='sleep')this.wake();if(!was&&this.fury)this.enrage()}
 enrage(){this.note('fury');this.body.setGlow(.55);this.showFury()}
 wake(){const b=this.body;b.ring={x:this.f.x,y:this.f.y,z:this.f.z};this.to('wake');this.wind(.5,14);this.caw(.35);if(!this.told.met){this.told.met=1;this.hud.caption('Scythecrow','Only the ends of his arms cut. Step in under his hat before he turns, or stay well outside. If the hat drops, watch where the straw falls.',6.5)}}
 // the killing stroke throws him the way it was going, as it does every body in the painted game (items/impact.js, slash). The rest is his own: end over end, lying still, and the straw burns away. Half as far as in the painted field: on a road there he had room to land; here a throw of twelve metres would always end in the crevasse
 kill(){const f=this.f,F=this.F,b=this.body,a=Math.atan2(f.x-this.pos.x,f.z-this.pos.z),D=F.sw.dir;let x=Math.sin(a)*.22+Math.cos(a)*D,z=Math.cos(a)*.22-Math.sin(a)*D;const l=Math.hypot(x,z);x/=l;z/=l;f.dead=true;f.hp=0;F.stop=.16;F.over=1e-3;this.jolt(Math.sin(f.face),Math.cos(f.face),14);this.note('kill',{x,z});b.ring=null;this.high=f.y+1.45;this.go('die');f.len=this.act('die',{x,z,away:9,lift:9});this.showKill(x,z);if(this.hud.left<9)this.hud.left=.01}

 /* ---- one moment ---- */
 // the next state, begun as far in as the last frame ran over
 to(s,clip=s,{speed=1,rest=0}={}){const f=this.f;this.go(s);f.st=rest;f.len=this.act(clip,{speed,at:rest*speed})}
 step(dt,raw){if(this.iced)return this.icy(dt,raw);const f=this.f,F=this.F,p=this.pos,b=this.body,A=this.arena;f.st+=dt;if(f.dead)return this.drift(dt);
  const S=f.state,dx=p.x-f.x,dz=p.z-f.z,d=Math.hypot(dx,dz),far=Math.hypot(HOME[0]-f.x,HOME[1]-f.z),to=Math.atan2(dx,dz),gone=!!F.fallen||this.lost(d,far),low=this.low();f.cool=Math.max(0,f.cool-dt);f.hug=!low&&d<W.safe+.1?f.hug+dt:Math.max(0,f.hug-dt*2);
  if(S==='sleep'){if(!low&&d<W.see)this.wake()}
  // the head comes round first, then he pulls himself out of the ground
  else if(S==='wake')f.face+=turn(to,f.face)*Math.min(1,dt*3);
  // on the ground between two hops. In the painted world there is always somewhere else to go, and he has a field he turns back to. Here there is one road and one fight: as long as you live he comes after you, down the stairs too, and only then hops home
  else if(S==='stand'){if(gone&&far<.3){this.note('home');this.reset();return}f.face+=turn(to,f.face)*Math.min(1,dt*9)}
  else if(S==='hop'||S==='leap'){const leap=S==='leap',q=cl(f.st/f.len),e=leap?ss(0,1,q):q;f.x=mix(f.from[0],f.goal[0],e);f.z=mix(f.from[1],f.goal[1],e);if(!leap)f.face+=turn(to,f.face)*Math.min(1,dt*6)}
  if(S!=='hop'&&S!=='leap'&&S!=='sleep'){const q={x:f.x,z:f.z};A.keep(q,f.r,b.root.position);f.x=q.x;f.z=q.z}
  f.y+=((A.y(f.x,f.z)??f.y)-f.y)*(1-Math.exp(-dt*14));b.root.position.set(f.x,f.y,f.z);b.root.rotation.set(0,f.face,0);if(b.ring){const k=1-Math.exp(-dt*.8);b.ring.x+=(f.x-b.ring.x)*k;b.ring.y=f.y;b.ring.z+=(f.z-b.ring.z)*k}b.update(dt,{wind:this.world.wind});f.air=b.air;
  if(S==='spin')this.blades(low);if(this.f!==f||f.dead||f.state!==S)return;
  const over=f.st-f.len;
  if(S==='stand'){if(f.st>(this.fury?W.restFury:W.rest)){const rest=0;if(!low&&f.cool<=0&&d<3.3&&(d>.9||f.hug>.2))this.plant(false,rest);else this.hop(gone,d,to)}}
  else if(over>=-1e-6&&S!=='sleep'){const rest=Math.max(0,over);
   if(S==='wake')this.to('stand','idle',{rest});
   else if(S==='hop')this.to('stand','idle',{rest});
   // the hat drops: it was never this place he meant
   else if(S==='drill'){if(f.lie){f.lie=false;f.quick=true;this.leapTo(d,low,rest)}else{this.to('spin','spin',{speed:this.fury?W.furyTurn:1,rest});f.cutYou=false;f.through=false;this.jolt(Math.cos(f.face),-Math.sin(f.face),5);this.showSpin()}}
   else if(S==='leap')this.land(rest);
   else if(S==='spin'){f.turns++;if(this.fury&&f.turns%2){f.quick=true;this.leapTo(d,low,rest);this.snd.cue('crowfree',{g:.8});b.leanV+=3;b.hatV+=8;this.splash(14)}else{f.quick=false;f.turns=0;this.to('stuck','stuck',{rest});this.showStuck()}}
   // the stake is stuck. He hauls at it, twice, and the second time it comes
   else if(S==='stuck'){this.to('stand','recover',{rest});f.cool=this.fury?W.coolFury:W.cool;this.splash(14)}}}
 hop(low/* it is over: home */,d,to){const f=this.f,p=this.pos,home=Math.hypot(HOME[0]-f.x,HOME[1]-f.z);let a=to,L=cl(d-1.9,-1.6,W.hop);if(low){a=Math.atan2(HOME[0]-f.x,HOME[1]-f.z);L=Math.min(home,W.hop);if(!this.sees(f.x,f.z,...HOME)){const r=this.arena.path(f.x,f.z,HOME[0],HOME[1]);if(r){a=Math.atan2(r[0]-f.x,r[1]-f.z);L=Math.min(W.hop,Math.hypot(r[0]-f.x,r[1]-f.z))}}}else if(!this.sees(f.x,f.z,p.x,p.z)){const r=this.arena.path(f.x,f.z,p.x,p.z);if(r){a=Math.atan2(r[0]-f.x,r[1]-f.z);L=Math.min(W.hop,Math.hypot(r[0]-f.x,r[1]-f.z))}}
  // never quite straight at you
  const w=Math.abs(L)>1.5&&!low?(R()-.5)*.7:0;for(const [q,m] of [[w,1],[-w,1],[0,.7],[.7,.8],[-.7,.8],[1.3,.7],[-1.3,.7],[0,.35]]){const x=f.x+Math.sin(a+q)*L*m,z=f.z+Math.cos(a+q)*L*m;if(!(low&&home<=W.hop)&&!this.firm(x,z)||!this.sees(f.x,f.z,x,z))continue;f.from=[f.x,f.z];f.goal=[x,z];this.to('hop');return}f.st=0;if(f.cool<=0&&!this.low()&&d<4.5)this.plant(false,0)}
 // he drills in. Whether he means it shows only when the hat drops. The very first time he always does
 plant(quick,rest){const f=this.f;f.quick=quick;f.lie=!quick&&this.first&&R()<(f.hug>.5?.6:.34);this.first=true;this.to('drill',quick?'drill_quick':f.lie?'feint':'drill',{speed:this.fury?W.furyDrill:1,rest})}
 leapTo(d,low,rest){// he comes down beside you, so that where you stand is where the steel will pass
  void d;const f=this.f,p=this.pos,v=this.F.vel,px=p.x+v[0]*.3,pz=p.z+v[1]*.3;let best=null;for(let i=0;i<14||!best&&i<60/* painted: 14 tries, in the open. On the bridge most directions end in the air, so he looks longer */;i++){const a=R()*TAU,l=1.9+R()*.5,x=px+Math.sin(a)*l,z=pz+Math.cos(a)*l,m=Math.hypot(x-f.x,z-f.z);if(m>6||m<1.4||!this.firm(x,z)||!this.sees(px,pz,x,z))continue;const s=Math.abs(m-3.2);if(!best||s<best[2])best=[x,z,s]}
  f.from=[f.x,f.z];f.goal=low||!best?[f.x,f.z]:[best[0],best[1]];this.to('leap','leap',{rest});this.note('leap',{x:+f.goal[0].toFixed(2),z:+f.goal[1].toFixed(2),d:+Math.hypot(f.goal[0]-p.x,f.goal[1]-p.z).toFixed(2),place:!best});this.showLeap()}
 land(rest){const f=this.f,F=this.F,p=this.pos,d=Math.hypot(p.x-f.x,p.z-f.z);this.fx.tell(null);this.jolt(0,1,9);this.showLand();if(d<W.landRadius&&Math.abs(p.y-f.y)<1.3&&!(F.state==='dodge'&&F.st<F.rule.ROLL.safe)){const a=d>.05?Math.atan2(p.x-f.x,p.z-f.z):f.face;if(F.wound(Math.sin(a),Math.cos(a),{big:.8,dmg:W.land,again:f.touched})){f.touched=true;this.note('hit',{by:'land',hp:F.hp})}}if(f.state!=='stuck')this.plant(true,rest)}
 // whoever a blade went over in this moment. Only the steel cuts, and once in a turn
 blades(low){const f=this.f,F=this.F,p=this.pos,b=this.body;if(!b.sweep)return;this.mow(b.sweep);if(f.cutYou||low||!b.over(p.x,p.z,.3))return;if(F.state==='dodge'&&F.st<F.rule.ROLL.safe){if(!f.through){f.through=true;this.note('through')}return}
  f.cutYou=true;const X=p.x-f.x,Z=p.z-f.z,l=Math.hypot(X,Z)||1;if(!F.wound(X/l*.6+Z/l*.8,Z/l*.6-X/l*.8,{big:1.25,dmg:W.dmg,again:f.touched}))return;f.touched=true;this.note('hit',{by:'blade',l:+l.toFixed(3),hp:F.hp})}
 // the hero turned his steel aside: it throws him back on his pole, and that is stuck
 parried(sec){void sec;const f=this.f,b=this.body;f.quick=f.lie=false;f.turns=0;this.fx.tell(null);this.to('stuck');b.leanV-=6.5;b.bendV+=3;b.hatV+=9;b.jar=1.4;this.snd.cue('crowhit');this.showStuck()}


 /* ---- frozen (fight-foe.js). In the air he drops onto his stake; over a brink he finishes the hop back to where he came from. The crows round him are the place's, and fly on ---- */
 aloft(){return this.body.air||0}
 ices(id){super.ices(id);this.spot=null;this.mad=this.fury}
 icy(dt,raw){const d=super.icy(dt,raw);this.f.air=this.up;this.body.fowl?.(dt);return d}
 thaws(id){super.thaws(id);const f=this.f,S=f.state;f.lie=f.quick=false;if(['drill','spin','leap','hop'].includes(S)){f.turns=0;f.air=0;f.cool=Math.max(f.cool,.55);if(f.from&&!this.firm(f.x,f.z)){f.goal=f.from;f.from=[f.x,f.z];this.to('hop')}else this.to('stand','idle')}else if(S==='sleep'&&this.woke)this.wake();if(!this.mad&&this.fury)this.enrage()}

 /* ---- thrown ---- */
 drift(dt){const f=this.f,b=this.body,T=b.fly;if(f.gone>=1&&f.under)return;if(T?.rest&&!f.under&&this.slip({x:T.p.x,z:T.p.z}))T.rest=false;b.update(dt,{wind:this.world.wind,seen:f.gone<1});if(!T)return;f.x=T.p.x;f.z=T.p.z;
  // over the edge: the lantern in his head takes the straw, and he goes down burning
  if(!f.under&&T.p.y<f.y-1.6){f.under=true;this.note('falls')}if(f.under){f.gone=Math.min(1,f.gone+dt/2.9);if(T.p.y<-34)f.gone=1;b.setGone(f.gone);if(f.gone>=1)this.note('gone',{y:+T.p.y.toFixed(0)})}else f.gone=b.gone}

 /* ---- what he tells of himself: sounds, blows ---- */
 heard(e){const f=this.f;if(!f||f.under)return;const n=e.name,at=[e.position?.x??f.x,e.position?.z??f.z];
  if(e.sound==='wings')this.snd.cue('wings',{at,w:.06,far:10,vary:.08});else if(e.sound)this.snd.cue(e.sound,{at,g:e.g,r:e.r??(n==='lands'?.85:1),...(n==='tug'?{pick:e.n}:{}),...(e.sound==='crowfall'?{w:.15,far:14}:{})});
  if(n==='bites'){this.jolt(0,1,2.5);this.splash(7,true)}else if(n==='tug')this.showTug(e.n);else if(n==='foot_down')this.splash(6);else if(n==='pulls_free'&&f.state==='wake')this.splash(14);
  else if(n==='falls'){this.jolt(1,0,9);this.showFall(1)}else if(n==='knocks')this.showFall(.45);else if(n==='lies_still')this.showFall(.6);else if(n==='burns')this.showCatch()}
 // the crows of the place have the voice for all of them: his recordings have none
 caw(wait=0){const t=this.clock;if(t-(this.cawed??-9)<2.2)return;this.cawed=t;const b=this.body.crows.find(b=>b.mode!=='away'),ear=this.F.V.ear;if(!b||!ear)return;const p=b.p.toArray();wait?setTimeout(()=>ear.tell('crow',p,{wings:false}),wait*1e3):ear.tell('crow',p,{wings:false})}

 /* ---- the picture ---- */
 attach(X){this.lb=X.world.lamps.find(l=>l.fight==='foe');this.acc={snow:0,band:0,straw:0,smoke:0,ember:0,ash:0,mark:0,melt:0,leak:0}}
 clear(){for(const k in this.acc)this.acc[k]=0;for(const r of this.fx?.parts?.hung?.rib||[])if(r.seg0){r.seg=r.seg0;r.seg0=0}}
 // so many of something in this moment
 some(k,n){const a=this.acc;a[k]+=n;const m=a[k]|0;a[k]-=m;return m}
 // straw torn out of him, turning in the wind
 chaff(n,h=1.3,dx=0,dz=0,r=.25,up=1.6){const f=this.f,g=this.fx.g,a0=this.body.air;for(let i=0;i<n;i++){const a=R()*TAU;g.bit(f.x+Math.sin(a)*r,f.y+a0+h*(.55+R()*.6),f.z+Math.cos(a)*r,dx*(.5+R())+Math.cos(a)*r*1.6+pn()*.9,R()*up,dz*(.5+R())-Math.sin(a)*r*1.6+pn()*.9,.9+R()*1.1,.0075+R()*.005,4,1)}}
 // what his stake throws out of the snow
 splash(n,deep){const f=this.f,g=this.fx.g,T=this.world.trail;T?.press(f.x,f.z,deep?.30:.19,.8);for(let i=0;i<n*3;i++){const a=R()*TAU,v=1+R()*2.4;g.bit(f.x+Math.sin(a)*.14,f.y+.04,f.z+Math.cos(a)*.14,Math.sin(a)*v,.8+R()*2.4,Math.cos(a)*v,.35+R()*.45,.004+R()*.003,i%5?0:2,1.1)}for(let i=0;i<n*.6;i++){const a=R()*TAU;g.puff(f.x+Math.sin(a)*.15,f.y+.07,f.z+Math.cos(a)*.15,Math.sin(a)*(.6+R()*1.3),.25+R()*.6,Math.cos(a)*(.6+R()*1.3),.5+R()*.5,.10+R()*.14,.32)}}
 // the air he moves: chains, ribbons, lanterns, flames, and the crows that sit around here
 wind(k,R0){const f=this.f;this.fx.booms.push({x:f.x,y:f.y,z:f.z,r:.2,k,R:R0})}
 // drilling: snow and grit are wound out of the hole, and the loose snow stands up along the two lines between which the steel will pass. The same for a drill that he means and for one that he does not
 bore(dt,q){const f=this.f,g=this.fx.g,b=this.body,k=.35+.65*q;for(let n=this.some('snow',dt*(150+120*q));n--;){const a=R()*TAU,v=1.2+R()*2.6;g.bit(f.x+Math.sin(a)*.12,f.y+.05,f.z+Math.cos(a)*.12,Math.sin(a)*v-Math.cos(a)*v*.8,.6+R()*2.6*(1-q*.5),Math.cos(a)*v+Math.sin(a)*v*.8,.3+R()*.5,.0035+R()*.003,R()<.12?1:R()<.35?2:0,1)}
  for(let n=this.some('band',dt*(260+760*q*q));n--;){const r=R()<.5?W.safe:W.edge,a=R()*TAU,x=f.x+Math.sin(a)*r,z=f.z+Math.cos(a)*r,y=this.fx.y(x,z);if(y===null||Math.abs(y-f.y)>.9)continue;g.bit(x,y+.015,z,pn()*.10,.7+1.7*q*R(),pn()*.10,.22+R()*.24,.0050,0,1.9)}
  this.fx.cam.shake=Math.max(this.fx.cam.shake,.22*k*this.near());void b}
 // the steel goes round: what it passes through is cut and thrown along with it. s: how far it has turned in this moment
 mow(s){const f=this.f,b=this.body,X=this.fx,g=X.g,A=this.arena,w=s.to-s.from;if(!(w>0))return;const t=V(),hi=(n,m)=>{b.b[n].getWorldPosition(t);const y=t.y;b.b[m].getWorldPosition(t);return[Math.min(y,t.y)-.10,Math.max(y,t.y)+.10]},[lo,up]=hi('blade_tip_left','blade_mid_left'),y0=(lo+up)/2;this.steel=[lo,up];
  // did either blade pass over there just now?
  const swept=(x,z,r)=>{const dx=x-f.x,dz=z-f.z,l=Math.hypot(dx,dz);if(l<W.safe-r||l>W.edge+r)return 0;const an=Math.atan2(dx,dz)-f.face;for(const o of [Math.PI/2,-Math.PI/2])if(((an-o-s.from)%TAU+TAU)%TAU<=w)return l;return 0};
  const hot=cl(w/.16);for(const o of [Math.PI/2,-Math.PI/2]){const at=()=>f.face+o+s.from+R()*w;
   for(let n=w*95+R()|0;n--;){const a=at(),r=mix(W.safe,W.edge,Math.sqrt(R())),x=f.x+Math.sin(a)*r,z=f.z+Math.cos(a)*r,y=X.y(x,z);if(y===null||Math.abs(y-f.y)>1.2)continue;const v=(2+R()*5)*r/2.85*hot,q=R();if(q<.93)g.bit(x,y+.03+R()*.1,z,Math.cos(a)*v+Math.sin(a)*R()*1.8,.6+R()*2.6*hot,-Math.sin(a)*v+Math.cos(a)*R()*1.8,.35+R()*.6,.0038+R()*.0038,0,1.25);else g.puff(x,y+.12,z,Math.cos(a)*v*.7+Math.sin(a)*.8,.3+R()*.8,-Math.sin(a)*v*.7+Math.cos(a)*.8,.5+R()*.6,.16+R()*.22,.34)}
   // the falling snow it goes through
   for(let n=w*26+R()|0;n--;){const a=at(),r=mix(1.7,W.edge,R()),v=4+R()*5;g.bit(f.x+Math.sin(a)*r,mix(lo,up,R()),f.z+Math.cos(a)*r,Math.cos(a)*v,pn()*.8,-Math.sin(a)*v,.25+R()*.4,.0042,0,1.5)}
   for(let n=w*7+R()|0;n--;){const a=at(),r=mix(W.safe+.1,W.edge-.05,R());if(X.y(f.x+Math.sin(a)*r,f.z+Math.cos(a)*r)!==null)this.world.trail?.press(f.x+Math.sin(a)*r,f.z+Math.cos(a)*r,.17+R()*.1,.42)}
   // rock that stands up into the way of the steel
   for(let n=Math.max(1,Math.round(w/.09)),i=0;i<n;i++){const a=f.face+o+s.from+w*(i+R())/n,r=mix(1.75,W.edge,R()),x=f.x+Math.sin(a)*r,z=f.z+Math.cos(a)*r;if(A.y(x,z)===null&&A.top(x,z)>lo)this.scrape(x,mix(lo,up,.5),z,a,.55)}}
  const was=this.met;for(const q of X.look.blocks){if(was.has(q)||q.y+q.h<lo||q.y>up)continue;if(swept(q.x,q.z,q.r*.8)){was.add(q);const a=Math.atan2(q.x-f.x,q.z-f.z);this.scrape(q.x-Math.sin(a)*q.r,Math.min(y0,q.y+q.h),q.z-Math.cos(a)*q.r,a,q.fire?1.6:1.2);if(q.fire)this.spill(q,a)}}
  // flames
  this.world.lamps.forEach((l,i)=>{if(l.fight||l.kind==='torch'||l.kind==='belt'||was.has(l)||Math.abs(l.p.y-y0)>1.1||!swept(l.p.x,l.p.z,.25))return;was.add(l);X.dip[i]=l.kind==='lantern'?.6:.95});
  for(const c of X.flames){const q=c.pos;if(was.has(c)||Math.abs(q[1]+.4-y0)>1.2||!swept(q[0],q[2],.3))continue;was.add(c);const a=Math.atan2(q[0]-f.x,q[2]-f.z);X.shove(c,Math.cos(a)*13,-Math.sin(a)*13,1);for(let i=0;i<60;i++){const v=3+R()*6;g.bit(q[0]+pn()*.15,q[1]+R()*.6,q[2]+pn()*.15,Math.cos(a)*v+pn(),.6+R()*2.6,-Math.sin(a)*v+pn(),.4+R()*.9,.003,1,1)}}
  // chains are thrown aside, ribbons are cut
  const H=X.parts.hung;if(H){const x=H.x,h=1/120,rope=H.rib[0]?.s??H.w.length;for(let i=0;i<H.w.length;i++){if(!H.w[i])continue;const j=i*3;if(Math.abs(x[j+1]-y0)>.45||!swept(x[j],x[j+2],.05))continue;const a=Math.atan2(x[j]-f.x,x[j+2]-f.z),v=(i>=rope?8:5.5)*(.7+.6*R());H.o[j]-=Math.cos(a)*v*h;H.o[j+1]-=(1+R()*1.5)*h;H.o[j+2]+=Math.sin(a)*v*h;if(i<rope&&R()<.10)this.scrape(x[j],x[j+1],x[j+2],a,.25)}
   for(const r of H.rib){if(was.has(r))continue;for(let i=2;i<=r.m;i++){const j=(r.s+i)*3;if(x[j+1]<lo-.12||x[j+1]>up+.12||!swept(x[j],x[j+2],.05))continue;was.add(r);r.seg0||=r.seg;const n=Math.max(r.seg0*.24,r.seg*(i-.5)/r.m);if(n>=r.seg)break;const a=Math.atan2(x[j]-f.x,x[j+2]-f.z);r.seg=n;this.note('ribbon');for(let k=0;k<26;k++){const v=2+R()*4;g.bit(x[j]+pn()*.05,x[j+1]-R()*.25,x[j+2]+pn()*.05,Math.cos(a)*v+pn(),R()*2,-Math.sin(a)*v+pn(),.8+R()*1.2,.009+R()*.011,2,1)}break}}}
  // your torch is in the storm of it, wherever you stand
  const p=this.pos,d=Math.hypot(p.x-f.x,p.z-f.z);if(d<3.2){X.gut=Math.max(X.gut,swept(p.x,p.z,.4)?.6:.22);if(X.torchAt()){const a=Math.atan2(p.x-f.x,p.z-f.z);X.shove('torch',Math.cos(a)*5*w,-Math.sin(a)*5*w)}}
  if(w>.05){const n=this.some('straw',w*7);if(n)this.chaff(n,1.2,0,0,.4)}X.cam.shake=Math.max(X.cam.shake,.42*hot*this.near())}
 // steel along stone or iron
 scrape(x,y,z,a,k){const g=this.fx.g,c=Math.cos(a),s=Math.sin(a);for(let i=0;i<34*k;i++){const v=3+R()*8,j=R()*.03;g.bit(x+c*v*j,y+pn()*.05,z-s*v*j,c*v-s*R()*2+pn()*.8,R()*3-.4,-s*v-c*R()*2+pn()*.8,.2+R()*R()*.8,.0026+R()*.002,1,1.35)}for(let i=0;i<5*k;i++)g.bit(x,y,z,c*R()*3+pn(),R()*1.5,-s*R()*3+pn(),.5+R()*.5,.006,2,1);
  if(k<.5)return;const X=this.fx,t=this.clock;X.spark=Math.max(X.spark,.55*k);stage.hitAt.position.set(x-s*.35,y+.15,z-c*.35);if(t-(this.rang??-9)>.09){this.rang=t;this.jolt(c,-s,4*k);this.snd.cue('crowopen',{at:[x,z],g:.55*k,r:1.55,off:.10,vary:.12});this.note('scrape')}}
 // through the brazier: coals fly the way of the steel
 spill(q,a){const g=this.fx.g,c=Math.cos(a),s=Math.sin(a);for(let i=0;i<200;i++){const v=1.5+R()*6;g.bit(q.x+pn()*.3,q.y+q.h+R()*.25,q.z+pn()*.3,c*v+pn()*1.2,.8+R()*3.6,-s*v+pn()*1.2,.7+R()*1.6,.004+R()*.005,1,1.4)}for(let i=0;i<46;i++){const d=.6+R()*2.2,x=q.x+c*d+pn()*.6,z=q.z-s*d+pn()*.6,y=this.fx.y(x,z);if(y!==null)g.bit(x,y+.03,z,0,0,0,2+R()*4,.011+R()*.015,3,.35)}}
 showSpin(){const f=this.f,b=this.body;this.met=new Set();this.wind(.42,8.5);b.scare();const c=b.crows.find(c=>c.c);if(c)this.snd.cue('wings',{at:[c.p.x,c.p.z],w:.06,far:10,vary:.08});if(R()<.55)this.caw(.1+R()*.4);const P=this.fx.parts.crows;for(const q of P?.b||[])if(q.mode==='fly'&&Math.hypot(q.p.x-f.x,q.p.z-f.z)<12){q.t=0;q.v.y+=2}}
 // the turn is over and he does not come out: he hangs there on his stake
 showStuck(){const X=this.fx;X.cam.fv-=9*this.near();this.splash(9,true);this.chaff(26,1.5,0,0,.35,2.2);X.cam.shake=Math.max(X.cam.shake,.4*this.near())}
 showTug(i){const g=this.fx.g,f=this.f;this.splash(6+i*4,true);this.chaff(10+i*8,1.6,0,0,.3,1.5);this.jolt(0,1,3);for(let k=0;k<22;k++){const a=R()*TAU;g.bit(f.x+Math.sin(a)*.1,f.y+.05,f.z+Math.cos(a)*.1,Math.sin(a)*(1+R()*3),1+R()*2.4,Math.cos(a)*(1+R()*3),.25+R()*.4,.0028,1,1.1)}}
 showLeap(){const f=this.f;this.splash(14);this.chaff(14,1.2,0,0,.3);this.wind(.22,5);const [x,z]=f.goal;this.spot={x,z,y:this.fx.y(x,z,f.y)}}
 // a tuft of straw falls where he will come down, and a ring draws in to the line within which he lands on you
 fallstraw(dt,q){const s=this.spot,g=this.fx.g;if(!s)return;this.fx.tell({x:s.x,y:s.y,z:s.z,R:W.landRadius*mix(1.9,1,ss(0,.85,q)),p:.45+.55*q});for(let n=this.some('straw',dt*(q<.35?330:120));n--;){const a=R()*TAU,r=W.landRadius*Math.sqrt(R());g.bit(s.x+Math.sin(a)*r,s.y+1.1+R()*1.3,s.z+Math.cos(a)*r,pn()*.3,-1.6-R()*1.4,pn()*.3,1+R()*1.4,.009+R()*.006,4,1.35)}}
 showLand(){const X=this.fx,f=this.f,g=X.g;this.spot=null;this.splash(20,true);this.chaff(18,.9,0,0,.4,1.8);X.cam.shake=Math.max(X.cam.shake,.75*this.near());X.cam.fv-=7*this.near();this.wind(.36,7);for(let i=0;i<26;i++){const a=R()*TAU,v=1.4+R()*2.2;g.puff(f.x+Math.sin(a)*.3,f.y+.08,f.z+Math.cos(a)*.3,Math.sin(a)*v,.25+R()*.5,Math.cos(a)*v,.5+R()*.6,.15+R()*.2,.36)}}
 showFury(){this.chaff(40,1.6,0,0,.35,3);const f=this.f,g=this.fx.g;for(let i=0;i<60;i++){const a=R()*TAU,v=1+R()*3;g.bit(f.x,f.y+2.3,f.z,Math.sin(a)*v,1+R()*3,Math.cos(a)*v,.5+R()*.9,.0028,1,1.2)}this.caw()}
 // steel into straw, sacking and an old pole
 cut(p,o,crit,D){const f=this.f,X=this.fx,g=X.g,l=Math.hypot(...o)||1,x=o[0]/l,z=o[1]/l,soft=f.state==='stuck';void D;X.spark=crit?1.2:.7;stage.hitAt.position.set(p.x+(this.pos.x-p.x)*.35,p.y+.3,p.z+(this.pos.z-p.z)*.35);
  for(let i=0;i<(crit?70:soft?54:36);i++){const v=.8+R()*4.6;g.bit(p.x+pn()*.14,p.y+pn()*.22,p.z+pn()*.14,x*v+pn()*1.4,.4+R()*3,z*v+pn()*1.4,.7+R()*1.2,.008+R()*.006,4,1.2)}for(let i=0;i<(crit?30:16);i++)g.bit(p.x+pn()*.1,p.y+pn()*.15,p.z+pn()*.1,x*(1+R()*3.4)+pn()*1.3,.6+R()*2.4,z*(1+R()*3.4)+pn()*1.3,.5+R()*.6,.007+R()*.009,2,1);for(let i=0;i<(crit?34:14);i++){const v=2+R()*7;g.bit(p.x,p.y,p.z,x*v*.8+pn()*1.6,R()*3.4,z*v*.8+pn()*1.6,.2+R()*.5,.0026,1,crit?1.2:.8)}for(let i=0;i<8;i++)g.puff(p.x+pn()*.1,p.y+pn()*.15,p.z+pn()*.1,x*(.8+R()*1.6)+pn()*.4,.2+R()*.5,z*(.8+R()*1.6)+pn()*.4,.5+R()*.5,.10+R()*.12,.26);
  X.cam.shake=Math.max(X.cam.shake,crit?.62:soft?.48:.34);X.cam.fv-=crit?16:soft?12:8;this.snd.cue('wheel/oak',{w:.08,far:14,g:1,r:this.F.sw.dir>0?1:.95});if(crit)this.snd.play('crit',{at:[f.x,f.z],w:.12,far:14})}
 showKill(x,z){const X=this.fx,f=this.f;X.cam.shake=1.1;X.cam.fv-=24;X.spark=1.5;this.fx.tell(null);this.spot=null;this.chaff(90,1.5,x*3.4,z*3.4,.35,4);this.wind(.7,12);X.band(null);for(let i=0;i<40;i++)X.g.bit(f.x+pn()*.2,f.y+.8+R()*1.4,f.z+pn()*.2,x*(1+R()*5)+pn()*2,R()*4,z*(1+R()*5)+pn()*2,.6+R()*.9,.009+R()*.01,2,1);this.caw(.3)}
 showFall(k){const T=this.body.fly?.p;if(!T)return;const g=this.fx.g,y=this.fx.y(T.x,T.z,this.f.y);this.fx.cam.shake=Math.max(this.fx.cam.shake,.8*k*this.near());for(let i=0;i<40*k;i++){const a=R()*TAU,v=.8+R()*2.4;g.puff(T.x+pn()*.8,y+.1,T.z+pn()*.8,Math.sin(a)*v,.25+R()*.6,Math.cos(a)*v,.6+R()*.8,.16+R()*.22,.36)}for(let i=0;i<70*k;i++){const a=R()*TAU,v=.6+R()*2.6;g.bit(T.x+pn()*.8,y+.1+R()*.3,T.z+pn()*.8,Math.sin(a)*v,.8+R()*2.4,Math.cos(a)*v,.7+R()*1.1,i&1?.0045:.010,i&1?0:4,1.1)}for(let i=0;i<8*k;i++)this.world.trail?.press(T.x+pn()*.8,T.z+pn()*.8,.3,.6);this.wind(.35*k,7)}
 // the fire of his eyes has found the straw
 showCatch(){const X=this.fx,p=this.body.at,g=X.g;X.spark=.9;stage.hitAt.position.set(p.x,p.y+.4,p.z);for(let i=0;i<70;i++){const a=R()*TAU,v=.4+R()*2;g.bit(p.x+pn()*.7,p.y+R()*.2,p.z+pn()*.7,Math.sin(a)*v,1+R()*3.4,Math.cos(a)*v,.6+R()*1.1,.003,1,1.2)}}
 // flame and smoke where his own numbers say that he burns. The six big flames are his (scythecrow-gl.js)
 blaze(dt){const B=this.body.burning,g=this.fx.g,P=B.points;if(!(B.heat>.02))return;const at=()=>{for(let i=0;i<5;i++){const q=P[R()*P.length|0];if(q.k>R()*.9)return q}return null};
  for(let n=this.some('smoke',dt*30*B.heat);n--;){const q=at();if(q)g.puff(q.x+pn()*.2,q.y+.55+R()*.5,q.z+pn()*.2,pn()*.3,1.1+R()*1.2,pn()*.3,1.3+R()*1.3,.26+R()*.34,.30*Math.min(1,q.k*1.6),1)}
  for(let n=this.some('ember',dt*150*B.heat);n--;){const q=at();if(q)g.bit(q.x+pn()*.18,q.y+R()*.4,q.z+pn()*.18,pn()*.9,1.4+R()*3,pn()*.9,.6+R()*1.4,.0026+R()*.002,1,1.1)}
  if(this.f.under)return;for(let n=this.some('ash',dt*34*B.heat);n--;){const q=at(),y=q&&this.fx.y(q.x,q.z);if(q&&y!==null)g.bit(q.x+pn()*.35,y+.025,q.z+pn()*.35,0,0,0,1.6+R()*3.4,.009+R()*.012,3,.4)}
  for(let n=this.some('melt',dt*24*B.heat);n--;){const q=at();if(q)this.world.trail?.press(q.x+pn()*.2,q.z+pn()*.2,.26+R()*.16,.35)}}
 show(raw,dt){if(this.iced)return;const f=this.f,b=this.body,S=f.state,g=this.fx.g;if(dt<=0)return;if(f.dead){this.blaze(dt);const T=b.fly;if(T&&!T.rest&&!f.under)for(let n=this.some('straw',dt*70);n--;)g.bit(T.p.x+pn()*.5,T.p.y+pn()*.6,T.p.z+pn()*.5,T.v.x*.35+pn(),T.v.y*.2+pn(),T.v.z*.35+pn(),.8+R()*1.1,.009,4,1.1);return}
  if(S!=='leap')this.fx.tell(null);this.fx.band(S==='drill'?{x:f.x,y:f.y,z:f.z,r:W.safe,R:W.edge,p:cl(f.st/(f.lie?f.len/W.feintAt:f.len))}:S==='spin'?{x:f.x,y:f.y,z:f.z,r:W.safe,R:W.edge,p:1}:null);if(S==='drill')this.bore(dt,cl(f.st/(f.lie?f.len/W.feintAt:f.len)));else if(S==='leap')this.fallstraw(dt,cl(f.st/f.len));
  // stuck he hauls and rattles the whole time, and the straw runs out of him
  else if(S==='stuck'){const k=1-ss(1.2,1.5,f.st);b.jar=Math.max(b.jar,.55*k);b.leanV+=(46+105*Math.sin(f.st*8.6))*dt*k;/* bent over his own stake, he throws himself back and forth */const n=this.some('leak',dt*46*k);if(n)this.chaff(n,1.25,0,0,.28,.6);if(R()<dt*16)this.splash(2,true)}
  else if(S==='wake'&&f.st<.75){const n=this.some('leak',dt*30);if(n)this.chaff(n,1.4,0,0,.25,.6)}}
 bulk(){const f=this.f,b=this.body;return{parts:[{x:f.x,y:f.y+b.air,z:f.z,r:.46,h:2.5-b.sink}],alive:!f.dead,see:.92}}
 lamps(){const f=this.f,b=this.body,l=this.lb,X=this.fx,L=look.crow,n=X.now,h=b.burning.heat,flick=.80+.13*Math.sin(n*7.3)*Math.sin(n*3.1)+.09*Math.sin(n*17.7+Math.sin(n*5))+.06*Math.sin(n*31),eye=f.dead?b.eye*(1-cl(h*4)):b.eye;for(let i=0;i<3;i++)l.color[i]=mix(L.eyes.color[i],L.burn.color[i],cl(h*2));l.up=eye*flick*L.eyes.full+h*(flick+.12)*L.burn.full;const on=l.up>.02&&f.y>-34&&b.at.y>-34;if(this.slot===undefined||l.slot>=0)this.slot=l.slot;l.slot=on?this.slot:-1;
  // stuck, he stands out against the night more than ever: that is the opening
  return[l]}
}

/* ---- planted in the burning field (WebGPU page only): he never leaves his stake and never begins. A stroke of a weapon into him is answered by one turn (field-crows.js: Planted, the same as the five round the serpent), and then he stands still. He has his 820, and the last stroke throws him as before ---- */
class Rooted extends Hopper{
 constructor(F){super(F);const [x,z,face]=HOME,b=this.body,g=b.ground;this.stake=new Planted(F,b,{x,z,face,id:'enemy'},{struck:()=>this.go('spin'),still:()=>this.go('stand')});b.ground=g}
 reset(){const [x,z,face]=HOME;this.F.f={x,z,y:this.arena.y(x,z)??0,face,hp:W.hp,state:'sleep',st:0,len:9,dead:false,r:.42,gone:0,cool:0};this.stake?.reset()}
 get fury(){return false}open(){return false}shove(){}
 mid(){return 1.35}
 // struck from close by or far off, by whatever: the harm is his to bear, and what follows from it the stake's
 target(){return{...super.target(),made:'wood',planted:true,who:this}}
 suffer(b){const f=this.f;if(f.dead)return;f.hp-=b.dmg;this.note('bite',{dmg:b.dmg,soft:false});if(this.iced){if(f.hp>0){this.woke=true;this.snd.cue('crowhit');return this.cut(new THREE.Vector3(b.p[0],this.F.pos.y+this.mid(),b.p[2]),b.way,b.crit,b.strike.dir)}this.iced=false}if(f.state==='sleep')this.meet();if(f.hp<=0){this.cut(new THREE.Vector3(b.p[0],this.F.pos.y+this.mid(),b.p[2]),b.way,b.crit,b.strike.dir);this.stake.free();this.stake.t=null;return this.kill()}this.stake.struck(b)}
 heard(e){if(this.f?.dead)super.heard(e)/* standing, the stake tells of itself */}
 wake(){this.meet()}
 meet(){this.go('stand');if(!this.told.met){this.told.met=1;this.hud.caption('Scythecrow','Strike him and the whole stake turns once. Roll the moment your blow lands.',6)}}
 afire(dmg){const f=this.f;if(f.dead||f.state==='sleep')return;f.hp=Math.max(1,f.hp-dmg)}
 parried(){this.stake.parried()}
 // a blow in the ice sets nothing going, and a turn it stopped is over (field-crows.js: ends)
 thaws(id){this.melts(id);if(this.stake.t!==null){this.stake.ends();this.go('stand')}else if(this.woke&&this.f.state==='sleep')this.meet()}
 // a fight one leaves starts over: he is whole again when the hero has gone or fallen
 step(dt){if(this.iced)return this.icy(dt);const f=this.f,p=this.pos;f.st+=dt;if(f.dead)return this.drift(dt);if(f.state!=='sleep'&&!this.stake.turning&&(this.F.fallen||Math.hypot(p.x-f.x,p.z-f.z)>W.lose)){this.note('home');this.reset();return}this.stake.step(dt)}
 show(raw,dt){if(this.f.dead)super.show(raw,dt)}
 bulk(){return{...super.bulk(),see:undefined}}
 lamps(){const l=this.lb,X=this.fx,L=look.crow,b=this.body,h=b.burning.heat,n=X.now;l.color.splice(0,3,...L.burn.color);l.up=h*(.92+.13*Math.sin(n*7.3)*Math.sin(n*3.1)+.09*Math.sin(n*17.7))*L.burn.full;if(this.slot===undefined||l.slot>=0)this.slot=l.slot;l.slot=l.up>.02?this.slot:-1;return[l]}
}
export const Mind=function(F){return rooted?new Rooted(F):new Hopper(F)};

/* ---- his sounds: straw, old wood, wet stone, dragged steel, wings. The takes, their loudness and pitch are what the painted game plays ---- */
export class Sound extends FightSound{
 constructor(ear){super(ear,{dir:'',list:{...Object.fromEntries(Object.entries({crowhop:4,crowdrill:2,crowopen:2,crowreap:3,crowhit:8,crowtug:2,crowfree:1,crowfold:1,crowfall:1,wings:4}).map(([k,n])=>['crow/'+k,n])),'wheel/oak':3/* steel into wood: the painted game's sound for every wooden foe */}})}
 cue(n,o={}){const f=window.FIGHT?.f;return this.play(n.includes('/')?n:'crow/'+n,{at:f?[f.x,f.z]:null,w:.10,far:11,...o})}
}
