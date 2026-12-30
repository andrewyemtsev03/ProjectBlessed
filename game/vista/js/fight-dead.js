// THE FROZEN DEAD: the horde at the shrine. Old bones that get up out of the snow, many and weak. Everything of the fight that is theirs is in this file; the interface is fight-foe.js, their bodies are skeleton.js, how hard a hit throws them is hit-force.js, how they fly and lie is thrown.js.
//  How it goes. He comes near, and the first of them get up. They shamble towards him, stand about him, and now and then one swipes. Whatever hits one of them kills him and throws him, the more it is above his little health the farther (hit-force.js), and whoever he flies into goes down as well. When enough lie there the next few get up, somewhere else round him, until all thirty are down.
//  What is always so (tools/vista/dead/test.mjs asks for every one of these):
//   many    never more than `field` on their feet, `all` in all
//   bridge  three of them stand on the bridge already when he comes, and again after every restart
//   round   each group gets up on the side where fewest of them are, never right beside him, and a side stays open wherever there is room for one. They cannot hold him: he pushes through them, and a roll goes through all of them
//   warned  a swipe is drawn back for .87 s before it reaches him, and never more than two of them (three towards the end) swipe at once
//   weak    every hit kills, whatever it was. A light blow, a flame, one of their own thrown at them
//   open    nobody is penned in. Who goes far enough is let go: they sink where they stand, and with the last of them gone it starts over, all of them whole
//  Sound: the class at the end of this file, which hears everything by on(fn), fn(name,{id,x,z,..}): wakes, rises, stands, draws, swipes, wounds, struck {share,metres}, bowled {by}, lands {v}, wall {v}, breaks {v}, rests, sinks, gives_up, won
//  Address: ?dead=1..60 how many in all (30)   ?field=1..12 how many at once (11)
import * as THREE from 'three';
import {Foe} from './fight-foe.js';import {stage} from './fight-cast.js';import {FightSound} from './fight-snd.js';import {prime} from './fight-fx.js';import {loadSkeleton,Crowd} from './skeleton.js';import {CLIPS,RIG} from './skeleton-rig.js';import {Thrown,BODY} from './thrown.js';import {Ice,ICE,ask as breaks} from './frost-break.js';import {KNOCKBACK,metresFor,launch,push} from './hit-force.js';
const TAU=Math.PI*2,R=Math.random,pn=()=>R()*2-1,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),ask=(k,a,b,d)=>{const v=+new URLSearchParams(location.search).get(k);return v?Math.round(cl(v,a,b)):d};
// metres, seconds
export const DEAD={all:ask('dead',1,60,30),field:ask('field',1,12,11),hp:6,/* old bones: the lightest hit there is (a dagger's 14, the Stagger ring's 6) is all of it and more, so every one of them kills and throws him very far */
 group:[2,4],first:[3,3,2],next:[.6,1.3],// how many get up together; the first groups; how long until the next group, once there is room for it
 bridge:[[2.3,-.55],[.7,.60],[-1.5,-.30]],// where the first three stand from the start: metres along the bridge (+ is where he comes from) and across it, no two in a line, with room to go by
 rise:[3.0,7.2],                          // so far from him they get up
 lair:[-1.6,-1.0],wake:8.2,leash:15.2,patience:3.5,
 pace:[.80,1.20],turns:2.6,              // how fast they come and how fast they turn. The hero runs 4.6
 ring:[2.1,3.5],near:1.66,apart:.74,      // where those wait who do not swipe; from so near they swipe; how far apart they keep
 busy:[2,3],last:16,gap:[.42,.85],        // so many may swipe at once: two, and three when no more than `last` are left; and so long between the beginnings of two swipes
 rest:[1.1,2.3],                          // before the same one swipes again
 reach:1.30,arc:.75,step:.68,dmg:7,big:.30,graze:.7,// how far a swipe goes and how wide; how far he comes along with it; what it takes from a hero who has 100; how far it pushes him; how long nothing else touches him after a scratch he took in the middle of a blow
 slots:26,lies:[8,13],sinks:2.6};         // bodies there can be at a time, standing and lying; how long they lie, and how long the snow takes to have them
const W=DEAD,HERO=.42,GIRTH=.27;
export const look={};

let crowd=null;
export async function cast({ctx,place}){const K=await loadSkeleton({assets:ctx.assets});crowd=new Crowd(K,W.slots);place.root.add(crowd.root);stage.enemy={root:crowd.root,radius:.3,height:1.75,clips:Object.keys(CLIPS),play(){return 1},update(){},onEvent(){}};stage.real.enemy=true;stage.size=1;/* he starts so near that he sees the three on the bridge at once, and far enough that they have not seen him */stage.spots={first:[7.0,4.6,4.0],again:[5.7,3.3,4.2]};return[]}
export const enter=w=>prime(w,crowd.root);

