// The Last Door: everything of the fight that is his alone. His rules and every timing are the painted game's (origin/feature/enemies-polish: game/js/door.js). A gate that spends its life holding itself shut, because of what burns behind it. He stands before the shrine and passes for its door until somebody knocks.
// Everything he does is a door: he opens and drags you in (ADMIT ONE), kicks with one leaf (HINGE KICK), lifts the whole gate and drops it (THRESHOLD), lets the light out and sweeps it across the floor (LAST LIGHT). Open, every blow counts half as much again; fifteen blows without a pause break his grip, and both leaves stand wide. Below half his health he kicks three times and the light comes back the way it went.
// New here is only what the place asks for. The light goes through posts and chains as it does in the painted game: no post is a shelter, only his back, a roll, or being somewhere else. The draught never drags anyone over the edge: feet catch at the rim, as they do when walking. What throws you (the leaf, the crush, the stamp, the light) can throw you over it.
// He himself walks the landing and the shrine's end of the bridge, never further than his painted leash, and never where his feet would find no stone. Killed at the brink he may go over it.
// Mind: rules, and what the place does about them, all through fight-fx.js with plain numbers. cast: his body (Suri's lastdoor.js, unchanged). Sound: his own recordings. The interface is fight-foe.js. No shader and nothing of WebGL in here.
import * as THREE from 'three';
import {Foe} from './fight-foe.js';import {stage} from './fight-cast.js';import {FightSound} from './fight-snd.js';import {prime,lightOf} from './fight-fx.js';import {createLastDoor,DOOR} from './lastdoor.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2,R=Math.random,pn=()=>R()*2-1,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),mix=(a,b,k)=>a+(b-a)*k;
const W=DOOR,K=W.round/.85/* how much bigger he is than the body these rules were written for: the metres of the small one stand here times K */,HOME=[-9.4,-5.2,.62]/* before the arch of the shrine, where its door would be. His leash of 7.5 m ends on the first stones of the bridge */,DEEP=15/* how things fall into the crevasse here */;

/* ---- his body and his two lamps ---- */
let light=null;
// the night turned to day: what floods out of him also comes back from snow, rock and the falling snow all round. One wide soft lamp stands for that, his own two throw the shadows
const day=new THREE.Object3D(),DAY={kind:'steady',pos:[0,-90,0],on:day,each:1,shadow:false,air:false,color:[1,.62,.30],power:1e-3,full:34,radius:.5,range:15,body:[0,0,0],fight:'foe'};
export async function cast({ctx,place}){if(place.home){Object.assign(HOME,place.home);stage.spots=place.spots;stage.closed=true}const [d,l]=await Promise.all([createLastDoor({assets:ctx.assets}),lightOf('door')]);light=l;stage.enemy=d;stage.real.enemy=true;stage.size=1;return[...d.lamps.map(q=>({...q,fight:'foe'})),DAY]/* he turns them up and down himself */}
export const enter=w=>{const d=stage.enemy;d.enter(w);prime(w,d.root);w.solid.add(day);stage.shine=light(w,d)};

export class Mind extends Foe{
 constructor(F){super(F);this.max=W.hp;this.words.over=['It stays open','Press R to fight him again'];const b=this.body;for(const k of b.clips)this.E[k]=k;b.ground=(x,z)=>this.floor(x,z);b.onEvent(e=>this.heard(e))}
 reset(){const [x,z,face]=HOME,b=this.body;this.F.f={x,z,y:this.arena.y(x,z)??0,face,hp:W.hp,state:'sleep',st:0,dead:false,r:W.round,cool:1,poise:0,pcool:0,firm:0,combo:0,last:'',away:0,met:false,touched:false,struck:false,through:false,gone:0,fury:false};b.reset();b.fury=false;b.root.position.set(x,this.f.y,z);b.root.rotation.set(0,face,0);this.act('sleep',{fade:0});this.F.tow=null;this.fix=null}
 get fury(){return this.f.hp<W.hp*.5}
 // on another height than he, or fallen
 low(){return Math.abs(this.pos.y-this.f.y)>=1.3||!!this.F.fallen}
 near(){const f=this.f,p=this.pos;return cl(1-Math.hypot(p.x-f.x,p.z-f.z)/20)**1.4}
 jolt(x,z,px){this.fx.jolt(x,z,px)}
 mid(){return 1.6}open(){return false/* the painted dice know no weak moment of his. Open, he takes half as much again */}
 shove(){/* nobody moves him */}
 shown(){const f=this.f;return f.state!=='sleep'&&!(f.dead&&f.st>1.4)}
 // a place in his own terms: x to his east side, z in front of him, and back
 local(x,z){const f=this.f,dx=x-f.x,dz=z-f.z,s=Math.sin(f.face),c=Math.cos(f.face);return[dx*c-dz*s,dx*s+dz*c]}
 out(x,z,q=this.f){const s=Math.sin(q.face),c=Math.cos(q.face);return[q.x+x*c+z*s,q.z-x*s+z*c]}
 slip(){const F=this.F;return F.state==='dodge'&&F.st<F.rule.ROLL.safe}
 floor(x,z){const A=this.arena,y=A.y(x,z);if(y!==null)return y;const t=A.top(x,z);return this.f&&Math.abs(t-this.f.y)<1.2?t:null}
 // as painted: 26, 45, 36, 24, and of his own blows each one counts
 wound(x,z,big,dmg,by,as){const f=this.f,F=this.F;if(!F.wound(x,z,{big,dmg,again:f.touched,as}))return false;f.touched=true;F.tow=null;this.note('hit',{by,hp:F.hp});return true}

 /* ---- being hit ---- */
 hurt(dmg,x,z){const f=this.f,b=this.body;if(f.dead)return;const soft=b.open>.4,was=this.fury;if(soft)dmg+=Math.max(1,Math.round(dmg*.5));f.hp-=dmg;this.note('bite',{dmg,soft});if(this.iced){if(f.hp>0){this.woke=true;return}this.iced=false}f.poise+=soft?1.6:1;f.pcool=2.6;b.flinch(x,z,1);
  if(f.hp<=0)return this.kill();if(!was&&this.fury)this.enrage();
  if(f.state==='sleep')this.knocked();else if(f.state==='home'){this.go('stalk');f.cool=.5}else if(f.poise>=W.grip&&!(f.firm>0)&&!['answer','wake','reel'].includes(f.state))this.burst()}
 enrage(){this.note('fury');this.showFury()}
 // somebody knocked
 knocked(){this.go('answer');this.f.met=true;this.act('answer');this.say('knock','The Last Door','You knocked. Something on the other side is knocking back.',3.2)}
 // his grip fails and both leaves fly open
 burst(){const f=this.f;f.poise=0;f.firm=W.firm;this.go('reel');this.act('reel');this.F.tow=null;this.say('open','His grip is broken','Both doors are open. Every blow you land now goes deeper.',3.6)}
 // the hero turned his blow aside: that breaks it as well
 parried(sec){void sec;this.burst()}
 say(k,a,b,t){if(this.told['door_'+k])return;this.told['door_'+k]=1;this.hud.caption(a,b,t)}
 kill(){const f=this.f,F=this.F;f.dead=true;f.hp=0;F.stop=.16;F.over=1e-3;F.tow=null;this.jolt(Math.sin(f.face),Math.cos(f.face),14);this.note('kill');this.go('die');
  const {way,by,over}=(!this.low()&&F.state!=='plunge'&&this.block(this.pos),this.falls()),back=way<0;f.way=way;f.lean=f.face+by;f.over=over;this.act('die',{back});if(f.over)this.body.wide=2.9;this.showKill();if(this.hud.left<9)this.hud.left=.01}

