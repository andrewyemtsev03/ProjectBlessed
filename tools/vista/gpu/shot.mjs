// Pictures of the WebGPU shrine. node tools/vista/gpu/shot.mjs <out dir> bridge landing path   [DEBUG=ao,ref GAIN=3 TIER=Low SIZE=1280x720 FRAMES=150 EVAL="js run before the pictures" PROF=1]
import {open} from './lib.mjs';import {mkdirSync,writeFileSync} from 'node:fs';
const [out,...views]=process.argv.slice(2),E=process.env;mkdirSync(out,{recursive:true});const x=await open({tier:E.TIER,size:E.SIZE,max:+E.MAX||14,wait:+E.WAIT||90000,query:E.QUERY}).catch(e=>{console.log('FAILED',e.message);process.exit(1)});
try{const {p}=x;await p.evaluate(()=>VISTA.hold());if(E.EVAL)await p.evaluate(E.EVAL);if(E.PROF)await p.evaluate(()=>{VISTA.g.profile=true});
 for(const v of views){await p.evaluate(v=>VISTA.go(v),v);const n=+E.FRAMES||150;for(let i=0;i<n;i+=10)await p.evaluate(async()=>{for(let i=0;i<10;i++){VISTA.frames(1);await new Promise(r=>requestAnimationFrame(r))}});
  for(const d of ['',...(E.DEBUG||'').split(',').filter(Boolean)]){await p.evaluate(async([d,g])=>{VISTA.pipe.debug=d;VISTA.pipe.gain=g;VISTA.frames(1);await VISTA.g.d.queue.onSubmittedWorkDone()},[d,+E.GAIN||1]);await p.waitForTimeout(60);await p.screenshot({path:`${out}/${v}${d?'-'+d:''}.png`});}}
 if(E.PROF)console.log(await p.evaluate(()=>JSON.stringify(Object.fromEntries(Object.entries(VISTA.g.ms).map(([k,v])=>[k,+v.toFixed(2)])))));
 console.log(await p.evaluate(()=>JSON.stringify({stone:VISTA.world.shadows.info,probes:VISTA.world.probes.count,tri:VISTA.world.shadows.drawn,cpu:+VISTA.cpu.toFixed(1)})));}catch(e){console.log('FAILED',e.message.slice(0,900))}finally{await x.end()}
