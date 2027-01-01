// The Last Door (id: door): everything of the fight that is his alone. A church gate of six metres and a half that spends his life holding himself shut, because of what burns behind him. He stands among the dead kilns of the glassworks and passes for one more door, until somebody knocks.
// His rules, every timing and every shape on the floor are door-rules.js, plain numbers. Here: how they meet the fight (fight-foe.js), and who plays them: his body js/lastdoor.js, his light js/lastdoor-light.js, his sounds js/door-sound.js, and what oak, iron, brick, glass and fire do about it gpu/foes/door-fx.js. Without that last one (the old renderer) he can be fought all the same: the warnings every enemy has (fight-show.js) stand in its place.
// He is over three metres and a half wide: nobody walks through him, and when he has let himself fall nobody walks through him either (block). What stands about breaks where he goes and where he strikes: exactly the shapes of the rules (breaks).
// Killed at a brink, where a place has one, he may go over it.
// cast, enter, Mind, Sound: as in fight-foe.js.
import * as THREE from 'three';
import {Foe,there} from './fight-foe.js';import {stage} from './fight-cast.js';import {prime,lightOf} from './fight-fx.js';import * as BODY from './lastdoor.js';import {LastDoor,DOOR as W,SHAPE,SIZE,harms} from './door-rules.js';
export {DoorSound as Sound} from './door-sound.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2,R=Math.random,pn=()=>R()*2-1,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const HOME=[-9.4,-5.2,.62]/* where no place says better: before the arch of the shrine */,DEEP=15/* how things fall into an abyss */;
const GROWN=BODY.SIZE?1:SIZE/* a body that has not grown yet is drawn as large as the rules have him */;

/* he is so tall that his arch reaches up to where the bars of the others are: his own lies at the foot of the picture, over the names of the weapons, and what is said stands above it */
const LOW='#fight #foe{top:auto;bottom:98px;width:min(620px,100vw - 2*var(--orb,200px) - 70px);margin-left:0;transform:translateX(-50%)}body #fight #say{top:auto;bottom:172px}@media(max-width:1500px){#fight #foe{bottom:114px}body #fight #say{bottom:188px}}@media(max-width:1150px){#fight #foe{bottom:142px}body #fight.vitals #say{bottom:216px}}';

/* ---- his body and his lamps ---- */
let light=null;
// the night turned to day: what floods out of him also comes back from brick, glass and rain all round. One wide soft lamp stands for that, his own two throw the shadows. And one that goes where the fire breaks out: along the jets, under a blow that throws sparks
const far=()=>new THREE.Object3D(),day=far(),blaze=far(),DAY={kind:'steady',pos:[0,-90,0],on:day,each:1,shadow:false,air:false,color:[1,.62,.30],power:1e-3,full:37,radius:.7,range:20,body:[0,0,0],fight:'foe'},BLAZE={kind:'steady',pos:[0,-90,0],on:blaze,each:1,shadow:false,air:true,color:[1,.45,.14],power:1e-3,full:60,radius:.5,range:13,body:[0,0,0],fight:'foe'};
export async function cast({ctx,place}){{const s=document.createElement('style');s.textContent=LOW;document.head.append(s)}if(place.home){Object.assign(HOME,place.home);stage.spots=place.spots;stage.closed=true}const [d,l]=await Promise.all([BODY.createLastDoor({assets:ctx.assets}),lightOf('door')]);light=l;stage.enemy=d;stage.real.enemy=true;stage.size=1;if(GROWN!==1)d.root.scale.setScalar(GROWN);return[...d.lamps.map(q=>({...q,fight:'foe'})),DAY,BLAZE]/* he turns them up and down himself */}
export const enter=w=>{const d=stage.enemy;d.enter(w);prime(w,d.root);w.solid.add(day,blaze);stage.shine=light(w,d);if(w.g)(w.wait??=[]).push(there('../gpu/foes/door-fx.js').then(ok=>ok&&import('../gpu/foes/door-fx.js')).then(m=>{if(!m)return;w.doorFx=new m.DoorFX(w,d);return w.doorFx.load()}))};

// what is said of each thing he does, the first time
const SAY={pull:['Admit One','He takes whoever stands in the lane before him. Step aside, or roll.'],kick:['Hinge Kick','One leaf swings. The other side is safe.'],stamp:['Threshold','He picks the whole gate up. Get out from under it, then look up: the roof follows.'],clap:['Both Leaves','They meet before him, and what breaks runs on along the floor. Go to the side.'],fall:['The Drawbridge','He lets himself fall. Go round him, and strike while he lies.'],beam:['Last Light','It sweeps across. Roll through it, or get behind him.'],reap:['The Torn Leaf','He swings it low, nearly all the way round. Roll through it.'],knock:['Three Knocks','The roof answers. Do not stand where the floor lights up.'],brace:['Through the Cracks','Stand between the fires. The next ones come where there was room.']};
// from when a warning is spoken of in seconds after the blow: how long the rest of the clip has
const after=(n,m)=>{const A=W[n],P=m.phase,k=m.links>0&&n!=='fall'?W.linked:1;return n==='fall'?A.lies+A.rise:(n==='kick'||n==='reap'?A.out:n==='beam'?P>1?A.greatOut:P?A.out*2+A.turn:A.out:n==='brace'?A.gap*(A.volleys+(P>1?1:0)-1)+.4:0)+(A.rest||1)*k};
// a body that lacks a clip plays the nearest it has
const LIKE={clap:'pull',fall:'stamp',reap:'kick_west',brace:'beam',knock:'answer',tear:'reel',rage:'reel'};