 // which way so much oak goes over: backwards, as painted, unless there is no room; or on his face. New: he looks for stone that holds all four metres of him and staggers round to it; at the brink, where there is none, he goes over the edge
 falls(){const f=this.f,A=this.arena,way=(s,by)=>{const q={x:f.x,z:f.z,face:f.face+by};let lies=0,deep=0,n=0,wall=0;for(let i=1;i<8;i++)for(const u of [-.9*K,0,.9*K]){const [x,z]=this.out(u,s*i*.55*K,q),t=A.top(x,z);n++;if(t>f.y+.6)wall++;else if(t>f.y-.5)lies++;else if(t<f.y-1.7&&i>2)deep++}return{lies:lies/n,wall:wall/n,deep:deep/15,air:deep/n}};
  let best=null;for(const by of [0,.2,-.2,.4,-.4,.6,-.6,.8,-.8,1,-1,1.2,-1.2])for(const s of [-1,1]){const q=way(s,by),q0={x:f.x,z:f.z,face:f.face+by},over=q.deep>.72&&!q.wall,v=(q.lies>.97?3:over?2:q.lies-q.air*1.5-q.wall*1.5)-Math.abs(by)*.3-(s>0?.05:0)-(this.under(s,q0)?.45+(o=>o?Math.max(0,o.d-1.5)*.4:9)(this.exit(s,q0)):0);/* and there is a way out for the hero, the shorter the better */if(!best||v>best.v)best={...q,v,way:s,by,over}}return best}

 // does the hero stand where he comes down
 under(s,q=this.f,r=.35){const p=this.pos,dx=p.x-q.x,dz=p.z-q.z,c=Math.cos(q.face),n=Math.sin(q.face),u=dx*c-dz*n,w=(dx*n+dz*c)*s;return w>-.3&&w<4.2*K+r&&Math.abs(u)<1.25*K+r}
 // the nearest place where the hero may stand and which he does not come down on, on foot and round whatever is in the way: {x,z,d metres to go}. null: there is none within six metres, on a narrow bridge for one, and then he must not fall that way
 exit(s,q=this.f){const A=this.arena,p=this.pos,W0=A.gw,G=A.g,at=c=>[A.b.min.x+(c%W0+.5)*A.C,A.b.min.z+((c/W0|0)+.5)*A.C],c=Math.cos(q.face),n=Math.sin(q.face),in1=(x,z)=>{const dx=x-q.x,dz=z-q.z,u=dx*c-dz*n,w=(dx*n+dz*c)*s;return Math.abs(u)<W.block[0]+.15&&Math.abs(w)<W.block[1]+.15?2:w>-.4&&w<4.2*K+.45&&Math.abs(u)<1.25*K+.45?1:0};
  let e=A.id(p.x,p.z);if(!G[e]){let b=9;for(let j=-3;j<4;j++)for(let i=-3;i<4;i++){const o=A.id(p.x,p.z)+i+j*W0,l=Math.hypot(i,j);if(G[o]&&l<b){b=l;e=o}}if(b===9)return null}
  const seen=new Map([[e,0]]),L=[e];for(let k=0;k<L.length;k++){const o=L[k],m=seen.get(o),[x,z]=at(o);if(!in1(x,z))return{x,z,d:m*A.C};if(m>24*K)return null;for(const j of [1,-1,W0,-W0]){const t=o+j;if(G[t]&&!seen.has(t)&&Math.abs(A.hy[t]-A.hy[o])<.6&&in1(...at(t))<2){seen.set(t,m+1);L.push(t)}}}return null}

