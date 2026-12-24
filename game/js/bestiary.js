import * as T from 'three';
import { mark } from './seal.js';
import { loadBell, Bellwraith } from './bell.js';
import { U } from './style.js';
import { studio } from './finish.js';
import { loadCrow, Scythecrow } from './crow.js';
import { loadWheel, BrokenWheel } from './broken-wheel.js';
import { loadHand, BottledHand } from './hand.js';
import { loadDoor, LastDoor } from './door.js';
import { loadSnail, GraveSnail } from './snail.js';

// Every monster here is the one you fight: same body, same paint, same moves
const entries = [
  {id:'bell', name:'Bellwraith', role:'Bell bearer', color:'#f1bc73', town:true,
   desc:'Watch the mallet. When it rises, make room for the toll.',
   view:[1.4,3.55,.45], rig:Bellwraith, load:loadBell, moves:['Idle','Toll']},
  {id:'crow', name:'Scythecrow', role:'Reaper', color:'#e5be68',
   desc:'Only the ends of his arms cut. Slip in under the hat when the stake bites into the road. While he stands still, the crows believe him.',
   view:[1.5,4.1,.36,.42], rig:Scythecrow, load:loadCrow, moves:['Idle','Scythe turn']},
  {id:'wheel', name:'Broken Wheel', role:'Charger', color:'#ea7755',
   desc:'He cannot stop and he always turns to you. Roll through him when he charges. His own weight throws him down.',
   view:[1.42,3.5,.9], rig:BrokenWheel, load:loadWheel, moves:['Captive','Last revolution']},
  {id:'hand', name:'Bottled Hand', role:'Ambusher', color:'#a9cf4a',
   desc:'Five nails tap while the eye follows you. Move when the pupil shuts. If the leap misses, the nails stick and the bottle tips within reach.',
   view:[1.35,3.6,.5], rig:BottledHand, load:loadHand, moves:['Idle','Eye contact']},
  {id:'door', name:'The Last Door', role:'Gatekeeper', color:'#dfa572',
   desc:'He has spent his life holding himself shut. Each leaf can strike alone. When he opens, he is soft.',
   view:[1.95,5.0,.26], rig:LastDoor, load:loadDoor, moves:['Idle','Admit one','Hinge kick','Last light']},
  {id:'snail', name:'Grave Snail', role:'Support', color:'#a88be0',
   desc:'A moving mausoleum. Watch for the little door to open and circle behind the shell to reach the soft tail.',
   view:[1.05,3.9,.75], rig:GraveSnail, load:loadSnail, moves:['Processional Crawl','Little Funeral','Door Interrupted','Stone Retreat','Tail Broken Guard']}
];
const $ = id => document.getElementById(id);
const availability = e => e.town ? 'In town' : 'Preview';
const box = $('detail'), canvas = $('large');
$('space').insertAdjacentHTML('afterbegin',mark);

function list() {
  const query = $('search').value.trim().toLowerCase(), filter = $('filter').value;
  const matches = entries.filter(e => (!filter || filter === availability(e)) &&
    (e.name+' '+e.role).toLowerCase().includes(query));
  $('count').textContent = matches.length+' / '+entries.length+' monsters';
  $('empty').hidden = !!matches.length;
  $('racks').replaceChildren(...matches.map(e => {
    const card = document.createElement('button');
    card.className = 'card';
    card.dataset.id = e.id;
    card.style.setProperty('--c',e.color);
    card.innerHTML = '<span class="meta">Dark Fantasy<b>'+availability(e)+'</b></span>'+
      '<span class="art">'+mark+'<img alt="" src="portraits/'+e.id+'.webp"></span>'+
      '<span class="name">'+e.name+'</span><span class="type">'+e.role+'</span>';
    card.onclick = () => inspect(e);
    return card;
  }));
}
$('search').oninput = $('filter').onchange = list;
$('clear').onclick = () => { $('search').value = $('filter').value = ''; list(); };
window.frameElement?.closest('dialog')?.addEventListener('close', () => {
  if (box.open) box.close();
  $('clear').click();
  scrollTo(0,0);
});
list();

