// The Bottled Hand: everything of the fight that is its alone. Its rules and every timing are the painted game's (origin/feature/enemies-polish: game/js/hand.js). A giant's severed hand that runs on its fingers, with an eye in a bottle where the arm should be. It hunts by sight.
// Five nails tap, one after the other, while the eye follows you. Then the eye snaps shut, and .48 s later the hand comes down at the last place it saw you. Whoever is still within a metre of it is held, squeezed and thrown. If nobody is, its nails are stuck in the stone for 1.1 s, and every blow counts half as much again. Below half its health it taps faster, and leaps a second time before it is stuck.
// What tells you is never the hand alone. Its light lies on the stone where it will come down (fx.eye): green while it looks, one claw more with every tap, and when the eye shuts all the green in the place goes out at once and that spot is burned in. Each tap is a crack, a jump of snow, a ring of light that runs to you.
// New here is only what the place asks for: the crevasse. It throws you the way it leapt, never aims for the edge, and never turns toward it; but it does not mind it either: with your back to the drop you go over. Itself it cannot leap off: you stood where it lands, so there is stone; at the brink its nails close over the lip. Only the killing stroke can send it down.
// The crevasse hides nobody: over it the eye sees you, but it leaps only as far as there is stone. Behind posts, fire and rock it does not see you and remembers where you were.
// Mind: rules, and what the place does about them, all through fight-fx.js with plain numbers. cast: its body (Greta's bottledhand.js, unchanged). Sound: its own recordings. The interface is fight-foe.js. No shader and nothing of WebGL in here.
import * as THREE from 'three';
import {Foe} from './fight-foe.js';import {stage} from './fight-cast.js';import {FightSound} from './fight-snd.js';import {prime} from './fight-fx.js';import {createBottledHand,CLIPS} from './bottledhand.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2,R=Math.random,pn=()=>R()*2-1,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),mix=(a,b,k)=>a+(b-a)*k;
// the painted game's numbers, metres and seconds. warn: five taps, quick: the second time in its rage, bolt: how much shorter below half health. shut + fly: from the closed eye to the landing. grab: how close to the landing it still has you
export const HAND={hp:520,bite:10,crush:16,big:1.35,see:9.5,lose:20,leash:17,run:6.6,wake:.75,warn:.9,quick:.5,bolt:.84,shut:.14,fly:.34,reach:6.8,grab:1,hold:.62,behind:.72,back:7,stuck:1.1,soft:1.5,cool:.8,coolFury:.45};
const W=HAND,HOME=[-6.7,-3.3,1.02]/* asleep on the landing before the shrine, facing the bridge: it opens its eye when you are half way over */,DEEP=15/* how things fall into the crevasse here */;
export const look={hand:{color:[.30,.62,.075],full:8.5,range:8.5}};

/* ---- its body and the light in the bottle ---- */
export async function cast({ctx,place}){if(place.home){Object.assign(HOME,place.home);stage.spots=place.spots;stage.closed=true}const h=stage.enemy=await createBottledHand({assets:ctx.assets});stage.real.enemy=true;stage.size=1;clutch(h);const l=look.hand;return[{...h.lamp,color:[...l.color],power:1e-3,full:1,range:l.range,radius:.16,shadow:true,near:.05,each:1,air:true,fight:'foe'}]}
export const enter=w=>{const h=stage.enemy;h.enter(w);prime(w,h.root);/* the light burns inside the glass and is not shut in by it */for(const m of [h.shade,h.eye,h.crack])if(m&&h.live)m.userData.lamp=h.live.i;if(h.crack)h.crack.userData.soon=true/* world.js: shaders */};
// where there is no stone under a nail it takes hold of the edge instead of standing in the air
const clutch=h=>{const want=h.want.bind(h);h.stone=null;h.want=(i,out,...a)=>{want(i,out,...a);const A=h.stone,P=h.root.position;if(!A||A.y(out.x,out.z)!==null||A.top(out.x,out.z)>P.y-.4)return out;const X=out.x,Z=out.z;for(let k=.95;k>.2;k-=.05){const x=P.x+(X-P.x)*k,z=P.z+(Z-P.z)*k,y=A.y(x,z);if(y===null)continue;out.set(x+(X-P.x)*.03,y-.05,z+(Z-P.z)*.03);break}return out}};

export class Mind extends Foe{
 constructor(F){super(F);this.max=W.hp;this.words.dead[0]='It closes over you';this.words.over=['It will not look at you again','Press R to fight it again'];const b=this.body;for(const k in CLIPS)this.E[k]=k;b.stone=this.arena;b.ground=(x,z)=>this.floor(x,z);b.push=(p,r)=>this.off(p,r);this.at=V();b.onEvent(e=>this.heard(e))}
 reset(){const [x,z,face]=HOME,b=this.body;this.F.f={x,z,y:this.arena.y(x,z)??0,face,hp:W.hp,state:'sleep',st:0,len:9e9,dead:false,r:.60,vx:0,vz:0,cool:0,hug:0,restT:0,burstT:0,goal:null,side:R()<.5?-1:1,seen:[x,z],aimed:null,from:null,held:null,quick:false,twice:false,touched:false,gone:0,over:false};b.over=0;b.reset();b.setCracks(0);b.setGlow(1);b.lampOn.position.set(0,0,0);b.root.position.set(x,this.f.y,z);b.root.rotation.set(0,face,0);this.act('sleep');b.high=.62;b.fresh=true;this.lum=0;this.beat=0;this.wetAt=null}
 /* what it throws up is the snow of the ravine, or under a roof the dry dust of the stone: never snow in a room */get dust(){return this.world.own?.3:0}
 get fury(){return this.f.hp<W.hp*.5}
 // on another height than it, or fallen: there it cannot reach him
 low(){return Math.abs(this.pos.y-this.f.y)>=1.3||!!this.F.fallen}
 near(){const f=this.f,p=this.pos;return cl(1-Math.hypot(p.x-f.x,p.z-f.z)/18)**1.4}
 jolt(x,z,px){const l=Math.hypot(x,z)||1;this.fx.jolt(x/l,z/l,px*this.near())}
 mid(){return this.f.state==='stuck'||this.f.state==='seized'?1.05:.95}open(){return false/* the painted dice know no weak moment of its. Stuck, it takes half as much again */}
 // leaning on it moves it while it stands loose. Its nails in the stone hold
 shove(x,z){const f=this.f;if(f.state==='creep'||f.state==='tap'){f.x-=x;f.z-=z}}
 out(x,z,q=this.f){const s=Math.sin(q.face),c=Math.cos(q.face);return[q.x+x*c+z*s,q.z-x*s+z*c]}