 /* ---- one moment ---- */
 rest(t){this.go('stalk');this.f.cool=t+R()*.35}
 step(dt,raw){if(this.iced)return this.icy(dt,raw);const f=this.f,F=this.F,p=this.pos,b=this.body,A=this.arena;f.st+=dt;F.tow=null;if(f.dead)return this.drift(dt);
  const S=f.state,c=b.ct,dx=p.x-f.x,dz=p.z-f.z,d=Math.hypot(dx,dz),to=Math.atan2(dx,dz),off=turn(to,f.face),low=this.low(),fury=this.fury;f.cool=Math.max(0,f.cool-dt);f.firm=Math.max(0,f.firm-dt);if(f.pcool>0&&(f.pcool-=dt)<=0)f.poise=0;
  // his pace changes the moment he is furious, in the middle of a move too
  if(b.fury!==fury){const r=b.rush();b.fury=fury;if(Number.isFinite(b.len))b.len=b.t+(b.len-b.t)*r/b.rush()}
  let look=null,rate=0,go=0,near=0;
  if(S==='sleep'){near=low?0:cl((5.2*K-d)/3);if(!low&&d<4*K&&!f.met){f.met=true;this.snd.cue('hinge',{g:.8,pick:1});b.rattle=1;this.say('sleep','The Last Door','It is breathing. Strike it to knock.',5)}if(d>9)f.met=false}
  else if(S==='wake'){look=to;rate=f.st>1.2?1.2:0}
  else if(S==='stalk'){look=to;rate=Math.abs(off)>1.4?W.turnWide:W.turn;f.away=low||d>W.lose?f.away+dt:0;if(F.fallen||f.away>4)this.go('home');/* nobody before him: he steps back under the arch and bars it. Awake, and with every wound he has, as long as you live */
   else if(!low){// painted he always walks straight at you, in the open. Here the crevasse may lie between: too far off for his light, he goes round it
    let on=off;if(d>6.3*K&&!A.line(f.x,f.z,p.x,p.z)){const q=A.path(f.x,f.z,p.x,p.z);if(q){look=Math.atan2(q[0]-f.x,q[1]-f.z);on=turn(look,f.face)}}
    if(d>1.9*K&&Math.abs(on)<.9)go=(fury?W.walkFury:W.walk)*cl((d-1.7*K)/.8);if(f.cool<=0&&!(F.safe>0&&F.state==='hurt'))this.choose(d,off,fury)}}
  else if(S==='pull'){if(c<.95){look=to;rate=1.9}if(c>=1.35&&c<2.34)this.drag(dt,c,low);else if(c>=2.34&&c<2.40&&!low&&!this.slip()&&F.state==='free'){/* the wind is over, the leaves are not shut yet: he still leans against it */const [x,z]=this.local(p.x,p.z);if(z>.2&&z<1.65*K&&Math.abs(x)<.98*K)F.tow=[0,0,f.face+Math.PI]}
   if(c>2.75&&d<1.62+.98*K/* the leaves throw him as far as ever, from farther out */&&!low&&Math.abs(off)<1.3&&(fury||R()<dt*1.2)){f.combo=fury?1:2;this.kick(off<0?-1:1,true)}}
  else if(S==='stamp'){if(c<.5){look=to;rate=1.4}}
  else if(S==='kick'){if(c<.55){look=to;rate=1.3}this.leaf(low);const next=f.state==='kick'&&c>1.8?this.next():0;if(next){f.combo++;this.kick(next)}}
  else if(S==='beam'){if(c<1.35){look=to;rate=1.5}this.ray(low)}
  else if(S==='home'){const q=Math.hypot(HOME[0]-f.x,HOME[1]-f.z);if(!F.fallen&&!low&&d<W.range+.4){this.go('stalk');f.cool=.6}else if(q>.25){let g=[HOME[0],HOME[1]];if(!A.line(f.x,f.z,...g))g=A.path(f.x,f.z,...g)||g;look=Math.atan2(g[0]-f.x,g[1]-f.z);rate=2.4;go=Math.abs(turn(look,f.face))<.5?W.home:0;if(f.st>14){f.x=HOME[0];f.z=HOME[1]}}else if(!F.fallen){look=d<W.lose?to:HOME[2];rate=1.2}else{look=HOME[2];rate=2;f.hp=Math.min(W.hp,f.hp+dt*240);if(Math.abs(turn(HOME[2],f.face))<.04&&f.hp>=W.hp){this.note('home');this.go('sleep');f.met=false;this.act('sleep');this.snd.cue('shut',{g:.5})}}}
  if(look!==null)f.face+=cl(turn(look,f.face),-dt*rate,dt*rate);
  if(go>0){const q={x:f.x+Math.sin(f.face)*go*dt,z:f.z+Math.cos(f.face)*go*dt},was={x:f.x,z:f.z};A.keep(q,.95*K,was);const h=A.y(q.x+Math.sin(f.face)*.7*K,q.z+Math.cos(f.face)*.7*K);if(h!==null&&Math.abs(h-f.y)<.2&&(f.state==='home'||Math.hypot(q.x-HOME[0],q.z-HOME[1])<W.leash)){f.x=q.x;f.z=q.z}}
  f.y+=((A.y(f.x,f.z)??f.y)-f.y)*(1-Math.exp(-dt*10));b.root.position.set(f.x,f.y,f.z);b.root.rotation.set(0,f.face,0);b.update(dt,{wind:this.world.wind,near});if(this.f!==f||f.dead)return;this.reach7();
  if(f.state==='answer'&&b.state==='wake')this.go('wake');else if(f.state==='wake'&&b.state==='idle'){this.go('stalk');f.cool=.45;this.say('shut','The Last Door','He holds it shut with both hands. Hit him while he is open, and never stand in front.',5)}
  // nobody walks through a door that is shut
  if(!low&&F.state!=='plunge')this.block(p)}
 // what to do next: the painted game's dice
 choose(d,off,fury){const f=this.f,F=this.F,p=this.pos,o=Math.abs(off),L=[];if(d<2.7*K&&(o>1.25||F.state==='slash'&&f.last!=='stamp'))L.push(['stamp',o>1.25?4:1.2]);if(d<2.55*K&&o<1.2)L.push(['kick',3]);if(d<5.1*K&&o<.3)L.push(['pull',d>2.4*K?3:1.3]);if(d<6.6*K&&o<.45)L.push(['beam',(fury?3:1.6)*(d>2.2*K?1:.4)]);for(const a of L)if(a[0]===f.last)a[1]*=.3;
  let w=L.reduce((s,a)=>s+a[1],0)*R(),pick=null;for(const a of L)if((w-=a[1])<=0){pick=a[0];break}if(pick==='pull'&&!this.arena.line(f.x,f.z,p.x,p.z))pick=null;if(pick)this.begin(pick,off)}
 begin(k,off=0){const f=this.f;f.last=k;f.combo=0;f.struck=f.through=false;if(k==='kick')this.kick((Math.abs(off)<.22?R()<.5:off<0)?-1:1);else{this.go(k);this.act(k)}
  this.say(k,...{pull:['Admit One','He takes whoever stands in the lane before him. Step aside, or roll.'],kick:['Hinge Kick','One leaf swings. The other side is safe.'],stamp:['Threshold','He picks the whole gate up. Get out of the circle, or roll as it lands.'],beam:['Last Light','It sweeps across. Roll through it, or get behind him.']}[k],3.2)}
 // one leaf goes out like a boot. fresh: it follows on a pull, and has to be wound up from the start
 // with which leaf he would kick once more, if he did so now: -1 west, 1 east, 0 he will not
 next(){const f=this.f,p=this.pos,x=p.x-f.x,z=p.z-f.z,off=turn(Math.atan2(x,z),f.face);return f.combo<(this.fury?2:1)&&Math.hypot(x,z)<3.1*K&&!this.low()&&Math.abs(off)<1.5?(Math.abs(off)<.25?f.side<0:off>0)?1:-1:0}
 kick(side,fresh){const f=this.f,b=this.body;f.side=side;f.struck=f.through=false;this.go('kick');this.act(side<0?'kick_west':'kick_east',{combo:f.combo>0});if(fresh){b.len+=b.ct/b.rush();b.ct=0;b.pt=-1}}
 // the wind takes whoever stands in the lane
 drag(dt,c,low){const f=this.f,F=this.F,p=this.pos;if(low||this.slip()||F.state==='plunge')return;const [x,z]=this.local(p.x,p.z);if(!(z>.3&&z<W.lane+.1&&Math.abs(x)<W.half+.16))return;if(!f.caught){f.caught=true;this.note('caught',{z:+z.toFixed(2)})}
  const v=W.pullV*ss(0,1,(c-1.3)/.25)*dt,nz=Math.max(.98*K,z-v),nx=x-cl(x,-1.6*dt,1.6*dt),was={x:p.x,z:p.z},[X,Z]=this.out(nx,nz);p.x=X;p.z=Z;this.arena.keep(p,F.rule.R0,was);F.tow=[p.x-was.x,p.z-was.z,f.face+Math.PI];f.rumble=(f.rumble||0)-dt;if(f.rumble<=0){f.rumble=.09;this.jolt(-Math.sin(f.face),-Math.cos(f.face),3)}}
 crush(){const f=this.f,p=this.pos,[x,z]=this.local(p.x,p.z);if(z<.2||z>1.65*K||Math.abs(x)>.98*K||this.low()||this.slip()||this.F.state==='plunge')return;if(this.wound(Math.sin(f.face),Math.cos(f.face),1.5,W.crush,'crush','crushed'))this.showCrush()}
 leaf(low){const f=this.f,b=this.body,p=this.pos;if(f.struck||low||!b.hits(p.x,p.z))return;if(this.slip()){this.through();return}f.struck=true;const a=f.face+f.side*.75;this.snd.cue('pound',{g:1.1});if(this.wound(Math.sin(a),Math.cos(a),1.35,W.kick,'kick','flung'))this.jolt(Math.sin(a),Math.cos(a),9)}
 ray(low){const f=this.f,b=this.body,p=this.pos;if(b.ct<1.8||f.struck||low||!b.hits(p.x,p.z))return;if(this.slip()){this.through();return}f.struck=true;const a=f.face+b.beam.angle;this.wound(Math.sin(a),Math.cos(a),1.1,W.beam,'beam')}
 thud(){const f=this.f,p=this.pos,x=p.x-f.x,z=p.z-f.z,d=Math.hypot(x,z)||1;if(d>W.stampR+.1||this.low())return;if(this.slip()){this.through();return}this.wound(x/d,z/d,1.3,W.stamp,'stamp','flung')}
 through(){const f=this.f;if(f.through)return;f.through=true;this.note('through')}
 block(p){const f=this.f,F=this.F,[HW,HD]=W.block,r=.36,[x,z]=this.local(p.x,p.z),qx=cl(x,-HW,HW),qz=cl(z,-HD,HD),ox=x-qx,oz=z-qz,d=Math.hypot(ox,oz);if(d>=r)return;let nx=x,nz=z;if(d<1e-4)nz=(z>=0?1:-1)*(HD+r);else{nx=qx+ox/d*r;nz=qz+oz/d*r}const was={x:p.x,z:p.z},[X,Z]=this.out(nx,nz);p.x=X;p.z=Z;if(!F.out)this.arena.keep(p,F.rule.R0,was);void f}