export class Mind extends Foe{
 constructor(F){super(F);this.max=W.all;this.words={over:['The dead lie still','Press R to wake them again'],dead:['They pull you down among them','Every soul comes back']};this.first=false;this.ears=new Set([(n,e)=>this.snd.hear?.(n,e)]);const A=this.arena;
  // what a thrown body meets: the ground where one can walk, else whatever stands there, else nothing
  const deep=-1e6,ground=(x,z)=>{const y=A.y(x,z);if(y!==null)return y;const t=A.top(x,z);return t<-50?deep:t};this.under=ground;
  this.W=new Thrown({ground,solids:A.sol.map(s=>[s[0],s[1],s[2]*(s[2]<.3?.75:.95),(A.y(s[0]+s[2]+.3,s[1])??A.y(s[0]-s[2]-.3,s[1])??0)+(s[2]<.3?1.25:s[2]<.7?1.0:3.4)])});this.W.standing=()=>this.up.map(q=>q.target);this.W.bowls=(t,h)=>this.bowled(t.q,h);this.W.on=(what,d)=>this.falls(what,d);this.buf=new Float64Array(900);this.up=[];
  // where they can get up: ground he can walk to, with a good step of it all round
  this.spots=[];for(let i=0;i<A.g.length;i+=1){if(!A.g[i])continue;const cx=i%A.gw,cz=i/A.gw|0;if(cx%3||cz%3)continue;const x=A.b.min.x+(cx+.5)*A.C,z=A.b.min.z+(cz+.5)*A.C;let ok=true;for(let a=0;a<8&&ok;a++)ok=A.on(x+Math.cos(a*.785)*.8,z+Math.sin(a*.785)*.8,.1);if(ok&&Math.hypot(x-W.lair[0],z-W.lair[1])<W.leash+2)this.spots.push([x,z,A.hy[i]])}}
 on(fn){this.ears.add(fn);return()=>this.ears.delete(fn)}
 say(name,q,o={}){for(const fn of this.ears)fn(name,{id:q?.id,x:q?.x,z:q?.z,...o})}
 get live(){return this.all.filter(q=>q.lives)}
 // the three on the bridge. rise: he has seen them go, so they come up out of the snow again; else they stand there
 guard(rise=false){const [c,s]=[.848,.530],A=this.arena;for(const [l,w] of W.bridge.slice(0,Math.min(W.all,W.field))){const x=c*l+s*w,z=s*l-c*w;if(A.y(x,z)===null)continue;this.rises(x,z,0);const q=this.all.at(-1);q.guard=true;q.face=Math.atan2(c,s)+pn()*.45;q.slack=R()*.5;if(rise)continue;q.stands=true;this.go(q,'guard',{fade:0,from:R()*4,speed:.9+R()*.2});q.b.place(x,q.y,z,q.face);q.b.step(0);this.up.push(q)}}

 reset(){this.W?.clear();for(const b of crowd.all)b.hide();this.all=[];this.up=[];this.mode='sleep';this.t=0;this.left=W.all;/* not dead yet */this.to=W.all;/* not up yet */this.count=0;this.next=0;this.groups=0;this.swiped=0;this.lost=0;this.ending=0;this.quiet=0;this.F.f={x:W.lair[0],z:W.lair[1],y:0,r:.3,face:0,state:'sleep',st:0,dead:false,hp:W.all};this.guard();crowd.lay()}

 /* ---- what the Fight and the weapons ask ---- */
 solid(){return false}reach(){return .3}open(){return false}mid(){return 1.1}shove(){}
 targets(){return this.up.map(q=>q.target)}
 shown(){return this.mode==='hunt'||this.ending>0&&this.ending<2.4}
 bulk(){return{parts:this.up.map(q=>({x:q.x,y:q.y,z:q.z,r:.26,h:1.6})),alive:true}}
 crown(){const q=this.up.reduce((a,b)=>!a||b.z<a.z?b:a,null)||this.f;return{x:q.x,z:q.z,top:(q.y||0)+1.8,low:(q.y||0)+1.2,r:.35}}
 // the giant's arms (relic-bone.js) lie only where somebody can reel from them. These do not reel: they are gone already
 reels(){}
 thing(){return null}struck(){return false}

 /* ---- one moment ---- */
 step(dt,raw){const F=this.F;this.t+=dt;this.f.st+=dt;const p=this.pos;if(this.ending)this.ending+=raw;
  if(this.mode==='sleep'){if(!F.fallen&&Math.hypot(p.x-W.lair[0],p.z-W.lair[1])<W.wake)this.wake()}
  else if(this.mode==='hunt'){this.leave(dt);if(this.mode==='hunt'&&!F.fallen){this.rouse(dt);this.choose(dt)}}
  for(const q of this.all)if(q.lives)this.walks(q,dt);this.meet(dt);this.up=this.all.filter(q=>q.lives&&q.stands);this.W.step(dt);for(const q of this.all)if(!q.lives)this.lies(q,dt);
  if(this.all.some(q=>q.done)){for(const q of this.all)if(q.done){if(q.ice)q.ice.mode='gone';q.b.hide();if(q.B)this.W.drop(q.B)}this.all=this.all.filter(q=>!q.done);this.up=this.up.filter(q=>q.lives)}
  if(this.mode==='home'&&!this.live.length&&this.t>this.quiet){this.mode='sleep';this.F.go('sleep');if(!F.fallen){this.left=this.to=W.all;this.groups=0;this.guard(true)}}
  crowd.lay();const f=this.f;f.hp=this.left;const n=this.nearest();if(n){f.x=n.x;f.y=n.y;f.z=n.z}}
 nearest(){const p=this.pos;let b=null,d=1e9;for(const q of this.up){const e=Math.hypot(q.x-p.x,q.z-p.z);if(e<d){d=e;b=q}}return b}
 wake(){this.mode='hunt';this.F.go('hunt');this.lost=0;this.next=.05;this.swiped=this.t;this.left=W.all;this.to=W.all-this.live.length;this.groups=0;this.say('wakes');if(!this.told.met){this.told.met=1;this.hud.caption('The Frozen Dead','Old bones, and many of them. Any blow will do.',5)}}
 // he is far away, or lies there: they follow for a while and let him go, each back into the snow where he stands
 leave(dt){const F=this.F,p=this.pos,out=F.fallen||Math.hypot(p.x-W.lair[0],p.z-W.lair[1])>W.leash;this.lost=out?this.lost+dt*(F.fallen?1.6:1):Math.max(0,this.lost-dt*2);if(this.lost<W.patience)return;this.mode='home';this.F.go('home');this.quiet=this.t+1;this.say('gives_up');for(const q of this.live)if(q.state!=='sink'&&!q.iced)this.go(q,'sink',{fade:.3})}

