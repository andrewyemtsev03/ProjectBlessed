// The Broken Wheels: a pack of small ones in the red canyon court. Each is weak and falls in a few blows; together they hunt. Everything of the fight that is theirs is in this file; the interface is fight-foe.js, their bodies are Suri's (brokenwheel-small.js).
//  How they hunt. They lie in the sand like any broken cart wheel until somebody is among them, and get up one after the other. Then they go round him, spread out, cross behind his back, and one of them comes; sometimes a second right after it, sometimes two at once from two sides, sometimes one that only pretends.
//  What is always so (tools/vista/pack/test.mjs asks for every one of these):
//   warned   red iron means one thing: he is about to come. He stands WARN seconds with his rim spinning in the sand before he does, and only a rush hurts. Rolling, crossing, skidding and falling hurt nobody
//   two      never more than two of them are in a wind-up or a rush
//   fair     two rushes reach him together (one roll takes him through both) or so far apart that he can roll again. One that would come in between breaks off by itself (spare)
//   thrown   every hit throws them by its share of their health (hit-force.js): a longsword's fifth is a step, a thorn-iron's is some metres through the air. Whoever flies or lies does nothing until he is up again; whom the blow kills breaks where he comes down
//   held     whom the Hanged Man's Hand has hold of (relic-hand.js) lies pressed down where it is: it hunts, hurts and shoves nobody, blows wound it but move it nowhere. Let go, it gets up, goes round him and has to warn like any other
//   open     who misses runs on. Into a wall, or into another of them, and both lie there
//   free     nobody is penned in. Who goes far enough from their ground is chased a while, then they let him go, roll home and lie down, and with the last of them asleep it all starts over: every one is whole, the broken too. As long as he is in their court nobody sleeps or heals (the rule in fight-foe.js). Under the galleries, where they do not go, they wait for him outside
//  Sound: the class at the end of this file, which hears what everybody can hear by on(fn): everything there is, fn(name,{id,x,z,strength,..}): the bodies' own events (list at the top of brokenwheel-small.js) and the pack's: wakes, commits {two}, digs {strength} (three times while the iron glows, stronger each time), through, wounds, struck {dmg,crit,weight,weapon,p}, crash {into:'wall'|'wheel'}, spares, gives_up, home, broken {left}, last, won
//  Address: ?pack=1..6 how many (4). window.FIGHT.him is the Mind, .all the wheels
import * as THREE from 'three';
import {Foe} from './fight-foe.js';import {Sound as Wheels} from './fight-wheel.js';import {stage} from './fight-cast.js';import {prime} from './fight-fx.js';import {createBrokenWheel} from './brokenwheel.js';import {SMALL,touching} from './brokenwheel-small.js';import {KNOCKBACK,step} from './hit-force.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2,R=Math.random,pn=()=>R()*2-1,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
// metres, seconds. The numbers of the bodies are SMALL's
export const PACK={many:4,hp:165,dmg:28,
 warn:.80,              // from the first turn of the rim in the sand until he comes
 near:2.5,far:7.6,      // from how far they come
 ring:5.1,              // how far off they go round him
 bend:1.5,              // how sharply a rush still turns after him, radians a second
 run:[.12,.26],on:4.6,  // how long he runs on once he is past; and how near a wall or another of them has to be for him to run on until he is in it
 breath:.55,            // after a rush that met nothing he rolls slowly for so long: the time to strike him
 near2:4.4,flee:6.6,legs:2.2,/* a hero who comes for one that waits: from so near on he gives way, so fast (the hero has 4.6), and so long before he is out of breath */
 apart:.80,together:.15,// two rushes: at least so far apart, or at most
 wake:8.5,lair:[1,-4.5],leash:14.5,patience:3.2,
 down:1.25,             // how long he lies after a fall of his own making
 thrown:2.4,breather:.65,// how long he lies after a throw: he is out of reach of the next blow, so he is out of the hunt for longer instead. And so long at least until another comes
 homes:[[-5.4,-3.4,.5],[-1.2,-6.4,2.2],[3.9,-5.2,3.9],[7.0,-1.4,5.2],[-3.4,.2,1.3],[1.2,-2.6,3.1]]};
const W=PACK,HERO=.30,TOUCH=SMALL.size*.4+HERO;/* his middle that far before the hero's is a hit */
export const look={pack:{lamp:{full:32,range:6.5,color:[1,.21,.025]}}};
// seconds until he has covered d metres in a rush, from v metres a second
const eta=(d,v)=>{const a=SMALL.gain,m=SMALL.rush;d=Math.max(0,d);const t=(m-v)/a,s=(v+m)/2*t;return d<=s?(Math.sqrt(v*v+2*a*d)-v)/a:t+(d-s)/m};

/* ---- the bodies, and two lamps for whoever is about to come ---- */
let bodies=[],glows=[];
export async function cast({ctx,place}){const n=Math.round(cl(+new URLSearchParams(location.search).get('pack')||W.many,1,6)),e=place.anchors.hero_entry;stage.closed=true;stage.spots={first:[e.position[0],e.position[2]-6,Math.PI],again:[e.into_fight[0],e.into_fight[2]-1.2,Math.PI]};
 bodies=[];for(let i=0;i<n;i++)bodies.push(await createBrokenWheel({assets:ctx.assets},{size:SMALL.size,look:i%4,tone:i>3?.8:.35}));stage.enemy=bodies[0];stage.real.enemy=true;stage.size=1;const l=look.pack.lamp;
 glows=[0,1].map(()=>{const o=new THREE.Object3D();o.position.y=-90;place.root.add(o);return o});return glows.map(on=>({pos:[0,-90,0],on,color:[...l.color],power:1e-3,full:l.full,radius:.07,range:l.range,kind:'steady',near:.04,each:1,shadow:false,air:false,fight:'foe'}))}
export const enter=w=>{for(const b of bodies){b.enter(w);b.live=null;w.bends?.(b);prime(w,b.root);b.shine=4.5/* under this sun the iron has to glow more to be seen glowing */;w.own?.roll?.(b)}if(w.own&&!w.own.soil)w.own.soil=true/* what the fight throws up is sand here, no snow (gpu/fight-fx.js) */};

export class Mind extends Foe{
 constructor(F){super(F);this.words={over:['The pack is broken','Press R to fight them again'],dead:['They roll over you','Every soul comes back']};this.ears=new Set([(n,e)=>this.snd.hear?.(n,e)]);this.lb=[];
  this.all=bodies.map((b,i)=>{const M=this,q={i,id:'wheel'+(i+1),b,max:W.hp,home:W.homes[i],get x(){return this.at.x},get y(){return b.root.position.y},get z(){return this.at.z},get r(){return this.at.r},get h(){return b.fell?.55:SMALL.size*1.05},get open(){return b.fell||['skid','hop'].includes(b.state)},hurt(s){if(this.iced)M.icechips(this,s);else M.strikes(this,s)},burn(d){M.burns(this,d)},parried(sec){if(!this.iced)M.turned(this,sec)}};
   b.ground=(x,z)=>this.arena.y(x,z);b.open=(x,z)=>{const p=b.root.position,f=(a,c)=>this.free(a,c,p.y);return f(x,z)&&f((x+p.x)/2,(z+p.z)/2)&&(b.state!=='thrown'||/* never into a nook he cannot roll out of again */f(x+1.15,z)&&f(x-1.15,z)&&f(x,z+1.15)&&f(x,z-1.15)||!(f(p.x+1.15,p.z)&&f(p.x-1.15,p.z)&&f(p.x,p.z+1.15)&&f(p.x,p.z-1.15)))};b.onEvent(e=>this.heard(q,e));return q});this.max=W.hp*this.all.length;this.bars();
  this.grounds()}
 /* their ground: what hangs together with their lair, without nooks nobody can roll out of, and only what the camera sees. Under the galleries they would fight him where the player sees neither */
 grounds(){const A=this.arena,g=A.gw,q=[A.id(...W.lair)],up=Math.tan((this.world.place.camera?.pitch||44)*Math.PI/180);this.roofed=(x,z,y)=>{for(let s=.6;s<7;s+=.3)if(A.top(x,z+s)>y+.7+s*up)return true;return false};const dim=c=>this.roofed(A.b.min.x+(c%g+.5)*A.C,A.b.min.z+((c/g|0)+.5)*A.C,A.hy[c]);this.ok=new Uint8Array(A.g.length);this.ok[q[0]]=1;for(let k=0;k<q.length;k++)for(const o of [1,-1,g,-g]){const c=q[k]+o;if(A.g[c]&&!this.ok[c]&&Math.abs(A.hy[c]-A.hy[q[k]])<.3&&!dim(c)){this.ok[c]=1;q.push(c)}}
  /* gap: how many cells of room there are round each. out: the next cell on the way from each of them to the lair, rather through the open than along a wall. Who is caught somewhere follows it (leads) */const ok=this.ok,gap=this.gap=new Uint8Array(ok.length).fill(9),N4=[1,-1,g,-g];for(let c=0;c<ok.length;c++)if(!ok[c])gap[c]=0;for(let d=1;d<6;d++)for(let c=0;c<ok.length;c++)if(gap[c]===9&&N4.some(o=>gap[c+o]===d-1))gap[c]=d;const out=this.out=new Int32Array(ok.length).fill(-1),far=new Float32Array(ok.length).fill(1e9),L=[[A.id(...W.lair)]];far[L[0][0]]=0;out[L[0][0]]=L[0][0];for(let k=0;k<L.length;k++)for(const c of L[k]||[])if(far[c]===k)for(const o of N4){const e=c+o,w=k+(gap[e]<4?4:1);if(ok[e]&&w<far[e]){far[e]=w;out[e]=c;(L[w]??=[]).push(e)}}}
 on(fn){this.ears.add(fn);return()=>this.ears.delete(fn)}
 say(name,q,o={}){const p=q?.b.root.position;for(const fn of this.ears)fn(name,{id:q?.id,x:p?.x,z:p?.z,...o})}
 get live(){return this.all.filter(q=>!q.dead)}