 /* ---- frozen (fight-foe.js): the draught lets go, the light goes out. He is as solid as ever ---- */
 ices(id){super.ices(id);const f=this.f,b=this.body;this.F.tow=null;f.caught=false;b.beam.on=false;b.beam.strength=0;if(b.live?.[1])b.live[1].up=0;this.mad=this.fury}
 icy(){this.F.tow=null;if(!this.low()&&this.F.state!=='plunge')this.block(this.pos);return 0}
 thaws(id){super.thaws(id);const f=this.f,S=f.state;if(['pull','kick','stamp','beam'].includes(S)){f.struck=f.through=false;this.go('stalk');f.cool=Math.max(f.cool,.6);this.act('idle')}else if(this.woke&&S==='sleep')this.knocked();else if(this.woke&&S==='home'){this.go('stalk');f.cool=.5}if(!this.mad&&this.fury)this.enrage()}

 /* ---- killed ---- */
 drift(dt){const f=this.f,b=this.body;if(f.over&&f.gone>=1)return;
  // the light goes first, then the balance; and at the brink the whole gate goes after it
  if(f.over&&b.tipA>1.05){if(!f.under){f.under=true;f.vy=0;this.note('falls');this.showBrink()}f.vy=Math.min(f.vy+DEEP*dt,13);f.y-=f.vy*dt;const s=f.way*2.2*dt;f.x+=Math.sin(f.face)*s;f.z+=Math.cos(f.face)*s;f.gone=cl((f.sink=(f.sink||0)+dt)/2.7);if(f.gone>=1)this.note('gone',{y:+f.y.toFixed(0)})}
  // nobody is buried under him: whoever stands there is driven out by the wind of it, the shortest way there is, and in good time if that way is long. Against it nobody walks
  if(f.gone<.5&&!f.under&&!this.low()&&this.F.state!=='plunge')this.block(this.pos);/* its foot is as solid dead as alive */
  // until he tips the hero can still walk to where he would come down. If there is no way out for him from there, or a long one, the gate goes over the other way
  if(b.tipA<.02&&!f.over&&f.st>(f.look??=.1)){f.look=f.st+.1;const e=!this.low()&&this.F.state!=='plunge'&&this.under(f.way,{x:f.x,z:f.z,face:f.lean})?this.exit(f.way,{x:f.x,z:f.z,face:f.lean}):0;if(e===null||e.d>2.5){const n=this.falls();if(n.way!==f.way||n.over){f.way=b.way=n.way;f.lean=f.face+n.by;f.over=n.over;const h=this.floor(f.x+Math.sin(f.lean)*2.4*K*n.way,f.z+Math.cos(f.lean)*2.4*K*n.way);b.wide=n.over?2.9:h!=null&&Math.abs(h-f.y)<1.5?cl(1.46-Math.atan((h-f.y)/(2.4*K)),1.1,1.75):1.46}}}
  const q={x:f.x,z:f.z,y:f.y,face:b.fell?f.face:f.lean},go=!f.under&&b.tipA>.05&&f.gone<.5&&!this.low()&&this.F.state!=='plunge'&&this.under(f.way,q)?this.exit(f.way,q):0;
  if(go){if(b.tipA>.35||go.d>1.2){const p=this.pos,was={x:p.x,z:p.z},to=this.arena.path(p.x,p.z,go.x,go.z)||[go.x,go.z],x=to[0]-p.x,z=to[1]-p.z,l=Math.hypot(x,z)||1,v=this.F.vel,k=Math.min(l,(Math.max(5.5,Math.min(9,go.d/Math.max(.05,.14-.24*Math.log(b.tipA))/* seconds until he is down */))+Math.max(0,-(v[0]*x+v[1]*z)/l))*dt);p.x+=x/l*k;p.z+=z/l*k;this.arena.keep(p,this.F.rule.R0,was)}}
  else if(go===null&&b.tipA>.35){const p=this.pos,was={x:p.x,z:p.z},[u,w]=this.local(p.x,p.z),free=s=>{const q=this.out(s*(1.25*K+.5),w);return this.arena.on(q[0],q[1],.3)},s=free(u<0?-1:1)||!free(u<0?1:-1)?u<0?-1:1:u<0?1:-1,k=(f.side0??=s)*5.5*dt;p.x+=Math.cos(f.face)*k;p.z-=Math.sin(f.face)*k;this.arena.keep(p,this.F.rule.R0,was)}
  if(!b.fell&&!f.under)f.face+=cl(turn(f.lean,f.face),-dt*.95,dt*.95);
  b.root.position.set(f.x,f.y,f.z);b.root.rotation.set(0,f.face,0);b.update(dt,{wind:this.world.wind});if(f.under)b.setGone(f.gone);else f.gone=b.gone}