 /* ---- ground, sight, and where it can come down ---- */
 // what lies under a point. Alive: the stone it stands on. Killed over the edge: whatever there is, however deep
 floor(x,z){const A=this.arena,y=A.y(x,z);if(y!==null)return y;const t=A.top(x,z);if(this.f?.over)return t<-90||t>this.f.y0-3?-60:t/* a cornice under the lip does not catch it */;return this.f&&Math.abs(t-this.f.y)<.6?t:null}
 // room for the palm
 room(x,z,r=.55){const A=this.arena,h=A.y(x,z);if(h===null||Math.abs(h-this.f.y)>=1.3)return false;const p={x,z};A.keep(p,r);return Math.hypot(p.x-x,p.z-z)<.05}
 // a free way over stone. Not asked of the last half metre at either end: whoever stands close to a brink or a post must not be out of its reach for that
 way(ax,az,bx,bz){const l=Math.hypot(bx-ax,bz-az),n=Math.ceil(l/.2),A=this.arena;for(let i=1;i<=n;i++){const s=i/n*l,x=ax+(bx-ax)*i/n,z=az+(bz-az)*i/n;if(s<.6||s>l-.6?A.y(x,z)===null:!A.on(x,z,.14))return false}return true}
 // does the eye see him? Posts, fire and rock hide him, the crevasse does not
 sees(){const f=this.f,p=this.pos,A=this.arena,l=Math.hypot(p.x-f.x,p.z-f.z),n=Math.ceil(l/.15);for(let i=1;i<n;i++){const s=i/n*l;if(s<.7||s>l-.35)continue;const x=f.x+(p.x-f.x)*i/n,z=f.z+(p.z-f.z)*i/n;for(const q of A.sol)if(Math.hypot(x-q[0],z-q[1])<q[2]&&Math.abs((A.y(x,z)??f.y)-f.y)<1)return false;if(A.top(x,z)>f.y+1.5)return false}return true}
 // what it saw, unless something is in the way
 landing(){const f=this.f,[x,z]=f.seen,dx=x-f.x,dz=z-f.z,l=Math.hypot(dx,dz)||1;for(let q=Math.min(l,W.reach+1);q>.4;q-=.3){const X=f.x+dx/l*q,Z=f.z+dz/l*q;if(this.room(X,Z,.4)&&this.way(f.x,f.z,X,Z))return[X,Z]}return[f.x,f.z]}

 /* ---- being hit ---- */
 hurt(dmg,x,z){const f=this.f,b=this.body;if(f.dead)return;const was=this.fury,soft=f.state==='stuck'||f.state==='seized',crack=cl(1-f.hp/W.hp)*.9;if(soft)dmg*=W.soft;f.hp-=dmg;this.note('bite',{dmg,soft});if(this.iced){if(f.hp>0){this.woke=true;b.setCracks(cl(1-f.hp/W.hp)*.9);this.snd.cue('hit');return}this.iced=false}b.flinch(x,z,1,cl(Math.hypot(x,z)||.6,.5,3));/* fight-foe.js sends the weight of the blow as the length of its way */const now=cl(1-f.hp/W.hp)*.9;b.setCracks(now);this.snd.cue('hit');this.snd.cue('clink',{g:.55+now*.7});if(now-crack>.04)this.shards(5,.5,x,z);if(f.hp<=0)return this.kill(x,z);if(f.state==='sleep')this.wake();
  if(!was&&this.fury)this.enrage()}
 enrage(){const f=this.f,b=this.body;this.note('fury');this.beat=1.6;this.wind(.35,9);/* its taps grow quicker at once, in the middle of them too */if(f.state==='tap'){const T=f.len*W.bolt;b.speed=Math.max(.05,W.warn-b.t)/Math.max(.02,T-f.st);f.len=T}}
 wake(){this.to('wake');this.snd.cue('slosh',{g:.9});this.wind(.25,8);if(!this.told.met){this.told.met=1;this.hud.caption('The Bottled Hand','It leaps at the last place it saw you. Five taps, then the eye shuts: move then, not before. When it misses, its nails are stuck. Break the bottle.',6.5)}}
 // the killing stroke throws it the way it was going. The painted field has room for fifteen metres of that; here it is a man's length, and it looks for stone to lie on, or the broken bottle would always be lost to the crevasse. At the brink, where there is none that way, over it goes
 kill(x,z){const f=this.f,F=this.F,b=this.body,A=this.arena,D=F.sw.dir,a=Math.atan2(f.x-this.pos.x,f.z-this.pos.z),u=Math.sin(a)*.22+Math.cos(a)*D,w=Math.cos(a)*.22-Math.sin(a)*D,a0=Math.atan2(u,w);void x;void z;let best=null;
  for(const by of [0,.3,-.3,.6,-.6,.9,-.9,1.2,-1.2]){const s=Math.sin(a0+by),c=Math.cos(a0+by);let v=0,air=0,wall=0;for(const q of [.5,1,1.5,2,2.5]){const X=f.x+s*q,Z=f.z+c*q;if(A.on(X,Z,.2)&&Math.abs(A.y(X,Z)-f.y)<.7)v++;else if(A.air(X,Z,f.y))air++;else if(A.top(X,Z)>f.y+.6||!A.on(X,Z,.05)&&A.y(X,Z)!==null)wall++}const out=air>0&&!wall&&A.air(f.x+s*2.5,f.z+c*2.5,f.y),o=v>=4&&!wall?3:out?1.7:v/5;if(!best||o-Math.abs(by)*.5>best.o)best={o:o-Math.abs(by)*.5,a:a0+by,over:o===1.7}}
  f.dead=true;f.hp=0;f.over=best.over;f.y0=f.y;F.stop=.16;F.over=1e-3;this.jolt(Math.sin(f.face),Math.cos(f.face),14);this.note('kill',{over:f.over});this.F.go('die');this.act('die',{dir:{x:Math.sin(best.a),z:Math.cos(best.a)},force:f.over?this.far(best.a):3.2});this.shards(10,.8,Math.sin(best.a),Math.cos(best.a));this.fx.eye(null);this.fx.mark(null);this.fx.cam.shake=1;this.fx.cam.fv-=18;this.beat=1.8;if(this.hud.left<9)this.hud.left=.01}

