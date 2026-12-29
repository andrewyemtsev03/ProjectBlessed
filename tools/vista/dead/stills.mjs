// Stills from the game's own camera: node tools/vista/dead/stills.mjs [folder] [--size 1920x1080] [name ...]   names: rise stand swipe cut throw lie
import {dead,out} from './lib.mjs';import {mkdirSync} from 'node:fs';const A=process.argv.slice(2),i=A.indexOf('--size'),size=i<0?'1920x1080':A.splice(i,2)[1],dir=A[0]&&/[\\/.]/.test(A[0])?A.shift():out(''),does=n=>!A.length||A.includes(n);mkdirSync(dir,{recursive:true});
const g=await dead({size,tier:'High'}),{p}=g,pic=async n=>{process.emit('director:test-active');await p.screenshot({path:`${dir}/${n}.jpg`,type:'jpeg',quality:92});console.log(n)};
// he stands on the bridge or before the shrine, whole, and they come. n seconds with nobody striking
const calm=(arms,at,n,bare=true)=>p.evaluate(([arms,at,n,bare])=>{const F=FIGHT,M=F.him;VISTA.hold();DEADBOT.arm(arms);document.body.classList.toggle('bare',bare);F.told={met:1};F.reset(F.spots.again);F.log.length=0;F.pos.set(at[0],F.arena.y(at[0],at[1])??0,at[1]);F.auto=()=>[0,0];const near=()=>M.up.reduce((a,b)=>!a||Math.hypot(b.x-F.pos.x,b.z-F.pos.z)<Math.hypot(a.x-F.pos.x,a.z-F.pos.z)?b:a,null);window.NEAR=near;for(let i=0;i<n*60;i++){F.hp=100;F.safe=0;const q=near();if(q)F.aim.set(q.x,F.pos.y+.9,q.z);VISTA.frames(1)}return M.up.length},[arms,at,n,bare]);
const until=(f,s=4)=>p.evaluate(([f,s])=>{const t=eval(f);let i=0;while(!t()&&i++<s*60){const q=NEAR();if(q)FIGHT.aim.set(q.x,FIGHT.pos.y+.9,q.z);FIGHT.hp=100;VISTA.frames(1)}return i/60},[f,s]),run=n=>p.evaluate(n=>VISTA.frames(n),n);
try{
 if(does('rise')){await calm('longsword',[-5.2,-3.2],2.0);await pic('rise')}
 if(does('stand')){await calm('longsword',[-5.2,-3.2],7);await pic('stand');if(does('swipe')){await until("()=>FIGHT.him.up.some(q=>q.state==='swipe'&&q.t>.62)",6);await pic('swipe')}}
 if(does('cut')){await calm('longsword',[-5.2,-3.2],7);await p.evaluate(()=>{ARMS.hands.press('r');ARMS.hands.release('r')});await until("()=>FIGHT.log.some(l=>l.k==='thrown')",2);await run(8);await pic('cut_1');await run(14);await pic('cut_2')}
 if(does('throw')){await calm('thornblade',[-5.2,-3.2],8);await p.evaluate(()=>ARMS.hands.press('l'));await p.evaluate(()=>{for(let i=0;i<115;i++){FIGHT.hp=100;const q=NEAR();if(q)FIGHT.aim.set(q.x,FIGHT.pos.y+.9,q.z);VISTA.frames(1)}ARMS.hands.release('l')});await until("()=>FIGHT.log.some(l=>l.k==='thrown')",2);for(const [i,n] of [[1,7],[2,12],[3,22],[4,40]]){await run(n);await pic('throw_'+i)}}
 if(does('lie')){await run(140);await pic('lie')}
 console.log(g.said.slice(0,6))}finally{await g.end()}