 /* ---- what he tells of himself: sounds, blows ---- */
 heard(e){const f=this.f;if(!f)return;const n=e.name,at=[e.position?.x??f.x,e.position?.z??f.z],s=Math.sin(f.face),c=Math.cos(f.face);if(f.under&&n!=='gone')return;
  if(e.cue)this.snd.cue(e.cue,{at,g:e.g??1,r:e.r??1,pick:e.pick??-1,...({light_out:{w:.2,far:16,vary:0},draught:{w:.15,vary:0},shut:{w:.2,far:15},topple:{w:.3,far:20,vary:0},gate:{w:.12,far:13}}[e.cue]||{})});
  if(n==='knocks'){this.jolt(0,1,4+e.index*4);this.showKnock(e.index)}
  else if(n==='light_bursts'){if(f.state==='wake')this.jolt(s,c,10);if(f.dead)this.jolt(0,1,14);this.showBurst(e.strength)}
  else if(n==='bursts_open')this.jolt(-s,-c,12);
  else if(n==='pull_ends')f.caught=false;
  else if(n==='crush_closes'){this.jolt(s,c,14*this.near());this.showSlam(1.3);this.crush()}
  else if(n==='closes'){this.jolt(s,c,11*e.strength*this.near());this.showSlam(e.strength)}
  else if(n==='stamp_lands'){this.jolt(0,1,15*this.near());this.showStamp();this.thud()}
  else if(n==='strikes')this.jolt(c*e.side,-s*e.side,5*this.near()),this.showKick(e.side);
  else if(n==='beam_on'){this.fix={x:f.x,z:f.z,face:f.face};this.seared=new Set()}
  else if(n==='beam_turns'){f.struck=f.through=false;this.seared=new Set()}
  else if(n==='crashes')this.showCrash();
  else if(n==='footstep'&&!e.both){const q=this.near();this.showFoot(e);if(q>.5)this.jolt(0,1,2.6*q)}
  else if(n==='gone')f.gone=1;
  else if(n==='rests'&&!f.dead){const y=this.fury,t={pull:[.25,.08],stamp:[.3,.05],kick:[.25,.08],beam:[.3,.1],reel:[.3,.3]}[f.state];if(t){if(f.state==='reel')f.poise=0;this.rest(t[y?1:0])}}}

