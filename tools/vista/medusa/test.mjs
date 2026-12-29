// What is always so about the Frog Medusa (js/medusa-rules.js), without a page: node tools/vista/medusa/test.mjs   A few seconds.
import {Medusa,MEDUSA as M} from '../../../game/vista/js/medusa-rules.js';
let bad=0;const say=(ok,t,d='')=>{if(!ok)bad++;console.log((ok?'  ok    ':'  FAILS ')+t,d)},hyp=Math.hypot,DT=1/60,turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const dice=s=>()=>(s=(s*1664525+1013904223)>>>0)/2**32;
// a small fight round her: a hero with the numbers of js/fight.js (100 HP, 4.6 m/s, rolls every .75 s, safe .42 s of .44), bot(W) says what he wants: {go:[x,z],face,roll}
class World{
 constructor({seed=1,wall=null,at=[0,10]}={}){this.p={x:at[0],z:at[1],y:0,face:Math.PI,vx:0,vz:0};this.hp=100;this.safe=0;this.cd=0;this.roll=-1;this.t=0;this.log=[];this.wall=wall;this.keys=0;const W=this;
  this.m=new Medusa({rnd:dice(seed),hero:()=>({...W.p,dodge:W.roll>=0&&W.roll<.42?W.roll:-1,out:W.hp<=0}),y:()=>0,stands:(x,z)=>hyp(x,z)<34,keep(){},route:()=>null,
   clear:(x,z,a,most)=>{const w=W.wall;if(!w)return most;for(let s=.2;s<most;s+=.1)if(hyp(x+Math.sin(a)*s-w[0],z+Math.cos(a)*s-w[1])<w[2])return s;return most},
   wound:(x,z,w)=>{if(W.safe>0||W.hp<=0)return false;if(W.m.lock>0)W.log.push({t:W.t,k:'STRUCK IN STONE'});W.hp-=w.dmg;W.safe=1.15;W.stun=.42;W.kb=[x*7.5*w.big,z*7.5*w.big];return true},petrify:n=>{if(W.hp<=0)return false;W.hp=Math.max(1,W.hp-n);W.safe=Math.max(W.safe,M.stone.lock+M.stone.after);return true},tell:(k,d)=>W.log.push({t:W.t,k,...d})})}
 step(bot){const p=this.p,m=this.m;this.t+=DT;this.safe=Math.max(0,this.safe-DT);this.cd=Math.max(0,this.cd-DT);const w=bot?.(this)||{};p.vx=p.vz=0;
  if(m.lock>0){if(w.mash&&(this.keys+=DT)>.11){this.keys=0;m.struggle()}}else if(this.stun>0){this.stun-=DT;p.vx=this.kb[0]*.5;p.vz=this.kb[1]*.5}
  else if(this.roll>=0){this.roll+=DT;p.vx=this.rd[0]*9;p.vz=this.rd[1]*9;if(this.roll>.44)this.roll=-1}
  else if(w.roll&&this.cd<=0){const a=Math.atan2(...w.roll);this.roll=0;this.cd=.75;this.rd=[Math.sin(a),Math.cos(a)];p.face=a}
  else if(w.go){const l=hyp(...w.go);if(l>.05){p.vx=w.go[0]/l*4.6;p.vz=w.go[1]/l*4.6;p.face=Math.atan2(...w.go)}}if(w.face!==undefined&&this.roll<0)p.face=w.face;
  p.x+=p.vx*DT;p.z+=p.vz*DT;if(m.f.up<1.2){const dx=p.x-m.f.x,dz=p.z-m.f.z,d=hyp(dx,dz)||.01,o=M.r+.42-d;if(o>0&&this.roll<0){p.x+=dx/d*o;p.z+=dz/d*o}}m.stone(DT);m.step(DT)}
 run(s,bot){for(let i=0;i<s*60;i++)this.step(bot)}
 only(n){const m=this.m;m.choose=()=>m.begin(n);return this}
 count(k,by){return this.log.filter(l=>l.k===k&&(!by||l.by===by)).length}}
const to=W=>Math.atan2(W.m.f.x-W.p.x,W.m.f.z-W.p.z),still=W=>({face:to(W)});
const ready=(o={},n)=>{const W=new World(o);if(n)W.only(n);W.m.wakes(M.wake);W.m.step(DT);return W};