export class Mind extends Foe{
 constructor(F){super(F);this.max=W.hp;this.words.dead[0]='The door shuts behind you';this.words.over=['It stays open','Press R to fight him again'];const b=this.body,A=this.arena;b.ground=(x,z)=>this.floor(x,z);
  this.m=new LastDoor({rnd:R,hero:()=>({x:F.pos.x,z:F.pos.z,y:F.pos.y,vx:F.vel[0],vz:F.vel[1],dodge:F.state==='dodge'&&F.st<F.rule.ROLL.safe?F.st:-1,safe:F.safe>0,out:!!F.fallen||!!F.over,free:!['plunge','held'].includes(F.state)}),y:(x,z)=>A.y(x,z),keep:(p,r,was)=>A.keep(p,r,was),
   route:(x,z,X,Z)=>A.path(x,z,X,Z),line:(x,z,X,Z)=>this.sees(x,z,X,Z),roof:(x,z)=>A.on(x,z,.4),drag:(x,z,face)=>this.tows(x,z,face),wound:(x,z,w)=>F.wound(x,z,{again:false/* hurt once, he is safe a while: what runs on behind a blow does not hurt him twice */,...w}),tell:(k,d)=>this.hears(k,d)},HOME);
  b.onEvent(e=>this.heard(e))}
 get Q(){return this.world.doorFx}
 get fury(){return this.m.fury}
 reset(){const b=this.body,m=this.m;this.iced=false;m.home=HOME;m.reset();this.F.f=Object.assign(m.f,{gone:0,met:false,lain:false,look:undefined,side0:undefined,sink:0,under:false,over:false,way:0});b.reset();b.fury=false;b.phase=1;b.root.position.set(HOME[0],this.f.y,HOME[1]);b.root.rotation.set(0,HOME[2],0);this.plays('sleep',{fade:0});this.F.tow=null;this.stroke=this.was=null;this.broke=new Set();this.lum=this.fire=0;this.Q?.clear();this.snd?.drop?.()}
 plays(n,o={}){const b=this.body,was=b.clips.includes(n)?n:LIKE[n]||(n==='kick'||n==='reap'?`kick_${o.side<0?'west':'east'}`:'idle');this.f.clip=n;b.play(was,o)}
 low(){return Math.abs(this.pos.y-this.f.y)>=1.3||!!this.F.fallen}
 near(r=22){const f=this.f,p=this.pos;return cl(1.12-Math.hypot(p.x-f.x,p.z-f.z)/r)}
 mid(){return this.m.down>.5?1:1.6}open(){return false/* the dice know no weak moment of his: open, every blow counts half as much again (door-rules.js) */}
 shove(){/* nobody moves him */}
 shown(){const f=this.f;return!['sleep','home'].includes(f.state)&&!(f.dead&&f.st>1.4)}
 // a place in his own terms: x to his east side, z in front of him, and back
 own(x,z){return this.m.local(x,z)}out(x,z,q=this.f){const s=Math.sin(q.face),c=Math.cos(q.face);return[q.x+x*c+z*s,q.z-x*s+z*c]}
 floor(x,z){const A=this.arena,y=A.y(x,z);if(y!==null)return y;const t=A.top(x,z);return this.f&&Math.abs(t-this.f.y)<1.2?t:null}
 say(k,a,b,t){if(this.told['door_'+k])return;this.told['door_'+k]=1;this.hud.caption(a,b,t)}

