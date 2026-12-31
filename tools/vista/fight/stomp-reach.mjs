// FIGHT_OUT points to scratch space. Run with node tools/vista/fight/stomp-reach.mjs.
// --baseline records the original untargeted fall without imposing the new landing targets.
// --pursuit runs just the six 9 m probes with pursuit and move selection enabled.
// --access checks both lethal-wave survivors, each jaw under pursuit, and a killing wave.
// Begin from a stationary reared pose, then use F, movement and the sword via Playwright.
// Distances are to skull centres. The shot starts after moving to a free bearing, before her wind-up reaction.
import {RELIC} from '../controls.mjs';
import fs from 'node:fs';
import {open,OUT} from './lib.mjs';
process.env.FIGHT_PAGE='gpu-fight.html';
const access=process.argv.includes('--access');
const init=access?()=>{
 const random=Math.random;
 Math.random=()=>window.seed==null?random():((window.seed=(Math.imul(window.seed,1664525)+1013904223)>>>0)/4294967296);
}:null;
const g=await open({size:'512x288',query:'enemy=serpent&shake=0',init}),p=g.p,K=p.keyboard;
const results=[],baseline=process.argv.includes('--baseline'),pursuit=process.argv.includes('--pursuit');
try{
await p.evaluate(pursuit=>{
const F=FIGHT,M=F.him,s=M.s,V=VISTA,D=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
window.aimPoint=h=>{const p=F.pos,d=D(p,h),a=p.clone().set(p.x+3*(h.x-p.x)/d,p.y+.9,p.z+3*(h.z-p.z)/d).project(F.rig.cam);return [(1+a.x)*innerWidth/2,(1-a.y)*innerHeight/2]};
const ground=M.hunt.ground;
window.setup=(dead,angle,d,probe={})=>{
 const chase=pursuit||probe.chase;
 window.seed=probe.seed;
 F.reset([-.6,14,Math.PI]);F.told.met=1;F.auto=null;M.fresh=false;s.t=s.lung=0;s.ready();
 M.hunt.ground=chase?ground:()=>{};
 s.move({mode:'still'});if(dead){M.f.head=s.heads.fire;M.f.part='open';M.hurt(9999,1,0)}
 M.wait=chase?0:99;
 for(let i=0;i<140;i++){M.dead(1/60);s.update(1/60,{hero:{x:-2,y:0,z:13}})}
 const valid=s.heads.filter(h=>M.alive(h.e));let choice=null;
 outer:for(let i=0;i<=45;i++)for(const h of valid)for(const sign of [-1,1]){
  if(probe.kill!=null&&probe.kill!==h.e||probe.chase&&h.e)continue;
  // Repeat the rear approach where the fire jaw used to balance on a coil.
  const rear=Math.atan2(-11.766-h.pos.x,6.764-h.pos.z);
  const a=(probe.chase?rear:h.yaw+(angle===0?0:angle===1?(h.e?1:-1)*Math.PI/2:Math.PI))+sign*i*Math.PI/180;
  const x=h.pos.x+d*Math.sin(a),z=h.pos.z+d*Math.cos(a);
  if(valid.some(k=>k!==h&&D(k.pos,{x,z})<d-.001)||!F.arena.on(x,z,.45)||s.near(x,z).d<.44)continue;
  choice={x,z,a,e:h.e,off:sign*i};break outer
 }
 if(!choice)return null;
 const {x,z,a,e,off}=choice;F.pos.set(x,F.arena.y(x,z),z);F.pos1.copy(F.pos);F.face=F.turn=a+Math.PI;F.rig.cut=true;F.hero.on=false;F.hp=100;
 const R=ARMS.skills.relic;if(R.held?.id!=='stomp')ARMS.skills.carry('stomp');R.held.left=0;
 V.frames(1,.0001);V.frames(1,.0001);F.log=[];
 for(const h of valid)if(probe.kill===h.e||probe.final)M.life[h.name].hp=1;
 M.f.hp=M.life.ice.hp+M.life.fire.hp;
 window.rec={dead,angle,d,e,off,probe,initial:D(s.heads[e].pos,F.pos),at:{x,z},t:0,foot:0,drift:0,tight:0,sep:99,settled:99,skip:0,hit:[],hits:0,hp:100};
 return aimPoint(s.heads[e].pos)
};
window.step=async(num,until=false)=>{
 const r=rec;
 for(let i=0;i<num;i++){
  const dt=1/30,prev=s.heads.map(h=>({...h.pos}));V.frames(1,dt);r.t+=dt;
  r.foot=Math.max(r.foot,Math.abs(F.body.ground(F.pos.x,F.pos.z)-F.arena.y(F.pos.x,F.pos.z)));
  if(i%5===4)await V.g.d.queue.onSubmittedWorkDone();
  const o=M.out;
  if(!o){if(r.land||r.t>3)break;continue}
  r.hp=Math.min(r.hp,F.hp);
  if(!r.shock){
   r.shock=r.t;r.cast=F.face;r.planned=o.land;r.was=s.heads.map(h=>D(h.pos,F.pos));r.from={x:F.pos.x,z:F.pos.z};
   const goal={x:F.pos.x+3.15*Math.sin(r.cast),z:F.pos.z+3.15*Math.cos(r.cast)};
   r.roots=s.necks.map(N=>{const v={x:N.x[0],z:N.z[0]};return {hero:D(v,F.pos),goal:D(v,goal)}});
  }
  if(o.up){r.up=r.t;r.open=o.t-(o.land||0);r.held=o.t-r.contact;break}
  const down=o.stomp?o.land!=null:s.heads.every(h=>!M.alive(h.e)||h.t>=.55);
  r.skip=Math.max(r.skip,...s.heads.map((h,j)=>D(h.pos,prev[j])));
  if(!r.land||o.t<(o.land||.55)+.3){
   const b=s.body;let m=99;
   for(let a=0;a<s.count;a+=3)for(let j=a+18;j<s.count;j+=3){if(a>58&&j<s.count-59)continue;const x=b[a*4]-b[j*4],y=b[a*4+1]-b[j*4+1],z=b[a*4+2]-b[j*4+2];m=Math.min(m,Math.sqrt(x*x+y*y+z*z)-b[a*4+3]-b[j*4+3])}
   r.pre??=m;r.sep=Math.min(r.sep,m);if(down)r.settled=Math.min(r.settled,m)
  }
  if(!r.land&&down){
   r.contact=o.t;r.planned=o.land;r.run=0;r.rest=s.heads.map(h=>h.low);r.peak=0;
   r.land=r.t;r.shift=D(F.pos,r.at);r.face=F.face;r.heads=s.heads.map(h=>{const {x,z}=h.pos,dx=x-F.pos.x,dz=z-F.pos.z;return {x,z,d:D(h.pos,F.pos),f:dx*Math.sin(r.cast)+dz*Math.cos(r.cast),l:dx*Math.cos(r.cast)-dz*Math.sin(r.cast),low:h.low,hp:M.life[h.name].hp}});
   r.nearest=s.heads.filter(h=>M.alive(h.e)).sort((a,b)=>D(a.pos,F.pos)-D(b.pos,F.pos))[0].e;
   r.target=r.probe.attack??r.nearest;r.start=F.log.length;
   r.wave=F.log.filter(l=>l.k==='bite').map(l=>l.head);
   if(until)break;
  }
  if(r.land){
   if(!r.first&&F.state==='free'&&F.want?.some(x=>x))r.run+=dt;
   for(const h of s.heads)if(M.alive(h.e)){
    r.drift=Math.max(r.drift,D(h.pos,r.heads[h.e]));
    r.peak=Math.max(r.peak,h.low);
   }
   // Direction comes from the new body's actual links, including the portion behind the raised neck.
   const x=s.mass.x;
   for(let j=3;j<x.length-3;j+=3){
    const ax=x[j]-x[j-3],ay=x[j+1]-x[j-2],az=x[j+2]-x[j-1],bx=x[j+3]-x[j],by=x[j+4]-x[j+1],bz=x[j+5]-x[j+2];
    const l=Math.hypot(ax,ay,az),m=Math.hypot(bx,by,bz);
    const turn=Math.acos(Math.min(1,(ax*bx+ay*by+az*bz)/(l*m)))*(Math.min(j/3,82-j/3)<10?2:2.5)/.5;
    if(turn>r.tight){r.tight=turn;r.node=j/3}
   }
   for(const entry of F.log.slice(r.start))if(entry.k==='bite'&&entry.part==='open'&&entry.dmg>0&&
     (r.probe.attack==null||entry.head===s.heads[r.target].name)){r.first??=r.t;r.hits++;r.hit.push([r.t,entry.dmg,entry.head])}
   r.start=F.log.length
  }
 }
 if(!r.land||r.up||!M.out)return null;
 const h=s.heads[r.target],a=Math.atan2(h.pos.x-F.pos.x,h.pos.z-F.pos.z)-F.rig.g.yaw*Math.PI/180;
 const keys=[],d=D(h.pos,F.pos);
 if(d>2.35&&(d>3.32||s.near(F.pos.x,F.pos.z).d>.45)){if(Math.abs(Math.sin(a))>.39)keys.push(Math.sin(a)>0?'KeyD':'KeyA');if(Math.abs(Math.cos(a))>.39)keys.push(Math.cos(a)>0?'KeyS':'KeyW')}
 return {keys,xy:aimPoint(h.pos),d,blocked:d>3.32&&s.near(F.pos.x,F.pos.z).d<.5}
};
},pursuit);
const cases=[];
if(access){
 for(const kill of [0,1])cases.push([false,1,9,{kill,attack:1-kill,seed:123}]);
 for(const attack of [0,1])cases.push([false,2,9,{chase:true,attack,seed:123}]);
 cases.push([false,0,5,{final:true}]);
}else for(const dead of [false,true])for(const angle of [0,1,2])for(const d of (!dead&&!angle?[2,5,9,10,11,12,13,14]:[2,5,9,14])){
 if(pursuit&&d!==9||!baseline&&![2,5,9,14].includes(d))continue;
 cases.push([dead,angle,d,{}]);
}
{/* --cases 0-4: only these of them, so that one run stays under a minute */const i=process.argv.indexOf('--cases');if(i>0){const [a,b]=process.argv[i+1].split('-').map(Number);cases.splice(b);cases.splice(0,a)}}
for(const [dead,angle,d,probe] of cases){
 const aim=await p.evaluate(a=>setup(...a),[dead,angle,d,probe]);
 if(!aim)throw Error('No free starting position at '+d+' m');
 await p.mouse.move(...aim);await K.press(RELIC);
 if(probe.final){
  const end=await p.evaluate(async()=>{
   const M=FIGHT.him,s=M.s;
   for(let i=0;i<300&&s.state!=='dead';i++){
    VISTA.frames(1,1/30);if(i%5===4)await VISTA.g.d.queue.onSubmittedWorkDone();
   }
   return {state:s.state,hp:M.f.hp,out:!!M.out,kills:FIGHT.log.filter(l=>l.k==='kill').length,dead:M.f.dead&&!M.alive(0)&&!M.alive(1)};
  });
  console.log('final',end);
  if(end.state!=='dead'||!end.dead||end.hp!==0||end.out||end.kills!==1)process.exitCode=1;
  continue
 }
 let q=await p.evaluate(()=>step(180,true)),keys=[],down=false,rolled=false;
 for(let i=0;q&&i<100;i++){
  const wanted=down?[]:q.keys;
  for(const k of keys)if(!wanted.includes(k))await K.up(k);
  for(const k of wanted)if(!keys.includes(k))await K.down(k);
  keys=wanted;await p.mouse.move(...q.xy);
  if(q.blocked&&!rolled){await K.press('Space');rolled=true}
  if(!down&&!keys.length){await p.mouse.down({button:'right'});down=true}
  q=await p.evaluate(n=>step(n),down?12:3)
 }
 for(const k of keys)await K.up(k);if(down)await p.mouse.up({button:'right'});
 const r=await p.evaluate(()=>rec);results.push(r);
 if(access)console.log(probe,'at shock',r.was,'rest',r.rest,'peak',r.peak,'open',r.open);
 const distances=r.heads?.map(h=>h.hp?h.d.toFixed(2):'dead').join(' ')||'miss';
 console.log(dead?'ice':'both',['front','side','rear'][angle],d,distances,r.first?.toFixed(2),r.hits,...[r.contact,r.drift,r.sep,r.settled,r.tight,r.shift,r.run].map(x=>x?.toFixed(2)));
}
}finally{await g.close()}
fs.writeFileSync(OUT+(access?'/stomp-access':baseline?'/stomp-baseline':'/stomp-reach')+(pursuit?'-pursuit':'')+'.json',JSON.stringify(results));
for(const r of results){
 const bad=r.land?!(r.open>=6&&r.open<6.04&&r.hp===100&&r.hits&&r.drift<.10&&r.tight<=1&&r.settled>=0):r.d<=9;
 const {kill,attack}=r.probe,names=['ice','fire'];
 const wrong=r.land&&(r.peak>.55||r.heads[r.nearest].d>4.1||r.heads[r.nearest].d<2.4||r.heads.some(h=>h.hp&&(h.d>8.5||h.low>.55))||
  attack!=null&&(!r.heads[attack].hp||!r.hit.some(h=>h[2]===names[attack]))||
  kill!=null&&(r.heads[kill].hp!==0||!r.wave.includes(names[kill])||r.was[kill]>r.was[attack]));
 if(r.foot>.001||Math.abs(r.initial-r.d)>.01||r.shock&&!r.up||!baseline&&(bad||wrong)){
  console.error('Failed',r.dead,r.angle,r.d);process.exitCode=1
 }
}
if(g.errors.length)throw Error(g.errors.join('\n'));
