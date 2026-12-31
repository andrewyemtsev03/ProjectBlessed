// What the scripts of the roaming place share: the page with ?roam=1 (the Court with stand-ins) and a hand on the rules (window.ROAM)
import {open} from '../gpu/lib.mjs';import {fileURLToPath as F} from 'node:url';
export const out=n=>F(new URL('shots/'+n,import.meta.url));
export async function roam(o={}){const g=await open({page:'gpu-fight.html',size:o.size||'640x360',tier:o.tier||'Low',query:(o.bag?'':'bag=0&')+'roam='+(o.place||1)+(o.query?'&'+o.query:''),free:o.free,clock:o.clock,limit:o.limit||85,before:o.before});try{const {p}=g;await p.waitForFunction(()=>window.FIGHT?.ready&&window.ARMS,null,{timeout:60000});await p.evaluate(()=>{
 const SETS={longsword:['torch','longsword'],dagger:['dagger','dagger'],thornblade:['thornblade'],giants_bone:['giants_bone'],pistol:['torch','pistol']};
 window.ROAM={M:FIGHT.him,arm(l){l=SETS[l]||[].concat(l);const A=ARMS,H=A.hands;H.time=()=>FIGHT.clock;if(l.length===1){if(H.two!==l[0])A.give('r',l[0])}else l.forEach((id,i)=>{const h='lr'[i];if(H.arms(h)?.id!==id)A.give(h,id)})},
  // the rules by themselves: sec seconds, go(F) says where he walks
  run(sec,go=null,each=null,dt=1/60){const F=FIGHT;VISTA.hold();F.auto=go;let i=0;for(let t=0;t<sec;t+=dt){F.step(dt,0,0,0);each?.(t);if(++i%90===0)VISTA.frames?.(1)}F.auto=null},
  put(x,z,face){const F=FIGHT;F.pos.x=x;F.pos.z=z;F.pos.y=F.arena.y(x,z)??F.pos.y;F.vel[0]=F.vel[1]=0;if(face!==undefined)F.face=face},
  near(){const p=FIGHT.pos;return[...this.M.all].filter(b=>b.lives).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))}}});return g}catch(e){await g.end();throw e}}
