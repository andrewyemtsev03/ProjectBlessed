// How a blow feels, in numbers and pictures: a row of blows in the running fight, from the game's own camera, with the browser's own mouse and keys, 60 pictures a second made one by one.   node tools/vista/hero/feel.mjs <folder> [--only plain,chain,..] [--tier High|Medium] [--film 1] [--sheet 1] [--from .. --to ..] [--over <folder with vista/js/..: those files instead of these>] [--crop 520] [--every 2] [--hits 1: whom he struck, when and how hard] [--query feel=0]
// Printed for every blow: how fast the point goes from picture to picture (metres a second in his own frame, * the moment it lands), how long time stands still for it, how far hips, chest and head turn (degrees), how far the other hand goes, how far boots that stand (the ball of the foot no higher than 4.5 cm) slip (cm in the worst picture, and in all), the hardest jolt of a joint outside the stroke (metres a second from one picture to the next: a pop), the longest time after it in which he stands dead (nothing over .12 m/s in his own frame)
// feel.mjs <folder> --read 1 [--only ..]: the numbers of what was played into that folder, once more
// feel.mjs <folder> --join <before folder> <after folder> [--only ..] [--out film.mp4]: both, side by side
import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';const {open}=await import('../gpu/lib.mjs');const {RELIC}=await import('../controls.mjs');const need=createRequire(path.resolve(import.meta.dirname,'../x.js'));
const a=process.argv.slice(2),dir=a[0],o={tier:'High',crop:520,every:2};for(let i=1;i<a.length;i++)if(a[i]==='--join')o.join=[a[++i],a[++i]];else if(a[i].startsWith('--'))o[a[i].slice(2)]=a[++i];fs.mkdirSync(dir,{recursive:true});const N=null;
// name: left, right, what he does [button l r b | roll hurt | +key -key, when: s after the last blow began, or after the last thing if none runs], how long after the last, title, who stands there: at so many metres
export const ROWS={
 plain:{l:N,r:'longsword',do:[['r',.2],['r',.30],['r',.30],['r',.30]],t:'one longsword: click, click, click, click'},
 miss:{l:N,r:'longsword',who:[],do:[['r',.2],['r',.30],['r',.30]],t:'the same at nobody'},
 walk:{l:N,r:'longsword',at:[2.6,3.4],do:[['+d',.1],['+s',0],['r',.35],['r',.30],['r',.30],['-d',.5],['-s',0]],t:'walking'},
 left:{l:'longsword',r:N,do:[['l',.2],['l',.30],['l',.30]],t:'in the left hand'},
 roll:{l:N,r:'longsword',do:[['r',.2],['+a',.2],['roll',.05],['-a',.1],['r',.35],['r',.3]],t:'blow, roll, blow'},
 hurt:{l:N,r:'longsword',do:[['r',.2],['r',.30],['hurt',.24],['r',.6]],t:'struck in the middle of a blow'},
 swords:{l:'longsword',r:'longsword',do:[['l',.2],['r',.30],['l',.30],['r',.30]],t:'two swords: left, right, left, right'},
 swordsheld:{l:'longsword',r:'longsword',do:[['l+',.2],['l-',.5],['r+',1.2],['r-',.5]],t:'two swords: left held, right held'},
 swordsroll:{l:'longsword',r:'longsword',do:[['l',.2],['r',.30],['l',.30],['+a',.1],['roll',.1],['-a',.1]],t:'two swords, a roll out of the third'},
 needles:{l:'longsword',r:'dagger',do:[['l',.2],['r',.30],['l',.7]],t:'sword, then dagger'},
 ebb:{l:'longsword',r:'dagger',do:[['r',.2],['l',.30],['r',.6]],t:'dagger, then sword'},
 drop:{l:'longsword',r:'pistol',do:[['l',.2],['r',.30],['l',.9]],t:'sword, then gun'},
 lance:{l:'longsword',r:'pistol',do:[['r',.2],['l',.30],['l',.9]],t:'gun, then sword'},
 turnback:{l:N,r:'longsword',at:[1.9],do:[['+a',.05],['+w',0],['r',.5],['r',.45],['r',.45],['-a',.6],['-w',0]],t:'longsword: walking away from the cursor, click'},
 dagback:{l:N,r:'dagger',at:[1.9],do:[['+a',.05],['+w',0],['r',.5],['r',.25],['r',.25],['-a',.5],['-w',0]],t:'dagger: walking away from the cursor, click'},
 sprint:{l:N,r:'longsword',at:[5.2,6],do:[['+f',.05],['+d',0],['+s',0],['r',.55],['r',.45],['r',.45],['-d',.6],['-s',0],['-f',0]],t:'longsword: clicks out of a sprint'},
 dagsprint:{l:N,r:'dagger',at:[5.2,6],do:[['+f',.05],['+d',0],['+s',0],['r',.55],['r',.25],['r',.25],['-d',.5],['-s',0],['-f',0]],t:'dagger: clicks out of a sprint'},
 thornsprint:{l:'thornblade',r:'thornblade',at:[5.6,6.4],do:[['+f',.05],['+d',0],['+s',0],['l',.55],['l',.6],['-d',1],['-s',0],['-f',0]],t:'Thorn-iron: clicks out of a sprint'},
 irons:{l:'torch',r:'longsword',do:[['b',.2]],t:'torch and sword, both buttons'},
 gout:{l:'torch',r:'dagger',do:[['b',.2]],t:'torch and dagger, both buttons'},
 swordswalk:{l:'longsword',r:'longsword',at:[2.6,3.4],do:[['+d',.1],['+s',0],['l',.35],['r',.3],['-d',.9],['-s',0]],t:'two swords: left, right, walking'},
 both:{l:'dagger',r:'longsword',do:[['b',.2],['r',.9]],t:'dagger and sword, both buttons'},
 dag:{l:N,r:'dagger',do:[['r',.2],['r',.18],['r',.18],['r',.25]],t:'one dagger: click, click, click, click'},
 dagmiss:{l:N,r:'dagger',who:[],do:[['r',.2],['r',.18],['r',.18]],t:'the dagger at nobody'},
 dagwalk:{l:N,r:'dagger',at:[2.6,3.4],do:[['+d',.1],['+s',0],['r',.35],['r',.18],['r',.18],['-d',.5],['-s',0]],t:'dagger, walking'},
 dagroll:{l:N,r:'dagger',do:[['r',.2],['+a',.12],['roll',.05],['-a',.1],['r',.35]],t:'dagger, roll, dagger'},
 dags:{l:'dagger',r:'dagger',do:[['l',.2],['r',.18],['l',.18],['r',.18]],t:'two daggers: left, right, left, right'},
 dagsheld:{l:'dagger',r:'dagger',do:[['l+',.2],['l-',.5],['r+',1.0],['r-',.5]],t:'two daggers: left held, right held'},
 tor:{l:N,r:'torch',do:[['r',.2],['r',.28],['r',.28],['r',.45]],t:'one torch: click, click, click, click'},
 torleft:{l:'torch',r:N,do:[['l',.2],['l',.28],['l',.28]],t:'torch in the left hand'},
 tormiss:{l:N,r:'torch',who:[],do:[['r',.2],['r',.28],['r',.28]],t:'the torch at nobody'},
 torwalk:{l:N,r:'torch',at:[2.6,3.4],do:[['+d',.1],['+s',0],['r',.35],['r',.28],['r',.28],['-d',.5],['-s',0]],t:'torch, walking'},
 torroll:{l:N,r:'torch',do:[['r',.2],['+a',.2],['roll',.05],['-a',.1],['r',.35]],t:'torch, roll, torch'},
 tors:{l:'torch',r:'torch',do:[['l',.2],['r',.28],['l',.28],['r',.28]],t:'two torches: left, right, left, right'},
 torsheld:{l:'torch',r:'torch',do:[['l+',.2],['l-',.5],['r+',1.2],['r-',.5]],t:'two torches: left held, right held'},
 pyre:{l:'longsword',r:'torch',do:[['l',.2],['r',.30],['l',.9]],t:'sword, then torch'},
 brand:{l:'longsword',r:'torch',do:[['r',.2],['l',.30],['r',.9]],t:'torch, then sword'},
 stoke:{l:'dagger',r:'torch',do:[['l',.2],['r',.18],['l',.9]],t:'dagger, then torch'},
 cinder:{l:'dagger',r:'torch',do:[['r',.2],['l',.28],['r',.9]],t:'torch, then dagger'},
 wick:{l:'torch',r:'pistol',do:[['r',.2],['l',.28],['l',1]],t:'gun, then torch'},
 fuse:{l:'torch',r:'pistol',do:[['l',.2],['r',.28],['l',1]],t:'torch, then gun'},
 gut:{l:'dagger',r:'pistol',do:[['l',.2],['r',.18],['l',.9]],t:'dagger, then gun'},
 flood:{l:'dagger',r:'pistol',do:[['r',.2],['l',.28],['l',.9]],t:'gun, then dagger'},
 gun:{l:N,r:'pistol',do:[['r',.2],['r',1.4]],t:'the gun: a shot, and one more'},
 gunleft:{l:'pistol',r:N,do:[['l',.2],['l',1.4]],t:'the gun in the left hand'},
 gunwalk:{l:N,r:'pistol',at:[2.6,3.4],do:[['+d',.1],['+s',0],['r',.35],['r',1.4],['-d',.4],['-s',0]],t:'the gun, walking'},
 gunroll:{l:N,r:'pistol',do:[['r',.2],['+a',.2],['roll',.05],['-a',.1]],t:'a shot, and a roll'},
 thorn:{l:'thornblade',r:'thornblade',do:[['l',.2],['l',.60],['l',.55]],t:'Thorn-iron: left, left, left'},
 thornr:{l:'thornblade',r:'thornblade',do:[['r',.2],['r',.60],['r',.90]],t:'Thorn-iron: right, right, right'},
 thornmiss:{l:'thornblade',r:'thornblade',who:[],do:[['l',.2],['l',.60],['l',.55]],t:'Thorn-iron at nobody'},
 thornwalk:{l:'thornblade',r:'thornblade',at:[3.4,4.4],do:[['+d',.1],['+s',0],['l',.35],['l',.60],['-d',1],['-s',0]],t:'Thorn-iron, walking'},
 thornhold:{l:'thornblade',r:'thornblade',do:[['l+',.2],['l-',1.4]],t:'Thorn-iron: held, then let go'},
 thornroll:{l:'thornblade',r:'thornblade',do:[['l',.2],['+a',.62],['roll',.05],['-a',.1],['l',.45]],t:'Thorn-iron, a roll out of it'},
 thornhurt:{l:'thornblade',r:'thornblade',do:[['l',.2],['hurt',.35],['l',.7]],t:'Thorn-iron: struck in the middle of it'},
 thornboth:{l:'thornblade',r:'thornblade',do:[['b',.2]],t:'Thorn-iron, both buttons'},
 mjo:{l:'mjolnir',r:'mjolnir',do:[['l',.2],['l',.47],['l',.45]],t:'Mjolnir: click, click, click'},
 mjomiss:{l:'mjolnir',r:'mjolnir',who:[],do:[['l',.2],['l',.47],['l',.45]],t:'Mjolnir at nobody'},
 mjowalk:{l:'mjolnir',r:'mjolnir',at:[3.2,4.2],do:[['+d',.1],['+s',0],['l',.35],['l',.47],['-d',.9],['-s',0]],t:'Mjolnir, walking'},
 mjohold:{l:'mjolnir',r:'mjolnir',do:[['l+',.2],['l-',.9],['l',.4]],t:'Mjolnir: held, then a blow'},
 mjoroll:{l:'mjolnir',r:'mjolnir',do:[['l',.2],['+a',.3],['roll',.1],['-a',.1],['l',.4]],t:'Mjolnir, a roll out of it'},
 mjothrow:{l:'mjolnir',r:'mjolnir',do:[['r',.2],['r',1.2]],t:'Mjolnir: thrown and called back'},
 bone:{bone:1,l:'longsword',r:'longsword',who:[2.3],do:[['r',.2],['r',.7],['l',.7]],t:'the Giant\'s Bone, two swords: right, right, left'},
 boneboth:{bone:1,l:'torch',r:'longsword',who:[2.3],do:[['b',.2],['r',1.1]],t:'the Giant\'s Bone: both buttons, then right'},
 bonefist:{bone:1,l:N,r:'longsword',who:[2.0],do:[['l',.2],['l',.7],['r',.7]],t:'the Giant\'s Bone: the bare fist, twice, then the sword'},
 bonemiss:{bone:1,l:'longsword',r:'longsword',who:[],do:[['r',.2],['l',.9]],t:'the Giant\'s Bone at nobody'},
 bonethorn:{bone:1,l:'thornblade',r:'thornblade',who:[2.6],do:[['l',.2],['l',.7],['r',.9]],t:'the Giant\'s Bone, Thorn-iron'},
 bonemjo:{bone:1,l:'mjolnir',r:'mjolnir',who:[2.4],do:[['l',.2],['l',.7],['r',.7]],t:'the Giant\'s Bone, Mjolnir'},
 boneroll:{bone:1,l:'longsword',r:'longsword',who:[2.3],do:[['r',.2],['+a',.5],['roll',.1],['-a',.1],['r',.5]],t:'the Giant\'s Bone, a roll out of it'},
 hook:{l:'widowhook',r:'widowhook',who:[3.2],do:[['l',.2],['l',.48],['l',.48]],t:'the Widow\'s Hook: left, left, left'},
 hookwalk:{l:'widowhook',r:'widowhook',at:[4.2,5],do:[['+d',.1],['+s',0],['l',.35],['l',.48],['-d',.9],['-s',0]],t:'the Widow\'s Hook, walking'},
 hookdash:{l:'widowhook',r:'widowhook',who:[5],do:[['r',.2],['l',1.05]],t:'the Widow\'s Hook: the dash, then a swing'},
 hookroll:{l:'widowhook',r:'widowhook',who:[3.2],do:[['l',.2],['+a',.3],['roll',.05],['-a',.1],['l',.4]],t:'the Widow\'s Hook, a roll out of it'},
 mjocall:{l:'mjolnir',r:'mjolnir',who:[3],do:[['r',.2],['r',1.3],['l',.9]],t:'Mjolnir: thrown, called, and a blow'},
 mjofull:{l:'mjolnir',r:'mjolnir',do:[['l+',.2],['l-',2.1],['l',.5]],t:'Mjolnir: the whole charge, then a blow'},
 reap:{l:'harvester',r:'harvester',who:[2.2],do:[['l',.2],['l',.78],['l',.76]],t:'the Chaos Harvester: left, left, left'},
 reapr:{l:'harvester',r:'harvester',who:[2.2],do:[['r',.2]],t:'the Chaos Harvester: right, full circle'},
 reaphold:{l:'harvester',r:'harvester',who:[2.2],do:[['r+',.2],['r-',2]],t:'the Chaos Harvester: held, then let go'},
 reapwalk:{l:'harvester',r:'harvester',at:[3.4,4.4],do:[['+d',.1],['+s',0],['l',.35],['l',.78],['-d',1.1],['-s',0]],t:'the Chaos Harvester, walking'},
 reapmiss:{l:'harvester',r:'harvester',who:[],do:[['l',.2],['l',.78],['l',.76]],t:'the Chaos Harvester at nobody'},
 reaproll:{l:'harvester',r:'harvester',who:[2.2],do:[['l',.2],['+a',.5],['roll',.14],['-a',.1],['l',.45]],t:'the Chaos Harvester, a roll out of it'},
 fate:{l:N,r:'fategun',who:[3],do:[['r',.2],['r',1.4]],t:'Severance: a shot, and one more'},
 fateleft:{l:'fategun',r:N,who:[3],do:[['l',.2]],t:'Severance in the left hand'},
 fatewalk:{l:N,r:'fategun',at:[3,4],do:[['+d',.1],['+s',0],['r',.35],['r',1.4],['-d',.4],['-s',0]],t:'Severance, walking'},
 stomp:{relic:'stomp',l:'dagger',r:'longsword',who:[3],do:[['q',.2]],t:'the Stomp'},
 stomptwo:{relic:'stomp',l:'thornblade',r:'thornblade',who:[3],do:[['q',.2]],t:'the Stomp, one hilt in both hands'},
 ember:{relic:'ember_step',l:'dagger',r:'longsword',who:[2.4],do:[['q',.2],['r',.55]],t:'the Ember step, then a blow'},
 embertwo:{relic:'ember_step',l:'thornblade',r:'thornblade',who:[2.4],do:[['q',.2]],t:'the Ember step, one hilt in both hands'},
 heart:{relic:'frost_bind',l:'dagger',r:'longsword',who:[3],do:[['q',.2]],t:'the Still Heart'},
 hearttwo:{relic:'frost_bind',l:'thornblade',r:'thornblade',who:[3],do:[['q',.2]],t:'the Still Heart, one hilt in both hands'},
 ring:{relic:'stagger_ring',l:'dagger',r:'longsword',who:[2.4],do:[['q',.2]],t:'the Stagger ring'},
 ringtwo:{relic:'stagger_ring',l:'thornblade',r:'thornblade',who:[2.4],do:[['q',.2]],t:'the Stagger ring, one hilt in both hands'},
 ringwalk:{relic:'stagger_ring',l:'dagger',r:'longsword',who:[3],do:[['+d',.1],['+s',0],['q',.35],['-d',.9],['-s',0]],t:'the Stagger ring, walking'},
 stompcut:{relic:'stomp',l:'dagger',r:'longsword',who:[3],do:[['q',.2],['hurt',.35],['r',.7]],t:'the Stomp: struck in the middle of it'}};
