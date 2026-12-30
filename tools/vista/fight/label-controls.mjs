// node tools/vista/fight/label-controls.mjs [--shots]
// Real HUD, labels and hover cards, projected screen positions supplied here.
// No game renderer, persistent browser profile, sound or server.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';
const vista=new URL('../../../game/vista/',import.meta.url);
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--mute-audio','--use-angle=d3d11','--disable-gpu','--disable-webgpu','--disable-webgl']});
try{
 const page=await browser.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await page.route('**/*',route=>{
  const {origin,pathname}=new URL(route.request().url());
  if(origin!=='http://layout.test')return route.abort();
  if(pathname==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><style>body{margin:0;background:#453b36;font:14px/1.5 Georgia,serif}canvas{position:fixed;inset:0;width:100%;height:100%}</style><canvas></canvas>'});
  const file=new URL(pathname.slice(1),vista);
  if(pathname==='/js/fight-arms.js'){
   // Load the actual class without booting the fight or loading 3D modules.
   const src=readFileSync(file,'utf8');
   return route.fulfill({contentType:'text/javascript',body:src.slice(src.indexOf('const cl='),src.indexOf('class Bearing{'))+'\nexport {Wielding}'})
  }
  return route.fulfill({path:fileURLToPath(file)})
 });
 for(const height of [720,1440]){
  const width=height*16/9;
  await page.setViewportSize({width,height});await page.goto('http://layout.test/');
  const result=await page.evaluate(async()=>{
   const [{Hud},{Wielding},{groundLabels},{ItemHover},{RelicCards},{arsenal,TwoHands},{signs},{lying}]=await Promise.all(
    ['fight-hud','fight-arms','relic-drops','item-hover','relic-cards','weapons','serpent-elements','interact'].map(n=>import('/js/'+n+'.js')));
   window.VISTA_PLACE='field';
   const hud=new Hud('The Two-Headed Serpent'),canvas=document.querySelector('canvas');
   const F=window.FIGHT={hud,raw:1/60,reset(){},rig:{mode:'game'},pos:{},him:{shown:()=>true},state:'free',V:{r:{domElement:canvas}}};
   const kit=arsenal(await (await fetch('/js/weapons.json')).json()),H=new TwoHands(kit);
   H.l.thing={id:'torch'};H.r.thing={id:'longsword'};
   const x=innerWidth/2,y=innerHeight,weapon=H.put('dagger',{x:x-52,z:y-18});
   const relic={id:'hanged_hand',uid:1,left:0,at:{x:x+95,z:y-18}};
   let near=false;
   F.pos={get x(){return relic.at.x},y:0,get z(){return relic.at.z}};
   H.near=()=>near?{l:weapon,r:weapon}:{};
   const R={kit:kit.relics,things:[relic],held:{id:'stomp',uid:2,left:0},relic:kit.relics.stomp,part:1,left:0,near:()=>near?relic:null};
   const A={kit,hands:H,skills:{relic:R},on(){}},W=A.wield=Object.assign(Object.create(Wielding.prototype),{F,A,tags:new Map(),
    body(){this.him=[[x,y/2,32]];this.bodyCount=1},at:(a,b,c)=>[a??x,c??y/2-b*40]});
   W.glass();W.write();hud.keys.style.opacity=0;
   signs({hpBar:hud.foe,chill:1});
   const B=A.bears={F,A,R,can:true,cards:new RelicCards(F,A)};
   A.F=F;lying(A);groundLabels(B);A.hover=new ItemHover(F,A);F.skills=A.skills;
   hud.orb.step(0,.96,100);B.cards.mark();
   await document.fonts.load('500 21px Grenze');await document.fonts.ready;
   const rect=e=>{const {left,top,right,bottom}=e.getBoundingClientRect();return[left,top,right,bottom]};
   const hit=(a,b)=>a[0]<b[2]&&a[1]<b[3]&&a[2]>b[0]&&a[3]>b[1];
   const normal=rect(W.box),plates=()=>[W.tags.get(weapon.uid),hud.r.querySelector('[data-relic-uid]')];
   let collisions=0,first,frames=0;
   const check=()=>{
    W.names();frames++;
    const hands=rect(W.box);
    if(hands[3]>y||hands[3]-hands[1]<16||getComputedStyle(W.box).visibility!=='visible')throw Error('controls off screen');
    for(const orb of hud.r.querySelectorAll('#hp,#socket'))if(hit(rect(orb),hands))throw Error('orb covered');
    for(const el of hud.r.querySelectorAll('#relic-drops :is(.plate,.tag,.reach span,.near kbd):not([hidden])')){
     const r=rect(el);if(hit(r,hands)){collisions++;first??={hands,r,text:el.textContent}}
    }
    return plates().map(rect)
   };
   const start=check(),offsets=start.map((r,i)=>[r[0]-[weapon,relic][i].at.x,r[1]-[weapon,relic][i].at.z]);
   for(let z=y;z>=y-220;z--){
    weapon.at.z=relic.at.z=Math.min(z,y-.1);near=z===y-40||z===y;
    const now=check();
    const marks=Array.from(hud.r.querySelectorAll('.drop'),rect);
    for(let i=0;i<2;i++){
     const a=[weapon,relic][i].at;
     if(!marks.some(([px,py])=>px===a.x&&py===z))throw Error('pin moved relative to item');
     if(now[i][0]-a.x!==offsets[i][0]||now[i][1]-z!==offsets[i][1])throw Error('label moved relative to pin')
    }
    if(near&&document.querySelectorAll('#relic-drops :is(.reach,.near) kbd').length!==1)throw Error('missing pickup keys')
   }
   if(String(rect(W.box))!==String(normal))throw Error('hands did not return');
   // Only the E key is above the far end of the right-hand charge bar.
   near=true;relic.at.x=normal[2]-offsets[1][0]+14;relic.at.z=y-.1;
   check();
   if(!hit(rect(plates()[1].firstChild),normal)||hit(rect(plates()[1]),normal))throw Error('expected key-only overlap');
   near=false;relic.at.x=x+95;
   weapon.at.x=x;weapon.at.z=y/2+30;check();
   if(!plates()[0].classList.contains('behind'))throw Error('hero fade');
   weapon.at.x=x-52;weapon.at.z=relic.at.z=y-18;
   const fixed=check(),controls=rect(W.box);
   for(const [i,t] of [weapon,relic].entries()){
    const [l,u,r,d]=fixed[i],point={clientX:(l+r)/2,clientY:(u+d)/2};
    if(document.elementFromPoint(point.clientX,point.clientY)!==canvas)throw Error('blocked click');
    canvas.dispatchEvent(new PointerEvent('pointermove',point));
    for(let n=0;n<18;n++)if(String(check())!==String(fixed)||String(rect(W.box))!==String(controls))throw Error('hover shifted the layout');
    if(A.hover.thing!==t||A.hover.panels.length<2)throw Error('missing comparison for '+t.id)
   }
   A.hover.clear();A.hover.over=false;
   // The belt takes the place of the hands readout and hides it while it is open (ui-inventory.js). The names stay put.
   F.ready=true;window.ARMS=A;await import('/js/ui-inventory.js');
   if(!SHEET.open())throw Error('inventory did not open');W.names();
   if(String(plates().map(rect))!==String(fixed))throw Error('inventory displaced labels');
   if(getComputedStyle(W.box).visibility!=='hidden')throw Error('readout still behind the inventory');
   SHEET.close();check();
   if(String(rect(W.box))!==String(controls))throw Error('readout did not return after inventory');
   weapon.at=relic.at=null;W.names();
   if(plates().some(Boolean)||String(rect(W.box))!==String(normal))throw Error('stowed items still affect HUD');
   weapon.at={x:x-52,z:y-18};relic.at={x:x+95,z:y-18};check();
   W.slot.l.lastChild.style.transform='scaleX(.8)';
   if(W.slot.l.lastChild.getBoundingClientRect().width<100||!W.btn.l.offsetHeight)throw Error('charge or mouse missing');
   window.resizeTest=()=>{
    weapon.at.x=innerWidth/2-140;relic.at.x=innerWidth/2+130;
    weapon.at.z=relic.at.z=innerHeight-.1;W.names();
    return plates().every(p=>!hit(rect(p),rect(W.box)))
   };
   return {frames,collisions,first}
  });
  console.log(width+'x'+height,result);
  if(process.argv.includes('--shots'))await page.screenshot({path:fileURLToPath(new URL('../raw/controls-'+height+'.png',import.meta.url)),animations:'disabled'});
  // A pin's box is just its 2px shoulders. Count the actual painted pixels of
  // the rotated diamond, outline and stem above each control, after clipping.
  const top=await page.locator('#hands').evaluate(e=>e.getBoundingClientRect().top);
  const clip={x:width/2-180,y:height-96,width:360,height:96};
  const pixels=await sharp(await page.screenshot({clip,style:`
   body{background:black!important}body *{visibility:hidden!important}
   #relic-drops .drop,#relic-drops .drop *{visibility:visible!important}
  `})).removeAlpha().raw().toBuffer();
  for(const dx of [-52,95]){
   let last=-1;
   for(let y=0;y<clip.height;y++)for(let x=180+dx-24;x<=180+dx+24;x++){
    if(pixels[(y*clip.width+x)*3]>12)last=y
   }
   const gap=top-clip.y-last-1;
   console.log('marker',dx,'clearance',gap,'px');
   if(last<0||gap<5)errors.push(height+'p marker '+dx+': '+(last<0?'missing':gap+'px gap'))
  }
  if(result.collisions)errors.push(height+'p: '+result.collisions+' overlaps')
  await page.setViewportSize({width:width===1280?2560:1280,height:height===720?1440:720});
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>r())));
  assert(await page.evaluate(()=>resizeTest()),'resize from '+height+'p');
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