 /* ---- the picture ---- */
 attach(X){void X;this.acc={in:0,lane:0,steam:0,scar:0,leak:0,mark:0,smoke:0,ember:0,ash:0,hot:0}}
 clear(){for(const k in this.acc)this.acc[k]=0;this.seared=new Set();for(const r of this.fx?.parts?.hung?.rib||[])if(r.seg0){r.seg=r.seg0;r.seg0=0}}
 // so many of something in this moment
 some(k,n){const a=this.acc;a[k]+=n;const m=a[k]|0;a[k]-=m;return m}
 // the air he moves: chains, ribbons, lanterns, flames, crows, loose snow
 wind(k,R0){const f=this.f;this.fx.booms.push({x:f.x,y:f.y,z:f.z,r:.2,k,R:R0})}
 // snow and dust off the ground at a place in his own terms
 dust(x,z,n,k=1,vx=0,vz=0){const g=this.fx.g,[X,Z]=this.out(x,z),y=this.fx.y(X,Z);if(y===null)return;for(let i=0;i<n;i++)g.puff(X+pn()*.25,y+.07,Z+pn()*.25,vx+pn()*1.2*k,.25+R()*.7*k,vz+pn()*1.2*k,.5+R()*.6,.13+R()*.19,.34);for(let i=0;i<n*4;i++)g.bit(X+pn()*.25,y+.04,Z+pn()*.25,vx*1.3+pn()*2*k,.6+R()*2.4*k,vz*1.3+pn()*2*k,.4+R()*.5,.0038+R()*.003,i%6?0:2,1.1)}
 // snow and grit shaken from his carved head
 shed(n){const f=this.f,g=this.fx.g,H=this.body.height||4;for(let i=0;i<n;i++){const [x,z]=this.out(pn()*1.2,.15+pn()*.35);g.bit(x,f.y+H*(.72+R()*.22),z,pn()*.7,R()*.6-.3,pn()*.7,.9+R()*.8,.004+R()*.005,R()<.3?2:0,1.1)}for(let i=0;i<n*.12;i++){const [x,z]=this.out(pn()*1.1,.2);g.puff(x,f.y+H*.85,z,pn()*.4,-.4,pn()*.4,.9+R()*.7,.14+R()*.18,.26)}}
 // sparks out of the fire behind him. k: how hard
 sparks(n,k=1,y=1.5*K){const f=this.f,g=this.fx.g,s=Math.sin(f.face),c=Math.cos(f.face);for(let i=0;i<n;i++){const [x,z]=this.out(pn()*.55*K,.5*K),v=(1.5+R()*6)*k,q=pn()*2.4*k;g.bit(x,f.y+y+pn()*.9*K,z,s*v+c*q,R()*3.4*k,c*v-s*q,.4+R()*1.1,.0026+R()*.0024,1,1.2)}}
 showKnock(i){this.shed(26+i*26);this.wind(.12+.1*i,4+i*2);for(let q=0;q<2+i;q++)this.dust(pn()*1.1,.5,2,.6+.3*i);this.fx.cam.shake=Math.max(this.fx.cam.shake,(.3+.2*i)*this.near())}
 // the leaves tear open and the night turns to day
 showBurst(k){const X=this.fx;this.wind(.55*k,13);this.sparks(70*k|0,.7+.4*k);this.shed(40);X.cam.fv+=10*k*this.near();X.cam.shake=Math.max(X.cam.shake,.55*k*this.near());for(let i=0;i<14*k;i++){const f=this.f;this.dust(pn()*.8,.7+R()*1.2,1,1,Math.sin(f.face)*(2+R()*4),Math.cos(f.face)*(2+R()*4))}}
 showSlam(k){const X=this.fx;this.shed(30*k|0);this.sparks(26*k|0,.6);this.wind(.35*k,8);X.cam.shake=Math.max(X.cam.shake,.6*k*this.near());X.cam.fv-=8*k*this.near();for(const x of [-.9*K,0,.9*K])this.dust(x,.6*K,2*k+.5|0,k)}
 showCrush(){const f=this.f,g=this.fx.g,p=this.pos;this.fx.cam.shake=1.2;this.fx.cam.fv-=16;for(let i=0;i<70;i++){const v=2+R()*6;g.bit(p.x+pn()*.2,p.y+1+pn()*.5,p.z+pn()*.2,Math.sin(f.face)*v+pn()*2,.4+R()*3,Math.cos(f.face)*v+pn()*2,.3+R()*.7,.0028,1,1.3)}}
 // one leaf like a boot
 showKick(sd){const f=this.f,a=f.face+sd*.5,s=Math.sin(a),c=Math.cos(a),X=this.fx;this.dust(sd*1.1*K,1.6*K,9,1,s*3.4,c*3.4);this.dust(sd*.5*K,2.1*K,6,1,s*3.4,c*3.4);this.wind(.32,6);this.sparks(24,.8);X.cam.shake=Math.max(X.cam.shake,.45*this.near());const [x,z]=this.out(sd*1.1*K,1.6*K);this.world.trail?.press(x,z,.5,.4);this.gust(sd)}
 // what stands in the way of the leaf is blown that way: chains, ribbons, flames, the torch
 gust(sd){const f=this.f,a=f.face+sd*.75,s=Math.sin(a),c=Math.cos(a),hit=(x,z)=>{const [u,w]=this.local(x,z);return Math.hypot(u,w)<3.4*K&&w>-.3&&u*sd>-.6};this.stir(hit,(x,z)=>[s,c],7)}
 // gives a push of v metres a second to everything light that hangs or burns where hit(x,z) says so, the way dir(x,z) says
 stir(hit,dir,v){const X=this.fx,H=X.parts.hung,h=1/120;if(H){const x=H.x,rope=H.rib[0]?.s??H.w.length;for(let i=0;i<H.w.length;i++){if(!H.w[i])continue;const j=i*3,k=+hit(x[j],x[j+2]);if(!k)continue;const [a,b]=dir(x[j],x[j+2]),q=v*k*(i>=rope?1.5:.8)*(.7+.6*R());H.o[j]-=a*q*h;H.o[j+1]-=q*.18*h;H.o[j+2]-=b*q*h}}
  for(const s of X.parts.swings||[]){const q=s.g.position,k=+hit(q.x,q.z);if(k){const [a,b]=dir(q.x,q.z);s.v[0]+=a*v*.6*k;s.v[1]+=b*v*.6*k}}
  for(const q of X.flames){const k=+hit(q.pos[0],q.pos[2]);if(!k)continue;const [a,b]=dir(q.pos[0],q.pos[2]);X.shove(q,a*v*1.3*k,b*v*1.3*k,Math.min(1,v*k*.12))}
  const T=X.torchAt();if(T){const k=+hit(T.x,T.z);if(k){const [a,b]=dir(T.x,T.z);X.shove('torch',a*v*1.4*k,b*v*1.4*k);X.gut=Math.max(X.gut,Math.min(.5,v*k*.08))}}}
 showFoot(e){const q=e.position,f=this.f;this.fx.foot(q,f.face);this.world.trail?.press(q.x,q.z,.30,.9);const [u,w]=this.local(q.x,q.z);this.dust(u,w,2,.7);if(R()<.5)this.shed(6)}
 // the whole gate comes down: the ring of it reaches 3.1 metres, and the bridge feels it
 showStamp(){const f=this.f,g=this.fx.g,X=this.fx;this.fx.tell(null);X.cam.shake=Math.max(X.cam.shake,1.25*this.near());X.cam.fv-=16*this.near();this.wind(1,18);this.shed(70);
  for(let i=0;i<110;i++){const a=i/110*TAU,r=1.2*K+R()*.5,v=(4.5+R()*2.5)*K,x=f.x+Math.sin(a)*r,z=f.z+Math.cos(a)*r,y=X.y(x,z);if(y===null)continue;for(let k=0;k<4;k++)g.bit(x,y+.04,z,Math.sin(a)*v*(.6+R()*.6)+pn(),.6+R()*3,Math.cos(a)*v*(.6+R()*.6)+pn(),.35+R()*.5,.0038+R()*.0036,k?0:2,1.2);if(i&1)g.puff(x,y+.09,z,Math.sin(a)*v*.75,.3+R()*.7,Math.cos(a)*v*.75,.5+R()*.5,.18+R()*.24,.40)}
  for(let i=0;i<50;i++){const a=R()*TAU,r=(1+R()*2)*K,x=f.x+Math.sin(a)*r,z=f.z+Math.cos(a)*r;if(X.y(x,z)!==null)this.world.trail?.press(x,z,.25+R()*.2,.35)}}
 showFury(){this.sparks(60,1.1);this.shed(50);this.body.surge=Math.max(this.body.surge,1);this.wind(.4,9)}
 showKill(){const X=this.fx;X.tell(null);X.mark(null);X.cam.shake=1.1;X.cam.fv-=24;X.spark=1.4;this.shed(60)}
 showBrink(){const f=this.f,s=f.way,[x,z]=this.out(0,s*1.1);this.fx.over({x,y:f.y,z,clone(){return this}},[Math.sin(f.face)*s*3,Math.cos(f.face)*s*3],true);for(let i=-3;i<4;i++)this.dust(i*.4,s*.8,3,1.2,Math.sin(f.face)*s*2,Math.cos(f.face)*s*2);this.snd.cue('topple',{g:.7,r:1.15,w:.3,far:20,vary:0});this.wind(.8,14)}
 showCrash(){const f=this.f,X=this.fx,g=X.g,w=f.way;X.cam.shake=Math.max(X.cam.shake,1.5*this.near());X.cam.fv-=20*this.near();this.jolt(0,1,18*this.near());this.wind(1.1,20);for(let i=0;i<120;i++){const u=pn()*1.6*K,v=w*R()*4.3*K,[x,z]=this.out(u,v),y=X.y(x,z);if(y===null)continue;const e=Math.sign(u)*(1.5+R()*3),s=Math.sin(f.face),c=Math.cos(f.face),q=w*R()*2.4;g.puff(x,y+.1,z,c*e+s*q,.4+R()*1.1,-s*e+c*q,.8+R()*1.1,.22+R()*.34,.42);for(let k=0;k<4;k++)g.bit(x,y+.08,z,c*e*1.5+s*q+pn(),1+R()*3.6,-s*e*1.5+c*q+pn(),.6+R()*.9,.004+R()*.007,k?0:2,1.2)}for(let i=0;i<14;i++){const [x,z]=this.out(pn()*1.2*K,w*(.3+R()*3.6)*K);this.world.trail?.press(x,z,.5,.7)}}
 // steel into old oak; and when he stands open, into what burns behind it
 cut(p,o,crit,D){void D;const f=this.f,b=this.body,X=this.fx,g=X.g,l=Math.hypot(...o)||1,x=o[0]/l,z=o[1]/l,soft=b.open>.4;X.spark=crit||soft?1.3:.75;stage.hitAt.position.set(p.x+(this.pos.x-p.x)*.35,p.y+.2,p.z+(this.pos.z-p.z)*.35);
  for(let i=0;i<(crit?46:26);i++){const v=1+R()*4;g.bit(p.x+pn()*.14,p.y+pn()*.22,p.z+pn()*.14,x*v+pn()*1.5,.5+R()*2.8,z*v+pn()*1.5,.5+R()*.7,.007+R()*.010,2,1)}for(let i=0;i<(crit?40:16);i++){const v=2+R()*7;g.bit(p.x,p.y,p.z,x*v*.8+pn()*1.8,R()*3.4,z*v*.8+pn()*1.8,.2+R()*.5,.0026,1,crit?1.3:.9)}
  // every blow on an open door drives a burst of his own fire out of him
  if(soft){const c=V();b.sockets.core.getWorldPosition(c);const s=Math.sin(f.face),k=Math.cos(f.face);for(let i=0;i<110;i++){const v=2+R()*7,q=pn()*3;g.bit(c.x+pn()*.4,c.y+pn()*.8,c.z+pn()*.4,s*v+k*q,R()*4.2,k*v-s*q,.4+R()*1.1,.003+R()*.003,1,1.6)}b.surge=Math.max(b.surge,.8);b.blow=Math.max(b.blow,.6);this.stir((u,w)=>Math.hypot(u-f.x,w-f.z)<4.5,(u,w)=>{const d=Math.hypot(u-f.x,w-f.z)||1;return[(u-f.x)/d,(w-f.z)/d]},2.4)}else this.shed(5);
  X.cam.shake=Math.max(X.cam.shake,crit?.62:soft?.55:.32);X.cam.fv-=crit?16:soft?14:7;this.snd.cue('wheel/oak',{w:.08,far:14,g:1,r:this.F.sw.dir>0?1:.95});if(soft)this.snd.cue('pound',{g:.7,r:.8});if(crit)this.snd.play('crit',{at:[f.x,f.z],w:.12,far:14})}

