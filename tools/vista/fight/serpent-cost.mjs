// Incremental cost of a personal affliction with the same serpent and camera.
// Use the shipping High scale, full pose and HUD. No chase, attacks or ground jets.
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
process.env.DIRECTOR_BENCHMARK='1';
process.env.FIGHT_PAGE='gpu-fight.html';
const {open}=await import('./lib.mjs');
const load=execFileSync('nvidia-smi',['--query-gpu=name,utilization.gpu','--format=csv,noheader'],{encoding:'utf8',windowsHide:true}).trim();
console.log('Pre-test GPU',load);
if(load.includes('\n')||!(Number(load.match(/,\s*(\d+)\s*%$/)?.[1])<=10)){
 console.log('Unmeasured, GPU busy or load unknown');process.exit(0)
}
const g=await open({size:'2560x1440',tier:'High',query:'enemy=serpent&shake=0&bag=1&rate=0',
 init:'let seed=1337;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)'});
try{
 await g.p.addScriptTag({path:fileURLToPath(new URL('serpent-bot.js',import.meta.url))});
 const report=await g.p.evaluate(async()=>{
  const {clear,touch}=await import('/vista/js/serpent-elements.js');
  const G=VISTA,F=FIGHT,M=F.him,P=G.pipe,q=G.g.d.queue,dt=1/60;
  SNAKE.at(-4,11);F.auto=()=>[0,0];
  const step=async n=>{for(let i=0;i<n;i+=6){G.frames(6,dt);await q.onSubmittedWorkDone()}};
  await step(120);
  // Hold the warmed game view in this page only. The head framing would otherwise
  // vary the distance slightly between blocks, even with the player at rest.
  const cam=G.rig.cam,origin=cam.position.clone(),orientation=cam.quaternion.clone(),fov=cam.fov,wear=G.world.own.her.wear;
  G.rig.lens=c=>{c.position.copy(origin);c.quaternion.copy(orientation);c.fov=fov};
  const stats={output:[P.w,P.h],internal:[P.iw,P.ih],tier:P.tier.name,framesPerBlock:96,maxDrift:0,blocks:[]};
  if(P.tier.name!=='High'||P.w!==2560||P.h!==1440||!wear)throw Error('unexpected renderer');
  const block=async kind=>{
   clear(M);F.hp=100;
   if(kind!=='base')touch(M,kind,true);
   await step(66); // outgoing smoke lives up to .97 s
   const t=performance.now();await step(stats.framesPerBlock);
   const ms=(performance.now()-t)/stats.framesPerBlock;
   stats.maxDrift=Math.max(stats.maxDrift,G.rig.cam.position.distanceTo(origin));
   const actual=wear.ice.value>.95?'ice':wear.char.value>.95&&M.burn?'fire':'base';
   if(kind!==actual||M.cone||M.s.heads.some(h=>h.breath.on)||stats.maxDrift>.01)throw Error(JSON.stringify({kind,actual,drift:stats.maxDrift}));
   return ms
  };
  // Warm both particle paths, then balance each position and both directions of each pair.
  await block('ice');await block('fire');
  for(const order of ['BIF','FIB','IFB','BFI','FBI','IBF']){
   const row={};for(const c of order){const name={B:'base',I:'ice',F:'fire'}[c];row[name]=await block(name)}
   stats.blocks.push(row)
  }
  return stats
 });
 if(g.errors.length)throw Error(g.errors[0]);
 console.log(JSON.stringify(report));
 const median=a=>{a.sort((x,y)=>x-y);return (a[2]+a[3])/2};
 for(const k of ['base','ice','fire']){
  const ms=median(report.blocks.map(r=>r[k])),diff=report.blocks.map(r=>r[k]-r.base);
  console.log(k,'median ms',ms.toFixed(3),'fps',(1000/ms).toFixed(1),'paired delta ms',median(diff).toFixed(3),'range',diff[0].toFixed(3),diff.at(-1).toFixed(3))
 }
}finally{await g.close()}
