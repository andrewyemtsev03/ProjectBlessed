// The Last Door's clips as a player sees them: the game's own camera, real speed, out of sight.   node tools/vista/door/anim.mjs --out dir [--body other/lastdoor.js] [--fps 30] scene ...
// Each scene is the same to the frame every time (chance has a seed), so two bodies can be laid side by side: --body plays another lastdoor.js in the same place. Writes scene_000.jpg ..., 1280x720. Scenes: SCENES below
// pursuit and circle: he is moved as the fight moves him, at once at full speed, and the hero runs on his own feet
import {open} from '../gpu/lib.mjs';import {mkdirSync,readFileSync} from 'node:fs';
const A=process.argv.slice(2),opt={fps:30},names=[];for(let i=0;i<A.length;i++)A[i].startsWith('--')?opt[A[i].slice(2)]=A[++i]:names.push(A[i]);
const P=(n,o='{}')=>`B.play('${n}',${o})`;
export const SCENES={idle:[8,''],pursuit:[8,`CHASE([[0,1],[0,1],[.9,.5],[1,-.2],[-.2,-1],[-1,-.3],[-1,.3],[0,0]])`],circle:[6,`F.pos.z=1.6;CHASE([[1,-.35],[.7,-1],[-.2,-1],[-1,-.5],[-.8,.7],[0,0]])`],
 walkup:[5,`H.at(0,-7.2);F.pos.z=5.4;CHASE([[0,0]])`],answer:[5.8,`B.play('sleep',{fade:0});await run(20);${P('answer')}`],hit:[2.6,`T(.3,()=>B.flinch(0,-1,1));T(.75,()=>B.flinch(1,-.4,1));T(1.3,()=>B.flinch(-.3,-1,1.6))`],
 ...Object.fromEntries([['pull',3.6],['kick_west',2.5],['stamp',2.1],['beam',4.4],['reel',4.5],['clap',2.9],['fall',4.8],['tear',3.4],['reap',3.1],['brace',2.9],['knock',3.1],['rage',3.2]].map(([n,t])=>[n,[t,(n==='reap'||n==='brace'?'B.phase=2;await run(30);':'')+P(n)]])),
 combo:[4.6,`B.fury=true;${P('kick_west')};T(1.24,()=>B.play('kick_east',{combo:true}));T(2.3,()=>B.play('kick_west',{combo:true}))`],die:[5.2,P('die',"{back:true}")]};
if(opt.out){mkdirSync(opt.out,{recursive:true});const g=await open({page:'gpu-fight.html',tier:opt.tier||'Medium',size:'1280x720',query:'enemy=door&bag=0',max:12,limit:+opt.limit||115,wait:75000,before:async p=>{p.on('pageerror',e=>console.log('broke:',String(e.stack||e).slice(0,900)));if(opt.body)await p.route('**/js/lastdoor.js*',r=>r.fulfill({contentType:'text/javascript',body:readFileSync(opt.body,'utf8')}))}});
try{const {p}=g;await p.waitForFunction(()=>window.FIGHT?.ready,null,{timeout:30000});await p.addStyleTag({content:'body>*:not(canvas):not(:has(canvas)){visibility:hidden!important}'});
 await p.evaluate(async()=>{const V=VISTA,F=FIGHT;V.hold();const B=window.B=(await import('./js/fight-cast.js')).stage.enemy,mind=F.him,f=F.f;let clock=0,todo=[],tick=null;window.T=(t,fn)=>todo.push([clock+t,fn]);
  const put=()=>{B.root.position.set(f.x,f.y,f.z);B.root.rotation.set(0,f.face,0)},turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
  window.seed=()=>{let s=7;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647}};
  mind.step=dt=>{clock+=dt;todo=todo.filter(q=>q[0]>clock||(q[1](),false));tick?.(dt);f.y=mind.arena.y(f.x,f.z)??f.y;put();B.update(dt,{wind:F.world.wind,near:0});return 0};mind.crush=mind.thud=()=>{};mind.block=()=>{};F.wound=()=>false;F.told.met=1;
  window.H={at:(x,z,a=0)=>{f.x=x;f.z=z;f.face=a;put()}};
  // the hero runs these ways, a second each; the Door comes after him by the fight's own rule
  window.CHASE=L=>{const t0=clock;F.auto=()=>L[Math.min(L.length-1,clock-t0|0)];tick=dt=>{const p=F.pos,dx=p.x-f.x,dz=p.z-f.z,l=Math.hypot(dx,dz),off=turn(Math.atan2(dx,dz),f.face),r=Math.abs(off)>1.4?3.2:2.4;f.face+=Math.max(-r*dt,Math.min(r*dt,off));if(l>3.04&&Math.abs(off)<.9){const v=2.7*Math.min(1,Math.max(0,(l-2.72)/.8));f.x+=Math.sin(f.face)*v*dt;f.z+=Math.cos(f.face)*v*dt}}};
  window.run=async n=>{for(let i=0;i<n;i+=4){V.frames(Math.min(4,n-i),1/60);await V.g?.d.queue.onSubmittedWorkDone()}};
  window.fresh=async()=>{seed();todo=[];tick=null;F.auto=()=>[0,0];B.reset();B.fury=false;B.phase=1;H.at(0,-3.4);F.pos.x=0;F.pos.z=3.4;F.face=Math.PI;const s=V.rig.sub;if(s?.p){s.p.x=0;s.p.z=3.4}B.play('idle',{fade:0});B.clock=20;V.rig.cut=true;await run(30)}});
 for(const n of names){const [t,js]=SCENES[n],k=Math.round(60/opt.fps),N=Math.round(t*opt.fps),t0=Date.now();await p.evaluate(js=>fresh().then(()=>new Function('V','F','B','H','return(async()=>{'+js+'})()')(VISTA,FIGHT,B,H)),js);for(let j=0;j<N;j++){await p.evaluate(n=>run(n),k);process.emit('director:test-active');await p.screenshot({path:`${opt.out}/${n}_${String(j).padStart(3,'0')}.jpg`,type:'jpeg',quality:86})}console.log(n,N,'pictures',((Date.now()-t0)/1e3).toFixed(0)+' s')}
 console.log('said',g.said.length)}catch(e){console.log('FAIL',e.message.slice(0,900))}finally{await g.end()}}