 /* ---- they get up ---- */
 rouse(dt){if((this.next-=dt)>0||!this.to)return;const live=this.live.length,room=W.field-live;let n=this.groups<W.first.length?W.first[this.groups]:W.group[0]+(R()*(W.group[1]-W.group[0]+1)|0);n=Math.min(n,room,this.to,crowd.all.length-this.all.length);if(n<1||room<Math.min(2,this.to)){this.next=.25;return}
  const at=this.where(n);if(!at.length){this.next=.4;return}at.forEach(([x,z],i)=>this.rises(x,z,i*(.18+R()*.22)));this.groups++;this.next=this.groups<W.first.length?.9:W.next[0]+R()*(W.next[1]-W.next[0]);this.note('rise',{n:at.length,at:at.map(a=>[+a[0].toFixed(1),+a[1].toFixed(1)]),hero:[+this.pos.x.toFixed(1),+this.pos.z.toFixed(1)]})}
 // a place for so many: not beside him, not on top of each other, where fewest of them are, and so that a side stays open for him if the ground there is wide enough
 where(n){const p=this.pos,A=this.arena,others=this.live,dirs=others.map(q=>Math.atan2(q.x-p.x,q.z-p.z)),L=[];for(const s of this.spots){const dx=s[0]-p.x,dz=s[1]-p.z,d=Math.hypot(dx,dz);if(d<W.rise[0]||d>W.rise[1]||others.some(q=>Math.hypot(q.x-s[0],q.z-s[1])<.95))continue;const a=Math.atan2(dx,dz);let free=Math.PI;for(const o of dirs)free=Math.min(free,Math.abs(turn(a,o)));/* most of all where nobody is, a little rather near, and not always the same */L.push({s,a,d,k:Math.min(free,1.5)*1.0-Math.abs(d-4.6)*.10+R()*.55})}
  L.sort((a,b)=>b.k-a.k);for(let i=0;i<Math.min(14,L.length);i++){const c=L[i];if(!A.line(c.s[0],c.s[1],p.x,p.z,.45)&&!A.path(c.s[0],c.s[1],p.x,p.z,.45))continue;/* the open side: how wide would the widest gap round him still be? */if(others.length>=3&&this.gap([...dirs,c.a])<1.15&&this.gap(dirs)>=1.15&&i<9)continue;
   const out=[c];for(const e of [...L].sort((a,b)=>Math.hypot(a.s[0]-c.s[0],a.s[1]-c.s[1])-Math.hypot(b.s[0]-c.s[0],b.s[1]-c.s[1]))){if(out.length>=n)break;if(Math.hypot(e.s[0]-c.s[0],e.s[1]-c.s[1])>2.6)break;if(out.every(o=>Math.hypot(o.s[0]-e.s[0],o.s[1]-e.s[1])>1.05))out.push(e)}return out.map(o=>[o.s[0]+pn()*.16,o.s[1]+pn()*.16])}return[]}
 gap(a){if(a.length<2)return TAU;const s=[...a].sort((x,y)=>x-y);let g=s[0]+TAU-s.at(-1);for(let i=1;i<s.length;i++)g=Math.max(g,s[i]-s[i-1]);return g}
 rises(x,z,wait){const b=crowd.all.find(b=>!this.all.some(q=>q.b===b));if(!b)return;const M=this,p=this.pos,id='dead'+(++this.count),y=this.arena.y(x,z)??0,q={id,n:this.count,b,x,y,z,face:Math.atan2(p.x-x,p.z-z)+pn()*.5,lives:true,stands:false,state:'wait',t:0,wait,v:0,pace:W.pace[0]+R()*(W.pace[1]-W.pace[0]),cool:.1+R()*.7,seat:R()*TAU,ring:W.ring[0]+R()*(W.ring[1]-W.ring[0]),think:0,way:null,kx:0,kz:0,size:.95+R()*.09};b.size=q.size;b.hide();
  q.target={q,get x(){return q.x},get y(){return q.y},get z(){return q.z},id,r:GIRTH,get h(){return q.state==='rise'?1.25:1.68*q.size},hp:W.hp,max:W.hp,light:true/* hit-force.js: thrown the way the blade goes, and not out of the picture */,open:false,hurt:s=>M.hit(q,s),burn:()=>M.burns(q),parried:t=>M.turned(q,t)};this.to--;this.all.push(q)}
 go(q,s,o={}){q.state=s;q.t=0;q.b.play(s==='walk'?'shamble':s==='guard'?'idle':s,o)}

 /* ---- who swipes ---- */
 choose(dt){void dt;const F=this.F,p=this.pos,busy=this.up.filter(q=>q.state==='swipe'&&!q.iced&&q.t<CLIPS.swipe.hit+.1).length,most=this.left<=W.last?W.busy[1]:W.busy[0];if(busy>=most||this.t<this.swiped||F.state==='held')return;let b=null,D=1e9;for(const q of this.up){if(q.state!=='walk'&&q.state!=='idle'||q.iced||q.cool>0)continue;const d=Math.hypot(q.x-p.x,q.z-p.z);if(d>W.near+.1||Math.abs(q.y-p.y)>.8||Math.abs(turn(Math.atan2(p.x-q.x,p.z-q.z),q.face))>.6)continue;if(d<D){D=d;b=q}}if(!b)return;this.swiped=this.t+W.gap[0]+R()*(W.gap[1]-W.gap[0]);b.done1=false;b.gone=0;this.go(b,'swipe',{fade:.14});this.note('swipe',{id:b.id,busy:busy+1});this.say('draws',b)}
 // those nearest to him come right up to him, as many as may swipe and one more. The others keep a step away and wait
 comes(q){let n=0;const p=this.pos,d=Math.hypot(q.x-p.x,q.z-p.z)+(q.cool>0?.5:0);for(const o of this.up)if(o!==q&&Math.hypot(o.x-p.x,o.z-p.z)+(o.cool>0?.5:0)<d)n++;return n<=(this.left<=W.last?W.busy[1]:W.busy[0])}