{const W=new World();W.run(8,still);say(W.m.asleep&&W.hp===100,'she sleeps while he stands at his place, 12 metres off');W.run(6,W=>({go:[0,-1]}));say(!W.m.asleep,'she wakes when he comes')}
/* each blow: it meets who stands there, and there is time to read it */
for(const [n,by,at] of [['tongue','tongue',[0,4]],['crouch','leap',[0,6]]]){const W=ready({at},n);W.run(6,still);say(W.count('hit',by)>0,`${n}: who stands still is hit`,`${W.count('hit',by)} times`)}
{const W=ready({at:[0,4]},'raise');W.run(4,still);say(W.count('stone')===1,'gaze: who stands looking at her turns to stone')}
/* and every one of them can be answered */
const away=(n,at,bot,sec=60)=>{let hits=0,seen=0;for(let s=1;s<9;s++){const W=ready({at,seed:s},n);W.run(sec/8,bot);hits+=W.count('hit')+W.count('stone');seen+=W.log.filter(l=>l.k==='state'&&l.s===n).length}return[hits,seen]};
{let r=away('tongue',[0,4],W=>{const L=W.m.lane;return L?.locked?{go:[Math.cos(L.face),-Math.sin(L.face)]}:still(W)});say(r[0]===0&&r[1]>8,'tongue: a step aside once the lane stands still is enough',r+'');
 r=away('tongue',[0,5],W=>W.m.f.state==='tongue'&&W.m.f.st>M.tongue.wind-.12?{roll:[Math.sin(to(W)),Math.cos(to(W))]}:still(W));say(r[0]===0&&r[1]>8,'tongue: or a roll through it',r+'');
 r=away('crouch',[0,7],W=>{const J=W.m.jump;return J?.air?{go:[W.p.x-J.x||1,W.p.z-J.z||1]}:still(W)});say(r[0]===0&&r[1]>8,'leap: he can walk out of the circle after it stands still',r+'');
 r=away('crouch',[0,3],W=>{const J=W.m.jump;return J?.air&&W.m.f.st>M.leap.fly-.2?{roll:[1,0]}:still(W)});say(r[0]===0&&r[1]>8,'leap: or roll as she lands, also right beside her',r+'');
 r=away('raise',[0,4],W=>W.m.eye?{face:to(W)+Math.PI}:still(W));say(r[0]===0&&r[1]>5,'gaze: who turns his back is safe in the middle of it',r+'');
 r=away('raise',[0,4],W=>{const e=W.m.eye;if(!e||e.warn<.5)return still(W);const a=Math.atan2(W.p.x-e.x,W.p.z-e.z),s=-Math.sign(e.to-e.from);/* against the sweep, round her */return{go:[Math.cos(a)*s,-Math.sin(a)*s],face:to(W)}});say(r[0]===0&&r[1]>5,'gaze: who leaves it on the side it comes from may keep his eyes on her',r+'')}
{const W=ready({at:[0,6],wall:[0,3.5,.8]},'raise');W.run(4,still);say(W.count('stone')===0,'gaze: stone between them stops it')}
{const W=ready({at:[0,4]},'raise');W.run(4,W=>W.m.eye?.live&&W.m.f.st<.2?{face:to(W)}:{face:to(W)+3});say(W.count('stone')===0,'gaze: a glance alone is not enough')}
/* stone */
{const time=mash=>{const W=ready({at:[0,4]},'raise');let n=0,after=0,hp;for(let i=0;i<900;i++){W.step(W=>({...still(W),mash}));if(W.m.lock>0)n++;if(W.count('free')&&!after){after=W.t;hp=W.hp}}return[n*DT,W]};const [a]=time(false),[b]=time(true);say(a<=M.stone.lock+.03&&a>1.2,'stone: gone by itself after',a.toFixed(2)+' s');say(b<.75,'stone: keys break it sooner',b.toFixed(2)+' s')}
/* a careless hero for a long time, with everything she has: is he ever struck in stone, turned again too soon, or hit twice without a breath */
{let struck=0,gap=99,soon=99,stones=0,hits=0,near=99;for(let s=1;s<=60;s++){const W=ready({seed:s,at:[0,5]});if(s%2)W.m.f.hp=600;let a=s;const bot=W=>{if((W.t*60|0)%50===0)a=Math.sin(a*12.9898)*43758.5%3.14;return s%3?{go:[Math.sin(a),Math.cos(a)],face:to(W)}:still(W)};for(let i=0;i<60*60;i++){W.hp=100;W.step(bot)}
  struck+=W.count('STRUCK IN STONE');let l=-99,f=-99,st=-99;for(const e of W.log){if(e.k==='hit'){hits++;gap=Math.min(gap,e.t-l);near=Math.min(near,e.t-f);l=e.t}if(e.k==='free')f=e.t;if(e.k==='stone'){stones++;soon=Math.min(soon,e.t-st);st=e.t}}}
 say(struck===0&&stones>20,'nothing ever strikes him while he is stone',`${stones} times stone, ${hits} hits in an hour`);say(near>=M.stone.after,'after it at least',near.toFixed(2)+' s before the next blow lands');say(soon>=M.stone.immune,'stone again at the soonest after',soon.toFixed(1)+' s');say(gap>=1.15,'between two hits at least',gap.toFixed(2)+' s')}