 // how hard it must be thrown to be clear of the lip: it is in the air for a third of a second
 far(a){const f=this.f,s=Math.sin(a),c=Math.cos(a);let l=.4;while(l<2.5&&!this.arena.air(f.x+s*l,f.z+c*l,f.y))l+=.1;return cl((l+.95)/.27,6,14)}

 /* ---- seized by the hands out of the ground (js/relic-hand.js says what is asked here) ---- */
 // they take it by the bottle
 grips(){const f=this.f;if(f.dead)return[];const p=this.body.sockets.bottle.getWorldPosition(this.gp??=V());return[{id:'enemy',name:'bottle',x:p.x,y:p.y+.50,z:p.z,nx:0,ny:1,nz:0,r:.52,head:true}]}
 // in the air it cannot be had. Else it sits under the fingers and tears at its nails, as when it is stuck
 seized({to,k}){const f=this.f;if(f.dead||f.state==='leap'||f.state==='back')return false;/* whoever hangs in its fist falls out of it (grip) */if(f.state!=='seized'){this.fx.eye(null);this.to('seized','stagger');f.from=[f.x,f.z];this.note('seized')}f.to=to;f.k=k;f.loose=.12;return cl(.3+this.body.jar*.7)}

 /* ---- one moment ---- */
 // the next state, begun as far in as the last frame ran over
 to(s,clip=s,{len=9e9,rest=0,speed=1,...o}={}){const f=this.f;this.go(s);f.st=rest;f.len=len;this.act(clip,{speed,at:rest*speed,...o})}
 step(dt,raw){if(this.iced)return this.icy(dt,raw);const f=this.f,F=this.F,p=this.pos,b=this.body,A=this.arena;f.st+=dt;if(f.dead)return this.drift(dt);
  const S=f.state,dx=p.x-f.x,dz=p.z-f.z,d=Math.hypot(dx,dz),far=Math.hypot(HOME[0]-f.x,HOME[1]-f.z),to=Math.atan2(dx,dz),gone=!!F.fallen/* only then it goes home: here there is one road and one fight, and it follows you along all of it, wherever it has thrown you */,low=this.low();let go=[0,0],strike=false,look=gone?null:p;f.cool=Math.max(0,f.cool-dt);f.hug=!low&&d<1.7?f.hug+dt:Math.max(0,f.hug-dt*2);
  if(S==='sleep'){look=null;if(!low&&d<W.see)this.wake()}
  else if(S==='wake')f.face+=turn(to,f.face)*Math.min(1,dt*7);
  // it runs in bursts and stops dead between them, always a little to one side of you
  else if(S==='creep'){if(gone&&far<.35){this.note('home');this.reset();return}
   if(!low&&f.cool<=0&&d<W.reach&&(d>1.7||f.hug>.35)&&this.way(f.x,f.z,p.x,p.z)&&this.sees())strike=true;
   else{if(f.restT>0){f.restT-=dt;if(f.restT<=0)this.plan(gone,d,low)}else if(!f.goal)this.plan(gone,d,low);
    if(f.goal&&f.restT<=0){const gx=f.goal[0]-f.x,gz=f.goal[1]-f.z,l=Math.hypot(gx,gz);f.burstT-=dt;if(l<.25||f.burstT<0){f.goal=null;f.restT=gone||low?.05:.12+R()*.24;if(R()<.3)f.side=-f.side}else{const v=Math.min(W.run,l*9);go=[gx/l*v,gz/l*v]}}
    f.face+=turn(gone?Math.atan2(HOME[0]-f.x,HOME[1]-f.z):to,f.face)*Math.min(1,dt*7)}}
  // what the eye sees is where it will leap. Behind something it sees nothing, and remembers
  else if(S==='tap'){if(!low&&this.sees())f.seen=[p.x,p.z];else look=null;f.face+=turn(Math.atan2(f.seen[0]-f.x,f.seen[1]-f.z),f.face)*Math.min(1,dt*9)}
  else if(S==='leap'){const q=cl(f.st/W.fly);f.x=mix(f.from[0],f.aimed[0],q);f.z=mix(f.from[1],f.aimed[1],q)}
  // it has him: he hangs in its fist, and it stands behind him, on the side it came from
  else if(S==='grip'){const q=cl(f.st/.07);f.x=mix(f.from[0],f.held[0]-Math.sin(f.face)*W.behind,q);f.z=mix(f.from[1],f.held[1]-Math.cos(f.face)*W.behind,q)}
  /* a hand far greater than itself drags it over the stone and presses it down (seized) */else if(S==='seized'){f.loose-=dt;f.x=mix(f.from[0],f.to.x,f.k);f.z=mix(f.from[1],f.to.z,f.k);if(f.loose<0){this.to('creep','recover');f.cool=W.cool;f.goal=null;f.restT=0;f.twice=f.quick=false;f.vx=f.vz=0}else if(f.k>=1&&(b.name!=='stuck'||b.ended))this.act('stuck')}
  else if(S==='back'){const q=cl(f.st/f.len);f.x=mix(f.from[0],f.goal[0],q);f.z=mix(f.from[1],f.goal[1],q)}
  // it has a weight: its speed follows what it wants
  {const walks=S==='creep'||S==='wake',k=1-Math.exp(-dt*(walks?16:14));f.vx+=((walks?go[0]:0)-f.vx)*k;f.vz+=((walks?go[1]:0)-f.vz)*k;if(!['leap','grip','back'].includes(S)){const was={x:f.x,z:f.z},q={x:f.x+(walks?f.vx*dt:0),z:f.z+(walks?f.vz*dt:0)};if(S!=='sleep')A.keep(q,.55,was);const h=A.y(q.x,q.z);if(h!==null&&Math.abs(h-f.y)<.8){f.x=q.x;f.z=q.z}}}
  f.y+=((A.y(f.x,f.z)??f.y)-f.y)*(1-Math.exp(-dt*(S==='leap'||S==='grip'?24:16)));
  if(S==='creep'){const run=Math.hypot(f.vx,f.vz)>.5;if(b.name==='recover'?f.st>.25:true)if(run!==(b.name==='scuttle'))this.act(run?'scuttle':'idle')}
  if(look){this.at.set(p.x,p.y+1.1,p.z);b.lookAt(this.at)}else if(S==='tap'){this.at.set(f.seen[0],f.y+1.1,f.seen[1]);b.lookAt(this.at)}else b.lookAt(null);
  b.root.position.set(f.x,f.y,f.z);b.root.rotation.set(0,f.face,0);b.update(dt,{viewer:this.rig.cam});if(this.f!==f||f.dead||f.state!==S)return;
  const rest=f.st-f.len;
  if(S==='wake'){if(f.st>=W.wake){this.to('creep','idle');f.cool=.25}}
  else if(S==='creep'){if(strike)this.tapOut()}
  else if(S==='tap'){if(gone){this.to('creep','idle');f.cool=.4}else if(rest>=-1e-6){f.aimed=this.landing();this.to('shut','shut',{len:W.shut,rest:Math.max(0,rest),to:{x:f.aimed[0],y:f.y+.3,z:f.aimed[1]}});this.snd.cue('shut',{g:1.5});this.note('shuts',{d:+Math.hypot(p.x-f.aimed[0],p.z-f.aimed[1]).toFixed(2)})}}
  // shut. From here on it goes where you were
  else if(S==='shut'){if(rest>=-1e-6){f.from=[f.x,f.z];this.to('leap','leap',{len:W.fly,rest:Math.max(0,rest),to:{x:f.aimed[0],y:f.y,z:f.aimed[1]}});b.path=null;this.snd.cue('leap',{g:1.1});this.showLeap()}}
  else if(S==='leap'){if(rest>=-1e-6)this.land(Math.max(0,rest))}
  else if(S==='grip'){if(F.state!=='held')this.to('stuck','stuck',{len:W.stuck});else if(rest>=-1e-6)this.throwHim(Math.max(0,rest))}
  else if(S==='back'){if(rest>=-1e-6){this.to('creep','idle');f.restT=.25;f.goal=null;f.vx=f.vz=0}}
  else if(S==='stuck'&&rest>=-1e-6){this.to('creep','recover');f.cool=this.fury?W.coolFury:W.cool;f.twice=f.quick=false;f.goal=null;f.restT=0;this.snd.cue('tap',{g:1.92});this.snd.cue('step',{g:1.3});this.eachNail(q=>this.nailchips(q,5))}}
 // the next burst: to one side of you, or round whatever is in the way
 plan(gone,d,low){const f=this.f,p=this.pos,A=this.arena,path=(x,z)=>{const r=A.path(f.x,f.z,x,z);return r&&[r[0],r[1]]};f.burstT=.28+R()*.30;f.goal=null;if(gone){f.goal=this.way(f.x,f.z,HOME[0],HOME[1])?[HOME[0],HOME[1]]:path(HOME[0],HOME[1])||[HOME[0],HOME[1]];f.burstT=1.2;return}
  if(!this.way(f.x,f.z,p.x,p.z)||d>8||low){f.goal=path(p.x,p.z);if(f.goal)return}
  const a=Math.atan2(f.x-p.x,f.z-p.z);for(const [q,m] of [[.55,4.3],[.95,4.6],[-.6,4.4],[.3,5.4],[-1.1,4],[1.6,4.4],[0,3.4],[2.4,4.2]]){const e=a+f.side*(q+(R()-.5)*.3),l=m+(R()-.5)*.8,x=p.x+Math.sin(e)*l,z=p.z+Math.cos(e)*l;if(this.room(x,z)&&this.way(f.x,f.z,x,z)){f.goal=[x,z];return}}f.restT=.15}
 tapOut(quick=false,rest=0){const f=this.f,T=(quick?W.quick:W.warn)*(this.fury?W.bolt:1);f.quick=quick;f.goal=null;f.seen=[this.pos.x,this.pos.z];this.to('tap','taps',{len:T,rest,speed:W.warn/T});this.snd.cue('slosh',{g:.5})}
 // it comes down. Whoever is still there, and does not roll, is bitten and held
 land(rest){const f=this.f,F=this.F,p=this.pos,b=this.body,d=Math.hypot(p.x-f.x,p.z-f.z),low=this.low();f.x=f.aimed[0];f.z=f.aimed[1];this.note('lands',{d:+d.toFixed(2)});this.snd.cue('clamp',{g:1.2});this.snd.cue('slosh');this.fx.eye(null);this.showLand();
  const slip=F.state==='dodge'&&F.st<F.rule.ROLL.safe;if(!low&&d<W.grab&&!slip&&F.state!=='plunge'&&F.wound(Math.sin(f.face),Math.cos(f.face),{big:0,dmg:W.bite,again:f.touched})){f.touched=true;this.note('hit',{by:'bite',hp:F.hp});if(!F.fallen&&F.seize(b.sockets.grip)){f.held=[p.x,p.z];f.from=[f.x,f.z];f.yaw=F.face;this.to('grip','grab',{len:W.hold,rest});return}}
  else if(!low&&d<W.grab&&slip)this.note('through');
  if(this.fury&&!f.twice&&!F.fallen){f.twice=true;this.note('again');this.tapOut(true,rest)}else{this.to('stuck','stuck',{len:W.stuck,rest});this.showStuck()}}
 // the hero turned its bite aside: it is thrown back, and sits fast (land), in its rage too
 parried(sec){void sec;const f=this.f,b=this.body;f.twice=true;b.flinch(-Math.sin(f.face),-Math.cos(f.face),1.7);b.jar=1.4;b.pitchV-=4;this.snd.cue('clink',{g:1});this.shards(5,.5,-Math.sin(f.face),-Math.cos(f.face))}
 // where he hangs: over the place it caught him, his face to what holds him
 grip(dt){const f=this.f;if(this.iced||f.state!=='grip'||!f.held)return null;f.yaw+=turn(f.face+Math.PI,f.yaw)*Math.min(1,dt*18);const [x,z]=f.held;return{x,y:this.arena.y(x,z)??f.y,z,yaw:f.yaw}}
 // the way it leapt, a metre and a half, and it springs off him backwards, as far as there is stone behind it
 throwHim(rest){const f=this.f,F=this.F,s=Math.sin(f.face),c=Math.cos(f.face);F.wound(s,c,{big:W.big,dmg:W.crush,again:true});this.note('hit',{by:'throw',hp:F.hp});this.snd.cue('leap');const T=CLIPS.throw.duration;let L=0;while(L<W.back*T-.01){const l=Math.min(W.back*T,L+.15);if(!this.room(f.x-s*l,f.z-c*l))break;L=l}f.from=[f.x,f.z];f.goal=[f.x-s*L,f.z-c*L];this.to('back','throw',{len:T,rest});f.cool=W.cool+.5;this.showThrow(s,c)}


