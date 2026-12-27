// node film.mjs [toll strikes hit kill bridge fall ...] [--size 1920x1080] [--fps 60] [--mbps 14] [--out dir] [--strip 9]   Films the fight from the game camera, frame by frame, without sound (.mp4, and a sheet of stills .jpg). Without names: all.
import {open,args,OUT} from './lib.mjs';import {fileURLToPath as P} from 'node:url';import fs from 'node:fs';import sharp from 'sharp';
const [o,names]=args({size:'1920x1080',fps:60,mbps:14,out:OUT,strip:9,q:'',tier:'High'});fs.mkdirSync(o.out,{recursive:true});
// how it is set up, how long it is filmed
const S={toll:[`F.reset([-3.0,-1.3,-2.2]);F.auto=()=>[0,0];await PLAY(6,f=>f.f.state==='wind')`,3.6],
 strikes:[`F.reset([.4,.3,-2.2]);Object.assign(F.f,{x:-2.9,z:-1.7,y:0,face:1.05});F.go('chase');F.auto=BOTS.fighter();await PLAY(8,f=>f.waves.length)`,3.4],
 hit:[`F.reset([-4.2,-2.1,-2.2]);F.f.hp=170;F.auto=()=>[0,0];await PLAY(8,f=>f.f.state==='wind')`,3.8],
 kill:[`F.reset([-1.4,-.7,-2.2]);Object.assign(F.f,{x:-4.4,z:-2.6,y:0,face:1.05});F.go('chase');F.auto=BOTS.fighter();await PLAY(8,f=>f.f.state==='dizzy');F.f.hp=60`,9],
 bridge:[`F.told.met=0;F.reset([5.7,3.3,4.2]);F.auto=BOTS.fighter({patient:true});await PLAY(1.2)`,17],
 run:[`F.reset([4.2,2.6,-2.2]);F.f.state='home';F.f.x=-9.6;F.f.z=-4;F.auto=BOTS.runner();await PLAY(.2)`,6],
 bell:[`F.reset([-4.6,-2.2,-2.2]);Object.assign(F.f,{x:-6.0,z:-3.4,y:0,face:1});F.go('chase');F.f.hp=1;F.auto=G=>{if(!G.f.dead)BOTS.hit(G);return[0,0]};await PLAY(3,f=>f.f.dead);await PLAY(6.6);F.auto=BOTS.ringer(26)`,14],
 topple:[`F.reset([.25,-.75,-2.2]);const f=F.f;Object.assign(f,{x:-.6,z:.7,y:0,face:2.6});F.auto=()=>[0,0];F.go('dizzy');F.act('dizzy',{fade:0});f.spin=9;f.hp=150;f.crack=.55;await PLAY(.5);F.auto=G=>{if(f.dead)return[0,0];const p=G.pos;if(Math.hypot(f.x-p.x,f.z-p.z)>1.75)return BOTS.to(G,f.x,f.z);BOTS.hit(G);return[0,0]}`,6.5],
 fall:[`F.reset([1.6,1,-2.2]);F.leap=0;F.auto=BOTS.jumper();await PLAY(.6)`,5],
 // the Broken Wheel
 ...Object.fromEntries(Object.entries({
  charge:[`F.reset([2.9,1.7,-2.2]);F.auto=BOTS.roller();await PLAY(6,f=>f.f.state==='wind')`,5.2],
  flung:[`F.reset([-4.9,-2.9,1.0]);Object.assign(F.f,{cx:.6,cz:.35,face:-2.1});F.auto=WAIT;F.go('hunt');F.act('roll');await PLAY(5,f=>f.f.state==='wind')`,4.4],
  impact:[`F.reset([-6.3,-4.06,-2.2]);Object.assign(F.f,{cx:-2.4,cz:-1.05,face:-2.23});F.auto=BOTS.roller();F.go('hunt');F.act('roll');await PLAY(5,f=>f.f.state==='wind')`,4.6],
  hit:[`F.reset([2.0,1.4,-2.2]);F.auto=WAIT;await PLAY(5,f=>f.f.state==='wind')`,3.4],
  fight:[`F.told.met=0;F.reset([5.7,3.3,4.2]);F.auto=BOTS.breaker();await PLAY(.6)`,24],
  edge:[`F.reset([.1,-1.1,-2.2]);F.f.hp=440;F.f.fury=F.foe.fury=true;Object.assign(F.f,{cx:-3.0,cz:-.45,face:1.75});F.go('hunt');F.act('roll');F.auto=BOTS.baiter();await PLAY(5,f=>f.f.state==='wind')`,5],
  kill:[`F.reset([1.6,.9,-2.2]);Object.assign(F.f,{cx:-2.4,cz:-1.0,face:1.0,sp:5,fury:true});F.go('charge');F.act('charge');F.f.past=true;F.f.pastAt=0;F.auto=WAIT;await PLAY(5,f=>f.f.state==='down');F.f.hp=45;F.auto=BOTS.breaker()`,7],
  stand:[`F.reset([6.9,3.4,-2.2]);F.auto=BOTS.breaker();await PLAY(9,f=>f.f.state==='down')`,5]}).map(([k,[a,b]])=>['wheel-'+k,[a,b,'enemy=wheel']])),
 // the Scythecrow
 ...Object.fromEntries(Object.entries({
  wake:[`F.told.met=0;F.reset([5.7,3.3,4.2]);F.auto=G=>G.f.state==='sleep'||G.f.st<.9&&G.f.state==='wake'?BOTS.to(G,0,0):[0,0];await PLAY(.4)`,5],
  inside:[`F.reset([1.2,.6,-2.2]);SET(-1.4,-.9);F.auto=BOTS.reaper();await PLAY(4,f=>f.f.state==='drill')`,5],
  outside:[`F.reset([1.6,.9,-2.2]);SET(-1.2,-.7);F.auto=BOTS.outer();await PLAY(4,f=>f.f.state==='drill')`,5],
  feint:[`F.reset([1.3,.75,-2.2]);SET(-1.2,-.75);F.auto=()=>[0,0];F.him.first=true;do{F.him.plant(false,0)}while(!F.f.lie);F.auto=BOTS.reaper()`,6],
  stuck:[`F.reset([-.1,-.1,-2.2]);SET(-1.4,-.9);F.auto=WAIT;F.him.first=false;await PLAY(4,f=>f.f.state==='drill');F.auto=G=>{const f=G.f;if(f.state!=='stuck'&&Math.hypot(f.x-G.pos.x,f.z-G.pos.z)>1.1)return BOTS.to(G,f.x,f.z);if(f.state!=='stuck')return[0,0];return BOTS.reaper()(G)};await PLAY(3,f=>f.f.state==='spin')`,4.4],
  fury:[`F.reset([-5.4,-2.4,-2.2]);SET(-7.2,-3.2);F.f.hp=440;F.auto=BOTS.reaper();await PLAY(4,f=>f.f.state==='drill')`,8],
  kill:[`F.reset([-.75,.55,-2.2]);SET(-0.3,-0.35);F.him.to('drill');F.f.hp=40;const [hx,hz]=[-0.75,0.55];F.auto=G=>{if(!G.f.dead&&G.f.state!=='stuck'){if(G.state==='free'){G.pos.x=hx;G.pos.z=hz}return[0,0]}if(!G.f.dead){G.f.hp=30;if(G.f.st>.35)BOTS.hit(G)}return[0,0]};F.f.hp=820;await PLAY(5,f=>f.f.state==='spin')`,9],
  edge:[`F.reset([1.05,.65,-2.2]);SET(0.1,0.05);F.him.to('drill');F.f.hp=40;const [hx,hz]=[1.05,0.65];F.auto=G=>{if(!G.f.dead&&G.f.state!=='stuck'){if(G.state==='free'){G.pos.x=hx;G.pos.z=hz}return[0,0]}if(!G.f.dead){G.f.hp=30;if(G.f.st>.35)BOTS.hit(G)}return[0,0]};F.f.hp=820;await PLAY(5,f=>f.f.state==='spin')`,6.5],
  fight:[`F.told.met=0;F.reset([5.7,3.3,4.2]);F.auto=BOTS.reaper();await PLAY(.3)`,20]}).map(([k,[a,b]])=>['crow-'+k,['const SET=(x,z)=>{F.f.x=x;F.f.z=z;F.him.body.root.position.set(x,F.f.y,z);F.him.body.ring={x,y:0,z};F.him.to(\'stand\',\'idle\');F.f.cool=.4;F.log=[]};'+a,b,'enemy=crow']])),
 // the Last Door
 ...Object.fromEntries(Object.entries({
  wake:[`F.told.met=0;F.reset([-5.2,-2.8,-2.2]);F.auto=G=>G.f.state==='sleep'?BOTS.knocker()(G):[0,0];await PLAY(.5)`,8],
  pull:[`AT(-8.8,-4.9,1.0,-4.6,-2.6);await PLAY(.6);DO('pull')`,3.6],
  escape:[`AT(-8.8,-4.9,1.0,-4.6,-2.6);await PLAY(.6);DO('pull');F.auto=G=>{const c=G.foe.ct;if(c>1.75&&!G.rolled){G.rolled=1;G.input.queue('dodge')}return G.rolled&&c<2.4?[.53,-.85]:[0,0]};F.rolled=0`,3.4],
  beam:[`AT(-8.8,-4.9,1.0,-4.9,-2.5);await PLAY(.5);DO('beam')`,4.6],
  back:[`AT(-8.8,-4.9,1.0,-5.2,-2.7,900);await PLAY(.5);DO('beam');F.auto=G=>{const c=G.foe.ct;G.rolled||=0;for(const [i,t] of [[0,2.28],[1,3.5]])if(G.rolled===i&&c>=t){G.rolled=i+1;G.input.queue('dodge')}return c>2.2&&c<4?(G.rolled&1?[-.53,.85]:[.53,-.85]):[0,0]};F.rolled=0`,5.4],
  kick:[`AT(-8.2,-4.6,1.0,-6.6,-3.4);F.auto=()=>[0,0];await PLAY(.5);DO('kick')`,2.6],
  stamp:[`AT(-6.4,-3.4,1.0,-5.0,-2.5);await PLAY(.5);DO('stamp')`,2.8],
  open:[`AT(-8.2,-4.6,1.0,-6.4,-3.5);await PLAY(.4);F.him.burst();F.f.cool=.1;F.auto=G=>{if(G.f.state==='reel')BOTS.hit(G);return[0,0]}`,5],
  fury:[`AT(-8.2,-4.6,1.0,-6.2,-3.4,975);F.f.cool=.2;F.auto=BOTS.knocker()`,9],
  kill:[`AT(-6.6,-3.7,1.0,-4.9,-2.6,1);await PLAY(.5);F.auto=G=>{if(!G.f.dead)BOTS.hit(G);return[0,0]}`,8.5],
  edge:[`AT(-6.6,.15,0,-6.6,-1.5,1);await PLAY(.5);F.auto=G=>{if(!G.f.dead)BOTS.hit(G);return[0,0]}`,6.5],
  over:[`AT(-2.89,-1.8,-1.16,-3.39,-1.0);await PLAY(.5);F.f.combo=9;F.him.kick(1);F.auto=G=>{if(!G.fallen&&G.f.state==='kick')G.f.face=-1.16;return[0,0]}`,3.6],
  fight:[`F.told.met=0;F.reset([-1.2,-.7,4.2]);F.auto=BOTS.knocker();await PLAY(.3)`,24]}).map(([k,[a,b]])=>['door-'+k,['const AT=(x,z,face,hx,hz,hp=1900)=>{F.reset([hx,hz,Math.atan2(x-hx,z-hz)]);const f=F.f;Object.assign(f,{x,z,y:F.arena.y(x,z)??0,face,hp,cool:99});F.foe.fury=hp<950;F.him.body.root.position.set(x,f.y,z);F.him.go(\'stalk\');F.him.act(\'idle\');F.auto=()=>[0,0];F.log=[]},DO=k=>{F.f.combo=9;F.him.begin(k,F.f.side||0)};'+a,b,'enemy=door']])),
 ...Object.fromEntries(Object.entries({
  wake:[`F.told.met=0;F.reset([2.6,1.4,-2.2]);F.auto=G=>Math.hypot(G.pos.x+1.4,G.pos.z+.9)>.3?BOTS.to(G,-1.4,-.9):[0,0];await PLAY(.2)`,6.5],
  caught:[`AT(-6.4,-3.4,-1.6,-.9);await PLAY(.1)`,5.2],
  dodge:[`AT(-6.4,-3.4,-1.9,-1.1);await PLAY(.1);AWAY(.85,.53);const go=F.auto;F.auto=G=>{if(G.f.state==='stuck')return BOTS.matador()(G);return go(G)}`,5],
  roll:[`AT(-7.4,-4.2,-3.6,-2.4,240);await PLAY(.1);AWAY(-.85,-.53,1);const go=F.auto;F.auto=G=>{if(['tap','creep'].includes(G.f.state))G.rolled=0;if(G.f.state==='stuck')return BOTS.matador()(G);return go(G)}`,6],
  stuck:[`AT(-6.4,-3.4,-2.2,-1.3);await PLAY(.1);const b=BOTS.matador();F.auto=G=>{G.f.hp=Math.max(G.f.hp,150);return b(G)};await PLAY(6,f=>f.f.state==='leap')`,4.2],
  kill:[`AT(-2.0,-1.2,-6.4,-3.1,60);const b=BOTS.matador();F.auto=b;await PLAY(6,f=>f.f.state==='leap')`,8.5],
  over:[`AT(-1.6,-1.0,.35,.5);const A=F.arena;F.pos.set(.5,0,1.2);while(A.on(F.pos.x-.05*.53,F.pos.z+.05*.848,.05)){F.pos.x-=.05*.53;F.pos.z+=.05*.848}F.f.x=F.pos.x+.95;F.f.z=F.pos.z-1.5;F.f.face=Math.atan2(-.95,1.5);F.foe.root.position.set(F.f.x,0,F.f.z);await PLAY(.05)`,5.4],
  fight:[`F.told.met=0;F.reset([5.7,3.3,4.2]);let n=0,was='';const good=BOTS.matador();F.auto=G=>{const s=G.f.state;if(s!==was){if(s==='tap')n++;was=s}return n===2&&['tap','shut','leap','creep'].includes(s)?[0,0]:good(G)};await PLAY(.3)`,30]}).map(([k,[a,b]])=>['hand-'+k,['const AT=(x,z,hx,hz,hp=520,cool=.3)=>{F.reset([hx,hz,Math.atan2(x-hx,z-hz)]);const f=F.f;Object.assign(f,{x,z,y:F.arena.y(x,z)??0,face:Math.atan2(hx-x,hz-z),hp,cool});F.foe.setCracks((1-hp/520)*.9);F.him.body.root.position.set(x,f.y,z);F.him.to(\'creep\',\'idle\');F.auto=()=>[0,0];F.log=[]},AWAY=(x,z,roll)=>{F.auto=G=>{const s=G.f.state,t=s===\'shut\'?G.f.st:s===\'leap\'?.14+G.f.st:-1;if(t<.05)return[0,0];if(roll&&!G.rolled){G.rolled=1;G.input.queue(\'dodge\')}return[x,z]};F.rolled=0};'+a,b,'enemy=hand']])),
 // Our Lady. each: what she does, filmed until it is over
 ...Object.fromEntries(Object.entries({
  wake:[`F.told.met=0;F.told.regard=0;F.reset([1,9.7,Math.PI]);const bot=BOTS.pilgrim();F.auto=G=>{const f=G.f;if(f.state==='sleep')return BOTS.to(G,0,0);if(f.state==='wake')return[0,0];return bot(G)};await PLAY(.2)`,9],
  tears:[`LADY.at(1,0,-5,0,4,['weep']);const bot=BOTS.pilgrim();F.auto=G=>{G.hp=100;return bot(G)};await PLAY(.1)`,5],
  turn:[`LADY.at(1,-1,-3,0,0,['coil','coil']);let n=0,was='';const bot=BOTS.pilgrim();F.auto=G=>{G.hp=100;const s=G.f.state;if(s!==was){if(s==='coil')n++;was=s}return n<2&&s!=='reel'?[0,0]:bot(G)};await PLAY(.05)`,5.5],
  regard:[`F.told.regard=0;LADY.at(1,-1,-4,2.4,2.8,['seat','weep']);F.told.regard=0;const bot=BOTS.pilgrim();F.auto=G=>{G.hp=100;return bot(G)};await PLAY(.1)`,11],
  burn:[`LADY.at(1,-1,-4,3.4,6.2,['seat']);F.f.hp=3300;F.auto=()=>[0,0];await PLAY(6,f=>f.f.state==='raise')`,6],
  worn:[`LADY.at(1,-1,-4,2.4,2.8,['seat']);const bot=BOTS.pilgrim();F.auto=G=>{G.hp=100;return bot(G)};await PLAY(9,f=>f.f.state==='raise'&&f.f.st>.8);const q=F.him.standing().sort((a,b)=>Math.hypot(a.x-F.pos.x,a.z-F.pos.z)-Math.hypot(b.x-F.pos.x,b.z-F.pos.z))[0];q.worn=3.9;q.tick=3`,5],
  crash:[`LADY.at(1,0,-6,0,0,[]);const s=F.him.stones[0];LADY.at(1,s.x*-.8,s.z*-.8,...LADY.lee(s,0,0,1.7),['aim']);const go=F.auto;F.auto=G=>{if(G.f.state==='stagger')return BOTS.pilgrim()(G);return go(G)};await PLAY(.05)`,5.5],
  charge:[`LADY.at(2,0,-7,0,4,['aim'],{a0:1.05});F.f.hp=2000;const bot=BOTS.pilgrim({bait:false});F.auto=G=>{G.hp=100;return bot(G)};await PLAY(.05)`,4.5],
  panes:[`LADY.at(2,0,-5,1.5,2.5,['loosen']);const bot=BOTS.pilgrim();F.auto=G=>{G.hp=100;return bot(G)};await PLAY(.05)`,3.5],
  glance:[`LADY.at(2,0,-6,1,1,['glint']);const bot=BOTS.pilgrim();F.auto=G=>{G.hp=100;return bot(G)};await PLAY(.05)`,3],
  break:[`LADY.at(1,0,-3,0,-.6,['weep'],{hp:1200*2+30});F.auto=G=>{G.hp=100;if(G.f.state==='break')return[0,1];BOTS.hit(G);return[0,0]};await PLAY(.05)`,5.5],
  head:[`LADY.at(2,0,-3,0,-.6,['weep'],{hp:1230});F.told.head=0;const bot=BOTS.pilgrim();F.auto=G=>{G.hp=100;if(G.f.phase===2&&G.f.state!=='break'){BOTS.hit(G);return[0,0]}if(G.f.state==='break')return[0,1];return bot(G)};await PLAY(.05)`,13],
  waltz:[`LADY.at(3,-2,-5,1.4,1.4,['waltz']);const bot=BOTS.pilgrim();F.auto=G=>{G.hp=100;return bot(G)};await PLAY(.05)`,6],
  kill:[`LADY.at(3,-1,-3,.4,-1.4,[],{hp:20});F.told.over=0;F.auto=G=>{if(!G.f.dead)BOTS.hit(G);return[0,0]}`,13],
  fight:[`F.told.met=0;F.reset([1,9.7,Math.PI]);F.f.hp=3600;const bot=BOTS.pilgrim();F.auto=G=>{G.hp=Math.max(G.hp,40);return bot(G)};await PLAY(.3)`,60]}).map(([k,[a,b]])=>['lady-'+k,[a,b,'enemy=lady']]))};
