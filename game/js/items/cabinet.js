import * as THREE from 'three';
import { weapons, relics, stacks } from './equipment.js';
import { study } from './designs.js';
import { forge } from './forge.js';
import { metal, weaponMetal } from './metal.js';
import { worn, PIECES } from './worn.js';

const $ = id => document.getElementById(id);

// Lazy, event-driven inspection. No animation loop or extra rendering while playing.
function display(canvas, original, texture, hero) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const camera = new THREE.OrthographicCamera(-1,1,1,-1,.01,10), scene = new THREE.Scene();
  camera.position.z = 4;
  const forged = weaponMetal(true), iron = metal(true,texture);
  const item = new THREE.Mesh(original,iron), pivot = new THREE.Group();
  item.frustumCulled = false; pivot.add(item); scene.add(pivot);
  let angle = 0, start, yaw;
  function draw() {
    pivot.rotation.y = angle;
    renderer.render(scene,camera);
  }
  canvas.onpointerdown = e => {
    canvas.setPointerCapture(e.pointerId); start = e.clientX; yaw = angle;
  };
  canvas.onpointermove = e => {
    if (!canvas.hasPointerCapture(e.pointerId)) return;
    angle = yaw + (e.clientX-start)*.018; draw();
  };
  canvas.onkeydown = e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault(); angle += e.key === 'ArrowLeft' ? -.22 : .22; draw();
  };
  return (key, small = false) => {
    const old = key === 'penitent', relic = !!relics[key], retro = weapons[key]?.origin === 'retro';
    const cloth = worn[key] && hero.parts[hero.pieces[key][0]];
    const g = item.geometry = cloth ? cloth.geometry : old ? original : key==='dusk' ? study(key) : forge(key);
    item.material = cloth ? (cloth.shown ||= metal(true,cloth.userData.a.uniforms.tC.value)) : old ? iron : forged(g);
    canvas.dataset.style = retro ? 'retro' : weapons[key]?.origin === 'ink' ? 'ink' : 'town';
    if (!old) item.material.uniforms.finish.value = retro ? 2 : weapons[key]?.origin === 'ink' ? 1 : 0;
    if (!g.boundingBox) g.computeBoundingBox();
    item.position.copy(g.boundingBox.getCenter(new THREE.Vector3())).multiplyScalar(-2.2);
    const size = g.boundingBox.getSize(new THREE.Vector3()).multiplyScalar(2.2);
    const span = Math.max(size.y,size.x);
    pivot.scale.setScalar((relic ? 1.48 : key==='dusk' ? 1.78 : small ? 2.33 : retro ? 1.86 : 2.12)/span);
    angle = retro ? Math.PI+.28 : -.17;
    pivot.rotation.set(.04,angle,Math.PI-(relic ? 0 : retro ? 1.12 : small ? .785 : .65),'ZXY');
    if (cloth) { pivot.scale.setScalar((small ? 1.75 : 1.6)/span); angle = .35; pivot.rotation.set(.28,angle,0,'XYZ'); }
    const pixels = small ? 160 : Math.min(1536,Math.max(720,canvas.clientWidth*2));
    renderer.setSize(pixels,pixels,false);
    draw();
  };
}

