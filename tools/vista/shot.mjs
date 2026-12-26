// node shot.mjs [--tier High] [--out dir] [--size 1920x1080] [--frames 60] [--debug gi|ref|vol|0..3] [--place shrine] [--eval "js"] view view ...
// Headless Edge on the real graphics card. Starts its own static server and stops it.
import {serve} from './serve.mjs';import {chromium} from 'playwright-core';import {fileURLToPath} from 'node:url';import fs from 'node:fs';
const a=process.argv.slice(2),o={tier:'High',out:'raw/s',size:'1920x1080',frames:60},v=[];for(let i=0;i<a.length;i++)if(a[i].startsWith('--'))o[a[i].slice(2)]=a[++i];else v.push(a[i]);
const srv=await serve(fileURLToPath(new URL('../../game',import.meta.url))),port=srv.port;
const [W,H]=o.size.split('x').map(Number);fs.mkdirSync(o.out,{recursive:true});let b;try{await new Promise(r=>setTimeout(r,700));b=await chromium.launch({headless:true,channel:'msedge',args:['--mute-audio','--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:W,height:H}});let bad=0;p.on('console',m=>{if(['error','warning'].includes(m.type())&&bad++<12)console.log('['+m.type()+']',m.text().slice(0,1500))});p.on('pageerror',e=>console.log('[page]',e.stack?.slice(0,800)));p.on('requestfailed',r=>console.log('[net]',r.url()));
 await p.goto(`http://127.0.0.1:${port}/vista/?tier=${o.tier}&shot&dpr=1${o.place?'&place='+o.place:''}`);const t=Date.now();await p.waitForFunction(()=>window.VISTA?.ready||document.querySelector("#load.bad"),null,{timeout:90000});console.log('ready',Date.now()-t,'ms',await p.evaluate(()=>document.querySelector('#load.bad p')?.textContent||''));
 await p.addStyleTag({content:'#load{display:none!important}'});await p.evaluate(()=>VISTA.hold());if(o.eval)console.log(await p.evaluate(o.eval));
 for(const n of v){await p.evaluate(async([n,k,d])=>{const g=VISTA;if(n==='game'){if(g.rig.mode!=='game')g.rig.toggle()}else g.go(n);for(let i=0;i<k;i+=6){g.frames(6);await new Promise(r=>requestAnimationFrame(r))}g.pipe.debug=d;g.frames(1)},[n,+o.frames,o.debug]);await p.screenshot({path:`${o.out}/${o.name||n}.png`});console.log('shot',n)}
}catch(e){console.log(e.message)}finally{await b?.close();srv.kill()}
