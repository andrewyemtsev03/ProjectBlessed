// The gold chest where it stands, from the game's own camera and from close by.   node still.mjs outdir [tier=High] [size=1920x1080] [shots=shut,torch,open,near,gold] [enemy=dead]
import {INTERACT} from '../../controls.mjs';
import {open} from '../../gpu/lib.mjs';import {mkdirSync,existsSync,readFileSync} from 'node:fs';
const [,,out,...R]=process.argv,o=Object.fromEntries(R.map(r=>r.split('=')));mkdirSync(out,{recursive:true});
const x=await open({page:'gpu-fight.html',query:'shake=0&enemy='+(o.enemy||'dead'),size:o.size||'1920x1080',tier:o.tier||'High',wait:100000,limit:+(o.limit||110),before:o.show&&(async p=>{/* show=folder,folder: files of js/ and gpu/ found there are taken instead of ours (the opening, before it is in) */for(const d of o.show.split(';'))for(const f of ['js/shrine-chest.js','js/shrine-chest-show.js','gpu/chest-fx.js','gpu/wgsl/chest.wgsl'])if(existsSync(d+'/'+f))await p.route(u=>u.pathname==='/vista/'+f,r=>r.fulfill({body:readFileSync(d+'/'+f),contentType:f.endsWith('js')?'text/javascript':'text/plain'}))})}),{p}=x,q=(f,a)=>p.evaluate(f,a);
const NEAR={near:[10.14,-.9,7.83,40],left:[8.54,-.9,7.33,40],right:[12.44,-1.1,7.63,42],back:[11.44,-.9,3.33,42],gold:[11.49,-1.75,6.88,26],top:[10.34,.6,7.93,36]};
try{await p.waitForFunction(()=>window.FIGHT?.ready&&window.ARMS?.bag?.restored&&window.SHEET,null,{timeout:60000});await p.addStyleTag({content:'#foes,#prof,#panel{display:none!important}'});
 await q(()=>{VISTA.hold();FIGHT.him.step=()=>{};FIGHT.wound=()=>false;window.GO=async n=>{for(let i=0;i<n;i++){VISTA.frames(1,1/60);if(i%6===5)await VISTA.g.d.queue.onSubmittedWorkDone()}await VISTA.g.d.queue.onSubmittedWorkDone()}});
 const go=n=>q(n=>GO(n),n),shot=async n=>{process.emit('director:test-active');await p.screenshot({path:`${out}/${n}.jpg`,type:'jpeg',quality:93})};let own=null;
 const eye=async e=>{await q(e=>{const r=VISTA.rig;r.STEP??=r.step;r.step=e?(...s)=>{r.STEP(...s);r.cam.position.set(e[0],e[1],e[2]);r.cam.lookAt(...(e[4]||[10.38,-2.05,5.68]));r.cam.fov=e[3];r.cam.updateProjectionMatrix();r.cam.updateMatrixWorld(true)}:r.STEP},e)};
 await go(6);await q(()=>FIGHT.reset([8.9,7.5,2.4]));await go(70);
 for(const s of (o.shots||'shut,open').split(',')){const [k,at]=s.split('+');
  if(k==='dark'){await q(()=>{const B=ARMS.bag,h=ARMS.hands.l.thing?.id==='torch'?'l':'r';console.log(JSON.stringify(B.stow(h)))});await go(80);console.log('hands',await q(()=>[ARMS.hands.l.thing?.id,ARMS.hands.r.thing?.id]));continue}
  if(k==='open'){await q(()=>FIGHT.reset([10.1,7.05,Math.PI]));await go(20);await p.keyboard.press(INTERACT);for(let i=0;i<+(o.wait||100);i+=100)await go(100);console.log('lid',await q(()=>VISTA.world.solid.getObjectByName('lid').rotation.x))}
  if(k==='away'){await q(()=>FIGHT.reset([7.6,8.2,2.2]));await go(60)}
  await eye(NEAR[at||k]||null);await go(26);await shot(`${o.name||''}${k}${at?'-'+at:''}`)}
 console.log(await q(()=>JSON.stringify({far:VISTA.world.lod.mov.filter(m=>/^(coffer|lid|coins)$/.test(m.name)).map(m=>[m.name,m.geometry===m.userData.lod[1],m.geometry.index.count/3])})),'said',x.said.length)
}catch(e){console.log('FAILED',e.message.slice(0,900));process.exitCode=1}finally{await x.end()}
