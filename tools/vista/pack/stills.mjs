// Stills from the game's own camera, at the moments that count: node tools/vista/pack/stills.mjs [out folder] [--size 1920x1080] [--only warning,charge,..] [--query time=20]
// The fight goes on by hand, sixty steps a second, and a picture is drawn of each; what is waited for is said in WAIT below
import {pack,out} from './lib.mjs';import {mkdirSync} from 'node:fs';
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i<0?d:A.splice(i,2)[1]},size=opt('size','1920x1080'),only=opt('only','').split(',').filter(Boolean),query=opt('query',''),arms=opt('arms','longsword'),dir=A[0]||out('');mkdirSync(dir,{recursive:true});
const g=await pack({size,tier:'High',arms,query});try{const {p}=g;await p.evaluate(()=>{const V=VISTA,F=FIGHT;V.hold();F.told={met:1};F.reset(F.spots.again);F.pos.set(.6,0,1.2);F.pos.y=F.arena.y(.6,1.2);window.BOT=PACKBOT.bot({sees:.25,slips:0,gap:.5});window.MARK=0;
  // runs until something is so, and a little longer. The bot may be told only to stand and look
  window.until=(f,o={})=>{F.auto=o.at?PACKBOT.roller(...o.at):o.fight?BOT:(F,dt)=>{const q=F.him.live[0];if(q)F.aim.set(q.x,F.pos.y+.9,q.z);return o.walk?o.walk(F):[0,0]};let n=0;const from=F.clock;while(!f(F,F.log.filter(l=>l.t>from))){if(++n>60*25)return'waited in vain';if(o.safe!==false)F.hp=100;V.frames(1)}for(let i=0;i<(o.more||0);i++)V.frames(1);return+(n/60).toFixed(2)}});
 const shot=async(n,f,o={},each=1)=>{const w=await p.evaluate(([f,o])=>until(eval(f),{...o,walk:o.walk&&eval(o.walk)}),[f,o]);for(let i=0;i<each;i++){if(i)await p.evaluate(k=>VISTA.frames(k),o.step||6);if(!only.length||only.includes(n))await p.screenshot({path:`${dir}/${n}${each>1?'_'+i:''}.jpg`,type:'jpeg',quality:88})}console.log(n,w)};
 await shot('asleep','()=>true',{more:30});
 await shot('ring','F=>F.him.mode==="hunt"&&F.state==="free"&&F.safe<=0&&F.him.live.filter(q=>q.b.state==="circle").length>2&&F.him.live.every(q=>F.him.dist(q)<6.5)&&F.him.t>3');
 await shot('warning','F=>F.him.live.some(q=>q.b.state==="wind"&&q.b.t>q.b.len*.85&&Math.hypot(q.x-F.pos.x,q.z-F.pos.z)<6)');
 await shot('charge','F=>F.him.live.some(q=>q.b.state==="charge"&&!q.past&&Math.hypot(q.x-F.pos.x,q.z-F.pos.z)<2.6)');
 await shot('two','F=>F.him.live.filter(q=>q.b.state==="wind"&&q.b.t>q.b.len*.7).length>1');
 await shot('crash_wheel','(F,l)=>l.some(e=>e.k==="crash"&&e.into==="wheel")',{fight:true,more:4},3);
 /* with his back to a pillar, and out of the way in time */await shot('crash_wall','(F,l)=>l.some(e=>e.k==="crash"&&e.into==="wall"&&Math.hypot(e.x-F.pos.x,e.z-F.pos.z)<6)',{at:[9.6,-6.5],more:4},3);
 await shot('kill','(F,l)=>l.some(e=>e.k==="kill")',{fight:true,more:5},2);
 await shot('last','F=>F.f.dead',{fight:true,more:4,step:15},7);await shot('ash','F=>F.him.ending>4.6');console.log('console',g.said.length?g.said:'clean')}finally{await g.end()}
