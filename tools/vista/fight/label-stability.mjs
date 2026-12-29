// node tools/vista/fight/label-stability.mjs
// Trace actual DOM bounds, including frames before a card opens and after it closes.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
const legacy=process.argv.includes('--legacy'),film=process.argv.includes('--film');
process.env.FIGHT_PAGE=legacy?'fight.html':'gpu-fight.html';
process.env.FIGHT_OUT??=fileURLToPath(new URL('../raw/still/',import.meta.url));
const {open,OUT}=await import('./lib.mjs');
const {p,close,errors}=await open({query:legacy?'enemy=bell':'enemy=serpent',tier:film?'Medium':'Low'});
const pictures=[];
const traces={};
try{
 await p.evaluate(async()=>{
  await document.fonts.ready;
  await PLAY(.55);
  const A=ARMS,F=FIGHT,H=A.hover,W=A.wield;
  const id=t=>t&&(A.hands.things.includes(t)?'w':'r')+t.uid;
  window.record=(count,dt=1/30)=>{
   const frames=[];
   for(let i=0;i<count;i++){
    VISTA.frames(1,dt);
    const tags={},pins={},order={},faded=[];
    if([...document.querySelectorAll('#relic-drops [hidden]')].some(e=>e.getClientRects().length))throw Error('Stale plate outside the camera');
    for(const t of [...A.hands.things,...A.skills.relic.things]){
     if(!t.at)continue;
     const v=F.pos.clone().copy(t.at).project(F.rig.cam),x=(1+v.x)*innerWidth/2,y=(1-v.y)*innerHeight/2;
     const k=id(t),e=k[0]==='w'?W.tags.get(t.uid):document.querySelector('[data-relic-uid="'+t.uid+'"]');
     const visible=v.z<1&&x>=0&&y>=0&&x<innerWidth&&y<innerHeight;
     if(visible!==!!e?.on)throw Error('Visibility '+k+' '+[x,y,visible,e?.on]);
     if(!visible)continue;
     const r=e.getBoundingClientRect();
     tags[k]=[r.x,r.y,r.width,r.height];pins[k]=[x,y];
     order[k]=[[...e.parentNode.children].indexOf(e),getComputedStyle(e).zIndex];
     if(e.classList.contains('behind'))faded.push(k)
    }
    frames.push({tags,pins,order,faded,state:F.state,sprint:F.sprints,foe:F.him.s?.state,
     pitch:F.rig.cam.rotation.x,distance:F.pos.distanceTo(F.rig.cam.position),mouse:[H.mx,H.my],hero:F.pos.toArray(),camera:F.rig.cam.position.toArray(),
     hover:H.box.classList.contains('on')?id(H.thing):null})
   }
   return frames
  }
 });
 async function sweep(name){
  const frames=traces[name]=await p.evaluate(()=>record(1)),base=frames[0];
  const move=async(x,y,n)=>{
   await p.mouse.move(x,y);
   frames.push(...await p.evaluate(n=>record(n),n))
  };
  const {width,height}=p.viewportSize();
  for(let j=0;j<=6;j++)for(let i=0;i<=10;i++)await move(1+(width-2)*(j%2?10-i:i)/10,1+(height-2)*j/6,1);
  assert(Object.keys(base.tags).length>=6);
  for(const [id,[x,y,w,h]] of Object.entries(base.tags)){
   await move(x+w/2,y+h/2,10);
   assert.equal(frames.at(-1).hover,id);
   for(const edge of [x+.5,x+w-.5]){
    await move(edge,y+h/2,12);
    assert(frames.slice(-12).every(f=>f.hover===id),'edge flicker '+id)
   }
  }
  await p.screenshot({path:OUT+'/'+name+'.jpg',quality:92});
  await move(2,2,14);
  assert.equal(frames.at(-1).hover,null);
  for(const [i,f] of frames.entries()){
   assert.deepEqual(f.hero,base.hero);
   assert.deepEqual(f.camera,base.camera);
   assert.deepEqual(f.tags,base.tags,name+' frame '+i)
  }
  console.log(name,Object.keys(base.tags).length,'labels,',frames.length,'frames, 0 px change')
 }
 if(!legacy){
 await sweep('spawn');
 await p.evaluate(async()=>{
  const F=FIGHT,A=ARMS,t=A.skills.relic.things.find(t=>t.id==='hanged_hand');
  F.reset([t.at.x+.3,t.at.z+.25,0]);await PLAY(.45);
  if(!A.bears.cards.up||!document.querySelector('#relic-drops .near'))throw Error('Missing approach card or G')
 });
 await sweep('approach');
 }
 await p.evaluate(async()=>{FIGHT.reset(FIGHT.spots.again);await PLAY(.4)});
 const walk=traces.walk=await p.evaluate(()=>record(1));
 // Real movement keys around the start, through the drops, then across the wake radius.
 const route=legacy?[['D',24],['A',48],['D',24]]:[
  ['D',32],['S',32],['A',64],['W',56],['D',48],['S',43],['A',18],
  ['D',32,'sprint'],['A',64,'sprint'],['D',32,'sprint'],['W',32,'roll'],['S',40],
  ['W',108],['S',100],['A',35],['D',35],['A',65],['D',65],['W',65],['S',65],['A',45],['D',90],['A',45],['W',55],['S',55]
 ];
 for(const [key,count,action] of route){
  if(action==='sprint')await p.keyboard.down('ShiftLeft');
  await p.keyboard.down('Key'+key);
  if(action==='roll')await p.keyboard.press('Space');
  for(let i=0;i<count;){
   const capture=film&&pictures.length<300,n=Math.min(count-i,capture?2:30);
   walk.push(...await p.evaluate(n=>record(n,1/60),n));i+=n;
   if(capture){
    pictures.push(await p.screenshot({type:'jpeg',quality:92}));
    if(pictures.length%10===0)process.emit('director:test-active')
   }
  }
  await p.keyboard.up('Key'+key);
  if(action==='sprint')await p.keyboard.up('ShiftLeft')
 }
 // The wake changes pitch. Exercise distance independently with the player's wheel.
 if(!legacy){
  await p.mouse.move(600,460);await p.mouse.wheel(0,260);
  walk.push(...await p.evaluate(()=>record(60,1/60)))
 }
 const seen=new Map();
 for(const [i,f] of walk.entries())for(const [k,[x,y,w,h]] of Object.entries(f.tags)){
  const [a,b]=f.pins[k],slot=[x-Math.round(a),y-Math.round(b),w,h,...f.order[k]];
  assert(Number.isInteger(x)&&Number.isInteger(y));
  if(!seen.has(k))seen.set(k,{slot,dx:[],dy:[]});
  const o=seen.get(k);
  assert.deepEqual(slot,o.slot,k+' changed its offset, bounds or order at '+i);
  o.dx.push(x-a);o.dy.push(y-b)
 }
 const span=a=>Math.max(...a)-Math.min(...a);
 const drift=Math.max(...[...seen.values()].flatMap(o=>[span(o.dx),span(o.dy)]));
 const count=fn=>walk.filter(fn).length;
 console.log({frames:walk.length,drops:seen.size,drift,fade:count(f=>f.faded.length),
  sprint:count(f=>f.sprint),roll:count(f=>f.state==='dodge'),wake:count(f=>f.foe==='wake'),
  tilt:span(walk.map(f=>f.pitch)),distanceRange:span(walk.map(f=>f.distance)),all:count(f=>Object.keys(f.tags).length===seen.size)});
 assert(drift<=1&&seen.size>=3&&span(walk.map(f=>f.hero[0]))>1);
 if(!legacy){
  assert(seen.size===8&&count(f=>Object.keys(f.tags).length===8)>=600&&count(f=>f.faded.length)>0);
  assert(count(f=>f.sprint)>30&&count(f=>f.state==='dodge')>5);
  assert(count(f=>f.foe==='wake')>30&&span(walk.filter(f=>f.foe==='wake').map(f=>f.pitch))>.12&&span(walk.map(f=>f.distance))>1);
 }
 // Exercise the ground side of a bag transfer without depending on the inventory UI.
 const transfers=await p.evaluate(async()=>{
  const F=FIGHT,A=ARMS;
  F.reset(F.spots.again);await PLAY(.4);
  const visible=A.hover.plates().map(([t])=>t);
  const targets=[A.hands,A.skills.relic].map(g=>visible.find(t=>g.things.includes(t)));
  const out=[];
  for(const t of targets){
   const old=t.at,plate=A.hover.plates().find(v=>v[0]===t)?.[1];
   t.at=null;A.tell('bag',{thing:t});VISTA.frames(1);
   const gone=plate&&!plate.isConnected&&!A.hover.plates().some(v=>v[0]===t);
   t.at={...old};VISTA.frames(1);
   out.push(!!gone&&A.hover.plates().filter(v=>v[0]===t).length===1)
  }
  return out
 });
 assert.deepEqual(transfers,[true,true]);
 assert.deepEqual(errors,[])
}finally{
 await close();
 fs.writeFileSync(OUT+(legacy?'/legacy':'/label-stability')+'.json',JSON.stringify(traces));
 if(pictures.length)fs.writeFileSync(OUT+'/walk.mjpeg',Buffer.concat(pictures))
}