 /* ---- being hit ---- */
 targets(){const f=this.f,o=this.body.at||{x:0,z:0}/* he weighs something: the gate one sees comes after him by up to .62 m, but for a blow. Steel meets what one sees */;return this.m.parts().map(q=>({id:q.id,one:'door'/* weapons.js: single */,x:q.x+o.x,y:f.y,z:q.z+o.z,r:q.r,h:q.h,hp:f.hp,open:false,hurt:b=>this.met(b),burn:d=>this.afire(d,q.id),parried:s=>this.parried(s)}))}
 // he is one piece of oak: a stroke that goes through more of him is still one stroke
 met(b){const s=this.stroke;if(s&&b.strike&&s.of===b.strike&&this.clock-s.t<.5)return;this.stroke={of:b.strike,t:this.clock};this.weight=b.weight??1;this.suffer(b)}
 suffer(b){const q=.45+.55*(b.weight??1),[x,z]=b.way;this.hurt(b.dmg,x*q,z*q);this.cut(V(b.p[0],this.pos.y+this.mid(),b.p[2]),b.way,b.crit,b.strike?.dir??1)}
 hurt(dmg,x,z){const f=this.f;if(f.dead)return;const w=this.weight??1;this.weight=1;if(this.iced)this.woke=true;else this.body.flinch(x,z,cl(w,.4,2.6)**.7)/* a dagger hardly, a hammer to the hinges; a sword as ever */;this.m.hurt(dmg,x,z,!!this.iced,w)}
 afire(dmg,id='enemy'){const b=this.burnt;/* fire on two parts of him burns him once */if(b&&b.id!==id&&this.clock-b.t<1.1)return;this.burnt={id,t:this.clock};this.m.burn(dmg)}
 thrown({k}){if(!this.iced)this.m.shaken(k)}
 // the hero turned his blow aside: that breaks his grip as well, if it is not firm yet
 parried(sec){void sec;if(this.iced)return;this.m.f.firm>0?this.m.shaken(.8):this.m.breaks()}

 /* ---- one moment ---- */
 step(dt,raw){if(this.iced)return this.icy(dt,raw);const f=this.f,F=this.F,b=this.body,m=this.m;F.tow=null;if(f.dead){f.st+=dt;m.t+=dt;return this.drift(dt)}
  m.step(dt);if(this.f!==f||f.dead)return;this.snd.beds?.(m,dt);const L=m.lights();b.phase=m.phase+1;b.fury=m.fury;b.beamRange=W.beam.R;b.beamAim=L&&{angle:L.angle,strength:L.wait?.45:1};b.down=m.down;
  let near=0;if(f.state==='sleep'){const p=this.pos,d=Math.hypot(p.x-f.x,p.z-f.z);near=this.low()?0:cl((7.4-d)/4);if(!this.low()&&d<6&&!f.met){f.met=true;b.rattle=1;this.snd.cue?.('creak');this.say('sleep','The Last Door','It is breathing. Strike it to knock.',5)}if(d>12)f.met=false}
  if(f.state==='stalk'&&this.gait!==undefined&&(this.gait+=dt)>.02&&!['idle','walk'].includes(b.state)){this.gait=undefined;this.plays('idle',{fade:.35})}
  b.root.position.set(f.x,f.y,f.z);b.root.rotation.set(0,f.face,0);b.update(dt,{wind:this.world.wind,near});if(this.f!==f||f.dead)return;this.breaks(dt);
  if(!this.low()&&F.state!=='plunge')this.block(this.pos,dt)}
 // the draught has him: F.tow is how the hero is drawn (fight.js: pose)
 tows(x,z,face){const F=this.F,p=this.pos,was={x:p.x,z:p.z};p.x+=x;p.z+=z;this.arena.keep(p,F.rule.R0,was);F.tow=[p.x-was.x,p.z-was.z,face];if((this.rumble=(this.rumble||0)-1/60)<=0){this.rumble=.09;this.fx.jolt(-Math.sin(this.f.face),-Math.cos(this.f.face),3)}}
 // is the way free for him? Glass is nothing he would go round (breaks)
 sees(x,z,X,Z){const A=this.arena,G=this.F.glass,n=Math.ceil(Math.hypot(X-x,Z-z)/.2);if(!G)return A.line(x,z,X,Z);const L=G.floor.filter(v=>v.c&&G.whole(v));for(let i=1;i<=n;i++){const a=x+(X-x)*i/n,b=z+(Z-z)*i/n;if(!A.g[A.id(a,b)]&&!L.some(v=>Math.hypot(a-v.x,b-v.z)<v.c[2]+.5))return false}return true}
 // nobody walks through a door, standing or lying. Whoever is inside his shape is pushed out of it, no quicker than a throw
 block(p,dt=1){const F=this.F,lies=!this.f.dead&&this.m.down>.5,HW=SHAPE.half,a=lies?-.3:-SHAPE.deep,b=lies?SHAPE.lies:SHAPE.deep,r=.36,[x,z]=this.own(p.x,p.z),qx=cl(x,-HW,HW),qz=cl(z,a,b),ox=x-qx,oz=z-qz,d=Math.hypot(ox,oz);if(d>=r)return;let nx=x,nz=z;if(d>1e-4){nx=qx+ox/d*r;nz=qz+oz/d*r}else{const L=[HW+x,HW-x,z-a,b-z],i=L.indexOf(Math.min(...L));if(i<2)nx=(i?1:-1)*(HW+r);else nz=i===2?a-r:b+r}
  const was={x:p.x,z:p.z},[X,Z]=this.out(nx,nz),e=Math.hypot(X-p.x,Z-p.z),k=Math.min(1,14*dt/Math.max(e,1e-6));p.x+=(X-p.x)*k;p.z+=(Z-p.z)*k;if(!F.out)this.arena.keep(p,F.rule.R0,was)}
 // glass in his way, and glass where he strikes (fight-glass.js keeps the vessels)
 breaks(dt){const G=this.F.glass,m=this.m,f=this.f;if(!G)return;const w=this.was;this.was=[f.x,f.z];if(w){const dx=f.x-w[0],dz=f.z-w[1],v=Math.hypot(dx,dz)/Math.max(dt,1e-3);if(v>.4&&v<14)G.runs(f.x,f.z,dx,dz,.12,1.5,'walk',1.6);else if(f.state==='stalk'&&f.st>.2&&v<.4&&Math.hypot(this.pos.x-f.x,this.pos.z-f.z)>W.near+.4)/* he wants to, and something holds him up */G.runs(f.x,f.z,Math.sin(f.face),Math.cos(f.face),.12,1.5,'walk',1.6)}
  for(const q of m.zones){if(q.by==='rain'||q.by==='glass'||!q.dmg||m.t<q.at)continue;for(const v of G.floor)if(G.whole(v)&&Math.abs(v.y-f.y)<1&&harms(q,v.x,v.z,m.t)){const a=q.kind==='lane'?q.face:Math.atan2(v.x-q.x,v.z-q.z)+(q.sweep?Math.sign(q.sweep[1]-q.sweep[0])*.7:0);G.smash(v.i,q.by,[Math.sin(a),Math.cos(a)],q.by==='beam'||q.by==='brace'?1.2:q.by==='stamp'||q.by==='fall'?2.2:3.4,q.by==='fall')}}}