 reset(){this.t=0;this.mode='sleep';this.next=0;this.crossing=3;this.way=R()<.5?1:-1;this.lost=0;this.both=0;this.passed=null;this.hits=[];this.ending=0;this.hid=null;for(const q of this.all){Object.assign(q,{mend:0,hp:q.max,dead:false,gone:0,v:0,om:0,cool:0,whirl:0,flung:false,poise:0,shoved:null,falls:null,think:0,steer:null,slow:0,legs:W.legs,runs:0,pace:1,cross:null,jam:0,lost:0,late:0,caught:0,soft:false,last:-9,told:0,wait:0,past:0,met:false,hit:false,pair:null,shy:R()<.4,bed:true});this.lay(q,true)}this.F.f={x:W.lair[0],z:W.lair[1],y:0,r:.3,face:0,state:'sleep',st:0,dead:false,hp:this.max};this.sum(0)}
 // he lies in the sand as if he had lain there for years: down, and so long that he never throws himself about
 lay(q,put){const b=q.b;if(put){q.broke=null;b.root.visible=true;b.reset();b.root.position.set(q.home[0],this.arena.y(q.home[0],q.home[1])??0,q.home[1]);b.root.rotation.set(0,q.home[2],0);b.setGone(0)}b.play('down',{length:1e9});b.ember=b.heat=0;q.v=q.om=0;q.bed=true;q.at=b.stance()}

 /* ---- what the Fight and the weapons ask ---- */
 // there is no one body here for fight.js to bump into and strike at: each of them is met by himself (targets)
 solid(){return false}reach(){return .3}open(){return false}mid(){return .6}shove(){}
 targets(){return this.live.map(q=>({id:q.id,small:true/* no boss: frost-bind.js */,x:q.x,y:q.y,z:q.z,r:q.r,h:q.h,open:q.open,hp:q.hp,max:q.max,hurt:s=>q.hurt(s),burn:d=>q.burn(d),parried:t=>q.parried(t)}))}
 shown(){return this.mode==='hunt'||this.mode==='home'||this.ending>0&&this.ending<2.6}
 bulk(){return{parts:this.live.map(q=>({x:q.x,y:q.y,z:q.z,r:.35,h:q.h})),alive:true}}
 crown(){const q=this.live.sort((a,b)=>a.z-b.z)[0]||this.all[0];return{x:q.x,z:q.z,top:q.y+SMALL.size,low:q.y+.4,r:.4}}
 // without the two-handed weapons (weapons-fight.js, which puts its own strike in the place of the Fight's) there is the old sword alone: it meets everybody within its reach
 get armed(){return Object.hasOwn(this.F,'strike')}
 thing(){if(this.armed)return null;const F=this.F,a=F.aim;return this.live.map(q=>({q,k:Math.hypot(q.x-a.x,q.z-a.z)+Math.hypot(q.x-F.pos.x,q.z-F.pos.z)*.6})).sort((a,b)=>a.k-b.k)[0]?.q??null}
 struck(){if(this.armed)return false;const F=this.F,L=F.rule,p=F.pos,D=F.sw.dir,X=Math.sin(F.face),Z=Math.cos(F.face);let any=false;for(const q of this.live){const x=q.x-p.x,z=q.z-p.z,d=Math.hypot(x,z);if(d>=L.REACH+q.r||!(d<.9||Math.abs(turn(Math.atan2(x,z),F.face))<L.ARC))continue;const crit=R()<(q.open?L.CRIT.open:L.CRIT.plain),dmg=Math.round((L.DMG[0]+R()*(L.DMG[1]-L.DMG[0]))*(crit?L.CRIT.by:1)),way=[Z*D*.8+X*.7,-X*D*.8+Z*.7];any=true;F.stop=Math.max(F.stop,.095);q.hurt({dmg,crit,way,weight:1,p:[p.x+x*.75,p.y+.6,p.z+z*.75],strike:{dir:D,weapon:'longsword'}});F.fx.jolt(way[0],way[1],13);F.note('strike',{dmg,crit,target:q.id,hp:Math.max(0,q.hp)})}return any}

 /* ---- the ground ---- */
 free(x,z,y=0){const A=this.arena,b=A.b;if(x<b.min.x+.5||x>b.max.x-.5||z<b.min.z+.5||z>b.max.z-.5)return false;const i=A.id(x,z);return!!this.ok[i]&&Math.abs(A.hy[i]-y)<.45}
 // how far he can go on, bending om at v metres a second
 room(q,om,len){const p=q.b.root.position,v=Math.max(2,q.v);let x=p.x,z=p.z,a=q.b.root.rotation.y;for(let s=.3;s<=len;s+=.3){a+=om/v*.3;x+=Math.sin(a)*.3;z+=Math.cos(a)*.3;if(!this.free(x,z,p.y))return s}return len}
 sees(ax,az,bx,bz){return this.arena.line(ax,az,bx,bz,.45)}