const names=(o.only||Object.keys(ROWS).join()).split(',').filter(n=>ROWS[n]);
if(o.read){/* the numbers of an earlier run once more, no browser */for(const n of names){const f=path.join(dir,n+'.json');if(fs.existsSync(f))say(n,JSON.parse(fs.readFileSync(f,'utf8')))}process.exit()}
if(o.join){/* pictures of both are decoded, laid side by side and made one film */const g=await open({page:null,limit:+(process.env.TEST_LIMIT||110)}),{p}=g;try{await p.goto(new URL('/vista/assets/hero/combo.json',g.url).href)/* any page of its own server, or there is no encoder */;await p.setContent('<canvas></canvas>');await p.addScriptTag({path:need.resolve('mp4-muxer').replace(/mp4-muxer\.[a-z]+$/,'mp4-muxer.js')});await p.evaluate(()=>{const W=1920,H=640,c=document.querySelector('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),{Muxer,ArrayBufferTarget}=Mp4Muxer,m=new Muxer({target:new ArrayBufferTarget(),video:{codec:'avc',width:W,height:H},fastStart:'in-memory'}),E=new VideoEncoder({output:(k,d)=>m.addVideoChunk(k,d),error:e=>console.error(e.message)});E.configure({codec:'avc1.640032',width:W,height:H,bitrate:5e6,framerate:60,latencyMode:'quality'});let n=0;const img=async b=>createImageBitmap(await(await fetch('data:image/jpeg;base64,'+b)).blob());
  window.lay=async(L,t)=>{for(const [b,a] of L){const [q,r]=await Promise.all([img(b),img(a)]);x.drawImage(q,0,0,958,640);x.drawImage(r,962,0,958,640);x.fillStyle='#000';x.fillRect(958,0,4,640);x.font='600 24px Georgia';x.fillStyle='#e8dcc2';x.strokeStyle='#000';x.lineWidth=4;for(const [s,X] of [['before',18],['after',980]]){x.strokeText(s,X,34);x.fillText(s,X,34)}x.strokeText(t,18,622);x.fillText(t,18,622);const f=new VideoFrame(c,{timestamp:Math.round(n/60*1e6),duration:16667});E.encode(f,{keyFrame:n++%120===0});f.close();while(E.encodeQueueSize>10)await new Promise(r=>setTimeout(r,2))}};window.done=async()=>{await E.flush();m.finalize();const u=new Uint8Array(m.target.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)}});
  for(const n of names){const L=o.join.map(d=>{const f=path.join(d,n+'.frames');return fs.existsSync(f)?fs.readFileSync(f,'utf8').split('\n').filter(Boolean):null});if(!L[0]||!L[1])continue;const M=Math.max(L[0].length,L[1].length);for(let i=0;i<M;i+=20){await p.evaluate(([q,t])=>lay(q,t),[Array.from({length:Math.min(20,M-i)},(_,j)=>L.map(l=>l[Math.min(i+j,l.length-1)])),ROWS[n].t]);process.emit('director:test-active')}}const b=Buffer.from(await p.evaluate(()=>done()),'base64');fs.writeFileSync(path.join(dir,o.out||'film.mp4'),b);console.log((b.length/1e6).toFixed(1),'MB')}finally{await g.end()}process.exit()}
const before=async p=>{if(o.over)await p.route('**/vista/**',r=>{const f=path.join(o.over,decodeURIComponent(new URL(r.request().url()).pathname));return fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('.js')?'text/javascript':'application/json'}):r.continue()})};
const pics=o.film||o.sheet,g=await open({page:'gpu-fight.html',size:pics?'1600x900':'480x270',tier:pics?o.tier:'Low',limit:+(process.env.TEST_LIMIT||110),query:'enemy=dead&demo=1&arsenal=1&moves='+(o.moves||0)+'&bag=1'+(o.query?'&'+o.query:'')+(pics?'':'&shake=0'),before}),{p}=g;let bad=0;
try{await p.waitForFunction(()=>window.FIGHT?.ready&&window.ARMS?.bag?.restored&&FIGHT.combo,null,{timeout:60000});await p.evaluate(()=>{const F=FIGHT,A=ARMS,H=A.hands,V=VISTA,B=A.bag,M=F.him,q=V.g.d.queue;V.hold();document.body.classList.add('bare');window.HITS=[];A.on((k,b)=>{if(k==='hit')HITS.push([+(T-T0).toFixed(3),F.state,F.sw?.clip||'',b.target,b.dmg,b.death?'Death':b.does||b.event?.do||''])});window.T0=0;window.T=0;H.time=()=>T;let sd=1;window.SEED=n=>{sd=n};Math.random=()=>(sd=(Math.imul(sd,1664525)+1013904223)>>>0)/2**32;H.rnd=()=>.5;F.told={met:1};
  window.HOLD=(l,r)=>{for(const [h,id] of [['l',l],['r',r]])if(id===null&&H.arms(h))B.stow(h);for(const [h,id] of [['l',l],['r',r]])if(id!==null&&H.arms(h)?.id!==id)B.equip(B.cells().findIndex(t=>t?.id===id),h)};
  window.tick=async(n)=>{for(let i=0;i<n;i++){T+=1/60;V.frames(1,1/60);if(i%4===3)await q.onSubmittedWorkDone()}};const J=['Hips','Spine2','Head','LeftHand','RightHand','LeftForeArm','RightForeArm','LeftArm','RightArm','LeftLeg','RightLeg'],v=F.pos.clone();
  window.LOOK=()=>{const h=F.hero,at=b=>{const e=b.matrixWorld.elements;return[e[12],e[13],e[14]]},yaw=b=>{const e=b.matrixWorld.elements;return Math.atan2(e[8],e[10])};const c=F.state==='skill'&&ARMS.skills.relic.now,s=F.state==='slash'?F.sw:c?c.as_||={clip:c.clip,hit:c.events[0].t,cut:c.events[0].t+.05,end:c.end,hand:'r',again:c.free}:null;return{t:T,st:F.st,state:F.state,clip:h.act?.name||'-',sw:s&&{clip:s.clip,hit:s.hit,cut:s.cut,end:s.end,hand:s.hand,again:s.again},id:F.log.filter(l=>l.k==='swing'||l.k==='relic').length,stop:F.stop,j:Object.fromEntries(J.map(n=>[n,at(h.b[n])])),root:[h.root.position.x,h.root.position.y,h.root.position.z,h.root.rotation.y],yaw:['Hips','Spine2','Head'].map(n=>yaw(h.b[n])),tip:Object.fromEntries(['l','r'].map(k=>{const w=ARMS.bone?.on&&ARMS.bone.wear?.reach?.(k);return[k,w?[w.b.x,w.b.y,w.b.z]:ARMS.hands.two==='mjolnir'&&ARMS.mjolnir.mine()||ARMS.hands.two==='widowhook'&&ARMS.hook?.tip||at(h.sockets['tip_'+k])]})),feet:h.feet.map(f=>({down:!!f.down,on:at(f.toe),heel:at(f.ankle),held:!!f.held})),cam:[F.fx.cam?.shake||0,F.fx.cam?.fv||0]}};
  window.SET=async P=>{const Z=ARMS.bone;if(Z?.phase)Z.clear?.();if(P.bone){B.equip(B.cells().findIndex(t=>t?.id==='giants_bone'),'relic');if(A.skills.relic.held)A.skills.relic.held.left=0;await Z.load()}if(P.relic){B.equip(B.cells().findIndex(t=>t?.id===P.relic),'relic');if(A.skills.relic.held)A.skills.relic.held.left=0}F.hp=100;F.safe=1e6;F.state='free';F.fallen=0;F.over=0;HOLD(P.l,P.r);await Promise.all(['l','r'].map(k=>H.arms(k)&&F.hero.holds[k]?.userData.ready));F.reset(F.spots.again);F.hp=100;F.pos.set(1.5,0,1.2);F.pos.y=F.arena.y(1.5,1.2)??0;F.pos1.copy(F.pos);for(const m of M.all)m.b.hide();M.all=[];M.up=[];M.mode='hunt';M.next=1e9;M.swiped=1e9;M.to=0;M.left=60;const e=window.E=4.9;for(const [i,d] of (P.who||[1.75]).entries()){M.rises(F.pos.x+Math.sin(e+i*.5)*(P.at?.[i]??d),F.pos.z+Math.cos(e+i*.5)*(P.at?.[i]??d),0);const m=M.all.at(-1);if(m){m.hp=m.max=900}}if(P.at)for(const d of P.at.slice(1)){M.rises(F.pos.x+Math.sin(e+.2)*d,F.pos.z+Math.cos(e+.2)*d,0);const m=M.all.at(-1);if(m)m.hp=m.max=900}F.face=F.turn=F.hero.yaw=e;F.hero.on=false;H.queue=[];for(const h of 'lr')Object.assign(H[h],{mem:0,next:0,t:-9});for(const t of H.things)delete t.readyAt;SEED(5);await tick(75);SEED(9);F.log.length=0;HITS.length=0;T0=T;const u=F.pos.clone();u.set(F.pos.x+Math.sin(e)*3,F.pos.y+.9,F.pos.z+Math.cos(e)*3).project(V.rig.cam);return[(u.x*.5+.5)*innerWidth,(.5-u.y*.5)*innerHeight]};
  const k=new OffscreenCanvas(958,640),x=k.getContext('2d');window.SHOT=async()=>{T+=1/60;V.frames(1,1/60);const c=V.r.domElement;/* in the same breath as the picture was made, or the canvas is empty *//* always about him, no nearer than the game has him */x.drawImage(c,(c.width-958)/2,(c.height-640)/2-20,958,640,0,0,958,640);const u=new Uint8Array(await(await k.convertToBlob({type:'image/jpeg',quality:.86})).arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)}});
 const B={l:['left'],r:['right'],b:['left','right']};
 for(const n of names){const P=ROWS[n],at=await p.evaluate(P=>SET(P),P);if(P.bone){/* his arms have grown before it begins */await p.keyboard.press(RELIC);const on=await p.evaluate(async()=>{for(let i=0;i<260&&!(ARMS.bone.phase==='on'&&FIGHT.state==='free');i++)await tick(1);ARMS.bone.left=1e6;FIGHT.log.length=0;return ARMS.bone.phase});if(on!=='on')console.log('no bone',on)}await p.mouse.move(...at);const L=[],shots=[];let i=0,did=[...P.do],since=0,id=0,up=null,last=0;const act=async(w,f)=>{if(w==='roll')await p.keyboard.press('Space');else if(w==='q')await p.keyboard.press(RELIC);else if(w==='hurt')await p.evaluate(()=>{FIGHT.safe=0;FIGHT.wound(.8,.6,{big:.45,dmg:7,again:true,guard:false});FIGHT.safe=1e6});else if(/^[lr][+-]$/.test(w))await p.mouse[w[1]==='+'?'down':'up']({button:B[w[0]][0]});else if(w==='+f'||w==='-f')/* fast: shift */await p.keyboard[w[0]==='+'?'down':'up']('ShiftLeft');else if(w[0]==='+')await p.keyboard.down('Key'+w[1].toUpperCase());else if(w[0]==='-')await p.keyboard.up('Key'+w[1].toUpperCase());else{for(const b of B[w])await p.mouse.down({button:b});up=[w,f+4]}};
  let q=await p.evaluate(()=>LOOK()),end=null;for(let f=0;f<900;f++){while(did.length){const [w,t]=did[0],own=/^[lrb]$/.test(w)&&q.sw&&q.id>last?q.st:(f-since)/60,ok=/^[lrb]$/.test(w)&&id>0&&q.id<id?false:own>=t-1e-6;if(!ok||/^[lrb]$/.test(w)&&up)break;did.shift();await act(w,f);since=f;if(/^[lrb]$/.test(w)){id++;last=q.id-0}}
   if(up&&f>=up[1]){for(const b of B[up[0]])await p.mouse.up({button:b});up=null}
   const r=await p.evaluate(async s=>{let b=null;if(s)b=await SHOT();else await tick(1);await VISTA.g.d.queue.onSubmittedWorkDone();return[LOOK(),b]},!!pics);q=r[0];L.push(q);if(r[1])shots.push(r[1]);if(f%30===0)process.emit('director:test-active');if(!did.length&&end===null&&q.state==='free')end=f+50;if(end!==null&&f>end)break}
  if(pics)fs.writeFileSync(path.join(dir,n+'.frames'),shots.join('\n'));fs.writeFileSync(path.join(dir,n+'.json'),JSON.stringify(L));if(o.hits)for(const h of await p.evaluate(()=>HITS))console.log('hit',n,h.join(' '));
  if(o.sheet){const sharp=need('sharp'),cut=[],w=300,f0=+(o.from||0)*60,f1=+(o.to||99)*60,c=+o.crop;for(let f=f0|0;f<Math.min(f1,shots.length)&&cut.length<70;f+=+o.every)cut.push([f,await sharp(Buffer.from(shots[f],'base64')).extract({left:Math.round(479-c/2),top:Math.round(Math.max(0,340-c/2)),width:c,height:Math.min(c,640-Math.round(Math.max(0,340-c/2)))}).resize(w,w,{fit:'cover'}).toBuffer()]);const col=7;await sharp({create:{width:w*col,height:w*Math.ceil(cut.length/col),channels:3,background:'#000'}}).composite(cut.flatMap(([f,b],i)=>{const q=L[f],s=q.sw,l=`${(f/60).toFixed(2)} ${q.clip.slice(0,17)} ${s?q.st.toFixed(2)+(q.stop>0?' STOP':''):''}`;return[{input:b,left:i%col*w,top:(i/col|0)*w},{input:Buffer.from(`<svg width="${w}" height="20"><rect width="${w}" height="20" fill="#0008"/><text x="4" y="15" font-size="13" font-family="Arial" fill="#fff">${l}</text></svg>`),left:i%col*w,top:(i/col|0)*w}]})).jpeg({quality:86}).toFile(path.join(dir,n+'.jpg'))}
  say(n,L)}
}catch(e){bad++;console.log('FAILED',e.message.slice(0,900))}finally{const said=g.said.filter(s=>s!=='warning');if(said.length)console.log('said',said.slice(0,3).join(' | '));await g.end()}process.exit(bad?1:0);
function say(n,L){const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),own=(q,p)=>{const c=Math.cos(-q.root[3]),s=Math.sin(-q.root[3]),x=p[0]-q.root[0],z=p[2]-q.root[2];return[x*c+z*s,p[1]-q.root[1],z*c-x*s]},T=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));console.log('== '+n+': '+ROWS[n].t);const ids=[...new Set(L.filter(q=>q.sw).map(q=>q.id))];
 for(const id of ids){const i0=L.findIndex(q=>q.id===id&&q.sw),i1=L.findIndex((q,i)=>i>i0&&q.id>id),S=L.slice(i0,i1<0?Math.min(L.length,i0+75):i1),s=S[0].sw,h=s.hand,pt=q=>own(q,q.tip[h]);let hit=false;const V=S.map((q,i)=>{const w=i?S[i-1]:L[i0-1];if(!w)return'';const v=D(pt(q),pt(w))*60,m=!hit&&q.sw&&q.st>=q.sw.hit&&(hit=true);return v.toFixed(0)+(m?'*':'')+(q.stop>0?'_':'')});
  const R=[0,1,2].map(k=>{const y=S.filter(q=>q.sw).map(q=>T(q.yaw[k],q.root[3]));return Math.round((Math.max(...y)-Math.min(...y))*57.3)}),off=h==='l'&&!/mjolnir/.test(s.clip)?'RightHand':'LeftHand',P=S.filter(q=>q.sw).map(q=>own(q,q.j[off])),far=Math.max(...P.map(a=>Math.max(...P.map(b=>D(a,b)))));let slip=0,sum=0,pop=[0,'',0],dead=0,run=0;
  for(let i=1;i<S.length;i++){for(const k of [0,1])if(S[i].feet[k].down&&S[i-1].feet[k].down&&S[i].feet[k].on[1]-S[i].root[1]<.045&&S[i-1].feet[k].on[1]-S[i-1].root[1]<.045){const d=Math.hypot(S[i].feet[k].on[0]-S[i-1].feet[k].on[0],S[i].feet[k].on[2]-S[i-1].feet[k].on[2])*100;slip=Math.max(slip,d);sum+=d}let most=0;for(const j in S[i].j){const v=D(own(S[i],S[i].j[j]),own(S[i-1],S[i-1].j[j]))*60;most=Math.max(most,v);const b=i>1?S[i-2]:L[i0-1];if(b&&i>1){const w=[0,1,2].map(x=>(own(S[i],S[i].j[j])[x]-2*own(S[i-1],S[i-1].j[j])[x]+own(b,b.j[j])[x])*60),k=Math.hypot(...w),out=!S[i].sw||S[i].st>s.cut+.05;if(out&&k>pop[0]&&!(S[i].stop>0||S[i-1].stop>0||S[i-2]?.stop>0))pop=[k,j,S[i].t-S[0].t]}}if(S[i].st>s.cut&&most<.12&&!(S[i].stop>0)){run++;dead=Math.max(dead,run)}else run=0}
  console.log(`${s.clip.padEnd(20)} hit ${s.hit<9?s.hit.toFixed(2):'shot'} still ${(S.filter(q=>q.stop>0).length/60).toFixed(2)} | turn hips ${R[0]} chest ${R[1]} head ${R[2]} | other hand ${far.toFixed(2)} m | slip ${slip.toFixed(1)} / ${sum.toFixed(0)} | jolt ${pop[0].toFixed(1)} ${pop[1]} ${pop[2].toFixed(2)} | dead ${(dead/60).toFixed(2)} | shake ${Math.max(...S.map(q=>q.cam[0])).toFixed(2)}\n      ${V.slice(0,44).join(' ')}`)}}