const run=async n=>{let g;try{g=await open({size:o.size,tier:o.tier,query:[S[n][2],o.q].filter(Boolean).join('&'),quiet:true});const p=g.p;await p.addScriptTag({path:P(new URL('../node_modules/mp4-muxer/build/mp4-muxer.js',import.meta.url))});await p.addScriptTag({content:'window.HUD=1'});const [set,secs]=S[n];
 // the bars are part of the picture: they are drawn over every frame from what the page shows
 const r=await p.evaluate(async([set,secs,o])=>{const F=FIGHT,V=VISTA,WAIT=()=>[0,0];F.told.met=1;await eval(`(async()=>{${set}})()`);let dead='';const c=V.r.domElement,k=document.createElement('canvas');k.width=c.width;k.height=c.height;const x=k.getContext('2d');await document.fonts.load('500 23px Grenze');
  const hud=()=>{const W=k.width,H=k.height,bar=(q,op)=>{const e=document.querySelector(q),b=e.getBoundingClientRect();if(op<.02)return;x.globalAlpha=op;x.fillStyle='#000';x.fillRect(b.x-2,b.y-2,b.width+4,b.height+4);x.fillStyle='#4a4136';x.fillRect(b.x-1,b.y-1,b.width+2,b.height+2);x.fillStyle='#0f0d0b';x.fillRect(b.x,b.y,b.width,b.height);const B=F.hud.b[q.slice(1)];x.fillStyle='#c9b48a';x.fillRect(b.x,b.y,b.width*B[3],b.height);const hot=q==='#foe'&&F.hud.hot||0;x.fillStyle=q==='#hp'?'#7c1c13':hot?`rgb(${141+110*hot},${91+90*hot},${34+40*hot})`:'#8d5b22';if(hot){x.shadowColor=`rgba(255,140,40,${hot})`;x.shadowBlur=26}x.fillRect(b.x,b.y,b.width*B[2],b.height);x.shadowBlur=0};x.textAlign='center';const on=F.f.state!=='sleep'&&F.f.state!=='home'&&!(F.f.dead&&F.f.st>1.4)?1:0;F.fade=(F.fade??on)+(on-(F.fade??on))*.05;bar('#hp',1);bar('#foe',F.fade);if(F.fade>.02){x.globalAlpha=F.fade;x.font='500 23px Grenze';x.fillStyle='#ddcfae';x.fillText(document.querySelector('#foe b').textContent,W/2,38)}if(F.hud.shown){F.cf=Math.min(1,(F.cf||0)+.03)}else F.cf=Math.max(0,(F.cf||0)-.03);if(F.cf>0){x.globalAlpha=F.cf;x.fillStyle='#e6d8b6';x.shadowColor='#000';x.shadowBlur=14;x.font='500 38px Grenze';x.fillText(F.hud.say.children[0].textContent,W/2,H*.79+36);x.font='20px Grenze';x.fillStyle='#b9ad92';x.fillText(F.hud.say.children[1].textContent,W/2,H*.79+66);x.shadowBlur=0}if(F.dim>0){x.globalAlpha=F.dim;x.fillStyle='#030303';x.fillRect(0,0,W,H)}x.globalAlpha=1};
  const {Muxer,ArrayBufferTarget}=Mp4Muxer,m=new Muxer({target:new ArrayBufferTarget(),video:{codec:'avc',width:k.width,height:k.height},fastStart:'in-memory'}),q=new VideoEncoder({output:(a,b)=>m.addVideoChunk(a,b),error:e=>{dead=e.message}});q.configure({codec:'avc1.64002a',width:k.width,height:k.height,bitrate:o.mbps*1e6,framerate:+o.fps,latencyMode:'quality'});
  const N=Math.round(secs*o.fps),st=[],each=Math.max(1,Math.floor(N/o.strip));for(let i=0;i<N;i++){V.frames(1,1/o.fps);x.drawImage(c,0,0);hud();const f=new VideoFrame(k,{timestamp:Math.round(i/o.fps*1e6),duration:Math.round(1e6/o.fps)});q.encode(f,{keyFrame:i%120===0});f.close();if(i%each===0&&st.length<o.strip)st.push(k.toDataURL('image/jpeg',.92));for(let w=0;q.encodeQueueSize>6;w++){if(dead||w>40000)throw Error('filming stopped: '+dead);await new Promise(r=>setTimeout(r,2))}if(i%8===7)await new Promise(r=>setTimeout(r))}await q.flush();m.finalize();const u=new Uint8Array(m.target.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return{v:btoa(s),st,log:F.log.slice(-14).map(l=>Object.values(l).join(' ')).join(' | ')}},[set,secs,o]);
 const f=`${o.out}/fight-${n}`;fs.writeFileSync(f+'.mp4',Buffer.from(r.v,'base64'));const im=await Promise.all(r.st.map(s=>sharp(Buffer.from(s.split(',')[1],'base64')).resize(640,360).toBuffer()));await sharp({create:{width:640*3,height:360*Math.ceil(im.length/3),channels:3,background:'#000'}}).composite(im.map((input,i)=>({input,left:i%3*640,top:(i/3|0)*360}))).jpeg({quality:88}).toFile(f+'.jpg');console.log(f+'.mp4',(fs.statSync(f+'.mp4').size/1e6).toFixed(1)+' MB',r.log)}catch(e){console.log('FAIL',n,e.message.slice(0,500))}finally{await g?.close()}};
const q=names.length?names:Object.keys(S);await Promise.all([0].map(async()=>{while(q.length)await run(q.shift())}));
