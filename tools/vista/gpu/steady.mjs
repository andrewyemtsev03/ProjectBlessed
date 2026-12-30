// No load waits for ever (game/vista/gpu/steady.js): node tools/vista/gpu/steady.mjs [case ..]   TEST_LIMIT=90 before it. Loads the skeletons' fight again and again, each time with something that never answers, the waiting times cut to a second or two, and asks how the load ends
//   plain     nothing wrong: ready, nothing told, nothing asked for twice
//   file      three files whose first answer never comes, one that stops half way: asked for again, ready
//   baked     the baked light never comes: ready without it (slower)
//   shader    the card's shaders never report back: built the plain way, ready
//   gone      a file that never comes, however often it is asked for: says so
//   adapter   the card itself never answers: loaded once more by itself, then says so
//   once      the card does not answer the first time only: ready after the page has loaded itself again
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath as F} from 'node:url';import {chromium} from 'playwright-core';import {ARGS} from './lib.mjs';import {keep} from './limit.mjs';
const root=F(new URL('../../../game',import.meta.url)),T={'.html':'text/html','.js':'text/javascript','.json':'application/json','.wasm':'application/wasm','.webp':'image/webp','.avif':'image/avif','.png':'image/png'};let mute=()=>null,asked={};
// mute(name,which time): 'never' no answer, 'half' half of it and then nothing
const s=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=path.join(root,u);const n=asked[u]=(asked[u]||0)+1,m=mute(u,n);if(m==='never')return;fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream','content-length':b.length});if(m==='half')return r.write(b.subarray(0,b.length>>1));r.end(b)})});await new Promise(r=>s.listen(0,'127.0.0.1',r));
const K=keep({after:()=>{s.closeAllConnections();s.close()}});let bad=0;const say=(ok,t,d='')=>{if(!ok)bad++;console.log((ok?'  ok    ':'  FAILS ')+t,d)};
const CASES={
 plain:{ok:1},file:{ok:1,mute:(u,n)=>n===1&&/(hero\.glb|snow_02\/c\.webp|anchors\.json)$/.test(u)?'never':n===1&&/terrain\.glb$/.test(u)?'half':null,twice:['hero.glb','c.webp','anchors.json','terrain.glb']},
 baked:{ok:1,mute:u=>/shrine\.bin$/.test(u)?'never':null},shader:{ok:1,page:()=>{for(const k of ['createRenderPipelineAsync','createComputePipelineAsync'])GPUDevice.prototype[k]=()=>new Promise(()=>{})}},
 gone:{ok:0,mute:u=>/cliffs\.glb$/.test(u)?'never':null,says:/does not come: .*cliffs\.glb/},adapter:{ok:0,page:()=>{GPU.prototype.requestAdapter=()=>new Promise(()=>{})},says:/stopped and does not go on/,loads:2},
 once:{ok:1,page:()=>{if(!sessionStorage.getItem('was')){sessionStorage.setItem('was','1');GPU.prototype.requestAdapter=()=>new Promise(()=>{})}},loads:2}};
const want=process.argv.slice(2).filter(k=>CASES[k]);try{const b=await K.start(()=>chromium.launch({headless:true,channel:'msedge',args:ARGS}));
 for(const k of want.length?want:Object.keys(CASES)){const c=CASES[k],p=await(await b.newContext({viewport:{width:640,height:360}})).newPage(),told=[],page=[];let loads=0;asked={};mute=c.mute||(()=>null);p.on('console',m=>{if(/\[loading\]/.test(m.text()))told.push(m.text())});p.on('pageerror',e=>page.push(e.message));p.on('domcontentloaded',()=>loads++);
  /* the same waits, only shorter */await p.route('**/gpu/steady.js',async r=>{const t=fs.readFileSync(root+'/vista/gpu/steady.js','utf8'),w=t.replace(/say:10,file:20,shader:45,again:90/,k==='plain'?'$&':'say:1,file:3,shader:4,again:8');if(w===t&&k!=='plain')throw Error('steady.js has other waits now');await r.fulfill({body:w,contentType:'text/javascript'})});
  await p.route('**/gpu/main.js',async r=>r.fulfill({body:fs.readFileSync(root+'/vista/gpu/main.js','utf8').replace('unpack(),25,','unpack(),4,').replace('unpack(),30,','unpack(),4,'),contentType:'text/javascript'}));
  if(c.page)await p.addInitScript(c.page);const t=Date.now();await p.goto(`http://127.0.0.1:${s.address().port}/vista/gpu-fight.html?shot&dpr=1&tier=Low&rate=0&bag=0&enemy=dead`);let r;
  while(Date.now()-t<60000){process.emit('director:test-active');r=await p.evaluate(()=>({ready:!!window.FIGHT?.ready,bad:document.querySelector('#load.bad p')?.textContent||'',words:document.querySelector('#load p')?.textContent,off:window.fetch.name})).catch(()=>null);if(r?.ready||r?.bad&&!(c.loads>loads))break;await p.waitForTimeout(100)}
  const sec=((Date.now()-t)/1000).toFixed(1)+' s';console.log('\n'+k,sec,told.map(t=>'\n   '+t.slice(0,420)).join(''));
  if(c.ok){say(r?.ready&&!r.bad,'is ready',r?.bad||r?.words);await p.waitForTimeout(700);const pics=await p.evaluate(async()=>{const n=VISTA.drawn;await new Promise(r=>setTimeout(r,1500));return VISTA.drawn-n});say(pics>10,'and draws',pics+' pictures in 1.5 s')}else say(r?.bad&&c.says.test(r.bad),'says what is wrong',r?.bad);
  if(c.loads)say(loads===c.loads,'loaded itself once more, and only once',loads);if(c.twice)for(const n of c.twice)say(Object.entries(asked).some(([u,v])=>u.endsWith('/'+n)&&v===2),n+' was asked for twice');
  if(k==='plain'){const m=Object.entries(asked).filter(([u,v])=>v>1&&/\.(glb|webp|avif|wgsl|bin)$/.test(u)).map(e=>e.join(' x'));say(!told.length,'nothing told');console.log('         asked for more than once',m.join(', ')||'nothing')}say(!page.length,'no error of the page',page.slice(0,2).join(' // ')||'');mute=()=>null;await p.context().close();s.closeIdleConnections()}
}finally{await K.end()}console.log(bad?`\n${bad} failed`:'\nall good');process.exitCode=bad?1:0;