// The Bellwraith is lit by the town. Here he gets a plain light of his own.
const portrait = `
in vec3 vN;
in vec2 vU;
uniform sampler2D tC;
out vec4 col;
void main(){
  vec3 n=normalize(mat3(viewMatrix)*vN);
  float key=max(dot(n,normalize(vec3(-.6,.8,.65))),0.);
  float rim=pow(1.-abs(n.z),3.);
  col=vec4(texture(tC,vU).rgb*(.72+.76*key)+vec3(.26,.21,.14)*rim,1.);
}`;
// A world with nobody in it, for the others to live in
function nobody() {
  const quiet = new Proxy({},{get:()=>()=>{}});
  return {pos:new T.Vector3(1.3,0,25),vel:[0,0],kb:[0,0],foes:[],breaks:[],cols:[],state:'free',st:0,hp:1,maxHp:1,safe:9,raw:1/60,
    told:{wheel:1,crow:1,hand:1,door:1},G:{x:-400,z:-400,w:1600,b:new Uint8Array(2560000)},P:{v:()=>0,k:{}},ui:quiet,snd:quiet,
    push(){},jolt(){},scatter(){},wound(){},slain(){},knell(){},met(){},noise(){},walkLine:()=>true,findPath:()=>null};
}
const smooth = T.MathUtils.smoothstep;
const acts = {
  bell(actor,g) {
    let time=0, attack=false;
    for (const mesh of actor.parts || [actor.mesh || actor.body]) mesh.material.fragmentShader = portrait;
    actor.tolls=[{wind:1.15}];
    actor.ti=actor.slump=0;
    return {play(i){time=0;attack=!!i;},step(dt){
      time=(time+dt)%2.6; actor.t+=dt; actor.st=time;
      actor.state=attack && time<1.15 ? 'wind' : 'alert';
      actor.animate(dt,actor.state,false,g);
      actor.swing(dt,g);
    }};
  },
  crow(actor,g) {
    let time=0, attack=false;
    return {play(i){time=0;attack=!!i;actor.state='stand';},step(dt){
      time=(time+dt)%2.6; actor.t+=dt; actor.st=time;
      const open=attack ? smooth(time,0,.55)-smooth(time,1.3,2) : 0, turn=attack ? smooth(time,.55,1.25) : 0;
      actor.mix.open=open;
      actor.spinV=attack && time>.55 && time<1.25 ? 9 : 0;
      actor.spin=turn*2*Math.PI;
      actor.flare+=((attack ? .3+.65*open : .3)-actor.flare)*Math.min(1,dt*8);
      actor.u.uHot.value=open;
      actor.stare(dt,.95+open*.6);
      actor.pose(dt);
    }};
  },
  wheel(actor,g) {
    let roll=false;
    return {play(i){roll=!!i;actor.reset();actor.show(true,true);actor.veil.on.forEach(m=>m.visible=false);if(roll){actor.wake(g);actor.cool=.9;}},step(dt){
      if (roll) { const a=actor.face+.12; g.pos.set(actor.cx+Math.sin(a)*9,0,actor.cz+Math.cos(a)*9); }
      else g.pos.set(actor.x,0,actor.z+90);
      actor.update(dt,g);
    }};
  },
  hand(actor,g) {
    let attack=false;
    const idle=()=>{actor.reset();actor.go('creep');actor.high=1;actor.veil.on.forEach(m=>m.visible=false);};
    g.walkLine=()=>false;
    g.pos.set(1.3,0,2.6);
    const step=dt=>{
      actor.cool=actor.restT=9;
      if (attack && actor.state==='creep' && actor.st>.8) { actor.tapOut(g); actor.seen=[0,0]; }
      actor.update(dt,g);
    };
    return {step,play(i){attack=!!i;idle();for(let k=0;k<30;k++)step(1/60);}};
  },
  door(actor,g) {
    let act=null;
    const names=[null,'pull','kickW','beam'];
    return {play(i){act=names[i];actor.reset();actor.go('stalk');actor.veil.on.forEach(m=>m.visible=false);},step(dt){
      g.pos.set(actor.x,0,actor.z+3.2);
      [actor.x,actor.z,actor.face]=actor.home;
      if (actor.state==='stalk') { actor.cool=actor.wait=9; if (act && actor.st>1.1) actor.go(act); else if (actor.st>8) actor.st=1; }
      actor.update(dt,g);
      if (!act && actor.state!=='stalk') actor.go('stalk');
    }};
  },
  snail(actor) {
    return {play(i){actor.play(actor.clips[i].name);},step(dt){actor.update(dt);}};
  }
};
async function load(e) {
  const scene=new T.Scene(), g=nobody();
  await e.load();
  const actor=new e.rig(scene,0,0,0,()=>0);
  g.foes.push(actor);
  actor.show(true);
  for (const mesh of actor.veil?.on || []) mesh.visible=false;
  const act=acts[e.id](actor,g);
  act.play(0);
  for (let i=0;i<20;i++) act.step(1/60);
  return {scene,actor,moves:e.moves,play:i=>act.play(i),step(dt){U.uT.value+=dt;act.step(dt);}};
}

