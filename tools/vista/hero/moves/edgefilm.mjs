// The rail of the shrine's bridge, seen: he fights at it with the sidestep key held and rolls against it; at last he rolls off where no chain hangs. Hidden browser, the clock held.
//   node tools/vista/hero/moves/edgefilm.mjs --film out.mp4 | --out sheet.jpg [--old folder (its js/fight.js .. instead)] [--only part of a scene's name] [--tier High|Medium] [--every 6] [--cols 10]
import '../modules.mjs';import fs from 'node:fs';import {createRequire} from 'node:module';const {open}=await import('../../gpu/lib.mjs');
const o={tier:'High',every:6,cols:10,only:'',mbps:7},a=process.argv.slice(2);for(let i=0;i<a.length;i+=2)o[a[i].slice(2)]=a[i+1]!==''&&!isNaN(a[i+1])?+a[i+1]:a[i+1];
// name, left, right, where he begins, seconds, the way he is held to [x,z], what is pressed when: l, r, both, roll
const S=[['torch and longsword, a roll at the chain','torch','longsword',[.3,-.3],3.2,[.53,-.85],[[.2,'l'],[.55,'r'],[.95,'roll'],[1.3,'l'],[1.7,'r'],[2,'roll'],[2.4,'l']]],
 ['two longswords, a chain of blows','longsword','longsword',[0,.4],3.4,[-.53,.85],[[.2,'r'],[.6,'l'],[1,'r'],[1.4,'l'],[1.75,'roll'],[2.2,'r'],[2.6,'l'],[2.9,'roll']]],
 ['two daggers, along the chain','dagger','dagger',[1,-.1],3,[.95,-.3],[[.2,'r'],[.4,'l'],[.6,'r'],[.8,'l'],[1,'roll'],[1.5,'r'],[1.7,'l'],[1.9,'roll'],[2.4,'both']]],
 ['no chain hangs here: he rolls off by himself',0,'longsword',[-7,0],2.2,[-.5,.866],[[.02,'roll']]],
 ['the end of the road',0,'longsword',[11,17.6],2,[0,1],[[.02,'roll'],[.9,'roll']]]].filter(s=>s[0].includes(o.only));
const g=await open({page:'gpu-fight.html',size:'1280x720',tier:o.tier,limit:88,query:'enemy=dead&arsenal=1&moves=1&shake=0&hands=longsword',before:async p=>{if(o.old)for(const f of ['fight.js','place-shrine.js'])await p.route('**/vista/js/'+f+'*',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(o.old+'/js/'+f,'utf8')}))}}),{p}=g;
try{await p.waitForFunction(()=>window.FIGHT?.ready&&window.ARMS?.hook,null,{timeout:45000});if(o.film)await p.addScriptTag({path:createRequire(import.meta.url).resolve('mp4-muxer').replace(/mp4-muxer\.[a-z]+$/,'mp4-muxer.js')});
 await p.evaluate(o=>{const V=VISTA,F=FIGHT,A=ARMS,H=A.hands,M=F.him,cv=V.r.domElement,X=window.X={pics:[],f:0};V.hold();document.body.classList.add('bare');let sd=1;Math.random=()=>(sd=(Math.imul(sd,1664525)+1013904223)>>>0)/2**32;F.told={met:1};
  const k=document.createElement('canvas');k.width=640;k.height=720;const c=k.getContext('2d');{const G=V.rig,st=G.step;G.step=dt=>{st.call(G,dt);const C=G.cam,w=C.fov;C.fov=w/1.7;C.updateProjectionMatrix();C.updateMatrixWorld(true);C.fov=w}}
  if(o.film){const {Muxer,ArrayBufferTarget}=Mp4Muxer;X.m=new Muxer({target:new ArrayBufferTarget(),video:{codec:'avc',width:640,height:720},fastStart:'in-memory'});X.e=new VideoEncoder({output:(q,x)=>X.m.addVideoChunk(q,x),error:e=>X.dead=e.message});X.e.configure({codec:'avc1.640033',width:640,height:720,bitrate:o.mbps*1e6,framerate:60})}
  X.play=async([name,l,r,at,sec,way,keys])=>{sd=3;for(const x of ['l','r'])if(H[x].thing){const q=H.lay(x,{x:99,y:0,z:99});A.items.delete(q.uid)}H.things.length=0;A.items.clear();A.dress();if(l)A.give('l',l);if(r)A.give('r',r);A.dress();let on=false;const L=Math.hypot(...way);for(const q of M.all)q.b?.hide?.();M.all=[];M.up=[];M.mode='hunt';M.next=M.swiped=1e9;F.fallen=0;F.reset([at[0],at[1],Math.atan2(...way)]);F.vel=[0,0];F.cd=0;F.hp=100;
   F.auto=()=>{F.safe=9;F.aim.set(F.pos.x+way[0]*6,F.pos.y+.9,F.pos.z+way[1]*6);F.input.seen=true;return on?[way[0]/L,way[1]/L]:[0,0]};const pr=V.pipe.render;V.pipe.render=()=>{};for(let i=0;i<40;i++)V.frames(1,1/60);V.pipe.render=pr;on=true;const K=[...keys];let fell=0;
   for(let i=0;i<sec*60;i++){const t=i/60;while(K.length&&t>=K[0][0]){const [,w]=K.shift();if(w==='roll'){F.cd=0;F.input.queue('dodge')}else for(const h of w==='both'?['l','r']:[w]){H.press(h);H.release(h)}}V.frames(1,1/60);if(F.state==='plunge')fell=1;
    c.drawImage(cv,320,0,640,720,0,0,640,720);c.font='600 22px Georgia';c.fillStyle='#e8e0d0';c.strokeStyle='#000';c.lineWidth=4;const say=name+(fell?'   FALLS':F.state==='dodge'?'   roll':'');c.strokeText(say,18,700);c.fillText(say,18,700);
    if(o.film){const f=new VideoFrame(k,{timestamp:Math.round(X.f/60*1e6),duration:16667});X.e.encode(f,{keyFrame:X.f%120===0});f.close();X.f++}
    if(o.out&&i%o.every===0&&t>.0){const u=document.createElement('canvas');u.width=u.height=240;u.getContext('2d').drawImage(k,60,90,520,520,0,0,240,240);X.pics.push([name,u])}
    if(i%8===0){await V.g.d.queue.onSubmittedWorkDone();if(o.film)while(X.e.encodeQueueSize>8)await new Promise(r=>setTimeout(r,2))}}
   return fell?'falls':'stays'}},o);
 for(const s of S){console.log((await p.evaluate(s=>X.play(s),s))+'  '+s[0]);process.emit('director:test-active')}
 const b64=async f=>Buffer.from(await p.evaluate(f),'base64');
 if(o.film)fs.writeFileSync(o.film,await b64(async()=>{await X.e.flush();X.m.finalize();const u=new Uint8Array(X.m.target.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)}));
 if(o.out)fs.writeFileSync(o.out,await b64(`(()=>{const n=${o.cols},k=document.createElement('canvas');k.width=n*240;k.height=Math.ceil(X.pics.length/n)*240;const g=k.getContext('2d');X.pics.forEach((q,i)=>g.drawImage(q[1],i%n*240,(i/n|0)*240));return k.toDataURL('image/jpeg',.88).split(',')[1]})()`));
 if(g.said.length)console.log('SAID '+JSON.stringify(g.said).slice(0,300));
}catch(e){console.log('FAILED',e.message.slice(0,900));process.exitCode=1}finally{await g.end()}process.exit();