 /* ---- frozen (fight-foe.js). In the air it drops where it is; over a brink it springs back to where it leapt from. Whom it holds falls out of it (grip). Its nails stay stuck for as long as they would have been ---- */
 aloft(){return Math.max(0,this.body.lift||0)}
 ices(id){super.ices(id);this.mad=this.fury}
 thaws(id){super.thaws(id);const f=this.f,S=f.state,p={x:f.x,z:f.z};if(['tap','shut','leap','grip','back','seized'].includes(S)){f.held=f.goal=null;f.restT=0;f.twice=f.quick=false;f.vx=f.vz=0;f.cool=Math.max(f.cool,W.cool);if(f.from&&!this.room(p.x,p.z,.4)&&this.room(f.from[0],f.from[1],.4)){f.goal=f.from;f.from=[p.x,p.z];this.to('back','throw',{len:CLIPS.throw.duration})}else this.to('creep','recover')}else if(S==='sleep'&&this.woke)this.wake();if(!this.mad&&this.fury)this.enrage()}

 /* ---- killed ---- */
 // the thrown body and the eye keep to the stone, unless it goes over
 off(p,r){const A=this.arena,f=this.f;if(f.over){for(const s of A.sol){const dx=p.x-s[0],dz=p.z-s[1],d=Math.hypot(dx,dz)||.01,o=s[2]+r*.6-d;if(o>0&&this.body.fly?.p.y>-.5){p.x+=dx/d*o;p.z+=dz/d*o}}return}A.keep(p,Math.min(r,.5));/* and what flies further than that in one step comes back to where it last had stone under it: hand and eye, told apart by their size */const m=f.rest??={},k=r.toFixed(2),on=(x,z)=>{const y=A.y(x,z);return y!==null&&Math.abs(y-f.y)<1.5},l=m[k];if(!on(p.x,p.z)){if(l&&on(p.x,l[1]))p.z=l[1];else if(l&&on(l[0],p.z))p.x=l[0];else{[p.x,p.z]=l||[f.x,f.z]}}m[k]=[p.x,p.z]}
 drift(dt){const f=this.f,b=this.body,T=b.fly,h=Math.min(dt,.05);if(f.over&&f.gone>=1){return}
  if(f.over&&T){/* out over the crevasse it falls as things fall here, so that the eye can follow it down */const y=b.root.position.y+T.p.y;if(y<f.y0-.6&&!f.under){f.under=true;this.note('falls');this.wind(.5,8);this.fx.over({x:f.x,y:f.y0,z:f.z,clone(){return this}},[Math.sin(b.root.rotation.y+T.a)*2,Math.cos(b.root.rotation.y+T.a)*2],true)}if(f.under){T.v.y=Math.max(T.v.y+(32-DEEP)*h,-11);T.v.x*=1-1.6*h;T.v.z*=1-1.6*h}}
  /* touching the lip on its way, it slides on over it */if(f.over&&T?.land&&!f.under&&f.st<1.6){T.v.x=Math.sin(T.a)*3.4;T.v.z=Math.cos(T.a)*3.4;T.th=Math.min(T.th,2.9)}
  b.lookAt(null);b.update(dt,{viewer:this.rig.cam});const P=b.b.Palm.getWorldPosition(V());f.x=P.x;f.z=P.z;if(f.over)f.y=Math.min(f.y,P.y);if(this.f!==f)return;
  // it lies curled up for two seconds, then it crumbles away
  if(f.curled!==undefined)f.curled+=dt;if(f.under)f.sink=(f.sink||0)+dt;const g=Math.max(f.curled!==undefined&&!f.under?cl((f.curled-CLIPS.die.fade[0])/CLIPS.die.fade[1]):0,f.under?cl((f.sink-2.6)/.6):0);if(g>f.gone){f.gone=g;b.setGone(g);if(g>=1)this.note('gone',{y:+P.y.toFixed(0)})}}