 // the draught: snow, ribbons, chains and flames go where he wants you to go
 inhale(dt,k){const f=this.f,X=this.fx,g=X.g,s=Math.sin(f.face),c=Math.cos(f.face);
  for(let n=this.some('in',dt*(120+900*k));n--;){const z=(.8+R()*4.5)*K,x=pn()*(W.half+.1),[u,w]=this.out(x,z),y=X.y(u,w);if(y===null)continue;const v=(2+R()*6)*(.25+.75*k);g.bit(u,y+.03+R()*R()*.8,w,-s*v-c*x*v*.18,.25+R()*1.2,-c*v+s*x*v*.18,.35+R()*.4,.004+R()*.004,0,1.3)}
  for(let n=this.some('lane',dt*52*k);n--;){const z=(1.2+R()*4.1)*K,[u,w]=this.out(pn()*.5*K,z),y=X.y(u,w);if(y!==null)g.puff(u,y+.12,w,-s*5*k,.2,-c*5*k,.45+R()*.35,.14+R()*.18,.30)}
  const core=this.out(0,.3);this.stir((x,z)=>{const [u,w]=this.local(x,z);return w<-.4?0:cl(1.35-Math.hypot(u*.8,w)/7)*(Math.abs(u)<1.4?1:.45)},(x,z)=>{const a=core[0]-x,b=core[1]-z,l=Math.hypot(a,b)||1;return[a/l,b/l]},dt*34*k);
  if(this.F.tow){const p=this.pos;for(let i=0;i<2;i++)g.puff(p.x+pn()*.15,p.y+.07,p.z+pn()*.15,s*1.5+pn()*.7,.3+R()*.5,c*1.5+pn()*.7,.5+R()*.4,.12+R()*.14,.34);this.world.trail?.press(p.x,p.z,.24,.6);X.cam.shake=Math.max(X.cam.shake,.35)}}
 // the light on its way over the stones: it boils the snow, sets the ribbons on fire, and nothing that stands there holds it up
 sear(dt){const f=this.f,b=this.body,q=b.beam,X=this.fx,g=X.g,A=this.arena,o=this.fix||f,a=q.angle,at=r=>[o.x+Math.sin(o.face+a)*r,o.z+Math.cos(o.face+a)*r],L=Math.hypot(q.tip.x-q.origin.x,q.tip.z-q.origin.z)||1,high=r=>mix(q.origin.y,q.tip.y,cl(r/L));
  for(let n=this.some('steam',dt*210*q.strength);n--;){const r=(1.6+5.2*Math.sqrt(R()))*K,[x,z]=at(r),y=X.y(x,z);if(y===null)continue;g.puff(x+pn()*.16,y+.08,z+pn()*.16,pn()*.5,1+R()*1.7,pn()*.5,.9+R()*1.1,.18+R()*.26,.34);if(R()<.45)this.world.trail?.press(x+pn()*.08,z+pn()*.08,.20+R()*.08,.75);for(let i=0;i<3;i++)g.bit(x+pn()*.1,y+.03,z+pn()*.1,pn()*1.8,1.4+R()*3.6,pn()*1.8,.3+R()*.6,.003,1,1.1)}
  for(const s of X.look.blocks){if(this.seared.has(s))continue;const dx=s.x-o.x,dz=s.z-o.z,r=Math.hypot(dx,dz);if(r>7*K||r<.8||Math.abs(turn(Math.atan2(dx,dz),o.face+a))*r>s.r+.12||high(r)>s.y+s.h)continue;this.seared.add(s);this.scorch(s.x-dx/r*s.r,Math.min(high(r),s.y+s.h),s.z-dz/r*s.r,dx/r,dz/r,s)}
  const H=X.parts.hung,near=(x,y,z,e)=>{const dx=x-o.x,dz=z-o.z,r=Math.hypot(dx,dz);return r>.8&&r<L+.4&&Math.abs(turn(Math.atan2(dx,dz),o.face+a))*r<e&&Math.abs(y-high(r))<e+.25};if(H){const x=H.x,rope=H.rib[0]?.s??H.w.length,h=1/120;for(let i=0;i<H.w.length;i++){if(!H.w[i])continue;const j=i*3;if(!near(x[j],x[j+1],x[j+2],.16))continue;H.o[j+1]-=(2+R()*3)*h;H.o[j]-=pn()*3*h;H.o[j+2]-=pn()*3*h;if(i<rope&&R()<.3)for(let k=0;k<4;k++)g.bit(x[j],x[j+1],x[j+2],pn()*2.4,1+R()*2.4,pn()*2.4,.3+R()*.6,.0028,1,1.2)}
   for(const r of H.rib){if(this.seared.has(r))continue;for(let i=1;i<=r.m;i++){const j=(r.s+i)*3;if(!near(x[j],x[j+1],x[j+2],.22))continue;this.seared.add(r);r.seg0||=r.seg;r.seg=Math.max(r.seg0*.22,Math.min(r.seg,r.seg*(i-.5)/r.m));this.note('ribbon');for(let k=0;k<40;k++)g.bit(x[j]+pn()*.06,x[j+1]-R()*.3,x[j+2]+pn()*.06,pn()*1.2,.6+R()*2.4,pn()*1.2,.6+R()*1.2,.003+R()*.003,1,1.2);break}}}
  this.world.lamps.forEach((l,i)=>{if(l.fight||l.kind==='torch'||l.kind==='belt'||!near(l.p.x,l.p.y,l.p.z,.4))return;X.dip[i]=l.kind==='lantern'?.6:.9});
  X.cam.shake=Math.max(X.cam.shake,.42*q.strength*this.near());f.rumble=(f.rumble||0)-dt;if(f.rumble<=0&&b.ct>=1.8){f.rumble=.11;this.jolt(R()-.5,R()-.5,3.5*this.near())}}
 // stone in the way of the light: it spits, and the light goes on behind it
 scorch(x,y,z,dx,dz,s){const g=this.fx.g;for(let i=0;i<70;i++){const v=2+R()*6;g.bit(x+pn()*.08,y+pn()*.15,z+pn()*.08,-dx*v*R()+dz*pn()*4,R()*4,-dz*v*R()-dx*pn()*4,.25+R()*.7,.003+R()*.003,1,1.4)}for(let i=0;i<9;i++)g.puff(s.x+pn()*.2,s.y+s.h+pn()*.1,s.z+pn()*.2,pn()*.5,.9+R()*1.3,pn()*.5,1+R(),.18+R()*.2,.34);this.snd.cue('pound',{at:[s.x,s.z],g:.35,r:1.5});this.note('scorch')}
 // the line it has burned goes on steaming
 smoulder(dt){const o=this.fix,q=this.body.beam;if(!o)return;for(let n=this.some('scar',dt*70);n--;){const a=pn()*W.sweep,t=q.burnt(a);if(!(t>.05&&t<2.2)||R()>Math.exp(-t*.9))continue;const r=(2.4+4.3*R())*K,x=o.x+Math.sin(o.face+a)*r,z=o.z+Math.cos(o.face+a)*r,y=this.fx.y(x,z);if(y!==null)this.fx.g.puff(x,y+.06,z,pn()*.25,.5+R()*.8,pn()*.25,1+R()*1.1,.13+R()*.2,.22*Math.exp(-t*.6))}}
 // over the edge of the stone the light does not end: it goes down until it meets something. The rule ends at 6.65 m, on the height he stands on
 reach7(){const b=this.body,q=b.beam;if(!(q.strength>0))return;const A=this.arena,t=q.tip,y0=this.f.y;if(Math.abs((A.y(t.x,t.z)??A.top(t.x,t.z))-y0)<1.5)return;let k=0;for(;k<34;k+=.25){const x=t.x+q.dir.x*k,z=t.z+q.dir.z*k,y=t.y+q.dir.y*k;if(A.top(x,z)>=y)break}t.addScaledVector(q.dir,k);q.length+=k;b.tipOn.position.copy(t).addScaledVector(q.dir,-.3);b.tipOn.position.y+=.18;b.root.worldToLocal(b.tipOn.position);b.tipOn.updateMatrixWorld(true)}
 // flame and smoke as he turns to ash
 blaze(dt){const f=this.f,g=this.fx.g,k=f.gone;if(!(k>0&&k<1))return;const h=Math.sin(Math.PI*Math.min(1,k*1.15)),b=this.body,c=V(),at=()=>{c.set(pn()*1.2*K,.2+R()*3.7*K,pn()*.35*K).applyMatrix4(b.tip.matrixWorld);return c};
  for(let n=this.some('smoke',dt*46*h);n--;){const q=at();g.puff(q.x,q.y+.3,q.z,pn()*.3,1.1+R()*1.3,pn()*.3,1.3+R()*1.3,.28+R()*.38,.30,1)}for(let n=this.some('ember',dt*420*h);n--;){const q=at();g.bit(q.x,q.y,q.z,pn()*.9,1.2+R()*3.2,pn()*.9,.6+R()*1.4,.0028+R()*.0024,1,1.2)}
  if(!f.under)for(let n=this.some('ash',dt*50*h);n--;){const q=at(),y=this.fx.y(q.x,q.z);if(y!==null){g.bit(q.x,y+.025,q.z,0,0,0,1.6+R()*3.4,.010+R()*.014,3,.4);if(R()<.4)this.world.trail?.press(q.x,q.z,.28,.3)}}}
 show(raw,dt){const f=this.f,b=this.body,S=f.state,X=this.fx,c=b.ct;stage.shine?.step(raw>0?dt:0);if(this.iced)return;this.hud.burn(f.dead?0:cl((b.open-.4)*8));if(dt<=0)return;if(f.dead){X.tell(null);X.mark(null);this.smoulder(dt);return this.blaze(dt)}
  X.tell(S==='stamp'&&c<.92?{x:f.x,y:f.y,z:f.z,R:W.stampR,p:cl(c/.92)}:null);const at={x:f.x,y:f.y,z:f.z,face:f.face};
  // where it will strike, on every stone: exactly the shapes of the rules
  /* a kick is short, and the one after it shorter still: its half of the floor is bright from the first moment, and while he sets his foot down it already shows where he would kick next */const leaf=(side,p)=>({...at,a:side<0?-1.2:-.16,b:side<0?.16:1.2,r:.45,R:W.kickR,p,k:1.9,lead:side*mix(-.16,1.2,cl(p*1.3-.3))}),then=S==='kick'&&c>=1.15?this.next():0;if(S==='kick'&&c<1.15)this.glint(dt,f.side,cl(c/.8));else if(then)this.glint(dt,then,.15);
  X.mark(S==='pull'&&c<2.3?{...at,half:W.half,r:.5,R:W.lane,p:cl(c/1.35)}:S==='kick'&&c<1.15?leaf(f.side,.4+.6*cl(c/.8)):then?leaf(then,.25):S==='beam'&&c<1.85?{...at,a:-W.sweep,b:W.sweep,r:1,R:W.range,p:cl(c/1.8),lead:-W.sweep}:null);
  if(S==='pull'&&c<2.36)this.inhale(dt,c<1.3?.30*ss(.4,1.3,c):1);
  if(b.beam.strength>0)this.sear(dt);this.smoulder(dt);
  // open: sparks pour out of him for as long as it lasts
  if(b.open>.4){const n=this.some('hot',dt*(S==='reel'?150:60));if(n)this.sparks(n,.7)}
  if(S==='reel'&&R()<dt*9)this.shed(8)}
 // the leaf that is about to go out: light runs up its free edge, and down on the stone under it
 glint(dt,side,p){const s=this.body.sockets[side<0?'leaf_west':'leaf_east'],q=V().setFromMatrixPosition(s.matrixWorld),g=this.fx.g;for(let n=this.some('hot',dt*(120+420*p));n--;){const h=R()*2.3*K;g.bit(q.x+pn()*.05,q.y+h,q.z+pn()*.05,pn()*.5,.3+R()*1.4,pn()*.5,.12+R()*.22,.004+R()*.004,1,1.6)}}
 bulk(){const f=this.f;return{parts:[-.75*K,0,.75*K].map(u=>{const [x,z]=this.out(u,0);return{x,y:f.y,z,r:.7*K,h:4.4*K}}),see:.94,alive:!f.dead||!f.under&&this.body.tipA<.5}}
 lamps(){const f=this.f,l=this.day??=this.world.lamps.find(q=>q.on===day),b=this.body,w=cl((b.open-.12)/.5)*b.lit*(f.dead?0:1);this.lum=(this.lum||0)+(Math.max(w*(.8+.5*Math.min(1,b.surge)),b.beam.strength*1.25)-(this.lum||0))*.35;const [x,z]=this.out(0,1.7*K);day.position.set(x,f.y+3.5*K,z);day.updateMatrixWorld(true);l.up=this.lum;if(l.up<.02){l.up=0;day.position.y=-90;day.updateMatrixWorld(true)}return[l]}
}

/* ---- his sounds: hinges, oak, iron, the roar of what burns behind him. The takes, their loudness and pitch are what the painted game plays ---- */
export class Sound extends FightSound{
 constructor(ear){super(ear,{dir:'',list:{...Object.fromEntries(Object.entries({hinge:3,gate:2,shut:3,pound:3,latch:1,light_out:1,draught:1,topple:1}).map(([k,n])=>['door/'+k,n])),'wheel/oak':3/* a blade in thick oak: the painted game's recording for him and for the Wheel */}})}
 cue(n,o={}){const f=window.FIGHT?.f;return this.play(n.includes('/')?n:'door/'+n,{at:f?[f.x,f.z]:null,w:.12,far:12,...o})}
}