 /* ---- one moment ---- */
 step(dt,raw){const F=this.F,p=this.pos;this.t+=dt;this.f.st+=dt;if(this.ending)this.ends(raw);
  if(this.mode==='sleep'){if(!F.fallen&&this.live.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<W.wake))this.wake()}
  else if(this.mode==='hunt'){this.leave(dt);if(this.mode==='hunt'&&!F.fallen)this.hunt(dt)}
  for(const q of this.all)if(q.mend)this.mends(q,dt);for(const q of this.live)if(!q.iced)this.brain(q,dt);for(const q of this.all)if(q.broke){if((q.broke.t+=raw)>=q.broke.hold&&q.gone<1){q.gone=1;q.b.root.visible=false}}else if(!q.iced)this.flies(q,dt);this.meet(dt);
  for(const q of this.all)if(!q.iced&&!q.broke&&(!q.b.asleep||q.b.gone>0)){q.b.hero=q.bed||F.fallen?null:this.pos;q.b.update(dt,{wind:this.world.wind})}for(const q of this.live)q.at=q.b.stance();this.body2(dt);this.stands(dt);this.sum(dt);this.rolls()}
 sum(){const f=this.f;let hp=0,b=null,D=1e9;for(const q of this.live){hp+=q.hp;const d=Math.hypot(q.x-this.pos.x,q.z-this.pos.z);if(d<D){D=d;b=q}}f.hp=hp;if(b){f.x=b.x;f.y=b.y;f.z=b.z;f.r=b.r}this.write()}
 // one loop for all that roll: the one that is loudest where he stands
 rolls(){let at=null,v=0,most=0;for(const q of this.live)if(!q.bed&&!q.b.fell){const k=q.v/(1+(this.dist(q)/9)**1.8);if(k>most){most=k;v=q.v;at=[q.x,q.z]}}this.snd.hum?.(v*1.3,at)}
 wake(){for(const q of this.all)if(q.mend&&q.dead)this.mends(q,1);this.mode='hunt';this.F.go('hunt');this.lost=0;this.next=1.7;this.crossing=3.5;const p=this.pos;[...this.live].sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z)).forEach((q,i)=>{q.late=.06+i*.24});this.say('wakes');if(!this.told.met){this.told.met=1;this.hud.caption('The Broken Wheels','When the iron glows, it is coming. Roll, and let it find the wall.',6.5)}}
 // he is far from their ground: they follow for a while and let him go. A hero who has fallen is let be as well
 leave(dt){const F=this.F,p=this.pos,out=F.fallen||Math.hypot(p.x-W.lair[0],p.z-W.lair[1])>W.leash;this.hides(out);this.lost=out?this.lost+dt*(F.fallen?2:1):Math.max(0,this.lost-dt*2);if(this.lost<W.patience||this.live.some(q=>['wind','charge'].includes(q.b.state)))return;this.mode='home';this.F.go('home');for(const q of this.live)q.cross=null;this.say('gives_up')}

 // he stands under a gallery, where they do not go. That is not leaving: they go round a place out in the open before it, and nobody comes until he steps out
 hides(out){const p=this.pos;if(out||!this.roofed(p.x,p.z,p.y)){if(this.hid)this.next=Math.max(this.next,.8);this.hid=null;return}const dx=W.lair[0]-p.x,dz=W.lair[1]-p.z,l=Math.hypot(dx,dz)||1;let s=0;while(s<l&&!this.free(p.x+dx/l*s,p.z+dz/l*s,p.y))s+=.3;s=Math.min(l,s+3.5);this.hid={x:p.x+dx/l*s,z:p.z+dz/l*s}}
 // he left, and they sleep: what he broke sinks into the sand where it lies, and lies whole at home
 mends(q,dt){const t=q.mend;q.mend=t+dt;if(q.dead){q.gone=cl(t);q.b.setGone(q.gone);if(q.mend<1)return;this.lay(q,true);Object.assign(q,{dead:false,hp:q.max,late:.3,gone:1});q.b.setGone(1);return}q.gone=cl(2-t);q.b.setGone(q.gone);if(!q.gone)q.mend=0}

 /* ---- who comes, and when ---- */
 busy(){return this.live.filter(q=>!q.iced&&(q.b.state==='wind'||q.b.state==='charge'&&!q.past))}
 dist(q){const o=q.b.root.position;return Math.hypot(o.x-this.pos.x,o.z-this.pos.z)}
 // seconds until this one is upon him, if it came now or is on its way
 due(q){return eta(this.dist(q)-TOUCH,q.b.state==='charge'?q.v:3)}
 hunt(dt){const F=this.F,p=this.pos,L=this.live,n=L.length,busy=this.busy();
  if((this.crossing-=dt)<=0){/* one of those who wait goes over to the other side, behind his back */const c=L.filter(q=>q.b.state==='circle'&&!q.cross&&this.dist(q)<8),back=F.face+Math.PI,side=q=>Math.abs(turn(Math.atan2(q.x-p.x,q.z-p.z),back));if(n>2&&c.length>1){const q=c.sort((a,b)=>Math.abs(side(a)-1.4)-Math.abs(side(b)-1.4))[0];q.cross={t:0,leg:0,s:Math.sign(turn(Math.atan2(q.x-p.x,q.z-p.z),back))||1};this.note('cross',{id:q.id})}this.crossing=2.2+R()*2}
  if((this.next-=dt)>0||this.hid)return;const ready=L.filter(q=>{const o=q.b.root.position,d=this.dist(q);return q.b.state==='circle'&&q.cool<=0&&!q.cross&&d>W.near&&d<W.far&&this.sees(o.x,o.z,p.x,p.z)});if(!ready.length){this.next=.12;return}
  if(busy.length>1||busy.length&&(busy[0].pair||busy[0].b.state==='wind'&&busy[0].b.t<busy[0].b.len*.4||n<3&&!this.fury||F.safe>.2)){this.next=.1;return}
  const q=ready.sort((a,b)=>(a.last+a.bias||0)-(b.last+b.bias||0))[0],at=o=>Math.atan2(o.x-p.x,o.z-p.z);let mate=null;
  /* two at once: from two sides and from nearly as far. Not before he has met them one by one */if(this.both&&n>1){mate=busy.length?null:ready.find(o=>o!==q&&Math.abs(turn(at(o),at(q)))>1.1&&Math.abs(this.dist(o)-this.dist(q))<2.6);if(!mate&&(this.both-=.1)>0){/* they wait until two of them stand right for it */this.next=.1;return}this.both=0}
  this.commit(q,mate);if(mate)this.commit(mate,q);else if(this.t>5&&n>1&&R()<(n<4?.45:.34))this.both=1.0;if(mate);else if(ready.length>1&&R()<.35){const o=ready.find(o=>o!==q&&this.dist(o)<5.6);if(o){o.b.play('feint');o.cool=.8;o.v=0}}this.say('commits',q,{two:!!mate});this.note('commits',{ids:[q.id,mate?.id].filter(Boolean)});
  this.next=n===1?.35+R()*.3:busy.length?.6+R()*.5:(R()<.65?.15:.4+R()*.5)}
 commit(q,mate=null){q.last=this.t;q.bias=R()*2.5;q.pair=mate;q.wait=0;q.met=q.hit=false;q.past=q.runs=0;q.v=0;q.om=0;q.cross=null;q.warned=this.F.clock;q.jet=0;q.b.play('wind',{speed:SMALL.wind/W.warn})}
 // may he come now? Not at one who still smarts, and never so that it falls between another's rush and the hero's next roll
 may(q){const F=this.F,T=this.due(q);if(F.safe>T-.05||F.cd>T-.12&&F.state!=='dodge'||F.state==='dodge'&&F.cd>T-.12)return false;for(const o of this.live)if(o!==q&&o.b.state==='charge'&&!o.past&&!o.met&&!o.hit){const g=Math.abs(this.due(o)-T);if(g>W.together*.7&&g<W.apart+.05)return false}return true}
 // two on their way, the second neither with the first nor well after it; or the hero has just rolled through one and cannot roll again before the next: that one gives up its rush, and it hurts nobody
 spare(q){const F=this.F,T=this.due(q);if(T>.75)return false;let no=false;for(const o of this.live)if(o!==q&&o.b.state==='charge'&&!o.past&&!o.met&&!o.hit){const g=T-this.due(o);if(g>W.together&&g<W.apart)no=true}
  if(!no&&this.passed&&this.passed.id!==q.id&&F.clock-this.passed.t<.9){const safe=F.state==='dodge'&&F.st+T+.16<F.rule.ROLL.safe;if(!safe&&F.cd>T-.10)no=true}if(!no)return false;this.note('spares',{id:q.id,due:+T.toFixed(3)});this.say('spares',q);this.skid(q);return true}
 skid(q){const p=this.pos,o=q.b.root.position,s=turn(Math.atan2(p.x-o.x,p.z-o.z),q.b.root.rotation.y);q.b.play('skid',{turn:cl(s||1,-2.6,2.6)*.85});q.pair=null;q.cool=.2+R()*.5}

 /* ---- one of them ---- */
 brain(q,dt){const F=this.F,b=q.b,S=b.state,o=b.root.position,yaw=b.root.rotation.y,p=S==='circle'&&this.hid||this.pos,dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz),to=Math.atan2(dx,dz),off=turn(to,yaw);q.cool=Math.max(0,q.cool-dt);q.poise=Math.max(0,q.poise-dt*.9);b.watch=this.mode==='hunt'?this.pos:null;
  if(S!=='wind')b.min=0;if(q.caught>0){/* under the hand he only throws himself about. Then he has to get up like anybody who fell */q.caught-=dt;if(q.caught>0){if(b.ended)b.play('down',{length:1.6});return}q.caught=0;q.cool=Math.max(q.cool,.5);if(b.state==='down')b.play('down',{length:.35});this.note('freed',{id:q.id});return}
  if(q.bed){if(this.mode==='hunt'&&(q.late-=dt)<=0){q.bed=false;b.play('rise',{turn:cl(off,-2.4,2.4)});q.cool=.6+R()*.6}return}
  if(S==='wind'){b.root.rotation.y+=cl(off*10,-6,6)*dt;/* sand and sparks from under the rim */this.dig(q,dt);if(!b.ended)return;q.wait+=dt;const m=q.pair;
   if(F.fallen||this.hid||q.wait>1.3){q.pair=null;b.play('circle');q.v=0;q.cool=.5;return}if(!this.sees(o.x,o.z,p.x,p.z))return;
   if(m){if(m.b.state!=='wind'&&m.b.state!=='charge'){q.pair=null;return}/* the farther one goes first, so that both are there at once */const g=this.due(q)-this.due(m);if(m.b.state==='wind'&&(!m.b.ended||g<-.03)||m.b.state==='charge'&&g<-.03)return;if(F.safe>this.due(q)-.05||F.cd>this.due(q)-.12)return}
   else if(!this.may(q))return;b.play('charge',{length:1.4});q.v=3;q.om=0;q.past=0;this.note('charge',{id:q.id,warned:+(F.clock-q.warned).toFixed(3),d:+d.toFixed(2),two:!!m});this.start(q);return}
  if(S==='charge'){if(!q.past&&(q.met||q.hit||Math.abs(off)>1.35||F.fallen))q.past=b.t;if(!q.past&&this.spare(q))return;
   const lead=Math.min(.35,this.due(q)),aim=turn(Math.atan2(dx+F.vel[0]*lead,dz+F.vel[1]*lead),yaw),om=q.past||F.state==='dodge'?0:cl(aim*6,-W.bend,W.bend),n=Math.max(1,Math.ceil(q.v*dt/.14));
   for(let i=0;i<n;i++){if(!this.go(q,dt/n,SMALL.rush,om,SMALL.gain))return this.crash(q,'wall');if(this.touch(q))return;if(this.ram(q))return}
   if(q.past){if(!q.runs){/* what lies before him? */const s=Math.sin(b.root.rotation.y),c=Math.cos(b.root.rotation.y),k=this.room(q,0,W.on),into=k<W.on-.2||this.live.some(a=>{if(a===q||a.bed||a.cross)return false;const x=a.b.root.position.x-o.x,z=a.b.root.position.z-o.z,on=x*s+z*c;return on>.3&&on<W.on&&Math.abs(x*c-z*s)<.55});q.runs=into?.62:W.run[0]+R()*(W.run[1]-W.run[0])}if(b.t-q.past>q.runs)this.skid(q)}else if(b.t>1.05)this.skid(q);return}
  if(S==='fall'||S==='thrown'){q.pair=null;if(b.ended)b.play('down',{length:S==='thrown'?W.thrown:W.down});return}
  if(S==='down'){if(b.ended){b.play('rise',{turn:cl(off,-1.6,1.6)*.8});q.cool=.5+R()*.4}return}
  if(['skid','hop','knock','feint','rise'].includes(S)){if(b.ended||S==='knock'&&q.flung&&!b.over&&b.t>.27){q.v=S==='skid'?1.2:0;q.om=0;q.slow=S==="skid"||S==="rise"?W.breath:0;if(S==='knock'){/* off he goes, out of reach of the next blow */q.legs=W.legs;q.slow=0;q.lost=0;if(q.flung){q.flung=false;q.whirl=.22;q.v=2.5}}b.play('circle')}return}
  if(S==='idle')b.play('circle');if(q.whirl>0){/* flung, he comes round on the spot and is off */q.whirl-=dt;b.root.rotation.y+=cl(turn(to+Math.PI*.8*this.way,yaw)*9,-13,13)*dt}
  if(this.mode==='home')return this.back(q,dt);
  // going round him
  let goal,bend,want=SMALL.circle;const see=this.sees(o.x,o.z,p.x,p.z);
  if(F.fallen){goal=to+this.way*1.7;if(d>7)goal=to}
  else if(!see){const w=(q.think2=(q.think2||0)-dt)<=0?(q.think2=.3,q.route=this.arena.path(o.x,o.z,p.x,p.z,.45)):q.route;goal=w?Math.atan2(w[0]-o.x,w[1]-o.z):to;want=SMALL.roll*1.1;q.cross=null}
  else if(q.cross){const c=q.cross,fx=Math.sin(F.face),fz=Math.cos(F.face);c.t+=dt;/* first to a point close behind his back, then out on the other side */const g=c.leg?[p.x-fx*1.6-fz*c.s*-4.2,p.z-fz*1.6+fx*c.s*-4.2]:[p.x-fx*2.5,p.z-fz*2.5],l=Math.hypot(g[0]-o.x,g[1]-o.z);goal=Math.atan2(g[0]-o.x,g[1]-o.z);want=6.4;if(l<1.1){if(c.leg)q.cross=null;else c.leg=1}if(c.t>2.4)q.cross=null;if(d<1.7)goal=to+Math.sign(off||1)*-1.7}
  else{const L=this.live,ring=W.ring+.45*Math.sin(q.i*2.4+this.t*.7)+(L.length===1?.4:0),side=this.way*(q.i===3?-1:1)/* the charred one goes the other way round */,k=cl((d-ring)*.8,-1,1);goal=to+side*(Math.PI/2)*(1-.85*k);let slow=1;/* spread out: who is close behind another holds back */for(const a of L)if(a!==q&&a.b.state==='circle'&&!a.cross&&(a.i===3)===(q.i===3)){const e=turn(Math.atan2(a.x-p.x,a.z-p.z),Math.atan2(-dx,-dz))*-side;if(e>0&&e<1.3)slow=Math.min(slow,.5+.5*e/1.3)}want=SMALL.circle*slow*(d>ring+1.5?1.5:1);
   /* he comes for this one: it gives way and draws him along, and the others have his back. The last one has nobody to do it for */const near=d<W.near2&&L.length>1&&F.vel[0]*-dx+F.vel[1]*-dz>d*1.2;if(near&&q.legs>0){q.legs-=dt;goal=to+side*2.3;want=W.flee;bend=9}else if(!near)q.legs=Math.min(W.legs,q.legs+dt*.45)}
  if(q.slow>0){q.slow-=dt;want=Math.min(want,1.5)}
  this.roll(q,dt,goal,want,bend)}
 // rolls the way he wants to, round what stands there and round the others
 roll(q,dt,goal,want,bend=SMALL.bend){const b=q.b,o=b.root.position,yaw=b.root.rotation.y;let om=cl(turn(goal,yaw)*4,-bend,bend);
  for(const a of this.live)if(a!==q){const e=a.b.root.position,dx=e.x-o.x,dz=e.z-o.z,d=Math.hypot(dx,dz);if(d<1.9){const s=turn(Math.atan2(dx,dz),yaw);if(Math.abs(s)<1.5){om-=Math.sign(s||1)*(1.9-d)*4.5;if(d<1.1&&Math.abs(s)<.7)want*=.55}}
   /* out of the way of one who comes, if he minds */if(a.b.state==='charge'&&!q.shy){const f=a.b.root.rotation.y,x=o.x-e.x,z=o.z-e.z,on=x*Math.sin(f)+z*Math.cos(f),by=x*Math.cos(f)-z*Math.sin(f);if(on>0&&on<5&&Math.abs(by)<1.1){om=cl(turn(f+(by<0?-1.4:1.4),yaw)*7,-7,7);want=6.5}}}
  if(q.lost>0)return this.leads(q,dt);
  if((q.think-=dt)<=0){q.think=.07;q.steer=null;const need=Math.max(1.5,q.v*.42);if(this.room(q,om,need)<need){let best=-1e9;for(let i=-6;i<=6;i++){const w=i/6*bend*1.7,k=this.room(q,w,need*1.6)*2-Math.abs(w-om)*.3;if(k>best){best=k;q.steer=w}}q.pace=.6}}
  if(q.steer!==null){om=q.steer;want*=q.pace}const x=o.x,z=o.z;this.go(q,dt,want,om,16);
  /* caught on something */q.jam=Math.hypot(o.x-x,o.z-z)<want*dt*.25?q.jam+dt:Math.max(0,q.jam-dt*3);if(q.jam>.45){q.jam=0;q.lost=.5;q.outs=0}}
 // caught in a corner or against a wall: he goes back the way that leads to the middle of the court, cell by cell, until there has been room round him for half a second. That way is always free, so he cannot stick
 leads(q,dt){const A=this.arena,b=q.b,o=b.root.position,g=A.gw,at=c=>[A.b.min.x+(c%g+.5)*A.C,A.b.min.z+((c/g|0)+.5)*A.C];let c=A.id(o.x,o.z);if(this.out[c]<0){/* beside his ground: the nearest cell of it */let best=1e9,e=c;for(let v=-6;v<=6;v++)for(let u=-6;u<=6;u++){const k=c+u+v*g;if(this.out[k]>=0&&u*u+v*v<best){best=u*u+v*v;e=k}}c=e}else c=this.out[c];
  const near=at(c);let to=near;for(let k=0,e=c;k<4;k++){e=this.out[e];if(e<0)break;const p=at(e);if(!this.straight(o,p))break;to=p}const a=turn(Math.atan2(to[0]-o.x,to[1]-o.z),b.root.rotation.y);b.root.rotation.y+=cl(a,-9*dt,9*dt);q.om=0;q.outs+=dt;
  if(!this.go(q,dt,Math.abs(a)<.5?3.2:.4,0,16)){/* too narrow to roll: he scrapes along */const X=near[0]-o.x,Z=near[1]-o.z,l=Math.hypot(X,Z)||1,s=Math.min(l,1.4*dt);o.x+=X/l*s;o.z+=Z/l*s}
  if(this.gap[A.id(o.x,o.z)]>=4)q.lost-=dt;if(q.lost<=0)q.slow=0;if(q.outs>2.5){q.outs=0;this.note('jams',{id:q.id,x:+o.x.toFixed(2),z:+o.z.toFixed(2)})}}
 straight(o,p){const d=Math.hypot(p[0]-o.x,p[1]-o.z),n=Math.ceil(d/.12);for(let i=1;i<=n;i++)if(!this.free(o.x+(p[0]-o.x)*i/n,o.z+(p[1]-o.z)*i/n,o.y))return false;return true}
 go(q,dt,want,om,push){const r=q.b.root,o=r.position;q.v+=cl(want-q.v,-push*1.3*dt,push*dt);q.om+=(om-q.om)*Math.min(1,dt*12);r.rotation.y+=q.om*dt;const x=o.x+Math.sin(r.rotation.y)*q.v*dt,z=o.z+Math.cos(r.rotation.y)*q.v*dt;const y=this.arena.y(o.x,o.z);if(y!==null)o.y+=(y-o.y)*Math.min(1,dt*18);if(!this.free(x,z,o.y)){q.v*=.3;return false}o.x=x;o.z=z;return true}
 // home, and down into the sand. Whoever comes near on the way has them all again
 back(q,dt){const o=q.b.root.position,[x,z]=q.home,d=Math.hypot(x-o.x,z-o.z);if(!this.F.fallen&&Math.hypot(this.pos.x-W.lair[0],this.pos.z-W.lair[1])<W.leash-2.5&&this.dist(q)<W.wake*.8){this.mode='hunt';this.F.go('hunt');this.lost=0;this.next=1;this.say('wakes',q);return}
  if(d<.8){q.b.play('fall');q.homed=true;return}const see=this.sees(o.x,o.z,x,z),w=see?[x,z]:(q.think2=(q.think2||0)-dt)<=0||!q.route?(q.think2=.3,q.route=this.arena.path(o.x,o.z,x,z,.45)||[x,z]):q.route;this.roll(q,dt,Math.atan2(w[0]-o.x,w[1]-o.z),Math.min(SMALL.roll,1.4+d*1.6))}


 /* ---- frozen (fight-foe.js): each by himself, the others hunt on. Nothing they do to him moves him either ---- */
 who(id){return this.all.find(q=>q.id===id)}
 frame(id){return this.who(id)?.b}
 ices(id){const q=this.who(id),b=q.b,p=b.root.position;if(q.pair)q.pair.pair=null;q.ice={x:p.x,y:p.y,z:p.z,a:b.root.rotation.y,cool:q.cool,up:b.hop,v:0,down:0};Object.assign(q,{iced:true,woke:false,pair:null,cross:null,shoved:null,v:0,om:0,cool:Infinity/* nobody sends him */});if(b.state==='charge')q.past||=b.t||1e-3;b.dust.on=false;b.play=b.flinch=()=>0}
 // where he was, whatever has pushed at him. In the air he comes down as he is
 stands(dt){for(const q of this.live)if(q.iced){const i=q.ice,r=q.b.root;if(i.down<i.up){i.v+=14*dt;i.down=Math.min(i.up,i.down+i.v*dt)}r.position.set(i.x,i.y-i.down,i.z);r.rotation.y=i.a;r.updateMatrixWorld(true);q.at=q.b.stance()}}
 // a blow on the ice: what it takes, and splinters. The last one breaks him with the ice: he stands cracked for a moment, then nothing is left of him (gpu/frost-bind.js shows it)
 icechips(q,s){if(q.dead)return;if(s.dmg>=q.hp){const v=s.push?.v??[s.way[0]*5,1,s.way[1]*5],i=q.ice;this.melts(q.id);q.b.root.position.y=i.y-i.down;q.broke={v:[...v],at:[...s.p],t:0,hard:cl((s.push?.metres??8)/8,.6,2.2),hold:.07+.028*Math.min(3,this.all.filter(o=>o.broke&&o.broke.t<=.02).length)};return this.strikes(q,s)}const [x,z]=s.way,k=s.weight;q.hp-=s.dmg;q.woke=true;this.splinters(V(...s.p),x,z,10+16*k*(s.crit?1.5:1));this.say('struck',q,{dmg:s.dmg,crit:s.crit,weight:k,weapon:s.strike?.weapon,p:s.p})}
 melts(id){const q=this.who(id);if(!q?.iced)return;const b=q.b,i=q.ice;delete b.play;delete b.flinch;q.iced=false;q.cool=i.cool;b.root.position.y=i.y;if(i.up){/* he is on the ground now, and lands */b.hop=0;if(b.state==='thrown')b.t=Math.max(b.t,b.flight.T);else if(b.state==='hop')b.t=Math.max(b.t,.27)}}
 thaws(id){const q=this.who(id);this.melts(id);if(q.b.state==='wind'||q.b.state==='charge'){q.b.play('circle');q.past=q.runs=0;q.cool=Math.max(q.cool,.8)}if(q.woke&&(this.mode==='sleep'||q.bed))this.rouse(q)}

 /* ---- what they run into ---- */
 touch(q){const F=this.F,b=q.b,p=this.pos,o=b.root.position;if(q.hit||q.met||F.fallen||Math.abs(p.y-o.y)>1.3||!b.under(p.x,p.z,HERO))return false;
  if(F.state==='dodge'&&F.st<F.rule.ROLL.safe){q.met=true;this.passed={id:q.id,t:F.clock};this.note('through',{id:q.id});this.say('through',q);return false}
  const s=Math.sin(b.root.rotation.y),c=Math.cos(b.root.rotation.y),e=(p.x-o.x)*c-(p.z-o.z)*s<0?-1:1,x=s+c*e*.6,z=c-s*e*.6,l=Math.hypot(x,z),due={cd:+Math.max(0,F.cd).toFixed(3),was:F.state,st:+F.st.toFixed(3)};q.met=true;
  if(!F.wound(x/l,z/l,{big:.95,dmg:W.dmg,again:false,from:q.id}))return b.state!=='charge';q.hit=true;q.cool=.8+R()*.8;b.play('hop',{x:-s,z:-c});this.note('hit',{id:q.id,hp:F.hp,...due});this.say('wounds',q,{hp:F.hp});return true}
 // into one of his own: he lies there, and often enough the other as well
 ram(q){for(const a of this.live)if(a!==q&&!a.bed&&!['hop','knock','thrown'].includes(a.b.state)&&touching(q.b,a.b)){if(!q.past&&a.b.state==='charge'&&!a.past&&this.dist(q)<2.2)continue;const o=q.b.root.position,e=a.b.root.position,x=e.x-o.x,z=e.z-o.z,l=Math.hypot(x,z)||1,f=q.b.root.rotation.y;if((x*Math.sin(f)+z*Math.cos(f))/l<.2)continue;
   const m=V((o.x+e.x)/2,o.y+.6,(o.z+e.z)/2);if(a.b.fell||a.caught>0)a.b.flinch(x/l,z/l,1.2);else a.b.play('knock',{x:x/l,z:z/l,k:1.25,over:a.b.state==='charge'||a.b.state==='wind'||R()<.3});a.pair=null;this.harm(a,20,x/l,z/l);this.crash(q,'wheel',m,a);return true}return false}
 crash(q,into,m,other){const b=q.b,f=b.root.rotation.y,o=b.root.position,s=Math.sin(f),c=Math.cos(f);m??=V(o.x+s*.6,o.y+.6,o.z+c*.6);b.impact(m.x,m.z,1);b.vel.set(-s*2.2,0,-c*2.2);b.play('fall');q.v=0;q.pair=null;q.cool=.6;this.note('crash',{id:q.id,into,with:other?.id,x:+o.x.toFixed(2),z:+o.z.toFixed(2)});this.say('crash',q,{into,with:other?.id,x:m.x,z:m.z,strength:1});this.splinters(m,s,c,into==='wheel'?34:22);this.sand({x:m.x,y:o.y,z:m.z,r:.5,k:.9,dx:-s,dz:-c});this.jolt(s,c,into==='wheel'?9:7,m);this.harm(q,into==='wheel'?20:14,-s,-c)}
 // the others: nobody stands inside of another, and none in the hero
 meet(dt){const L=this.live;for(let i=0;i<L.length;i++)for(let j=0;j<i;j++)if(!L[i].bed&&!L[j].bed&&touching(L[i].b,L[j].b)){const a=L[i].b.root.position,b=L[j].b.root.position,x=b.x-a.x,z=b.z-a.z,l=Math.hypot(x,z)||1,e=dt*1.5;if(!(L[i].caught>0)&&this.free(a.x-x/l*e,a.z-z/l*e,a.y)){a.x-=x/l*e;a.z-=z/l*e}if(!(L[j].caught>0)&&this.free(b.x+x/l*e,b.z+z/l*e,b.y)){b.x+=x/l*e;b.z+=z/l*e}}}
 body2(dt=0){const F=this.F,p=this.pos;if(['dodge','plunge','held','skill'].includes(F.state))return;for(const q of this.live){if(q.b.state==='charge'||q.b.hop>.4||q.caught>0)continue;const x=p.x-q.x,z=p.z-q.z,d=Math.hypot(x,z)||.01;let o=F.rule.R0+(q.b.fell?.30:.26)-d;if(o<=0){q.soft=false;continue}if(Math.abs(p.y-q.y)>1.3)continue;/* he stood in one that was held: it moves him aside, and does not throw him out */if(q.soft)o=Math.min(o,dt*1.6);const was={x:p.x,z:p.z},r=q.b.root.position,k=q.b.fell?.8:.35;p.x+=x/d*o*k;p.z+=z/d*o*k;F.arena.keep(p,F.rule.R0,was);if(this.free(r.x-x/d*o*(1-k),r.z-z/d*o*(1-k),r.y)){r.x-=x/d*o*(1-k);r.z-=z/d*o*(1-k)}}}

 /* ---- the hands out of the ground (relic-hand.js) ---- */
 // one hand for each of them. head: it is held for the whole time, none of them is torn loose before
 grips(){return this.live.map(q=>({id:q.id,name:q.id,x:q.x,y:q.y+q.at.top,z:q.z,nx:0,ny:1,nz:0,r:.42,head:true}))}
 // said again every moment as long as the fingers are shut. In the air nobody can be held
 seized({name}){const q=this.live.find(q=>q.id===name),b=q?.b;if(!q||b.state==='thrown'&&!b.fell||b.hop>.05)return false;
  if(!(q.caught>0)){Object.assign(q,{pair:null,cross:null,v:0,om:0,poise:0,flung:false,whirl:0,bed:false,late:0,lost:0,jam:0,shoved:null,homed:false,soft:true});b.vel.set(0,0,0);b.v.set(0,0,0);if(!['fall','down','thrown'].includes(b.state)){/* over, from however far he leans */const t=b.tilt;b.play('fall');b.tilt=Math.max(b.tilt,t);b.len=b.fallTime()+SMALL.lie}this.note('pinned',{id:q.id})}q.caught=.12;return .6}

 /* ---- being struck ---- */
 // b: the blow of a weapon (weapons.js): {dmg,way:[x,z],weight,p,crit,strike}
 strikes(q,s){if(q.dead)return;const b=q.b,[x,z]=s.way,k=s.weight;this.splinters(V(...s.p),x,z,10+16*k*(s.crit?1.5:1));this.say('struck',q,{dmg:s.dmg,crit:s.crit,weight:k,weapon:s.strike?.weapon,p:s.p});if(this.mode==='sleep'||q.bed)this.rouse(q);if(this.live.length>1)this.next=Math.min(this.next,.12)/* he is busy with one of them: that is when the others come */;q.hp-=s.dmg;const P=s.push;if(q.hp<=0)return this.kill(q,x,z,k,P);b.flinch(x,z,.6+.5*k);if(q.caught>0)return;if(P?.kind==='thrown'){this.next=Math.max(this.next,W.breather);return this.throws(q,P)}const step=P?.metres||0;
  /* a light cut only shakes him, a heavier one shoves him and spoils what he was about to do, a heavy one throws him off his rim. What comes on top of it sends him rolling: he is light, and is back among the others before the third blow */q.poise+=k;const slides=()=>{if(step)q.shoved={x:P.way[0]*step,z:P.way[1]*step,t:0}};if(b.fell||b.state==='rise')return slides();const over=k>=1.9||b.state==='charge'&&k>=.9,far=q.poise>=1.35;if(!(over||far||k>=.75||q.poise>=.95&&b.state==='wind'))return b.state==='charge'?undefined:slides();q.pair=null;q.v=0;q.cool=Math.max(q.cool,far?.9:.4);b.play('knock',{x,z,k:over?cl(.75+.45*k,.8,1.6):far?4.2:Math.max(.7,step/.69)/* he slides .69 m for every 1 of it */,over});if(over)this.note('toppled',{id:q.id});q.flung=far&&!over;if(over)q.poise=0;else if(far)q.poise=.95}
 // off the ground, so far as the blow was worth (hit-force.js). He comes down on his side, lies there and has to get up
 throws(q,P,dead){const b=q.b;Object.assign(q,{pair:null,cross:null,v:0,om:0,poise:0,flung:false,whirl:0,bed:false,late:0,shoved:null,homed:false,struck:new Set([q])});q.cool=Math.max(q.cool,.9);b.play('thrown',{x:P.way[0],z:P.way[1],metres:P.metres,rise:P.rise});this.note('thrown',{id:q.id,share:+P.share.toFixed(2),metres:+P.metres.toFixed(1),dead:!!dead});q.from=[b.root.position.x,b.root.position.z]}
 // what a throw does on the way: the ground under him, whoever he flies into, and, if he is dead already, the end of it
 flies(q,dt){const b=q.b,o=b.root.position;if(q.shoved){const s=q.shoved,k=step(s.t+dt)-step(s.t),x=o.x+s.x*k,z=o.z+s.z*k;s.t+=dt;if(this.free(x,z,o.y)){o.x=x;o.z=z}if(s.t>=KNOCKBACK.step)q.shoved=null}if(b.state!=='thrown'||b.dead)return;const y=this.arena.y(o.x,o.z);if(y!==null)o.y+=(y-o.y)*Math.min(1,dt*18);
  if(!b.fell&&b.hop<1.1)for(const a of this.live)if(!q.struck.has(a)&&!a.bed&&!(a.caught>0)&&!a.b.fell&&a.b.state!=='thrown'&&touching(b,a.b)){q.struck.add(a);const l=Math.hypot(b.v.x,b.v.z)||1;a.pair=null;a.v=0;a.cool=Math.max(a.cool,.6);a.b.play('knock',{x:b.v.x/l,z:b.v.z/l,k:1.1,over:true});this.note('bowled',{id:a.id,by:q.id})}
  if(q.dead&&b.ended){const f=q.falls;b.play('die',{x:f.x,z:f.z,k:.8,speed:f.last?.42:1});b.ember=1;this.splinters(V(o.x,o.y+.3,o.z),f.x,f.z,f.last?120:64)}}
 rouse(q){if(this.mode==='sleep')this.wake();q.late=0}
 // harm of their own making: it never kills, the last blow is the hero's
 harm(q,d,x,z){if(q.dead)return;q.hp=Math.max(1,q.hp-d);q.b.flinch(x,z,1)}
 burns(q,d){if(!q.dead)q.hp=Math.max(1,q.hp-d)}
 // his blow was turned aside: out of a rush he goes over, and lies there for the answer
 turned(q,sec){void sec;if(q.caught>0)return;const b=q.b,f=b.root.rotation.y,s=Math.sin(f),c=Math.cos(f);q.hit=true;q.pair=null;q.v=0;b.vel.set(-s*2.4,0,-c*2.4);b.play('fall');q.cool=1.2;this.note('parried',{id:q.id});const o=b.root.position;this.splinters(V(o.x+s*.5,o.y+.7,o.z+c*.5),-s,-c,24)}
 kill(q,x,z,k,P){const F=this.F,b=q.b,o=b.root.position,last=this.live.length===1,l=Math.hypot(x,z)||1;q.dead=true;q.caught=0;q.hp=0;q.pair=null;q.died=this.t;this.hot=null;F.stop=Math.max(F.stop,last?.30:.12);
  q.falls={x:P?.way[0]??x/l,z:P?.way[1]??z/l,last};/* he flies, and breaks where he comes down. The last of them whirls out slowly like a dropped plate */if(q.broke)b.dead=true;else if(P?.v)this.throws(q,P,true);else b.play('die',{x:x/l,z:z/l,k:(last?1.7:1)*cl(.8+.25*k,.8,1.4),speed:last?.42:1});if(!q.broke)b.ember=1;this.splinters(V(o.x,o.y+.6,o.z),x/l,z/l,last?120:64);this.world.weather?.burst?.({x:o.x,y:o.y,z:o.z,r:.5,k:last?.7:.9,dx:x/l*2.4,dz:z/l*2.4,up:1});this.jolt(x/l,z/l,last?18:11);const C=this.fx.cam;C.shake=Math.max(C.shake,last?1:.5);C.fv-=last?26:11;this.spark(o,last?1.6:1);
  this.note('kill',{id:q.id,left:this.live.length});this.say('broken',q,{left:this.live.length});if(this.live.length===1){this.say('last',this.live[0]);this.next=Math.min(this.next,.8);this.live[0].cool=0}
  if(last){this.f.dead=true;this.f.hp=0;this.mode='dead';this.ending=1e-3;F.over=1e-3;F.go('die');this.say('won',q);if(this.hud.left<9)this.hud.left=.01}else this.next=Math.max(this.next,.55)}
 // it is over: the last one whirls out, and when he lies still, all of them go back to sand, one after the other, he last
 ends(raw){this.ending+=raw;const L=[...this.all].sort((a,b)=>a.died-b.died);L.forEach((q,i)=>{const t=this.ending-3.0-i*.45;if(t<=0||q.gone>=1)return;const was=q.gone;q.gone=cl(t/1.8);q.b.setGone(q.gone);if(was===0){const o=q.b.root.position;this.sand({x:o.x,y:o.y,z:o.z,r:.5,k:.5,up:.5});this.say('crumbles',q)}})}

 /* ---- the picture ---- */
 jolt(x,z,k,at){const p=this.pos,d=at?Math.hypot(at.x-p.x,at.z-p.z):0;this.fx.jolt(x,z,k*cl(1-d/16))}
 spark(o,k){const p=this.pos;this.fx.spark=Math.max(this.fx.spark,k);stage.hitAt.position.set(o.x+(p.x-o.x)*.3,o.y+.9,o.z+(p.z-o.z)*.3)}
 // wood as dry as this breaks into splinters, straw of the ropes and dust
 // sand under a blow: a low skirt that runs out over the stone and is gone within the second, and many heavy grains. A big slow cloud would hide the very wheel it is about, and against stone in full sun dust is dark: so by day it is thinner (haze)
 haze(){return .16+.14*cl(this.world.clock?.dark||0)}
 sand({x,y,z,r=.5,k=1,dx=0,dz=0,up=1}){const A=this.world.weather,H=this.haze();if(!A?.puff||!A.grain)return;for(let i=0;i<20*k;i++){const a=R()*TAU,q=r*(.5+.6*R()),v=(1.5+2.6*R())*(.6+.4*k);A.puff(x+Math.sin(a)*q,y+.05,z+Math.cos(a)*q,Math.sin(a)*v+dx,.12+R()*.34*up,Math.cos(a)*v+dz,.10+.14*R(),.42+.5*R(),H)}for(let i=0;i<150*k;i++){const a=R()*TAU,q=r*(.4+.6*R()),v=.8+3.4*R()*R();A.grain(x+Math.sin(a)*q,y+.04,z+Math.cos(a)*q,Math.sin(a)*v+dx*(.5+R()),(.7+R()*2.8)*up,Math.cos(a)*v+dz*(.5+R()),.0034+.0056*R())}}
 splinters(m,x,z,n){const g=this.fx.g,l=Math.hypot(x,z)||1;x/=l;z/=l;for(let i=0;i<n;i++){const v=1+R()*5,k=R();g.bit(m.x+pn()*.12,m.y+pn()*.25,m.z+pn()*.12,x*v+pn()*2,.8+R()*4,z*v+pn()*2,.6+R()*1.0,k<.55?.010+R()*.012:.008+R()*.005,k<.55?2:k<.85?4:1,1.2)}for(let i=0;i<n*.22;i++)g.puff(m.x+pn()*.15,m.y+pn()*.2,m.z+pn()*.15,x*(1+R()*2)+pn()*.8,.3+R()*.9,z*(1+R()*2)+pn()*.8,.6+R()*.6,.14+R()*.18,.34)}
 // the warning: the rim spins in the sand and throws it far behind, with sparks where the iron finds stone. It grows until he comes
 dig(q,dt){const b=q.b,o=b.root.position,f=b.root.rotation.y,s=Math.sin(f),c=Math.cos(f),k=cl(b.t/SMALL.wind),A=this.world.weather,g=this.fx.g,H=this.haze();b.min=.25+.75*cl(k*1.35)/* red from the start, and full before he goes */;const jet=Math.floor(k*3.99);if(jet>q.jet){q.jet=jet;this.say('digs',q,{strength:jet/3});this.sand({x:o.x-s*.35,y:o.y,z:o.z-c*.35,r:.16,k:.5+.22*jet,dx:-s*(2.8+jet*1.3),dz:-c*(2.8+jet*1.3),up:1.6+jet*.5})}/* along the way he will take the loose sand hops as on a drum: that is where to look from the game's camera */for(let n=dt*(40+190*k),i=(n|0)+(R()<n%1?1:0);i--;){const r=.7+R()*(this.dist(q)+.8)*Math.min(1,.25+k),u=pn()*.36;A?.grain?.(o.x+s*r+c*u,o.y+.02,o.z+c*r-s*u,pn()*.4,.9+R()*1.9*k,pn()*.4,.004+.004*R())}q.grit=(q.grit||0)+dt*(40+210*k);for(;q.grit>1;q.grit--){const v=2+R()*5*k,u=pn()*.10,w=pn()*1.1;if(R()<.35)A?.puff?.(o.x-s*.3+c*u,o.y+.08,o.z-c*.3-s*u,-s*v*.6+c*w*.5,.5+R()*1.6*k,-c*v*.6-s*w*.5,.20+.24*R(),.6+R()*.5,H);else if(R()<.5)A?.grain?.(o.x-s*.25+c*u,o.y+.04,o.z-c*.25-s*u,-s*v+c*w,1+R()*3.4*k,-c*v-s*w,.005+.007*R());else if(k>.35)g.bit(o.x-s*.25+c*u,o.y+.05,o.z-c*.25-s*u,-s*v*1.2+c*w,.6+R()*2.6*k,-c*v*1.2-s*w,.3+R()*.6,.006+R()*.006,1,2)}}
 start(q){const o=q.b.root.position,f=q.b.root.rotation.y;this.sand({x:o.x-Math.sin(f)*.4,y:o.y,z:o.z-Math.cos(f)*.4,r:.3,k:.9,dx:-Math.sin(f)*3.4,dz:-Math.cos(f)*3.4,up:1.1})}
 heard(q,e){if(!this.f)return;const o=q.b.root.position;if(e.name==='crashes'){this.sand({x:e.x??o.x,y:o.y,z:e.z??o.z,r:.6,k:q.dead?this.ending?.5:1.1:.8});this.jolt(0,1,q.dead?7:5,o)}else if(e.name==='settles'&&this.ending)this.sand({x:o.x,y:o.y,z:o.z,r:.75,k:1.1,up:1.5});else if(e.name==='breaks')this.splinters(V(o.x,o.y+.6,o.z),q.b.dirX||0,q.b.dirZ||0,30);
  if(e.name==='crashes'&&q.homed){q.homed=false;this.lay(q);this.say('home',q);if(this.live.every(a=>a.bed)){this.mode='sleep';this.F.go('sleep');if(!this.F.fallen)for(const a of this.all)if(a.dead)a.mend=1e-3;else a.hp=a.max}}for(const fn of this.ears)fn(e.name,{...e,id:q.id,x:e.x??o.x,z:e.z??o.z})}
 attach(X){this.lb=X.world.lamps.filter(l=>l.fight==='foe')}
 clear(){this.hot=null}
 // where each of them will come along: seen on the ground, in the sun as in the shade (gpu/wheel-fx.js)
 show(){const L=this.W??=[];L.length=0;const D=cl(this.world.clock?.dark||0);for(const q of this.live){const b=q.b,S=b.state,go=S==='charge';if(q.iced||S!=='wind'&&!(go&&!q.past&&!q.met&&!q.hit))continue;const o=b.root.position;L.push({id:q.id,x:o.x,z:o.z,face:b.root.rotation.y,R:Math.min(8.4,this.dist(q)+1.5),half:.43,p:go?1:cl(b.t/b.len),go:go?1:0,rut:0,sun:1-D})}this.fx.ways?.(L)}
 // two lamps go with the two whose iron is hottest
 lamps(){const D=cl(this.world.clock?.dark||0);for(const q of this.all)q.b.shine=4.5-2.3*D;const L=[...this.all].filter(q=>Math.max(q.b.heat,q.b.ember*.8)>.12&&q.b.gone<=0).sort((a,b)=>Math.max(b.b.heat,b.b.ember)-Math.max(a.b.heat,a.b.ember));this.lb.forEach((l,i)=>{const q=L[i],o=glows[i];if(q){const p=q.b.root.position,e=this.world.own?.iron?.lamp(q.b)/* outside the picture its light stands at the edge of it (gpu/court-iron.js) */||{x:0,y:0,z:0,k:1};o.position.set(p.x+e.x,p.y+e.y+(q.b.fell?.35:.75),p.z+e.z);l.up=Math.max(q.b.heat,q.b.ember*.7)*(1-.62*D)*e.k/* the sun swallows most of it, the night nothing */}else{o.position.y=-90;l.up=0}o.updateMatrixWorld()});return this.lb}

 /* ---- one bar for all of them: a piece for each, so that one sees whom he has nearly down and how many are left ---- */
 bars(){const box=this.hud.foe;for(const e of box.querySelectorAll('i,u'))e.style.display='none';box.style.background='none';box.style.boxShadow='none';this.seg=this.all.map((q,i)=>{const n=this.all.length,s=document.createElement('s'),lag=document.createElement('em'),now=document.createElement('em');s.style.cssText=`position:absolute;top:0;bottom:0;left:calc(${i/n*100}% + ${i?5:0}px);right:calc(${(n-1-i)/n*100}% + ${i<n-1?5:0}px);background:linear-gradient(#0b0a09e6,#151210e6);box-shadow:0 0 0 1px #000,0 0 0 2px #4a4136,0 0 18px #000a;transition:opacity .6s`;for(const [e,c] of [[lag,'#c9b48a'],[now,'linear-gradient(#b07a34,#6d4416 60%,#3d2409)']]){e.style.cssText='position:absolute;inset:0;transform-origin:left;background:'+c;s.append(e)}box.append(s);return{s,lag,now,v:1,w:1,wait:0,n:-1,o:-1}})}
 write(){const now=performance.now()/1e3,dt=cl(now-(this.wrote||now),0,.1);this.wrote=now;this.all.forEach((q,i)=>{const g=this.seg[i],v=cl(q.hp/q.max);if(v<g.v)g.wait=.45;g.v=v;g.wait-=dt;if(v>g.w)g.w=v;else if(g.wait<=0)g.w+=(v-g.w)*(1-Math.exp(-dt*7));if(g.n!==v){g.n=v;g.now.style.transform=`scaleX(${v.toFixed(3)})`;g.s.style.opacity=v>0?1:.38}if(Math.abs(g.o-g.w)>.002){g.o=g.w;g.lag.style.transform=`scaleX(${g.w.toFixed(3)})`}})}
}