 /* ---- what it tells of itself ---- */
 heard(e){const f=this.f;if(!f)return;const n=e.name,q=e.position,at=q?[q.x,q.z]:[f.x,f.z];
  if(n==='tap'){this.snd.cue('tap',{at,g:(.8+(e.n-1)*.14)*2.16,pick:(e.n-1)%5,vary:.01});this.note('tap',{n:e.n});this.showTap(e.n,q)}
  else if(n==='foot_down'){this.snd.cue('step',{at,g:e.strength});this.showFoot(q,e.strength)}
  else if(n==='stands_up'){this.snd.cue('tap',{g:1.76});this.splash(8);this.beat=.8}
  else if(n==='squeezes'){this.beat=1;this.jolt(Math.sin(f.face),Math.cos(f.face),3.5);this.fx.cam.shake=Math.max(this.fx.cam.shake,.42)}
  else if(n==='pulls'){this.snd.cue('pull');this.jolt(Math.sin(f.face),Math.cos(f.face),5)}
  else if(n==='tugs'){const i=e.t>.6?1:0;this.snd.cue('pull',{g:.75+i*.2,pick:i});this.snd.cue('slosh',{g:.7});this.beat=.7;this.eachNail(q=>this.nailchips(q,3));this.fx.cam.shake=Math.max(this.fx.cam.shake,.25*this.near())}
  else if(n==='lands'&&e.clip==='throw'){this.snd.cue('step',{g:.9});this.eachNail(q=>{this.nailchips(q,2);this.puffAt(q.x,q.z,.7)})}
  else if(n==='bottle_breaks')this.showSmash(q);
  else if(n==='body_lands'){this.snd.cue('clamp',{at});if(!f.under){this.fx.cam.shake=Math.max(this.fx.cam.shake,.6*this.near());for(let i=0;i<12;i++)this.puffAt(q.x+pn()*.4,q.z+pn()*.4,1)}}
  else if(n==='curls'){f.curled=0;if(!f.under)this.snd.cue('curl',{at})}}

