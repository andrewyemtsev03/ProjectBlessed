// Her gaze and leap on a sunny floor, without her: a stone lump stands where she would, the numbers are those of her rules. Pictures and the cost of the passes.
//   node tools/vista/medusa/look.mjs --out dir [--query enemy=pack] [--size 1920x1080] [--only gaze,leap]
import {open} from '../gpu/lib.mjs';import {mkdirSync} from 'node:fs';
const A=process.argv.slice(2),o={};for(let i=0;i<A.length;i+=2)o[A[i].replace(/^--/,'')]=A[i+1];const out=o.out||'.';mkdirSync(out,{recursive:true});const only=o.only?.split(',');
const g=await open({page:'gpu-fight.html',query:o.query||'enemy=pack',size:o.size||'1920x1080',tier:o.tier,cut:1500,max:20});let bad=0;
try{const {p}=g;await p.waitForFunction(()=>window.FIGHT?.ready,null,{timeout:40000});
 await p.evaluate(async at=>{const V=VISTA,F=FIGHT;V.hold();const THREE=await import('three'),{surface}=await import('./js/material.js'),{MedusaFX}=await import('./gpu/foes/medusa-fx.js');const X=window.X=V.world.medusaFx=new MedusaFX(V.world,{x:0,z:0});await X.load();F.him.step=()=>{};F.him.shown=()=>false;F.him.solid=()=>false;F.him.targets=()=>[];F.him.body?.root&&(F.him.body.root.visible=false);
  const m=window.lump=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),surface({tint:[.16,.15,.08],rough:.8,snow:0,porous:0,film:0,vary:0}));m.scale.set(1.5,1.1,1.7);m.position.set(0,.9,-2);V.world.solid.add(m);
  window.E=[[-.5,2.0,-.6],[.5,2.0,-.6]];window.hero=(x,z)=>{F.reset([x,z,Math.PI]);F.input.act=null};
  window.go=(n,f)=>{for(let i=0;i<n;i++){f?.(1/60);X.step(1/60);V.frames(1,1/60)}};window.gz=o=>X.gaze({eyes:E,x:0,z:-2,half:.61,near:0,range:11,warn:1,live:0,from:-.5,to:.5,yaw:-.5,...o});hero(.5,5.5);go(30)},0);
 const shot=async(n,js)=>{if(only&&!only.some(k=>n.startsWith(k)))return;const r=await p.evaluate(async js=>{const r=await(new Function('return(async()=>{'+js+'})()'))();await VISTA.g?.d.queue.onSubmittedWorkDone();return r},js);if(r!==undefined)console.log(n,JSON.stringify(r));await p.screenshot({path:`${out}/${n}.png`,timeout:60000});process.emit('director:test-active')};
 await shot('bare','X.clear();go(4)');
 await shot('gaze-1-warn-early','X.clear();let w=0;go(35,d=>{w+=d/1.15;gz({warn:w})})');
 await shot('gaze-2-warn-late','let w=35/69;go(31,d=>{w+=d/1.15;gz({warn:w})})');
 await shot('gaze-3-live','let y=-.5;go(40,d=>{y+=.667*d;gz({live:1,yaw:y})})');
 await shot('gaze-4-live-end','let y=-.055;go(48,d=>{y+=.667*d;gz({live:1,yaw:y})})');
 await shot('gaze-5-after','X.gaze(null);go(35)');
 await shot('gaze-6-clip','X.clear();const clip=Array.from({length:32},(_,i)=>i>10&&i<20?3.5:11);go(40,()=>gz({live:1,yaw:0,clip}))');
 await shot('stone','X.clear();let k=0;go(40,d=>{k+=d*1.4;X.stone({x:F.pos.x,y:F.pos.y,z:F.pos.z,k:Math.min(1,k),left:1})})'.replaceAll('F.','FIGHT.'));
 await shot('leap-1-aim','X.clear();hero(1.2,6.5);let p=0;go(45,d=>{p+=d/1.85;X.leap({x:.6,z:4.5,r:2.6,p,air:false})})');
 await shot('leap-2-air','let p=45/111;go(45,d=>{p+=d/1.85;X.leap({x:.6,z:4.5,r:2.6,p,air:p>.54})})');
 await shot('leap-3-last','let p=90/111;go(19,d=>{p+=d/1.85;X.leap({x:.6,z:4.5,r:2.6,p,air:true})})');
 await shot('leap-4-hit','X.land({x:.6,z:4.5,r:2.6,power:1});X.leap(null);go(7)');
 await shot('leap-5-dust','go(14)');await shot('leap-6-after','go(40)');
 await shot('pause','X.clear();gz({live:1,yaw:0});go(30,()=>gz({live:1,yaw:0}));const a=[X.t,X.owed];FIGHT.paused=true;VISTA.frames(20,1/60);FIGHT.paused=false;return {still:a[0]===X.t,any:X.any}');
 await shot('reset','X.clear();go(3);return {any:X.any}');
 console.log(JSON.stringify(await p.evaluate(async()=>{const g=VISTA.g||VISTA.world.g;g.profile=true;go(50,()=>{gz({live:1,yaw:.1});X.leap({x:.6,z:4.5,r:2.6,p:.8,air:true})});await g.d.queue.onSubmittedWorkDone();await new Promise(r=>setTimeout(r,300));const o={};for(const k in g.ms)if(/medusa|total|glass|flames/.test(k))o[k]=+g.ms[k].toFixed(3);return o})));
 bad=g.said.length}finally{await g.end()}
console.log('said',bad);