const camera = new T.OrthographicCamera(-1,1,1,-1,.01,60), target = new T.Vector3();
let renderer, active, entry, yaw, pitch, zoom, playing, frame, last, dirty;
function reset() { dirty=true; yaw=entry.view[2]; pitch=entry.view[3] ?? .16; zoom=1; }
function draw(now) {
  frame = requestAnimationFrame(draw);
  const dt = Math.min(.05,(now-last)/1000);
  last = now;
  if (!playing && !dirty) return;
  dirty=false;
  if (playing) active.step(dt);
  target.set(0,0,0);
  target.set(active.actor.x,0,active.actor.z);
  target.y += entry.view[0];
  camera.position.setFromSphericalCoords(15,Math.PI/2-pitch,yaw).add(target);
  camera.lookAt(target);
  camera.zoom = 2*zoom/entry.view[1];
  camera.updateProjectionMatrix();
  renderer.render(active.scene,camera);
}
function playback(on) { playing=on; $('play').textContent=on?'Pause':'Play'; }
async function inspect(e) {
  entry=e;
  reset();
  box.style.setProperty('--c',e.color);
  $('origin').textContent=e.role+' · '+availability(e);
  $('name').textContent=e.name;
  $('desc').textContent=e.desc;
  $('motion').replaceChildren();
  $('motion').disabled=$('play').disabled=canvas.hidden=true;
  canvas.style.visibility='hidden';
  $('status').textContent='Loading model…';
  box.showModal();
  try {
    if (!renderer) {
      renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:true});
      renderer.setSize(900,900,false);
      studio(renderer);
    }
    const model = await (e.pending ??= load(e));
    if (entry!==e || active) return;
    active=model;
    active.moves.forEach((name,i)=>$('motion').add(new Option(name,i)));
    active.play(0);
    playback(true);
    last=performance.now();
    draw(last);
    $('status').textContent='';
    $('motion').disabled=$('play').disabled=canvas.hidden=false;
    canvas.style.visibility='';
  } catch(err) {
    cancelAnimationFrame(frame);
    e.pending=null;
    if (entry===e) $('status').textContent='Model unavailable. Reopen to retry.';
    console.error(err);
  }
}
box.onclose=()=>{ cancelAnimationFrame(frame); active=entry=null; };
$('motion').onchange=()=>{ active.play(+$('motion').value); playback(true); };
$('play').onclick=()=>playback(!playing);
$('reset').onclick=reset;
function scale(k){ dirty=true; zoom=T.MathUtils.clamp(zoom*k,.45,3); }
$('plus').onclick=()=>scale(1.2);
$('minus').onclick=()=>scale(1/1.2);
canvas.onwheel=e=>{ e.preventDefault(); scale(Math.exp(-.001*e.deltaY)); };
canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId);
canvas.onpointermove=e=>{
  if (!canvas.hasPointerCapture(e.pointerId)) return;
  dirty=true;
  yaw-=e.movementX*.012;
  pitch=T.MathUtils.clamp(pitch+e.movementY*.012,-1.35,1.35);
};