/* ---- what they sound like: the big Wheel's recordings, and four of their own (snd/fight/WIRING.md). Which one it is and how near it stands is heard, for one that comes from behind is heard before it is seen ---- */
// the bodies name a sound of the big one for each of their events (cue). Here is what takes its place, [sound,loudness,pitch], and null for what is in another recording already
const OWN={skids:e=>['smallskid',.7+.3*(e.strength??1)],feints:()=>['smallskid',.8],digs_in:()=>['smallskid',.6],bounces:()=>['smallhop',1],lands:()=>null,dies:()=>['smalldeath',1.1],breaks:()=>null,clash:e=>['smallclash',.5+.5*e.strength],
 // struck so hard that it nearly goes over: rim and spokes, not a great wheel falling
 knocked:e=>['smallclash',.35+.2*(e.strength??1)],chain:e=>['stud',.18*(e.strength??1),1.5],
 // the pack's: the warning, rising until it comes; one run into another; the rim against the hero; his weapon on oak
 digs:e=>['smallskid',1.2+1.2*e.strength,1+.22*e.strength],crash:e=>e.into==='wheel'?['smallclash',1]:null,wounds:()=>['thud',.9,1.2],struck:e=>['oak',.6+.4*Math.min(1,e.weight??1)]};
export class Sound extends Wheels{
 constructor(ear){super(ear,{smallskid:3,smallhop:3,smalldeath:2,smallclash:3});this.when={}}
 hear(name,e){const own=OWN[name],s=own?own(e):e.cue&&[e.cue,e.g??1,e.r??1,e.pick];if(!s)return;const at=e.x===undefined?null:[e.x,e.z],t=performance.now(),k=t-(this.when[s[0]]??-1e9)<45?.5:1;/* a ring that meets four at once is one blow, not four */this.when[s[0]]=t;
  this.cue(s[0],{at,g:s[1]*k,r:s[2]??1,pick:s[3]??-1,...(s[0]==='crash'?{w:.16,far:14}:s[0]==='stud'?{w:.05,vary:.05}:{})});if(name==='struck'){this.cue('hit',{at,g:.5*k,r:1.2});if(e.crit)this.play('crit',{at,w:.12,far:14})}}
 // lighter wheels roll higher
 hum(v,at){super.hum(v,at);if(this.bed)this.bed.s.playbackRate.setTargetAtTime(1.22+v*.02,this.c.currentTime,.1)/* v is a third more than they really do: hum was measured on the heavy one */}
}
