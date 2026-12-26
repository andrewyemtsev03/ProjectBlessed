// Compiles every shader of the WebGPU version on the real card, without loading the shrine: seconds instead of half a minute.
import {open} from './lib.mjs';
const MAIN=`import {Gfx} from './gfx.js';import {FILES} from './pipeline.js';const a=await navigator.gpu.requestAdapter(),d=await a.requestDevice({requiredFeatures:[...a.features]}),g=new Gfx({backend:{device:d}});d.addEventListener('uncapturederror',()=>{});await g.load(FILES);let bad=0;
for(const f of FILES){if(!/@(compute|vertex|fragment)/.test(g.files[f]))continue;const s=g.source([f]),L=s.code.split('\\n'),i=await d.createShaderModule({code:s.code}).getCompilationInfo();for(const e of i.messages.filter(m=>m.type==='error').slice(0,4)){bad++;console.error(f+'.wgsl | '+e.message+' | '+(L[e.lineNum-1]||'').slice(Math.max(0,e.linePos-70),e.linePos+60))}}
console.error(bad?bad+' errors':'every shader compiles');window.VISTA={ready:true}`;
const x=await open({max:80,cut:420,before:p=>p.route('**/gpu/main.js',r=>r.fulfill({contentType:'text/javascript',body:MAIN}))}).catch(e=>console.log(e.message));await x?.end();