 /* ---- one of them ---- */
 walks(q,dt){if(q.iced)return;if(q.ice)this.sheets(q,dt);const F=this.F,p=this.pos,A=this.arena,b=q.b;q.t+=dt;q.cool=Math.max(0,q.cool-dt);let vx=0,vz=0,look=null,want=0;const dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz)||.01,to=Math.atan2(dx,dz);
  if(q.state==='wait'){if(q.t<q.wait)return;this.go(q,'rise',{fade:0});b.speed=1;this.stirs(q,1);this.say('rises',q)}
  if(q.state==='rise'){q.stands=q.t>1.1;look=to;q.crumbs=(q.crumbs||0)+dt;if(q.crumbs>.16&&q.t<1.7){q.crumbs=0;this.stirs(q,.35)}if(q.t>=CLIPS.rise.len){this.go(q,this.mode==='home'?'sink':this.mode==='sleep'?'guard':'walk',{fade:.25,from:R()*1.4});this.say('stands',q)}}
  else if(q.state==='guard'){/* he looks up when somebody comes near, and goes for him as soon as they hunt */if(d<11)look=to;if(this.mode==='hunt'&&(q.slack-=dt)<0)this.go(q,'walk',{fade:.3})}
  else if(q.state==='sink'){q.stands=q.t<.35;if(q.t>.5&&!q.under){q.under=true;this.stirs(q,.8);this.say('sinks',q)}if(q.t>=CLIPS.sink.len)q.done=true}
  else if(q.state==='swipe'){const H=CLIPS.swipe.hit;look=q.t<H-.16?to:null;const k=ss(H-.20,H,q.t);if(d>.75){const s=(k-q.gone)*W.step;vx=Math.sin(q.face)*s/dt;vz=Math.cos(q.face)*s/dt}q.gone=k;if(q.t>H-.10&&!q.air){q.air=true;this.say('swipes',q)}if(q.t>=H&&!q.done1){q.done1=true;this.claws(q,d,to)}if(q.t>=CLIPS.swipe.len){q.air=false;q.cool=W.rest[0]+R()*(W.rest[1]-W.rest[0]);this.go(q,'walk',{fade:.25})}}
  else if(q.state==='flinch'){if(q.t>=CLIPS.flinch.len)this.go(q,'walk',{fade:.15})}
  else{/* walks or waits *//* on another level (the steps beside the bridge): near him as the crow flies, and still he has to walk round and up */const off=Math.abs(q.y-p.y)>.6&&!A.line(q.x,q.z,p.x,p.z,.45),come=!F.fallen&&this.comes(q);let gx=p.x,gz=p.z,stop=off?.2:W.near*.92;if(F.fallen)stop=q.ring;else if(!come&&!off){/* each has a side of his own in the ring, and drifts along it */q.seat+=dt*.05*(q.n%2?1:-1);const a=Math.atan2(-dx,-dz)+turn(q.seat,Math.atan2(-dx,-dz))*.25;gx=p.x+Math.sin(a)*q.ring;gz=p.z+Math.cos(a)*q.ring;if(!A.on(gx,gz,.3)){gx=p.x;gz=p.z;stop=q.ring}else stop=.30}
   const ex=gx-q.x,ez=gz-q.z,e=Math.hypot(ex,ez);look=to;if(e>stop+(q.v>.1?0:.25)){want=q.pace*cl((e-stop)/.5+.35,.4,1);if((q.think-=dt)<=0){q.think=.35+R()*.2;const w=A.line(q.x,q.z,gx,gz,.45)?null:A.path(q.x,q.z,gx,gz,.45);q.way=w}const w=q.way,a=w?Math.atan2(w[0]-q.x,w[1]-q.z):Math.atan2(ex,ez);look=e>1.2||w?a:to;want*=Math.max(.15,Math.cos(turn(a,q.face)));vx=Math.sin(q.face)*want;vz=Math.cos(q.face)*want}
   const s=want>.12?'walk':'idle';if(s!==q.state&&(s==='walk'||q.t>.3)){q.state=s;q.t=0;b.play(s==='walk'?'shamble':'idle',{fade:.28,from:R()})}if(q.state==='walk')b.pace(Math.max(.35,want)/(CLIPS.shamble.goes/CLIPS.shamble.len)/q.size)}
  if(look!==null)q.face+=cl(turn(look,q.face),-W.turns*dt,W.turns*dt)*(q.state==='rise'||q.state==='guard'?.35:1);q.v=Math.hypot(vx,vz);
  if(q.state!=='sink'&&q.state!=='rise'){/* the others: nobody stands inside another */for(const o of this.up)if(o!==q){const x=q.x-o.x,z=q.z-o.z,l=Math.hypot(x,z);if(l<W.apart&&l>1e-3){const k=(W.apart-l)*2.4;vx+=x/l*k;vz+=z/l*k}}const was={x:q.x,z:q.z},at={x:q.x+vx*dt,z:q.z+vz*dt};A.keep(at,.34,was);const y=A.y(at.x,at.z);if(y!==null&&Math.abs(y-q.y)<.6){q.x=at.x;q.z=at.z}}
  const y=A.y(q.x,q.z)??q.y;q.y+=(y-q.y)*(1-Math.exp(-dt*12));b.place(q.x,q.y,q.z,q.face);b.step(dt);if(q.state==='walk'&&(q.foot=(q.foot||R())+dt*b.speed/CLIPS.shamble.len*2)>1){q.foot-=1;this.world.trail?.press(q.x+pn()*.08,q.z+pn()*.08,.12,.5);this.say('steps',q)}}
 claws(q,d,to){const F=this.F,p=this.pos;if(F.fallen||d>W.reach+HERO*.5||Math.abs(p.y-q.y)>1||Math.abs(turn(to,q.face))>W.arc)return;if(F.state==='dodge'&&F.st<F.rule.ROLL.safe){this.note('through',{id:q.id});return}const x=Math.sin(to),z=Math.cos(to);if(this.grazes(q,x,z))return;if(F.wound(x,z,{big:W.big,dmg:W.dmg,from:q.id,again:false})){this.note('hit',{id:q.id,hp:F.hp});this.say('wounds',q)}}
 // old claws cost him blood and never stop a blow he is in the middle of, not even one he takes a long time to draw back for (the thorn-iron), nor a relic. A guard of two crossed blades still turns them (weapons-skills.js: caught)
 grazes(q,x,z){const F=this.F,H=globalThis.ARMS?.hands;if(F.state!=='slash'&&F.state!=='skill'||F.hp<=W.dmg||F.over||F.fallen||H?.turns?.([x,z],F.st,F.face))return false;if(F.safe>0)return true;F.hp-=W.dmg;F.safe=W.graze;F.fx.wound(F.pos,[x,z],false);F.fx.stun=.35;F.fx.dark=.25;F.snd.wound();this.note('hit',{id:q.id,hp:F.hp,graze:true});this.say('wounds',q,{graze:true});return true}
 // his swipe was turned aside: he reels, and stands open
 turned(q){q.done1=true;q.cool=1.6;this.go(q,'flinch',{fade:.05})}
 // he walks into them, and they give way: old bones do not hold anybody
 meet(dt){const F=this.F,p=this.pos;if(['plunge','held'].includes(F.state))return;for(const q of this.up){const x=q.x-p.x,z=q.z-p.z,l=Math.hypot(x,z)||.01,o=HERO+.20-l;if(o<=0||Math.abs(q.y-p.y)>1.2)continue;if(q.iced){/* ice does not give way: he does, and a roll still goes through */if(F.state!=='dodge'){const w={x:p.x,z:p.z},k=Math.min(o,dt*5);p.x-=x/l*k;p.z-=z/l*k;this.arena.keep(p,F.rule.R0,w)}continue}const k=Math.min(1,dt*(F.state==='dodge'?6:16)),was={x:q.x,z:q.z},at={x:q.x+x/l*o*k,z:q.z+z/l*o*k};this.arena.keep(at,.34,was);q.x=at.x;q.z=at.z;if(F.state==='free'&&q.state!=='rise'){const s=.12*k,w={x:p.x,z:p.z};p.x-=x/l*o*s;p.z-=z/l*o*s;this.arena.keep(p,F.rule.R0,w)}}}


 /* ---- frozen (fight-foe.js): each by himself, the others go on ---- */
 who(id){return this.all.find(q=>q.id===id)}
 ices(id){const q=this.who(id);q.iced=true;q.v=0;/* he stands in one piece of ice, and it is known before the blow where that will break (frost-break.js) */if(!q.b.seen){q.b.place(q.x,q.y,q.z,q.face);q.b.step(0)}const o=q.lump={at:[q.x,q.y,q.z],clouds:q.b.clouds(),seed:q.n};q.ice=null;breaks(o,i=>{if(q.lump===o&&q.lives&&q.iced)q.ice=i})}
 icy(){}frame(){return null/* bones of the crowd, which keeps their last place itself (skeleton.js: lay) */}
 melts(id){const q=this.who(id);if(!q)return;q.iced=false;if(q.lives)q.ice=q.lump=null}
 thaws(id){const q=this.who(id);q.iced=false;q.lump=null;if(q.ice){q.ice.mode='thaws';q.ice.t=0;q.b.lock(q.ice.at)}if(this.mode==='home')this.go(q,'sink',{fade:.3});else if(q.state==='swipe'){q.done1=true;q.air=false;q.cool=W.rest[0]+R()*(W.rest[1]-W.rest[0]);this.go(q,'walk',{fade:.25})}}
 // who lives on: the ice lets go of him, thins on his bones as he moves, and is gone
 sheets(q,dt){const I=q.ice;if((I.t+=dt)>ICE.thaws){I.mode='gone';q.ice=null;return}I.follows((b,m)=>{const M=q.b.M[b].elements,H=q.b.inv;const A=H[b].elements;for(let r=0;r<3;r++)for(let c=0;c<4;c++)m[r*4+c]=M[r]*A[c*4]+M[r+4]*A[c*4+1]+M[r+8]*A[c*4+2]+M[r+12]*A[c*4+3]});I.s.fill(1-.5*I.t/ICE.thaws)}

 /* ---- they fall ---- */
 // b: a blow of the weapons (weapons.js), measured already (hit-force.js: b.push)
 hit(q,b){if(!q.lives)return;const h=b.push?.v?b.push:push(b,{health:W.hp,kills:true,light:true,at:q,from:this.pos}),n=this.names(b);this.note('thrown',{id:q.id,...n,share:+h.share.toFixed(2),metres:+h.metres.toFixed(1),from:[+q.x.toFixed(2),+q.z.toFixed(2)]});q.struck=b.p;this.say('struck',q,{share:h.share,metres:h.metres,weapon:b.strike.weapon,p:b.p});if(!q.iced)this.chips(b.p[0],b.p[1],b.p[2],h.way,10+Math.min(26,h.metres*.8),cl(h.speed/12,.5,1.6));this.kill(q,h);if(!b.event?.alone)this.beside(q,h,n)}
 names(b){return{weapon:b.event?b.strike.id||b.strike.weapon:b.strike.weapon,how:b.strike.how||(b.strike.cleave?'cleave':undefined)}}
 // so many times his health, and the way it goes
 flung(share,way){const metres=Math.max(metresFor(share,true),KNOCKBACK.bowled*KNOCKBACK.everything);return{share,metres,way,...launch(metres,way)}}
 // a blow of so many times his health needs no second one: whoever stands right beside goes with him, the farther off the less (hit-force.js: KNOCKBACK.beside)
 beside(q,h,n){const N=KNOCKBACK.beside;if(h.share<N.share)return;const x0=q.x,z0=q.z;for(const o of [...this.up]){const x=o.x-x0,z=o.z-z0,d=Math.hypot(x,z);if(d>N.within||Math.abs(o.y-q.y)>1)continue;const l=d||1,wx=h.way[0]+x/l*.35,wz=h.way[1]+z/l*.35,k=Math.hypot(wx,wz)||1,u=this.flung(h.share*N.part*(1-.6*d/N.within),[wx/k,wz/k]);this.note('thrown',{id:o.id,...n,how:'beside',share:+u.share.toFixed(2),metres:+u.metres.toFixed(1),from:[+o.x.toFixed(2),+o.z.toFixed(2)]});this.say('bowled',o,{by:q.id,share:u.share});this.chips(o.x,o.y+1.1,o.z,u.way,9,1);this.kill(o,u)}}
 // one of their own flew into him
 bowled(q,h){if(!q?.lives)return;const u=this.flung(KNOCKBACK.bowls*h.speed/W.hp,h.way);this.note('bowled',{id:q.id,by:h.by.id,share:+u.share.toFixed(2),metres:+u.metres.toFixed(1),from:[+q.x.toFixed(2),+q.z.toFixed(2)]});this.say('bowled',q,{by:h.by.id,share:u.share});this.chips(q.x,q.y+1.1,q.z,u.way,8,.7);this.kill(q,u)}
 // the fire has him: his bones let go of each other where he stands
 burns(q){if(!q.lives)return;this.note('burned',{id:q.id});this.kill(q,launch(.4,[Math.sin(q.face+Math.PI),Math.cos(q.face+Math.PI)]))}
 kill(q,h){const F=this.F;if(this.mode==='sleep')this.wake();if(!q.b.seen){q.b.place(q.x,q.y,q.z,q.face);q.b.step(0)}const x=q.b.points();q.lives=q.stands=false;q.state='flies';q.t=0;q.from=[q.x,q.z];if(q.iced){/* frozen solid: he does not fly, he breaks */const [a,c,d]=q.struck||[q.x,q.y+1.2,q.z],l=Math.hypot(h.v[0],h.v[2])||1,w=[h.v[0]/l,h.v[2]/l],g=this.fx.g;this.grains(a,c,d,[w[0]*1.6,w[1]*1.6],46,1.5);this.grains(q.x,q.y+.7,q.z,w,26,1);/* ice dust, gone in a moment */for(let i=0;i<14;i++){const u=i/13;g.puff(a+(q.x-a)*u+pn()*.16,c+(q.y+.35-c)*u+pn()*.1,d+(q.z-d)*u+pn()*.16,w[0]*(.6+2.4*R())*(1-u*.7)+pn()*.7,.2+R()*.7,w[1]*(.6+2.4*R())*(1-u*.7)+pn()*.7,.3+R()*.3,.08+R()*.12,.17)}const I=q.ice??=new Ice(q.lump);q.B=I.shatter(this.W,{hit:q.struck,v:h.v,seed:q.n,id:q.id});q.b.lock(q.ice.at)}else{q.ice=null;q.B=this.W.throw({rig:RIG,points:x,v:h.v,spin:h.spin,seed:q.n,id:q.id});q.b.fall(x)}this.up=this.up.filter(o=>o!==q);q.stay=W.lies[0]+R()*(W.lies[1]-W.lies[0])+(q.ice?ICE.melt[0]+ICE.melt[1]-6:0);this.left--;
  if(!this.left){this.f.dead=true;this.mode='dead';this.ending=1e-3;F.over=1e-3;F.go('die');F.stop=Math.max(F.stop,.16);this.say('won',q);if(this.hud.left<9)this.hud.left=.01}else this.next=Math.max(this.next,.35)}
 // A piece that broke off him and fell into the deep, while his hips are still over ground: from here on it is no part of his body any more. Weighed in with the rest it drew his middle down until thrown.js held all of him for fallen, and he was gone from the snow he lay on. Whose hips fall falls as he is
 sheds(q){const B=q.B,D=BODY.deep,{x,m,rig}=B,S=rig.seg;let low=false,X=0,Y=0,Z=0,M=0;for(let i=0;i<B.n;i++){low||=x[i*3+1]<D;if(S[i]===0){X+=x[i*3]*m[i];Y+=x[i*3+1]*m[i];Z+=x[i*3+2]*m[i];M+=m[i]}}if(!low)return;/* blocks of ice hang together no more: each falls or lies by itself, the hips as well */if(!rig.ice){const g=this.under(X/M,Z/M);if(g<=D||Y/M<g-.5)return}
  /* what still hangs on something that lies higher stays */const off=new Set(S);for(let i=0;i<B.n;i++)if(x[i*3+1]>=D)off.delete(S[i]);for(let n=-1;n!==off.size;){n=off.size;for(const j of B.joints)if(j.on&&off.has(S[j.a])!==off.has(S[j.b])){off.delete(S[j.a]);off.delete(S[j.b])}}if(!off.size||off.size===new Set(S).size)return;
  const K=[],to=[];for(let i=0;i<B.n;i++)if(!off.has(S[i])){to[i]=K.length;K.push(i)}const has=l=>to[l[0]]!==undefined&&to[l[1]]!==undefined,pick=v=>Float64Array.from(K.flatMap(i=>[v[i*3],v[i*3+1],v[i*3+2]])),of=v=>K.map(i=>v[i]),move=l=>[to[l[0]],to[l[1]],l[2]],keep=rig.keep||[];
  /* for the picture: where every point of him is, those that are gone at their last place */if(!q.whole){q.whole=x.slice();q.at=K}else q.at=K.map(i=>q.at[i]);
  B.len=B.len.filter((_,i)=>has(rig.sticks[i]));B.near=B.near.filter((_,i)=>has(keep[i]));B.rig={...rig,r:of(rig.r),m:of(m),seg:of(S),sticks:rig.sticks.filter(has).map(move),keep:keep.filter(has).map(move)};/* the joints keep their numbers: the dice go by them (thrown.js: crack) */B.joints=B.joints.map(j=>{const a=to[j.a],b=to[j.b];return a===undefined||b===undefined?{...j,a:0,b:0,on:false}:{...j,a,b}});
  for(const k of ['x','o','was','vin','nrm'])B[k]=pick(B[k]);if(B.wedge)B.wedge.at=pick(B.wedge.at);B.touch=Uint8Array.from(of(B.touch));B.under=of(B.under);B.w=of(B.w);B.m=of(m);B.n=K.length;B.M=B.m.reduce((a,b)=>a+b,0);for(let k=0;k<3;k++)B.c[k]=K.reduce((a,_,i)=>a+B.x[i*3+k]*B.m[i],0)/B.M;B.gone=false}
 // where his points are for the picture
 points(q){this.W.read(q.B,this.buf);if(!q.whole)return this.buf;q.at.forEach((i,n)=>{for(let k=0;k<3;k++)q.whole[i*3+k]=this.buf[n*3+k]});return q.whole}
 // thrown, lying, going under
 lies(q,dt){const B=q.B;q.t+=dt;if(!B.asleep)this.sheds(q);if(B.gone){q.done=true;this.note('gone',{id:q.id,metres:+Math.hypot(B.c[0]-q.from[0],B.c[2]-q.from[1]).toFixed(1)});return}const at=this.points(q);if(B.asleep){q.lay=(q.lay||0)+dt;if(!q.told){q.told=true;q.x=B.c[0];q.z=B.c[2];this.note('lies',{id:q.id,metres:+Math.hypot(q.x-q.from[0],q.z-q.from[1]).toFixed(1),y:+B.c[1].toFixed(1),pieces:B.loose+1})}
   /* room for those who still want to get up: the oldest go first */const full=this.to>0&&this.all.length>crowd.all.length-4&&!this.all.some(o=>o.sink>0);if(!q.sink&&(q.lay>q.stay||full&&q===this.all.find(o=>!o.lives&&o.lay))){q.sink=1e-6;this.say('sinks',q)}if(q.sink){q.sink+=dt/W.sinks;if(q.sink>=1){q.done=true;return}}}
  if(q.ice)return this.blocks(q,at);if(q.still&&!q.sink)return;q.b.fly(at,q.sink?.45*q.sink*q.sink:0);q.still=B.asleep}
 // the same for one who lies in pieces of ice: they melt before he goes under, and leave his bones on the ground
 blocks(q,at){const I=q.ice,down=q.sink?.45*q.sink*q.sink:0;I.sunk=down;if(!q.B.asleep){I.moves(at);I.still=false}else{if(!I.last){I.moves(at);I.last=true}I.still=q.lay<ICE.melt[0]*.4&&!q.sink;if(I.still)return;if(I.mode!=='gone')I.melts(q.lay,this.under);else if(!down)return}q.b.ride(I,down)}

 /* ---- the picture ---- */
 // chips of old bone
 chips(x,y,z,w,n,k){const g=this.fx.g;for(let i=0;i<n;i++){const v=(1+R()*5)*k;g.bit(x+pn()*.10,y+pn()*.18,z+pn()*.10,w[0]*v+pn()*1.6,.6+R()*3.2,w[1]*v+pn()*1.6,.5+R()*.8,.005+R()*R()*.013,R()<.8?4:2,1.5)}for(let i=0;i<4;i++)g.puff(x+pn()*.1,y+pn()*.15,z+pn()*.1,w[0]*(1+R()*2)*k,.3+R()*.5,w[1]*(1+R()*2)*k,.4+R()*.4,.10+R()*.12,.20)}
 snow(x,y,z,k,dx=0,dz=0){const A=this.world.weather,g=this.fx.g;if(A?.burst){A.burst({x,y,z,r:.18+.25*k,k:.25+.6*k,dx,dz,up:.6+1.1*k});return}for(let i=0;i<4+10*k;i++){const a=R()*TAU,v=.4+R()*1.4*k;g.puff(x+Math.sin(a)*.12,y+.05,z+Math.cos(a)*.12,Math.sin(a)*v+dx*.5,.3+R()*1.1*k,Math.cos(a)*v+dz*.5,.4+R()*.6,.10+R()*.20*k,.34)}for(let i=0;i<10+44*k;i++){const a=R()*TAU,v=.5+R()*2.4*k;g.bit(x+pn()*.1,y+.04,z+pn()*.1,Math.sin(a)*v+dx,.7+R()*2.8*k,Math.cos(a)*v+dz,.4+R()*.6,.004+R()*.006,0,1.15)}}
 // the snow opens over him
 stirs(q,k){/* he lies along the way he looks, hands in front */const a=q.face,r=k<1?pn()*.6:.1,s=k<1?pn()*.25:0;this.snow(q.x+Math.sin(a)*r+Math.cos(a)*s,q.y,q.z+Math.cos(a)*r-Math.sin(a)*s,k);if(k>=.8)this.world.trail?.press(q.x,q.z,.42,.85)}
 falls(what,d){const id=d.body.id,v=d.v||0;if(d.body.rig.ice)return this.cracks(what,d);if(what==='lands'||what==='wall'){const k=cl((v-1.5)/9),y=d.y;if(k>.03)this.snow(d.x,y,d.z,k*.9,d.body.v[0]*.10,d.body.v[2]*.10);if(what==='lands'&&v>2)this.world.trail?.press(d.x,d.z,.16+.2*k,.45+.4*k);if(what==='wall'&&v>5)this.chips(d.x,y,d.z,[-d.body.v[0]*.1,-d.body.v[2]*.1],10,.8)}else if(what==='breaks')this.chips(d.x,d.y+.15,d.z,[d.body.v[0]*.12,d.body.v[2]*.12],9,.8);this.say(what,{id,x:d.x,z:d.z},{v})} // a block of ice comes down: it knocks snow up, not bones, and splinters where it breaks again
 cracks(what,d){const v=d.v||0,k=cl((v-1.2)/7),B=d.body,w=[B.v[0]*.12,B.v[2]*.12];if(what==='breaks')this.grains(d.x,d.y+.05,d.z,w,16,.9);else if(what==='lands'||what==='wall'){if(k>.05)this.snow(d.x,d.y,d.z,k*.55,w[0],w[1]);if(v>2)this.grains(d.x,d.y+.04,d.z,w,4+10*k,.4+.5*k);if(what==='lands'&&v>2)this.world.trail?.press(d.x,d.z,.10+.10*k,.4+.4*k)}if(v>1.6)this.F.frost?.sound?.lump({x:d.x,z:d.z},v,what==='breaks');this.say(what,{id:B.id,x:d.x,z:d.z},{v,ice:true})}
 grains(x,y,z,w,n,k){const g=this.fx.g;for(let i=0;i<n;i++){const a=R()*TAU,v=(.4+R()*1.9)*k;g.bit(x+pn()*.06,y+R()*.05,z+pn()*.06,w[0]*(1+R())+Math.sin(a)*v,.3+R()*1.7*k,w[1]*(1+R())+Math.cos(a)*v,.5+R()*.6,.003+R()*R()*.007,0,1.3)}}
 clear(){}
 show(){}
}