export function cabinet(game, input, resume, save) {
  const box = document.createElement('dialog');
  box.id = 'cabinet'; box.setAttribute('aria-labelledby','arm-title');
  box.innerHTML = `<div class="arm-wrap">
    <header><h2 id="arm-title">The Reliquary</h2><button id="arm-close">Close</button></header>
    <div class="arm-layout">
      <nav aria-label="Equipment"><h3>Worn</h3><div id="arm-worn"></div><h3>Dark fantasy</h3><div id="arm-town"></div>
        <h3>Japanese</h3><div id="arm-ink"></div><h3>Retro</h3><div id="arm-retro"></div>
        <h3>Art Nouveau</h3><div id="arm-nouveau"></div>
        <h3>Cosmic</h3><div id="arm-cosmic"></div>
        <h3>Relics</h3><div id="arm-relics"></div></nav>
      <section class="arm-stage">
        <div class="arm-view">
          <svg viewBox="-200 -200 400 400" aria-hidden="true" fill="none" stroke="currentColor" stroke-width=".7">
            <circle r="184"/><circle r="180"/><circle r="170" stroke-width="6" stroke-dasharray="1 7.9"/><circle r="159"/>
            <circle r="121"/><circle r="117"/><circle r="68"/>
            ${Array.from({length:12},(_,i)=>`<g transform="rotate(${i*30})"><path d="M0 -194L-6 -178L0 -161L6 -178Z M0 -159Q-49 -105 0 -68Q49 -105 0 -159 M0 -116L-32 -68L0 0L32 -68Z"/><circle cy="-133" r="5"/></g>`).join('')}
          </svg>
          <canvas id="arm-art" tabindex="0" aria-label="Turn item with arrow keys or drag"></canvas>
        </div>
        <div class="arm-hint">Drag to turn</div>
      </section>
      <article aria-live="polite">
        <h3 id="arm-kind"></h3><h2 id="arm-name"></h2><p id="arm-lore"></p>
        <ul id="arm-effects"></ul><button id="arm-equip"></button><p id="arm-state"></p>
      </article>
    </div></div>`;
  document.body.append(box);
  const all = {...weapons,...relics,...worn}, buttons = {};
  const original = game.hero.originalBlade, texture = game.hero.original.uniforms.tC.value;
  let show, selected;
  function select(id) {
    const spec = all[id], relic = relics[id], n = relic ? stacks(game.level,id) : 0;
    selected = id;
    box.style.setProperty('--accent',spec.color);
    $('arm-kind').textContent = spec.kind;
    $('arm-name').textContent = spec.name;
    $('arm-lore').textContent = spec.lore;
    const list = $('arm-effects'); list.replaceChildren();
    for (const effect of spec.effects || ['Per stack, '+spec.effect[0].toLowerCase()+spec.effect.slice(1)]) {
      const li = document.createElement('li'); li.textContent = effect; list.append(li);
    }
    for (const [k,b] of Object.entries(buttons)) {
      b.setAttribute('aria-pressed',id === k);
      const count = relics[k] && stacks(game.level,k);
      b.querySelector('small').textContent = relics[k] ? (count ? '×'+count : 'Lv. '+relics[k].level) : game.gear.primary === k || game.gear.worn.has(k) ? '◆' : '';
      b.classList.toggle('locked',count === 0);
      b.setAttribute('aria-label',all[k].name + (game.gear.primary === k ? ', equipped' : game.gear.worn.has(k) ? ', worn' : ''));
    }
    const eq = $('arm-equip'), active = game.gear.primary === id;
    eq.hidden = !!relic;
    eq.disabled = active || !!worn[id] && game.gear.model === 'penitent'; eq.textContent = worn[id] ? (game.gear.worn.has(id) ? 'Take off' : 'Put on') : active ? 'Equipped' : 'Equip weapon';
    $('arm-state').textContent = worn[id] && game.gear.model === 'penitent' ? 'The Penitent wears his own clothes. Choose another character in the menu.' : relic ?
      (n ? 'Active  ·  '+n+' / 3 stacks'+(n < 3 ? '  ·  Next at level '+(spec.level+n*3) : '') : 'Unlocks at level '+spec.level+'  ·  Stacks automatically') :
      spec.combo==='blood' ? (document.body.classList.contains('touch') ? 'Tap Cleave to store drops, then Rupture to reclaim them.' : 'Hold left click to chain cuts. Right-click to reclaim the drops.') :
      spec.combo==='dusk' ? (document.body.classList.contains('touch') ? 'Tap Reap to chain the three swings.' : 'Tap left click for each swing or hold to repeat.') :
      spec.combo ? (document.body.classList.contains('touch') ? 'Tap Fence to chain the three moves.' :
        'Tap left click for each move, or hold to repeat the combo.') :
      spec.shot ? (document.body.classList.contains('touch') ? 'Tap Fire to aim at the nearest target.' :
        spec.shot.pierce ? 'Aim with the mouse. Fire with left click or J. The sight turns gold when a target is in line.' :
        'Aim with the mouse. Left click or J to fire.') : '';
    show(id);
  }
  function build() {
    const canvas = $('arm-art');
    show = display(canvas,original,texture,game.hero);
    for (const [id,spec] of Object.entries(all)) {
      const b = buttons[id] = document.createElement('button');
      b.dataset.item = id; b.title = spec.name; b.onclick = () => { game.snd.book(); select(id); };
      show(id,true);
      const img = document.createElement('img'); img.alt = ''; img.src = canvas.toDataURL();
      const label = document.createElement('span'); label.textContent = spec.name;
      b.append(img,label,document.createElement('small'));
      $('arm-'+(spec.origin || 'relics')).append(b);
    }
  }
  $('arm-equip').onclick = () => {
    if (worn[selected]) game.wear(selected, !game.gear.worn.has(selected)); else { game.equip(selected); game.snd.play('clank',{g:.45}); } save(); select(selected); buttons[selected].focus({preventScroll:true});
  };
  $('arm-close').onclick = () => box.close();
  addEventListener('keydown', e => {
    if (box.open && e.code === 'KeyI' && !e.repeat) { e.stopPropagation(); box.close(); }
  }, true);
  box.onclose = () => { game.paused = false; input.drop(); resume(); game.snd.book(); };
  return () => {
    if (box.open || !input.live || game.paused || game.fallen || game.rite) return;
    if (game.state !== 'free') {
      game.ui.caption({n:'Hands full',d:'Finish your move before changing weapons.'},1.3); return;
    }
    $('panel').hidden = true; $('b-help').setAttribute('aria-expanded',false);
    input.live = false; input.drop(); game.paused = true; game.snd.book(); box.showModal();
    try {
      if (!show) build();
      select(game.gear.primary); buttons[selected].focus({preventScroll:true});
    } catch (error) { box.close(); throw error; }
  };
}