/* she can be won, and how long it takes: he goes to her side, answers each blow a little late, and strikes when she is spent (45 a second, as the longsword does in play) */
{const T=[],H=[];let won=0;for(let s=1;s<=40;s++){const W=ready({seed:s,at:[0,7]}),rnd=dice(s*77);let late=0,st='';while(W.t<240&&W.hp>0&&!W.m.f.dead){W.step(W=>{const m=W.m,f=m.f;if(f.state!==st){st=f.state;late=.22+rnd()*.3+(rnd()<.12?.9:0)}const d=hyp(W.p.x-f.x,W.p.z-f.z),in_=[f.x-W.p.x,f.z-W.p.z],ok=f.st>late;
   if(ok&&f.state==='tongue'&&m.lane?.locked)return{go:[Math.cos(f.face),-Math.sin(f.face)]};if(f.state==='leap'&&ok)return f.st>.6?{roll:[-in_[1],in_[0]]}:{go:[W.p.x-m.jump.x||.1,W.p.z-m.jump.z||.1]};if(ok&&m.eye)return{go:[-in_[0],-in_[1]]};
   if(d>M.r+1.4)return{go:in_};if(W.stun>0||f.up>0||m.lane||m.jump||m.eye)return{};W.hit=(W.hit||0)+DT;if(W.hit>.62){W.hit=0;m.hurt(28*(m.soft?1.27:1.1),0,0)}return still(W)})}
  if(W.m.f.dead){won++;T.push(W.t)}H.push(W.hp)}T.sort((a,b)=>a-b);say(won>=24,'a fair player wins',`${won} of 40, ${T[0]?.toFixed(0)} to ${T.at(-1)?.toFixed(0)} s, half of them within ${T[T.length>>1]?.toFixed(0)}`);say(won<40,'and not every time')}
/* pursuit, leaving, healing */
{const W=ready({at:[0,5]});W.m.hurt(500);W.run(2,W=>({go:[0,1],face:to(W)}));const hp=W.m.f.hp;W.run(4,W=>({go:[0,1]}));say(hyp(W.m.f.x,W.m.f.z+2)>4,'she comes after him over the sand',hyp(W.m.f.x,W.m.f.z+2).toFixed(1)+' m');say(W.m.f.hp===hp,'and gets nothing back meanwhile');W.p.z=33;let n=0;while(W.count('gives up')===0&&n++<60*20)W.step(()=>({}));say(W.count('gives up')===1&&W.m.f.hp===hp,'beyond 30 metres she gives up, wounded as she is');n=0;while(!W.m.asleep&&n++<60*60)W.step(()=>({}));say(W.m.asleep&&W.m.f.hp===M.hp&&hyp(W.m.f.x,W.m.f.z+2)<.7,'goes home, and is whole when she sleeps',(n/60).toFixed(0)+' s')}
{const W=ready({at:[0,5]});W.m.hurt(500);W.p.z=33;while(!W.count('gives up'))W.step(()=>({}));W.run(2,()=>({}));W.p.z=6;W.run(.3,()=>({}));say(W.m.f.hp===M.hp-500&&W.m.f.state!=='home','who comes back before that finds her wounded')}
/* what others do to her */
{const W=ready({at:[0,4]},'tongue');W.run(.5,still);W.m.thaws();say(W.m.f.state==='stalk'&&!W.m.lane&&W.m.f.cool>=.6,'thawed, she begins anew');W.m.f.up=0;W.m.f.state='stalk';W.m.shaken(0,-1,1);say(W.m.f.state==='stagger','the Stomp makes her reel');W.run(4,still);W.m.seized({x:0,z:1},.5);say(W.m.f.state==='seized','the Hand takes her');W.run(1,()=>({}));say(W.m.f.state!=='seized','and she is free when it lets go')}
for(const s of ['tongue','lash','crouch','leap','raise','stare','rest','landed']){const W=ready({at:[0,4]},{lash:'tongue',rest:'tongue',leap:'crouch',landed:'crouch',stare:'raise'}[s]||s);let n=0;while(W.m.f.state!==s&&n++<600)W.step(still);const a=W.count('hit');W.m.hurt(9999);W.run(3,still);if(!(W.m.f.dead&&W.m.f.state==='die'&&!W.m.lane&&!W.m.jump&&!W.m.eye&&W.count('hit')===a))say(false,'killed in '+s+' nothing of hers goes on')}
say(true,'killed in the middle of anything, nothing of hers goes on');
{const W=ready({at:[0,4]},'crouch');W.m.f.hp=600;let n=0;W.run(4.2,still);n=W.count('land');say(n>=2,'below half her health she leaps twice',n+' landings')}
console.log(bad?bad+' FAILED':'all as it should be');process.exitCode=bad?1:0;