/* ---- what they sound like: dry bones, the ossuary's recordings (snd/ossuary, tools/vista/sound). Nothing musical ---- */
const DRY={bone_scatter:12,bone_collapse:6,step_bone_snap:12,bone_shift:14,grit_fall:8,drag_dry:6};
export class Sound extends FightSound{
 constructor(ear){super(ear);for(const [n,c] of Object.entries(DRY)){this.list[n]=c;for(let i=0;i<c;i++)fetch(new URL(`../snd/ossuary/${n}_${String(i+1).padStart(2,'0')}.mp3`,import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b){this.raw[n+i]=b;if(this.c)this.dec(n+i)}}).catch(()=>{})}this.when={}}
 // the same kind of sound not twice within so many milliseconds: ten who land at once are not ten times as loud
 one(n,ms,o){const t=performance.now();if(t-(this.when[n]??-1e9)<ms)return;this.when[n]=t;this.play(n,{far:10,w:.10,...o})}
 hear(name,e){const at=e.x===undefined?null:[e.x,e.z],v=e.v||0;if(e.ice)return;/* ice, not bone: frost-sound.js */
  if(name==='struck'){this.play('oak',{at,g:.55,r:1.25})/* the weapon's own sound on something hard and dry (weapons-fight.js: MET) */;this.one('step_bone_snap',30,{at,g:.8+Math.min(.5,e.metres/40)});this.one('bone_scatter',50,{at,g:.6})}
  else if(name==='bowled')this.one('bone_scatter',60,{at,g:.7});else if(name==='breaks')this.one('bone_collapse',160,{at,g:.45+.05*Math.min(10,v)});else if(name==='wall')this.one('step_bone_snap',90,{at,g:.3+.07*Math.min(10,v)});else if(name==='lands'&&v>2.6)this.one('bone_scatter',110,{at,g:.18+.05*Math.min(10,v)})/* bones alone: the hero's own fall (thud) lies under everybody else's landing and rings like a bell */
  else if(name==='rises'){this.one('grit_fall',120,{at,g:.7});this.one('drag_dry',200,{at,g:.5,r:.9})}else if(name==='stands'||name==='draws')this.one('bone_shift',120,{at,g:name==='draws'?.65:.5});else if(name==='steps'&&R()<.3)this.one('bone_shift',260,{at,g:.22,far:7});else if(name==='swipes')this.one('swing',80,{at,g:.34,r:1.25});else if(name==='sinks')this.one('grit_fall',300,{at,g:.35})}
}