 /* ---- frozen (fight-foe.js): the draught lets go, the light goes out. He is as solid as ever ---- */
 ices(id){super.ices(id);const b=this.body;this.F.tow=null;this.m.stops();b.beam.on=false;b.beam.strength=0;b.beamAim=null;if(b.live?.[1])b.live[1].up=0;this.Q?.signs(this.m);this.snd.drop?.()}
 icy(){this.F.tow=null;if(!this.low()&&this.F.state!=='plunge')this.block(this.pos);return 0}
 thaws(id){super.thaws(id);const f=this.f,m=this.m,S=f.state;m.thaws();if(f.state!==S)this.plays('idle',{fade:.3});if(this.woke){if(S==='sleep')m.knocked();else if(S==='home'){m.go('stalk');f.cool=.5}}}
 lives(){return!this.f.dead}
 kin(){return this.targets().map(t=>t.id)}
 /* ---- the Hanged Man's Hand (js/relic-hand.js): they hold him by the crown ---- */
 grips(){const f=this.f;if(f.dead||this.m.down>.2)return[];const [x,z]=this.out(0,SHAPE.deep*.6);return[{id:'enemy',name:'latch',x,y:f.y+3.1,z,nx:Math.sin(f.face),ny:0,nz:Math.cos(f.face),r:.7}]}
 seized({to,k}){if(this.iced)return false;return this.m.seized(to,k)?.5:false}
 mired(t){this.m.mire=Math.max(this.m.mire,t)}

