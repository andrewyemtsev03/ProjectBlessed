// Films him with his new upper body in the real fight to H.264, out of sight: standing, sprinting, turning and swinging as the game sees him, then beside him.
//   HERO_MODULES=<folder with node_modules> node tools/vista/hero/detail/film.mjs out.mp4 [--strip sheet.jpg] [--hero new|old] [--fps 60] [--mbps 8] [--size 1920x1080] [--tier Medium] [--foe bellwraith|serpent] [--only idle,sprint]
// Every frame is stepped and encoded by itself, so the film runs smoothly however busy the card is.
import '../modules.mjs';import {writeFileSync} from 'node:fs';import {HELP,SPOT,MARK} from './look.mjs';const {open}=await import('../../gpu/lib.mjs'),{default:sharp}=await import('sharp');
const a=process.argv.slice(2),o={fps:60,mbps:8,size:'1920x1080',tier:'Medium',hero:'new',foe:'bellwraith',only:''};let out='film.mp4';for(let i=0;i<a.length;i++)if(a[i].startsWith('--'))o[a[i].slice(2)]=a[++i];else out=a[i];
const x=await open({page:o.hero==='old'?'gpu-fight.html':'assets/hero/detail/gpu-fight.html',query:`enemy=${o.foe}&place=shrine&shake=0`,size:o.size,tier:o.tier,wait:90000}).catch(e=>{console.log('FAILED',e.message);process.exit(1)});
try{const {p}=x,t0=Date.now();await p.waitForFunction(()=>window.FIGHT?.ready,null,{timeout:40000});await p.evaluate(HELP,{spot:SPOT[o.foe],mark:MARK});await p.exposeFunction('onward',()=>{process.emit('director:test-active')});await p.addScriptTag({path:process.env.HERO_MODULES+'/node_modules/mp4-muxer/build/mp4-muxer.js'});
 const r=await p.evaluate(async o=>{let dead='';const V=VISTA,F=FIGHT,H=F.hero,q=V.g.d.queue,c=V.r.domElement,w=c.width,h=c.height,{Muxer,ArrayBufferTarget}=Mp4Muxer,m=new Muxer({target:new ArrayBufferTarget(),video:{codec:'avc',width:w,height:h},fastStart:'in-memory'}),e=new VideoEncoder({output:(k,x)=>m.addVideoChunk(k,x),error:e=>{dead=e.message}});e.configure({codec:'avc1.64002a',width:w,height:h,bitrate:o.mbps*1e6,framerate:+o.fps,latencyMode:'quality'});
  const lab=new OffscreenCanvas(w,h),X=lab.getContext('2d'),strip=[],M=YAW.marked,at=F.hero.p.clone(),S=[at.x,at.z],s=o.foe==='bellwraith'?[1.4,2.5]:S,dir=[Math.sin(M),Math.cos(M)],ease=k=>k*k*(3-2*k),rest=()=>[0,0];let n=0;
  // one cut after the other: the sword goes back the way it came
  const swing=()=>{let k=-1,L=H.film.attack.len*1.02;return t=>{const i=Math.floor((t-.25)/L);if(i>k&&i>=0){k=i;H.play(i%2?'attack_back':'attack')}}};
  const run=[dir[0]*1,dir[1]*1],acts=[
   {id:'idle',say:'standing',s:2.8,go:async()=>{far(8);await stand(M);same();await go(40)}},
   {id:'sprint',say:'sprint, and round',s:3.0,go:async()=>{far(8);await stand(M,s);same();await go(20)},step:t=>{F.shift=true;F.auto=()=>t<1.05?run:t<2.15?[-run[0],-run[1]]:run}},
   {id:'turn',say:'turning',s:3.6,go:async()=>{far(8);await stand(M);same();await go(30)},step:t=>{F.shift=false;F.auto=()=>[Math.sin(M+t*1.9)*.7,Math.cos(M+t*1.9)*.7]}},
   {id:'swing',say:'swing',s:2.7,go:async()=>{far(8);await stand(M);same();await go(30);acts.f=swing()},step:t=>acts.f(t)},
   {id:'idle',say:'standing, beside him',s:4.6,go:async()=>{beside(2.9,M+.5,.22,1.35,30);await stand(M);same();await go(50)},step:t=>beside(2.9,M+.5+ease(Math.min(1,t/4.4))*2.75,.22+.14*ease(Math.min(1,t/4.4)),1.35,30)},
   {id:'sprint',say:'sprint, beside him',s:1.7,go:async()=>{beside(3.6,M+2.3,.30,1.15,34);await stand(M,s);same();await go(20)},step:t=>{F.shift=true;F.auto=()=>t<1.0?run:[-run[0],-run[1]]}},
   {id:'swing',say:'swing, beside him',s:2.7,go:async()=>{beside(3.3,M+2.5,.26,1.25,32);await stand(M);same();await go(30);acts.f=swing()},step:t=>acts.f(t)}];
  for(const A of acts){if(o.only&&!o.only.split(',').includes(A.id))continue;F.shift=false;F.auto=rest;await A.go();const N=Math.round(A.s*o.fps);
   for(let i=0;i<N&&!dead;i++){F.him.wait=99;A.step?.(i/o.fps);V.frames(1,1/o.fps);X.drawImage(c,0,0);X.font=Math.round(h/38)+'px Georgia';X.fillStyle='#d9c79c';X.shadowColor='#000';X.shadowBlur=8;X.fillText(A.say,h/28,h-h/28);const f=new VideoFrame(lab,{timestamp:Math.round(n/o.fps*1e6),duration:Math.round(1e6/o.fps)});e.encode(f,{keyFrame:n%(o.fps*2)===0});f.close();n++;
    if(o.strip&&[.15,.4,.65,.9].some(k=>i===Math.round(N*k))){const k=document.createElement('canvas');k.width=640;k.height=360;k.getContext('2d').drawImage(lab,0,0,640,360);strip.push(k.toDataURL('image/jpeg',.9))}
    if(i%3===2)await q.onSubmittedWorkDone();if(i%60===59)onward();while(e.encodeQueueSize>8)await new Promise(r=>setTimeout(r,2))}}
  await e.flush();m.finalize();const u=new Uint8Array(m.target.buffer);let t='';for(let i=0;i<u.length;i+=32768)t+=String.fromCharCode(...u.subarray(i,i+32768));return{v:btoa(t),strip,dead,n}},o);
 writeFileSync(out,Buffer.from(r.v,'base64'));console.log(out,(Buffer.byteLength(r.v)*.75/1e6).toFixed(1)+' MB',(r.n/o.fps).toFixed(1)+' s of film in',((Date.now()-t0)/1e3).toFixed(0)+' s',r.dead,x.said.length?x.said.length+' messages':'console clean');
 if(o.strip){const W=640,H=360,im=r.strip.map(s=>Buffer.from(s.split(',')[1],'base64'));await sharp({create:{width:W*4,height:H*Math.ceil(im.length/4),channels:3,background:'#000'}}).composite(im.map((input,i)=>({input,left:i%4*W,top:(i/4|0)*H}))).jpeg({quality:88}).toFile(o.strip)}
}catch(e){console.log('FAILED',e.message.slice(0,900));process.exitCode=1}finally{await x.end()}
