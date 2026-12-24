import * as T from 'three';
import { GLTFLoader } from '../lib/GLTFLoader.js';
import { mark } from './seal.js';
import { loadBell, Bellwraith } from './bell.js';
import { loadHound, Hound } from './hound.js';
import { loadCrow, Scythecrow } from './crow.js';
import { loadHand, BottledHand } from './hand.js';

const entries = [
  {id:'bell', name:'Bellwraith', role:'Bell bearer', color:'#f1bc73', town:true,
   desc:'Watch the mallet. When it rises, make room for the toll.',
   view:[1.4,3.55,.45], rig:Bellwraith, load:loadBell, moves:['Idle','Toll']},
  {id:'hound', name:'Coffin Hound', role:'Blind hunter', color:'#e38a69', town:true,
   desc:'Two knocks from inside the coffin signal a leap. Roll clear, then stand still. The hound hunts by sound.',
   view:[.77,2.95,1], rig:Hound, load:loadHound, moves:['Idle','Pounce']},
  {id:'wheel', name:'Broken Wheel', role:'Charger', color:'#ea7755',
   desc:'The captive rolls with the wheel. Step across its path as it commits to the charge.',
   view:[1.42,3.4,1.1], file:'wheel/Broken-Wheel.glb', idle:'Captive'},
  {id:'crow', name:'Scythecrow', role:'Reaper', color:'#e5be68',
   desc:'The scythes cut a wide circle. Slip inside the blades when the stake bites into the road.',
   view:[1.4,4.15,.36], rig:Scythecrow, load:loadCrow, moves:['Idle','Scythe turn']},
  {id:'hand', name:'Bottled Hand', role:'Ambusher', color:'#a9cf4a',
   desc:'Five nails tap while the eye follows you. Move when the pupil shuts. If the leap misses, the nails stick and the bottle tips within reach.',
   view:[1.35,3.6,.5], rig:BottledHand, load:loadHand, moves:['Idle','Eye contact']},
  {id:'snail', name:'Grave Snail', role:'Support', color:'#84d7bb',
   desc:'A moving mausoleum. Watch for the little door to open and circle behind the shell to reach the soft tail.',
   view:[1.0,3.95,.95], file:'grave-snail/Grave-Snail.glb', idle:'Processional_Crawl'},
  {id:'door', name:'The Last Door', role:'Gatekeeper', color:'#dfa572',
   desc:'Each hinge can strike independently. Watch which leaf moves first and clear its arc.',
   view:[1.85,4.85,.26], file:'last-door/Last-Door-Animated.glb', idle:'Idle'}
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

// Keep the game rigs and skinning, replacing the town's multi-target lighting pass.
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
async function rig(e,scene) {
  await e.load();
  const actor = new e.rig(scene,0,0,0,()=>0);
  actor.show(true);
  for (const mesh of actor.veil.on) mesh.visible = false;
  for (const mesh of actor.parts || [actor.mesh || actor.body]) mesh.material.fragmentShader = portrait;
  const silent = {pos:new T.Vector3(0,0,25),snd:{play(){},clank(){},tread(){}}};
  if (e.id === 'hand') return hand(e,scene,actor,silent);
  actor.tolls = [{wind:1.15}];
  actor.ti = actor.slump = 0;
  let time = 0, attack = false;
  function step(dt) {
    time = (time+dt)%2.6;
    actor.t += dt;
    actor.st = time;
    if (e.id === 'bell') {
      actor.state = attack && time < 1.15 ? 'wind' : 'alert';
      actor.animate(dt,actor.state,false,silent);
      actor.swing(dt,silent);
    } else if (e.id === 'hound') {
      const state = !attack ? 'stalk' : time < .55 ? 'crouch' : time < .97 ? 'leap' : 'spent';
      if (state === 'leap' && actor.state !== state) actor.hV = 4;
      actor.st -= state === 'spent' ? .97 : state === 'leap' ? .55 : 0;
      actor.state = state;
      actor.pose(dt,silent,25,0);
    } else {
      const smooth = T.MathUtils.smoothstep;
      actor.mix.open = attack ? smooth(time,0,.55)-smooth(time,1.3,2) : 0;
      actor.spin = attack ? smooth(time,.55,1.25)*2*Math.PI : 0;
      actor.pose(dt);
    }
  }
  for (let i=0;i<12;i++) step(1/60);
  return {scene,step,moves:e.moves,play(i){ time=0; attack=!!i; }};
}
// The hand runs its own fight against nobody: it taps, shuts its eye, leaps on the spot and gets stuck.
function hand(e,scene,actor,silent) {
  const g = Object.assign(silent,{foes:[],breaks:[],told:{},push(){},jolt(){},scatter(){},walkLine:()=>false});
  g.pos.set(1.3,0,2.6);
  let attack = false;
  function idle() { actor.reset(); actor.go('creep'); actor.high=1; }
  function step(dt) {
    actor.cool = actor.restT = 9;
    if (attack && actor.state === 'creep' && actor.st > .8) { actor.tapOut(g); actor.seen=[0,0]; }
    actor.update(dt,g);
  }
  idle();
  for (let i=0;i<40;i++) step(1/60);
  return {scene,step,moves:e.moves,play(i){ attack=!!i; idle(); for (let k=0;k<20;k++) step(1/60); }};
}
async function load(e) {
  const scene = new T.Scene();
  if (e.rig) return rig(e,scene);
  const {scene:model,animations} = await new GLTFLoader().loadAsync(e.file);
  const key = new T.DirectionalLight(0xffe2bc,3.2), rim = new T.DirectionalLight(0xa5cdff,4);
  key.position.set(3,5,4);
  rim.position.set(-3,3,-4);
  scene.add(model,key,rim,new T.HemisphereLight(0xfff5e9,0xc8b6ad,1.65));
  const mixer = new T.AnimationMixer(model);
  const clips = animations.sort((a,b)=>Number(b.name===e.idle)-Number(a.name===e.idle));
  return {scene,track:model.getObjectByName('Track'),moves:clips.map(c=>c.name.replaceAll('_',' ')),
    play(i){ mixer.stopAllAction(); mixer.clipAction(clips[i]).reset().play(); },
    step(dt){ mixer.update(dt); }};
}

const camera = new T.OrthographicCamera(-1,1,1,-1,.01,60), target = new T.Vector3();
let renderer, active, entry, yaw, pitch, zoom, playing, frame, last, dirty;
function reset() { dirty=true; yaw=entry.view[2]; pitch=.16; zoom=1; }
function draw(now) {
  frame = requestAnimationFrame(draw);
  const dt = Math.min(.05,(now-last)/1000);
  last = now;
  if (!playing && !dirty) return;
  dirty=false;
  if (playing) active.step(dt);
  target.set(0,0,0);
  active.track?.getWorldPosition(target);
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