 /* ---- killed ---- */
 kill(){const f=this.f,F=this.F,b=this.body;F.stop=.16;F.over=1e-3;F.note('kill');F.tow=null;b.beamAim=null;this.fx.jolt(Math.sin(f.face),Math.cos(f.face),14);if(!this.low()&&F.state!=='plunge')this.block(this.pos);const {way,by,over}=this.falls(),back=way<0;f.way=way;f.lean=f.face+by;f.over=over;this.plays('die',{back});if(b.prone){/* he lay already, or was on his way down: there he stays */f.way=1;f.lean=f.face;f.over=false}if(f.over)b.wide=2.9;const X=this.fx;X.tell(null);X.mark(null);X.cam.shake=1.1;X.cam.fv-=24;X.spark=1.4;if(this.hud.left<9)this.hud.left=.01}
 // which way so much oak goes over: backwards, unless there is no room; or on his face. He looks for floor that holds all six metres of him and staggers round to it; at a brink, where there is none, he goes over the edge
 falls(){const f=this.f,A=this.arena,way=(s,by)=>{const q={x:f.x,z:f.z,face:f.face+by};let lies=0,deep=0,n=0,wall=0;for(let i=1;i<8;i++)for(const u of [-1.45,0,1.45]){const [x,z]=this.out(u,s*i*.88,q),t=A.top(x,z);n++;if(t>f.y+.6)wall++;else if(t>f.y-.5)lies++;else if(t<f.y-1.7&&i>2)deep++}const G=this.F.glass;/* among his bottles he goes down into them, if there is room */return{lies:lies/n,wall:wall/n,deep:deep/15,air:deep/n,glass:!!G&&G.floor.some(v=>{if(!v.big||!G.whole(v))return false;const c=Math.cos(q.face),n=Math.sin(q.face),dx=v.x-q.x,dz=v.z-q.z,w=(dx*n+dz*c)*s;return w>.8&&w<6&&Math.abs(dx*c-dz*n)<1.9})}};
  let best=null;for(const by of [0,.2,-.2,.4,-.4,.6,-.6,.8,-.8,1,-1,1.2,-1.2])for(const s of [-1,1]){const q=way(s,by),q0={x:f.x,z:f.z,face:f.face+by},over=q.deep>.72&&!q.wall,v=(q.lies>.97?3:over?2:q.lies-q.air*1.5-q.wall*1.5)-Math.abs(by)*.3+(q.glass&&q.lies>.9?.5:0)-(s>0?.05:0)-(this.under(s,q0)?.45+(o=>o?Math.max(0,o.d-2)*.3:9)(this.exit(s,q0)):0);/* and there is a way out for the hero, the shorter the better */if(!best||v>best.v)best={...q,v,way:s,by,over}}return best}
 // does the hero stand where he comes down
 under(s,q=this.f,r=.35){const p=this.pos,dx=p.x-q.x,dz=p.z-q.z,c=Math.cos(q.face),n=Math.sin(q.face),u=dx*c-dz*n,w=(dx*n+dz*c)*s;return w>-.3&&w<6.7+r&&Math.abs(u)<2+r}
 // the nearest place where the hero may stand and which he does not come down on, on foot and round whatever is in the way: {x,z,d metres to go}. null: there is none within reach, on a narrow bridge for one, and then he must not fall that way
 exit(s,q=this.f){const A=this.arena,p=this.pos,W0=A.gw,G=A.g,at=c=>[A.b.min.x+(c%W0+.5)*A.C,A.b.min.z+((c/W0|0)+.5)*A.C],c=Math.cos(q.face),n=Math.sin(q.face),in1=(x,z)=>{const dx=x-q.x,dz=z-q.z,u=dx*c-dz*n,w=(dx*n+dz*c)*s;return Math.abs(u)<SHAPE.half+.15&&Math.abs(w)<SHAPE.deep+.15?2:w>-.4&&w<7.4&&Math.abs(u)<2.6?1:0};
  let e=A.id(p.x,p.z);if(!G[e]){let b=9;for(let j=-3;j<4;j++)for(let i=-3;i<4;i++){const o=A.id(p.x,p.z)+i+j*W0,l=Math.hypot(i,j);if(G[o]&&l<b){b=l;e=o}}if(b===9)return null}
  const seen=new Map([[e,0]]),L=[e];for(let k=0;k<L.length;k++){const o=L[k],m=seen.get(o),[x,z]=at(o);if(!in1(x,z))return{x,z,d:m*A.C};if(m>34)return null;for(const j of [1,-1,W0,-W0]){const t=o+j;if(G[t]&&!seen.has(t)&&Math.abs(A.hy[t]-A.hy[o])<.6&&in1(...at(t))<2){seen.set(t,m+1);L.push(t)}}}return null}
 drift(dt){const f=this.f,b=this.body;if(f.over&&f.gone>=1)return;
  // the light goes first, then the balance; and at the brink the whole gate goes after it
  if(f.over&&b.tipA>1.05){if(!f.under){f.under=true;f.vy=0;this.note('falls')}f.vy=Math.min(f.vy+DEEP*dt,13);f.y-=f.vy*dt;const s=f.way*2.6*dt;f.x+=Math.sin(f.face)*s;f.z+=Math.cos(f.face)*s;f.gone=cl((f.sink=(f.sink||0)+dt)/2.7);if(f.gone>=1)this.note('gone',{y:+f.y.toFixed(0)})}
  // nobody is buried under him: whoever stands there is driven out by the wind of it, the shortest way there is, and in good time if that way is long. Against it nobody walks
  if(f.gone<.5&&!f.under&&!this.low()&&this.F.state!=='plunge')this.block(this.pos,dt);/* its foot is as solid dead as alive */
  // until he tips the hero can still walk to where he would come down. If there is no way out for him from there, or a long one, the gate goes over the other way
  if(b.tipA<.02&&!f.over&&f.st>(f.look??=.1)){f.look=f.st+.1;const e=!this.low()&&this.F.state!=='plunge'&&!b.prone&&this.under(f.way,{x:f.x,z:f.z,face:f.lean})?this.exit(f.way,{x:f.x,z:f.z,face:f.lean}):0;if(e===null||e.d>3.4){const n=this.falls();if(n.way!==f.way||n.over){f.way=b.way=n.way;f.lean=f.face+n.by;f.over=n.over;const h=this.floor(f.x+Math.sin(f.lean)*3.85*n.way,f.z+Math.cos(f.lean)*3.85*n.way);b.wide=n.over?2.9:h!=null&&Math.abs(h-f.y)<2?cl(1.46-Math.atan((h-f.y)/3.85),1.1,1.75):1.46}}}
  const q={x:f.x,z:f.z,y:f.y,face:b.fell?f.face:f.lean},go=!f.under&&b.tipA>.05&&f.gone<.5&&!this.low()&&this.F.state!=='plunge'&&this.under(f.way,q)?this.exit(f.way,q):0;
  if(go){if(b.tipA>.35||go.d>1.2){const p=this.pos,was={x:p.x,z:p.z},to=this.arena.path(p.x,p.z,go.x,go.z)||[go.x,go.z],x=to[0]-p.x,z=to[1]-p.z,l=Math.hypot(x,z)||1,v=this.F.vel,k=Math.min(l,(Math.max(5.5,Math.min(11,go.d/Math.max(.05,.16-.27*Math.log(b.tipA))/* seconds until he is down */))+Math.max(0,-(v[0]*x+v[1]*z)/l))*dt);p.x+=x/l*k;p.z+=z/l*k;this.arena.keep(p,this.F.rule.R0,was)}}
  else if(go===null&&b.tipA>.35){const p=this.pos,was={x:p.x,z:p.z},[u,w]=this.own(p.x,p.z),free=s=>{const q=this.out(s*2.8,w);return this.arena.on(q[0],q[1],.3)},s=free(u<0?-1:1)||!free(u<0?1:-1)?u<0?-1:1:u<0?1:-1,k=(f.side0??=s)*7*dt;p.x+=Math.cos(f.face)*k;p.z-=Math.sin(f.face)*k;this.arena.keep(p,this.F.rule.R0,was)}
  if(!b.fell&&!f.under)f.face+=cl(turn(f.lean,f.face),-dt*.95,dt*.95);
  b.root.position.set(f.x,f.y,f.z);b.root.rotation.set(0,f.face,0);b.update(dt,{wind:this.world.wind});if(f.under)b.setGone(f.gone);else f.gone=b.gone;
  /* whatever is as high as he is just where he comes, and what lies under him when he is down */const G=this.F.glass,t=b.tipA,s=f.way||-1;if(G&&t>.05&&!f.under&&!f.lain){for(const v of G.list){const [u,w]=this.own(v.x,v.z),e=w*s;if(e<-.3||e>6.7+v.r*.6||Math.abs(u)>2+v.r*.8)continue;if(v.y+v.h>=e/Math.tan(Math.min(t,1.5))-.25)G.smash(v.i,'fall',[Math.sin(f.face)*s+(v.x-f.x)*.2,Math.cos(f.face)*s+(v.z-f.z)*.2],2.6,e<6.7&&Math.abs(u)<2)}if(b.fell)f.lain=true}}

