// node keys.mjs : opens the page headless as a player would, presses every key, walks, and checks that nothing is loaded from the network and nothing throws. Also loads the painted game once.
import {serve} from './serve.mjs';import {chromium} from 'playwright-core';import {fileURLToPath} from 'node:url';
const srv=await serve(fileURLToPath(new URL('../../game',import.meta.url))),port=srv.port;let b;
try{await new Promise(r=>setTimeout(r,700));b=await chromium.launch({headless:true,channel:'msedge',args:['--mute-audio','--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:1280,height:720}}),out=[],err=[];const n={req:0};p.on('request',r=>{n.req++;const u=r.url();if(!u.startsWith(`http://127.0.0.1:${port}/`)&&!/^(data|blob):/.test(u))out.push(u)});p.on('pageerror',e=>err.push(e.message));p.on('console',m=>m.type()==='error'&&err.push(m.text()));p.on('response',r=>r.status()>=400&&err.push(r.status()+' '+r.url()));
 await p.goto(`http://127.0.0.1:${port}/vista/`);await p.waitForFunction(()=>window.VISTA?.ready,null,{timeout:60000});const st=()=>p.evaluate(()=>{const g=VISTA,c=g.rig.cam||g.rig.camera||g.camera;return{mode:g.rig.mode,tier:g.tier||g.pipe.tier?.name||g.pipe.tier,pos:c?.position.toArray().map(v=>+v.toFixed(2)),text:document.body.innerText.replace(/\s+/g,' ').slice(0,260)}});
 console.log('start',await st());const k=async(q,w=500)=>{await p.keyboard.press(q);await p.waitForTimeout(w);console.log(q,JSON.stringify(await st()))};
 for(const q of ['w','a','s','d']){await p.keyboard.down(q);await p.waitForTimeout(700);await p.keyboard.up(q);console.log('game camera walk',q,await p.evaluate(()=>VISTA.world.subject.p.toArray().map(v=>+v.toFixed(2))))}
 await k('v');await k('f');await k('f');await k('g');await k('h');await k('h');await k('c',800);
 for(const q of ['w','a','d','s']){await p.keyboard.down(q);await p.waitForTimeout(1000);await p.keyboard.up(q);console.log('walk',q,(await st()).pos)}
 await p.mouse.move(640,360);await p.mouse.down();await p.mouse.move(800,340,{steps:5});await p.mouse.up();await k('c',800);await k('q',2500);await k('q',2500);await k('q',2500);
 await p.setViewportSize({width:1600,height:700});await p.waitForTimeout(600);console.log('resized',await p.evaluate(()=>[document.querySelector('canvas').width,document.querySelector('canvas').height]));
 console.log('requests',n.req,'outside',out,'errors',err);
 const g=await b.newPage({viewport:{width:1280,height:720}}),e2=[];g.on('pageerror',e=>e2.push(e.message));await g.addInitScript(()=>{window.__test={scale:.5}});await g.goto(`http://127.0.0.1:${port}/`);await g.waitForTimeout(6000);console.log('painted game',await g.evaluate(()=>({title:document.title,G:!!window.G})),'errors',e2);
}catch(e){console.log('FAIL',e.message)}finally{await b?.close();srv.kill()}