 /* ---- the picture ---- */
 attach(X){this.lb=X.world.lamps.find(l=>l.fight==='foe');this.acc={steam:0,drop:0,mark:0,ash:0,air:0};this.lum=0;this.beat=0}
 clear(){for(const k in this.acc)this.acc[k]=0;this.wetAt=null}
 some(k,n){const a=this.acc;a[k]+=n;const m=a[k]|0;a[k]-=m;return m}
 wind(k,R0){const f=this.f;this.fx.booms.push({x:f.x,y:f.y,z:f.z,r:.2,k,R:R0})}
 eachNail(fn){for(const n of this.body.sockets.nails)fn(n.getWorldPosition(V()))}
 // splinters of stone and snow where a nail goes in
 nailchips(q,n){const g=this.fx.g,y=this.fx.y(q.x,q.z,q.y);for(let i=0;i<n;i++){g.bit(q.x+pn()*.04,y+.03,q.z+pn()*.04,pn()*1.7,1.2+R()*2.6,pn()*1.7,.3+R()*.35,.006+R()*.008,2,1);g.bit(q.x+pn()*.08,y+.03,q.z+pn()*.08,pn()*1.5,.9+R()*2.1,pn()*1.5,.35+R()*.4,.0038+R()*.003,this.dust?2:0,1.3)}}
 puffAt(x,z,k=1,vx=0,vz=0){const y=this.fx.y(x,z);if(y!==null)this.fx.g.puff(x,y+.07,z,vx+pn()*k,.25+R()*.6*k,vz+pn()*k,.32+R()*.34,.12+R()*.17,this.dust?.42:.34,this.dust)}
 splash(n){const f=this.f;for(let i=0;i<n;i++){const a=R()*TAU,x=f.x+Math.sin(a)*.6,z=f.z+Math.cos(a)*.6;this.puffAt(x,z,.6,Math.sin(a)*1.9,Math.cos(a)*1.9);const y=this.fx.y(x,z);if(y!==null)for(let k=0;k<5;k++)this.fx.g.bit(x,y+.04,z,Math.sin(a)*(1+R()*2.4),.8+R()*2.2,Math.cos(a)*(1+R()*2.4),.35+R()*.4,.004+R()*.003,k%4&&!this.dust?0:2,1.2)}}
 // the blow itself: everything that lay there is thrown outward in one moment, low over the stone, and is gone again in half a second
 slam(k){const f=this.f,g=this.fx.g,d=this.dust;for(let i=0;i<46*k;i++){const a=(i+R())/(46*k)*TAU,s=Math.sin(a),c=Math.cos(a),v=(3.4+R()*3.4)*k,x=f.x+s*(.45+R()*.25),z=f.z+c*(.45+R()*.25),y=this.fx.y(x,z);if(y===null)continue;g.puff(x,y+.06,z,s*v,.15+R()*.7,c*v,.30+R()*.28,.15+R()*.17,d?.95:.55,d);if(i%2)g.bit(x,y+.05,z,s*v*.8,1.4+R()*3,c*v*.8,.35+R()*.35,.010+R()*.014,2,1)}}
 // glass, and drops of what is behind it
 shards(n,v,x=0,z=0){const c=this.body.sockets.bottle.getWorldPosition(V()),g=this.fx.g,l=Math.hypot(x,z)||1;x/=l;z/=l;for(let i=0;i<n*3;i++){const a=R()*TAU;g.bit(c.x+Math.sin(a)*.38,c.y+pn()*.3,c.z+Math.cos(a)*.38,x*2.2+Math.sin(a)*v*2.6,1+R()*v*1.7,z*2.2+Math.cos(a)*v*2.6,.28+R()*.34,.005+R()*.009,0,2)}}
 // one nail comes down: stone cracks, the snow jumps, a ring of its light runs out to where it looks, and there the snow jumps as well
 showTap(n,q){const f=this.f,X=this.fx,g=X.g,k=n/5,y=X.y(q.x,q.z,f.y);this.beat=.75+.18*n;this.nailchips(q,5+n*2);for(let i=0;i<2;i++)this.puffAt(q.x,q.z,.8);for(let i=0;i<4+n;i++)g.bit(q.x,y+.02,q.z,pn()*3,1+R()*2.4,pn()*3,.12+R()*.16,.0022,1,.7);
  X.pulse(q.x,y,q.z,Math.min(7,Math.max(2.4,Math.hypot(f.seen[0]-q.x,f.seen[1]-q.z)+.6)),.36+.28*k);this.world.trail?.press(q.x,q.z,.17,.8);this.jolt(0,1,1.5+n*.8);X.cam.shake=Math.max(X.cam.shake,(.16+.07*n)*this.near());X.booms.push({x:f.x,y:f.y,z:f.z,r:.2,k:.07+.04*n,R:7});
  const [mx,mz]=this.landing(),d=this.dust;for(let i=0;i<14+n*5;i++){const a=R()*TAU,x=mx+Math.sin(a)*W.grab,z=mz+Math.cos(a)*W.grab,y=X.y(x,z);if(y===null)continue;g.bit(x,y+.02,z,pn()*.4,.8+R()*(.8+.35*n),pn()*.4,.22+R()*.25,.0036+R()*.002,d?2.4:0,1.5);/* bone dust shaken out of the joints where it will close */if(d&&i%4===0)g.puff(x,y+.05,z,(mx-x)*.5,.20+.07*n,(mz-z)*.5,.45+R()*.35,.07+R()*.08,.16+.05*n,.45)}}
 showFoot(q,k){if(R()<.4)this.nailchips(q,1);if(R()<k*1.2)this.puffAt(q.x,q.z,.5);this.world.trail?.press(q.x,q.z,.13,.7)}
 showLeap(){const f=this.f;this.splash(14);this.jolt(Math.sin(f.face),Math.cos(f.face),4);this.wind(.3,8)}
 // five nails and the weight behind them go into the stone
 showLand(){const f=this.f,X=this.fx,n=this.near();X.split(f.x,this.arena.y(f.x,f.z)??f.y,f.z);this.splash(10);this.slam(1);this.jolt(0,1,11);X.cam.shake=Math.max(X.cam.shake,.95*n);X.cam.fv-=11*n;this.wind(.55,11);this.beat=2.1;for(let i=0;i<5;i++){const a=i/5*TAU+f.face,x=f.x+Math.sin(a)*.62,z=f.z+Math.cos(a)*.62;this.nailchips(V(x,f.y,z),7);if(X.y(x,z)!==null)this.world.trail?.press(x,z,.26,.9)}this.world.trail?.press(f.x,f.z,.5,.55)}
 showStuck(){this.eachNail(q=>this.nailchips(q,4))}
 showThrow(s,c){const f=this.f,p=this.pos,X=this.fx;this.jolt(s,c,12);X.cam.shake=Math.max(X.cam.shake,.7);this.wind(.4,9);this.beat=1.2;for(let i=0;i<10;i++)this.puffAt(p.x+pn()*.3,p.z+pn()*.3,.7,s*3,c*3);void f}
 // the bottle: glass everywhere, and what was in it runs out over the stone and boils the snow away
 showSmash(q){const f=this.f,X=this.fx,g=X.g,n=this.near();this.snd.cue('smash',{at:[q.x,q.z],g:1.35,w:.15,far:14,vary:.01});this.snd.cue('slosh',{at:[q.x,q.z],g:1.3});this.beat=2.6;X.cam.shake=Math.max(X.cam.shake,.9*n);X.cam.fv-=14*n;this.shards(60,1.5);this.note('smash',{y:+q.y.toFixed(1)});if(f.over){this.body.wet.visible=false;/* out over the drop: all of it rains down into the dark, and nothing is left on the stone */for(let i=0;i<150;i++){const a=R()*TAU,v=R()*3.4;g.bit(q.x+pn()*.2,q.y+pn()*.2,q.z+pn()*.2,Math.sin(a)*v,R()*4,Math.cos(a)*v,1.2+R()*1.6,.007+R()*.011,0,2)}return}
  this.wetAt={x:q.x,z:q.z,y:X.y(q.x,q.z,f.y),t:0};this.wind(.5,10);this.slam(.8);for(let i=0;i<70;i++){const a=R()*TAU,v=1.5+R()*5;g.bit(q.x+pn()*.2,q.y+pn()*.15,q.z+pn()*.2,Math.sin(a)*v,.4+R()*2.2,Math.cos(a)*v,.25+R()*.4,.007+R()*.009,0,1.7)}}
 // what the spilled fluid does: it eats its way outward through the snow and steams, and its light dies with it
 spill(dt){const w=this.wetAt,X=this.fx;if(!w)return;w.t+=dt;if(w.t>4.2)return;const r=1.15*(1-Math.exp(-w.t*3.2)),k=Math.exp(-w.t*.75)*(1-ss(2.4,4.2,w.t));for(let n=this.some('mark',dt*(w.t<1.2?60:6));n--;){const a=R()*TAU,l=r*Math.sqrt(R());if(X.y(w.x+Math.sin(a)*l,w.z+Math.cos(a)*l)!==null)this.world.trail?.press(w.x+Math.sin(a)*l,w.z+Math.cos(a)*l,.22,.8)}
  for(let n=this.some('steam',dt*30*k);n--;){const a=R()*TAU,l=r*(.25+.8*Math.sqrt(R())),x=w.x+Math.sin(a)*l,z=w.z+Math.cos(a)*l,y=X.y(x,z);if(y!==null)X.g.puff(x,y+.08,z,pn()*.25,1.1+R()*1.5,pn()*.25,.7+R()*.7,.13+R()*.24,.08)}for(let n=this.some('drop',dt*40*k);n--;){const a=R()*TAU,l=r*Math.sqrt(R()),x=w.x+Math.sin(a)*l,z=w.z+Math.cos(a)*l,y=X.y(x,z);if(y!==null)X.g.bit(x,y+.03,z,pn()*.4,.7+R()*1.5,pn()*.4,.3+R()*.3,.004+R()*.003,0,1.6)}}
 show(raw,dt){if(this.iced)return;const f=this.f,b=this.body,S=f.state,X=this.fx;this.beat*=Math.exp(-(raw||0)*9);this.hud.burn(f.dead?0:S==='stuck'?1-ss(W.stuck-.18,W.stuck,f.st):0);
  if(f.dead||!['tap','shut','leap'].includes(S))X.eye(null);else{const [x,z]=S==='tap'?this.landing():f.aimed;X.eye({x,y:this.arena.y(x,z)??f.y,z,R:W.grab,beats:S==='tap'?cl(f.st/f.len)*5.15+.02:5,shut:S==='tap'?0:1,face:f.face})}
  if(dt<=0)return;if(f.dead){this.spill(dt);if(f.gone>0&&f.gone<1&&!f.under)for(let n=this.some('ash',dt*70*Math.sin(Math.PI*f.gone));n--;){const q=b.b.Palm.getWorldPosition(V());X.g.bit(q.x+pn()*.5,q.y+pn()*.25,q.z+pn()*.5,pn()*.5,.3+R(),pn()*.5,.7+R()*.8,.005+R()*.006,2,1)}return}
  // what falls through its light: motes round the bottle, so that the green stands in the air
  if(S!=='shut'&&S!=='leap'&&S!=='sleep'){const c=b.sockets.bottle.getWorldPosition(V());for(let n=this.some('air',dt*26);n--;)X.g.bit(c.x+pn()*1.2,c.y+pn()*.7,c.z+pn()*1.2,pn()*.3,.2,pn()*.3,.5+R()*.6,.0034,0,1.2)}}