 /* ---- what the rules tell, as it happens ---- */
 hears(k,d={}){const f=this.f,F=this.F,X=this.fx,m=this.m,b=this.body,Q=this.Q;if(!f||!X)return;this.snd.told?.(k,d,m);if(k==='zone')return;if(k==='state')F.note('foe',d);else F.note(k,{hp:f.hp,...d});
  const s=Math.sin(f.face),c=Math.cos(f.face),n=this.near(),shake=v=>{X.cam.shake=Math.max(X.cam.shake,v*n)},at=(x=0,z=0)=>{const [u,w]=this.out(x,z);return{x:u,y:f.y,z:w,face:f.face}};
  if(k==='state'){const S=d.s;this.gait=S==='stalk'?0:undefined;if(d.part==='wind'){this.plays(S,{fade:.18,wind:d.wind,rest:after(S,m),side:d.side,fury:m.fury,combo:!!d.second,back:!!d.second&&S==='reap',beats:S==='knock'?W.knock.beats.map(t=>t*m.P.wind):undefined});if(SAY[S])this.say(S,...SAY[S],3.2)}
   else if(S==='answer'){f.met=true;this.plays('answer');this.say('knock','The Last Door','You knocked. Something on the other side is knocking back.',3.2)}
   else if(S==='wake')this.plays('wake');
   else if(S==='sleep'){this.plays('sleep');b.phase=1;Q?.clear()}
   else if(S==='reel'){this.plays('reel',{len:W.reel.len});this.say('open','His grip is broken','Both doors are open. Every blow you land now goes deeper.',3.6)}
   else if(S==='tear'){this.plays('tear',{len:W.tear.len});this.say('tear','A hinge gives','One leaf hangs loose. He is stronger for it.',3.4)}
   else if(S==='rage'){this.plays('rage',{len:W.rage.len});this.say('rage','It will not stay shut','What he held back is coming out.',3.4)}
   else if(S==='stagger'||S==='seized'){this.plays('idle',{fade:.15});b.flinch(-s,-c,S==='stagger'?2.2:1.4)}
   if(m.phase===0&&S==='stalk')this.say('shut','The Last Door','He holds it shut with both hands. Hit him while he is open, and never stand in front.',5)}
  else if(k==='locked')Q?.locked?.(d.by);
  else if(k==='contact'){const by=d.by;
   if(by==='pull'){X.jolt(s,c,15*n);shake(.75);X.cam.fv-=11*n;this.wind(.5,10);Q?.slam({...at(0,.9),k:1.25})}
   else if(by==='clap'){F.stop=Math.max(F.stop,.05*n);X.jolt(s,c,20*n);shake(1.2);X.cam.fv-=17*n;this.wind(1,16);Q?.clap(at(0,2.1))}
   else if(by==='stamp'){F.stop=Math.max(F.stop,.045*n);X.jolt(0,1,17*n);shake(1.3);X.cam.fv-=16*n;this.wind(1,18);Q?.stamp(at(),W.stamp.R);b.kn=2.6}
   else if(by==='fall'){F.stop=Math.max(F.stop,.085*n);X.jolt(s,c,24*n);shake(1.6);X.cam.fv-=22*n;this.wind(1.2,20);Q?.fall(at(),W.fall)}
   else if(by==='kick'){X.jolt(c*d.side,-s*d.side,8*n);shake(.55);this.wind(.35,7);Q?.kick(at(),d.side)}
   else if(by==='reap'){X.jolt(c*d.side,-s*d.side,10*n);shake(.7);this.wind(.45,9);Q?.reap(at(),d.side)}
   else if(by==='beam'){X.jolt(-s,-c,13*n);shake(.8);X.cam.fv+=12*n;this.wind(.6,14);this.day0=1;Q?.opens(at(0,1),1.2);for(const i of [0,1,2])this.world.own?.surge?.(i,.45)}
   else if(by==='knock'){X.jolt(0,1,(6+5*d.index)*n);shake(.5+.25*d.index);this.wind(.2+.12*d.index,6+3*d.index);Q?.knock(at(1.1,1.2),d.index)}
   else if(by==='brace'){X.jolt(0,1,9*n);shake(.7);Q?.volley(at(),d.index)}}
  else if(k==='draws'){Q?.draws?.(at());shake(.3)}
  else if(k==='turns')this.world.own?.surge?.(0,.35);
  else if(k==='rises')shake(.3);
  else if(k==='breaks'){X.jolt(-s,-c,16*n);shake(1);X.cam.fv+=16*n;this.wind(.9,16);this.day0=1.2;Q?.opens(at(0,1),2);F.stop=Math.max(F.stop,.10);for(const i of [0,1,2])this.world.own?.surge?.(i,.6)}
  else if(k==='bursts'){X.jolt(-s,-c,16*n);shake(1.25);X.cam.fv+=14*n;this.wind(1,18);this.day0=1.1;Q?.phase(d.phase,at(-1.3,.7));Q?.opens(at(0,1),d.phase>1?2.4:1.3)}
  else if(k==='hit'){const p=this.pos;if(d.by==='crush'){shake(1.2);X.cam.fv-=12;Q?.slam({x:p.x,y:p.y,z:p.z,face:f.face,k:.6})}else if(d.by==='beam'||d.by==='brace')Q?.sears?.(p);if(['kick','reap'].includes(d.by))X.jolt(c*f.side,-s*f.side,9)}
  else if(k==='dies')this.kill()}
 // what the body tells of itself
 heard(e){const f=this.f,X=this.fx;if(!f||!X)return;const n=e.name,p=e.position||f,q=this.near();if(f.under&&n!=='gone')return;this.snd.heard?.(e,this.m);
  if(n==='footstep'&&!e.both){const w=e.strength??1;if(w>.25)this.Q?.foot?.(p,w,this.m.phase);if(q>.4)X.jolt(0,1,3.4*q*w);X.cam.shake=Math.max(X.cam.shake,.24*q*w);this.world.trail?.press(p.x,p.z,.44,.9)}
  else if(n==='knocks'&&f.state==='answer'){this.F.stop=Math.max(this.F.stop,.03+.02*e.index);X.jolt(Math.sin(f.face),Math.cos(f.face),7+e.index*7);X.cam.shake=Math.max(X.cam.shake,(.55+.4*e.index)*q);X.cam.fv-=5+6*e.index;this.wind(.25+.25*e.index,6+e.index*5);this.Q?.shed?.(14+e.index*16);this.Q?.raps?.({x:f.x,y:f.y,z:f.z,face:f.face},e.index)}
  else if(n==='light_bursts'&&['wake','die'].includes(f.state)){X.jolt(-Math.sin(f.face),-Math.cos(f.face),20*q);X.cam.fv+=16*q;X.cam.shake=Math.max(X.cam.shake,1.5*q);this.day0=1.3;this.wind(1.1,20);const p0={x:f.x,y:f.y,z:f.z,face:f.face};f.dead?this.Q?.opens(p0,2):this.Q?.wakes?.(p0)}
  else if(n==='closes'&&f.state==='wake'){this.F.stop=Math.max(this.F.stop,.06);X.jolt(Math.sin(f.face),Math.cos(f.face),18*q);X.cam.shake=Math.max(X.cam.shake,1.2*q);X.cam.fv-=14*q;this.wind(.9,18);const [x,z]=this.out(0,.9);this.Q?.shuts?.({x,y:f.y,z,face:f.face})}
  else if(n==='strains')this.Q?.strains?.(e);
  else if(n==='crashes'){X.cam.shake=Math.max(X.cam.shake,1.6*q);X.cam.fv-=22*q;X.jolt(0,1,20*q);this.wind(1.1,20);this.Q?.fall({x:f.x,y:f.y,z:f.z,face:f.face+(f.way<0?Math.PI:0)},W.fall);if(!f.under)this.Q?.grave?.(f.x,f.y,f.z,f.face+(f.way<0?Math.PI:0))}
  else if(n==='gone')f.gone=1}

