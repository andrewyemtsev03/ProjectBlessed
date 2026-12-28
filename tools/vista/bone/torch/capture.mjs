// node capture.mjs [--old] [--view=near|wide|game] [--film=absolute.mp4] [--still=path.jpg] [--at=seconds]
import {chromium} from 'playwright-core';
import {createRequire} from 'node:module';
import {writeFileSync} from 'node:fs';
import {serve} from './serve.mjs';
import assert from 'node:assert/strict';
const args=Object.fromEntries(process.argv.slice(2).map(a=>a.slice(2).split('=')));
const server=await serve();
let browser;
try{
 browser=await chromium.launch({headless:true,channel:'msedge',args:['--mute-audio','--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']});
 const page=await browser.newPage({viewport:{width:1600,height:900}});
 const errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)});
 page.on('console',m=>{if(m.type()==='error'||/WebGPU.*(failed|error)/i.test(m.text())){errors.push(m.text());if(errors.length<6)console.log(m.text().slice(0,1000))}});
 const view=args.view||'wide';
 await page.goto('live' in args?server.url:server.url+'/vista/gpu-fight.html?enemy=serpent&shake=0&shot&rate=0&dpr=1&tier=Medium&view='+view+('old' in args?'&old':'')+'&capture');
 await page.waitForFunction(()=>window.torchDemo||window.demoError||document.querySelector('#load.bad'),null,{timeout:90000});
 const bad=await page.evaluate(()=>window.demoError||document.querySelector('#load.bad p')?.textContent);
 if(bad)throw Error(bad);
 if('live' in args){
  await page.waitForFunction(()=>torchDemo.time>1.3);
  await page.keyboard.press('Space');
  const at=await page.evaluate(()=>torchDemo.time);
  await page.waitForTimeout(100);
  assert.equal(await page.evaluate(()=>torchDemo.time),at);
  await page.keyboard.press('KeyV');await page.keyboard.press('Space');
  await page.waitForFunction(t=>torchDemo.time>t+.2,at);
  assert.equal(await page.evaluate(()=>VISTA.rig.lens),null);
  console.log('Preview pause, camera and resume OK');
 }else{
  if(args.film)await page.addScriptTag({path:createRequire(import.meta.url).resolve('mp4-muxer')});
  await page.exposeFunction('progress',i=>{process.emit('director:test-active');console.log('Captured',i)});
  await page.exposeFunction('saveStill',s=>writeFileSync(args.still,Buffer.from(s.split(',')[1],'base64')));
  const result=await page.evaluate(async args=>{
   const {frame,arm,fire}=torchDemo,V=VISTA,c=V.r.domElement,ctx=document.createElement('canvas');
   const {width,height}=c;ctx.width=width;ctx.height=height;
   const sample=async()=>{ctx.getContext('2d').drawImage(c,0,0);await window.saveStill(ctx.toDataURL('image/jpeg',.975))};
   let mux,encoder;
   if(args.film){
    mux=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),video:{codec:'avc',width,height},fastStart:'in-memory'});
    encoder=new VideoEncoder({output:(chunk,meta)=>mux.addVideoChunk(chunk,meta),error:e=>console.error(e.message)});
    encoder.configure({codec:'avc1.64002a',width,height,framerate:60,hardwareAcceleration:'prefer-software',bitrate:15e6,latencyMode:'quality'});
   }
   const stats={width,height,device:V.g.d.adapterInfo?.vendor,maxError:0,maxSpeed:0,active:0};
   const last=new V.THREE.Vector3(),p=last.clone();
   for(let i=0;i<566;i++){
    frame();
    if(fire?.active){
     const s=arm.was;
     p.fromArray(arm.flame.userData.small).lerp(arm.flame.position,s*s*(3-2*s)).applyMatrix4(s?arm.mesh.matrixWorld:FIGHT.hero.torchModel.matrixWorld);
     stats.maxError=Math.max(stats.maxError,p.distanceTo(fire.center),V.world.torch.sim.at.distanceTo(fire.center));
     if(stats.active)stats.maxSpeed=Math.max(stats.maxSpeed,last.distanceTo(p)*60);
     last.copy(p);stats.active++;
     if(!fire.data.every(Number.isFinite)||V.world.torch.sim.on||!V.world.torch.sp.off)throw Error('Invalid giant frame '+i);
    }else if(fire&&(arm.was>0||!V.world.torch.sim.on||V.world.torch.sp.off))throw Error('Invalid normal frame '+i);
    if(args.still&&i===Math.round(60*Number(args.at||4.26)))await sample();
    if(encoder){
     ctx.getContext('2d').drawImage(c,0,0);const f=new VideoFrame(ctx,{timestamp:Math.round(i*1e6/60),duration:16667});
     encoder.encode(f,{keyFrame:i%120===0});f.close();
     while(encoder.encodeQueueSize>8)await new Promise(r=>setTimeout(r,2));
     if(i%90===89)await progress(i+1);
    }
    if(i%3===2)await V.g.d.queue.onSubmittedWorkDone();
   }
   if(fire){
    if(stats.maxError>1e-5||stats.active!==488||fire.active||stats.maxSpeed<10)throw Error(JSON.stringify(stats));
    fire.dispose();
    if(V.world.early.includes(fire.compute)||V.world.shine.includes(fire.draw))throw Error('Leaked hook');
   }
   if(!encoder)return {stats};
   await encoder.flush();encoder.close();mux.finalize();
   const bytes=new Uint8Array(mux.target.buffer);let s='';
   for(let i=0;i<bytes.length;i+=32768)s+=String.fromCharCode(...bytes.subarray(i,i+32768));
   return {stats,film:btoa(s)};
  },args);
  console.log(result.stats);
  if(result.film)writeFileSync(args.film,Buffer.from(result.film,'base64'));
 }
 assert.equal(errors.length,0,errors[0]);console.log('Console clean');
}finally{await browser?.close();server.close()}