 /* ---- eye and light ---- */
 bulk(){const f=this.f;return{parts:[{x:f.x,y:f.y+(this.body.lift||0),z:f.z,r:.55,h:f.state==='stuck'?1.7:2.5}],alive:!f.dead,see:f.state==='grip'?.7:.92}}
 lamps(){const f=this.f,b=this.body,l=this.lb,X=this.fx,L=look.hand,dt=X.dt||0,S=f.state,shut=S==='shut'||S==='leap',w=this.wetAt;
  // open it glows, every beat and every squeeze lifts it; shut it is out, at once, everywhere; stuck it strains and burns; spilled it dies with the fluid
  const want=f.dead?f.over?1.7*Math.exp(-f.st*.75)*(1-f.gone):w?1.5*Math.exp(-w.t*1.5)*(1-ss(1.2,2.4,w.t)):b.whole?.7:.4*(1-f.gone):shut?0:(b.shine||0)*(S==='sleep'?1.25:1)*(S==='stuck'?1.25+.22*Math.sin(X.now*23)*Math.sin(X.now*7.7):1),a=want<this.lum?(shut?55:9):24;this.lum+=(want-this.lum)*(1-Math.exp(-dt*a));l.up=(this.lum+(shut?0:this.beat*.85))*L.full;if(shut&&this.lum<.03)l.up=0;
  if(w){b.lampOn.position.set(w.x,(w.y??f.y)+.5,w.z);b.lampOn.parent.updateWorldMatrix(true,false);b.lampOn.parent.worldToLocal(b.lampOn.position);b.lampOn.updateMatrixWorld(true)}
  const on=l.up>.02&&f.y>-34;if(this.slot===undefined||l.slot>=0)this.slot=l.slot;l.slot=on?this.slot:-1;if(!on)l.up=0;
  return[l]}
 // steel meets old flesh, and in the end glass
 cut(p,o,crit,D){void D;const f=this.f,X=this.fx,g=X.g,l=Math.hypot(...o)||1,x=o[0]/l,z=o[1]/l,soft=f.state==='stuck';X.spark=crit?1:soft?.7:.35;stage.hitAt.position.set(p.x+(this.pos.x-p.x)*.35,p.y+.2,p.z+(this.pos.z-p.z)*.35);
  for(let i=0;i<(crit?34:20);i++){const v=1+R()*3.6;g.bit(p.x+pn()*.12,p.y+pn()*.18,p.z+pn()*.12,x*v+pn()*1.4,.5+R()*2.6,z*v+pn()*1.4,.4+R()*.5,.005+R()*.007,2,1)}
  if(soft||crit){this.shards(soft?9:4,.7,x,z);this.beat=Math.max(this.beat,1.1)}X.cam.shake=Math.max(X.cam.shake,crit?.6:soft?.5:.3);X.cam.fv-=crit?16:soft?12:7;if(crit)this.snd.play('crit',{at:[f.x,f.z],w:.12,far:14})}
}

/* ---- its sounds: nails on wet stone, flesh, glass that is touched and never rings, what slops in it. The takes, their loudness and pitch are what the painted game plays; only the taps and the snap of the eye are louder (1.35), over this storm ---- */
export class Sound extends FightSound{
 constructor(ear){super(ear,{dir:'',list:Object.fromEntries(Object.entries({step:6,tap:5,clink:3,hit:3,slosh:3,shut:4,leap:2,clamp:2,pull:2,smash:1,curl:1}).map(([k,n])=>['hand/hand'+k,n]))})}
 cue(n,o={}){const f=window.FIGHT?.f;return this.play('hand/hand'+n,{at:f?[f.x,f.z]:null,w:.10,far:11,...o})}
}