 /* ---- the picture ---- */
 // the air he moves: chains, lanterns, flames, whatever is loose
 wind(k,R0){const f=this.f;this.fx.booms.push({x:f.x,y:f.y,z:f.z,r:.2,k,R:R0})}
 clear(){this.Q?.clear()}
 // steel into old oak; and when he stands open, into what burns behind it
 cut(p,o,crit){const f=this.f,m=this.m,X=this.fx,l=Math.hypot(...o)||1,x=o[0]/l,z=o[1]/l,soft=m.soft;X.spark=crit||soft?1.3:.75;stage.hitAt.position.set(p.x+(this.pos.x-p.x)*.35,p.y+.2,p.z+(this.pos.z-p.z)*.35);if(this.Q)this.Q.struck(p,[x,z],{crit,soft,face:f.face});else{const g=X.g;for(let i=0;i<(crit?46:26);i++){const v=1+R()*4;g.bit(p.x+pn()*.14,p.y+pn()*.22,p.z+pn()*.14,x*v+pn()*1.5,.5+R()*2.8,z*v+pn()*1.5,.5+R()*.7,.007+R()*.010,2,1)}}
  if(soft){this.body.surge=Math.max(this.body.surge,.8);this.body.blow=Math.max(this.body.blow,.6)}X.cam.shake=Math.max(X.cam.shake,crit?.62:soft?.55:.32);X.cam.fv-=crit?16:soft?14:7;this.snd.struck?.({x:p.x,z:p.z,crit,soft,dir:this.F.sw?.dir})}
 show(raw,dt){const f=this.f,m=this.m,X=this.fx,Q=this.Q;stage.shine?.step(raw>0?dt:0);this.day0=(this.day0||0)*Math.exp(-raw*2.4);if(Q?.shakes){Q.shakes=0;X.cam.shake=Math.max(X.cam.shake,1.7);X.cam.fv+=20;X.jolt(0,1,22);this.day0=1.2;this.wind(1.2,22)}if(this.iced)return;this.hud.burn(f.dead?0:m.soft?1:0);if(dt<=0)return;if(Q){Q.signs(m);Q.step(dt,m,this.body);return}
  /* the old renderer: the nearest danger, as with every other enemy */const q=f.dead?null:m.zones.find(q=>q.dmg&&q.mine&&m.t<q.at),p=q&&cl((m.t-q.born)/Math.max(.1,q.at-q.born));X.mark(q&&q.kind!=='spot'?{x:q.x,y:f.y,z:q.z,face:q.face,r:q.r,R:q.R,p,...(q.kind==='lane'?{half:q.half}:{a:q.a,b:q.b})}:null);const o=f.dead?null:m.zones.find(q=>q.kind==='spot'&&!q.run&&m.t<q.at);X.tell(o?{x:o.x,y:f.y,z:o.z,R:o.R,p:cl((m.t-o.born)/Math.max(.1,o.at-o.born))}:null)}
 crown(){const f=this.f,h=this.m.down>.4?2:(this.body.height||4)*GROWN;return{x:f.x,z:f.z,top:f.y+h,low:f.y+h*.4,r:1}}
 bulk(){const f=this.f,b=this.body,lies=this.m.down>.4;return{parts:(lies?[1.2,3.2,5.2].map(w=>[0,w,1.6]):[-1.2,0,1.2].map(u=>[u,0,1])).map(([u,w,r])=>{const [x,z]=this.out(u,w);return{x,y:f.y,z,r,h:lies?1.5:6.4}}),see:.94,glow:1,alive:!f.dead||!f.under&&b.tipA<.5}}
 lamps(){const f=this.f,b=this.body,L=this.mine??=[day,blaze].map(o=>this.world.lamps.find(q=>q.on===o)),[l,h]=L,w=cl((b.open-.12)/.5)*(b.lit??1)*(f.dead||this.m.down>.4?0:1)/* on his face he lies on his own light */,put=(o,q,up,x,y,z)=>{q.up=up<.02?0:up;o.position.set(x,q.up?y:-90,z);o.updateMatrixWorld(true)};this.lum=(this.lum||0)+(Math.max(w*(.8+.5*Math.min(1,b.surge)),(b.beam.strength||0)*1.25,this.day0||0,f.dead?0:[0,.09,.26][this.m.phase]*(.9+.1*Math.sin(this.m.t*7)))-(this.lum||0))*.35;const [x,z]=this.out(0,2.7);put(day,l,this.lum,x,f.y+5,z);const B=this.Q?.blaze;put(blaze,h,B?.k||0,B?.x||0,B?.y||0,B?.z||0);return L}
}
