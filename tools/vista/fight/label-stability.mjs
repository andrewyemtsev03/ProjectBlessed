// node tools/vista/fight/label-stability.mjs
// Trace actual DOM bounds, including frames before a card opens and after it closes.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
process.env.FIGHT_PAGE='gpu-fight.html';
process.env.FIGHT_OUT??=fileURLToPath(new URL('../raw/still/',import.meta.url));
const {open,OUT}=await import('./lib.mjs');
const {p,close,errors}=await open({query:'enemy=serpent',tier:'Low'});
const traces={};
try{
 await p.evaluate(async()=>{
  await document.fonts.ready;
  await PLAY(.55);
  const A=ARMS,F=FIGHT,H=A.hover,W=A.wield;
  const id=t=>t&&(A.hands.things.includes(t)?'w':'r')+t.uid;
  window.record=count=>{
   const frames=[];
   for(let i=0;i<count;i++){
    VISTA.frames(1,1/30);
    const tags={},pins={};
    for(const [t,e] of H.plates()){
     const r=e.getBoundingClientRect();
     tags[id(t)]=[r.x,r.y,r.width,r.height];
     pins[id(t)]=W.at(t.at.x,t.at.y,t.at.z)
    }
    frames.push({tags,pins,mouse:[H.mx,H.my],hero:F.pos.toArray(),camera:F.rig.cam.position.toArray(),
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
 await sweep('spawn');
 await p.evaluate(async()=>{
  const F=FIGHT,A=ARMS,t=A.skills.relic.things.find(t=>t.id==='hanged_hand');
  F.reset([t.at.x+.3,t.at.z+.25,0]);await PLAY(.45);
  if(!A.bears.cards.up||!document.querySelector('#relic-drops .near'))throw Error('Missing approach card or G')
 });
 await sweep('approach');
 // Place two real drops a few centimetres apart in open ground and cross
 // their line of sight in both directions with the movement keys.
 const pair=await p.evaluate(async()=>{
  const F=FIGHT,A=ARMS;
  F.reset([0,32,Math.PI]);await PLAY(.3);
  const pair=A.skills.relic.things.filter(t=>t.at).slice(0,2);
  pair.forEach((t,i)=>{const x=-2+i*.08,z=27;t.at={x,z,y:F.arena.y(x,z)}});
  A.bears.lies();await PLAY(.25);
  return pair.map(t=>'r'+t.uid)
 });
 const walk=traces.walk=await p.evaluate(()=>record(1));
 for(const key of ['KeyD','KeyA']){
  await p.keyboard.down(key);walk.push(...await p.evaluate(()=>record(18)));
  await p.keyboard.up(key);walk.push(...await p.evaluate(()=>record(10)))
 }
 const [a,b]=pair,dy=f=>f.tags[a][1]-f.tags[b][1];
 assert(Math.abs(dy(walk[0]))>=30);
 assert(Math.hypot(...walk[0].hero.map((v,i)=>v-walk[18].hero[i]))>2);
 let worst=0;
 for(const [i,f] of walk.entries()){
  assert(dy(f)*dy(walk[0])>0&&Math.abs(dy(f))>=30,'stack changed at '+i);
  if(i)for(const k of pair)for(const axis of [0,1]){
   const offset=g=>g.tags[k][axis]-g.pins[k][axis];
   worst=Math.max(worst,Math.abs(offset(f)-offset(walk[i-1])))
  }
 }
 console.log('walk',walk.length,'frames, largest frame-to-frame offset change',worst);
 assert(worst<1);
 assert.deepEqual(errors,[])
}finally{
 await close();
 fs.writeFileSync(OUT+'/label-stability.json',JSON.stringify(traces))
}
