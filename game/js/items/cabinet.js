import { fitting } from './fitting.js';
import * as THREE from 'three';
import { weapons, relics, stacks } from './equipment.js';
import { study } from './designs.js';
import { forge } from './forge.js';
import { metal } from './metal.js';

const $ = id => document.getElementById(id);

// Lazy, event-driven inspection. No animation loop or extra rendering while playing.
function display(canvas, original, texture) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const camera = new THREE.OrthographicCamera(-1,1,1,-1,.01,10), scene = new THREE.Scene();
  camera.position.z = 4;
  const forged = metal(true), iron = metal(true,texture);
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
    const g = item.geometry = old ? original : key==='dusk' ? study(key) : forge(key);
    item.material = old ? iron : forged;
    canvas.dataset.style = retro ? 'retro' : weapons[key]?.origin === 'ink' ? 'ink' : 'town';
    forged.uniforms.finish.value = retro ? 2 : weapons[key]?.origin === 'ink' ? 1 : 0;
    if (!g.boundingBox) g.computeBoundingBox();
    item.position.copy(g.boundingBox.getCenter(new THREE.Vector3())).multiplyScalar(-2.2);
    const size = g.boundingBox.getSize(new THREE.Vector3()).multiplyScalar(2.2);
    const span = Math.max(size.y,size.x);
    pivot.scale.setScalar((relic ? 1.48 : key==='dusk' ? 1.78 : small ? 2.33 : retro ? 1.86 : 2.12)/span);
    angle = retro ? Math.PI+.28 : -.17;
    pivot.rotation.set(.04,angle,Math.PI-(relic ? 0 : retro ? 1.12 : small ? .785 : .65),'ZXY');
    const pixels = small ? 160 : Math.min(1536,Math.max(720,canvas.clientWidth*2));
    renderer.setSize(pixels,pixels,false);
    draw();
  };
}

export function cabinet(game, input, resume, save) {
  const box = document.createElement('dialog');
  box.id = 'cabinet'; box.setAttribute('aria-labelledby','arm-title');

  box.innerHTML = `
    <header><h2 id="arm-title">Inventory</h2><span id="arm-level"></span>
      <button id="arm-close" aria-label="Close inventory">Esc &nbsp; ×</button></header>
    <div class="arm-layout">
      <section class="arm-stage">
        <div id="arm-orbit"></div>
        <canvas id="arm-hero" tabindex="0" aria-label="Rotate character with arrow keys or drag"></canvas>
        <canvas id="arm-art" hidden tabindex="0" aria-label="Rotate item with arrow keys or drag"></canvas>
        <div class="arm-switch">
          <button id="arm-fit">Character</button><button id="arm-inspect">Inspect item</button>
        </div>
        <div class="arm-tip">↔ &nbsp; Drag to rotate</div>
      </section>
      <section class="arm-bag">
        <div class="arm-label">Equipped</div>
        <div id="arm-worn"><button id="arm-current"></button><div id="arm-relics"></div></div>
        <div class="arm-label">Weapons <span id="arm-count"></span></div>
        <nav id="arm-grid" aria-label="Weapons"></nav>
        <article aria-live="polite">
          <h3 id="arm-kind"></h3><h2 id="arm-name"></h2>
          <ul id="arm-effects"></ul><p id="arm-lore"></p>
          <button id="arm-equip"></button><p id="arm-state"></p>
        </article>
      </section>
    </div>`;
  document.body.append(box);
  const all = {...weapons,...relics}, buttons = {};
  const original = game.hero.originalBlade, texture = game.hero.original.uniforms.tC.value;
  let show, selected, dress, inspect=false;
  function view(item) {
    inspect=item;
    $('arm-hero').hidden=item;
    $('arm-art').hidden=!item;
    $('arm-inspect').setAttribute('aria-pressed',item);
    $('arm-fit').setAttribute('aria-pressed',!item);
    if(item) show(selected);
    else dress(selected);
  }
  $('arm-inspect').onclick=()=>view(true);
  $('arm-fit').onclick=()=>view(false);
  $('arm-current').onclick=()=>{inspect=false;select(game.gear.primary);};
  function select(id) {
    const spec = all[id], relic = relics[id], n = relic ? stacks(game.level,id) : 0;
    const previous=selected; selected = id;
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
      b.querySelector('small').textContent = relics[k] ? (count ? '×'+count : 'Lv. '+relics[k].level) : game.gear.primary === k ? '◆' : '';
      b.classList.toggle('locked',count === 0);
      b.setAttribute('aria-label',all[k].name + (game.gear.primary === k ? ', equipped' : ''));
    }
    const eq = $('arm-equip'), active = game.gear.primary === id;
    eq.hidden = !!relic;
    eq.disabled = active; eq.textContent = active ? 'Equipped' : 'Equip weapon';
    $('arm-state').textContent = relic ?
      (n ? 'Active  ·  '+n+' / 3 stacks'+(n < 3 ? '  ·  Next at level '+(spec.level+n*3) : '') : 'Unlocks at level '+spec.level+'  ·  Stacks automatically') :
      spec.combo==='blood' ? (document.body.classList.contains('touch') ? 'Tap Cleave to store drops, then Rupture to reclaim them.' : 'Hold left click to chain cuts. Right-click to reclaim the drops.') :
      spec.combo==='dusk' ? (document.body.classList.contains('touch') ? 'Tap Reap to chain the three swings.' : 'Tap left click for each swing or hold to repeat.') :
      spec.combo ? (document.body.classList.contains('touch') ? 'Tap Fence to chain the three moves.' :
        'Tap left click for each move, or hold to repeat the combo.') :
      spec.shot ? (document.body.classList.contains('touch') ? 'Tap Fire to aim at the nearest target.' :
        spec.shot.pierce ? 'Aim with the mouse. Fire with left click or J. The sight turns gold when a target is in line.' :
        'Aim with the mouse. Left click or J to fire.') : '';
    const worn = game.gear.primary;
    $('arm-current').replaceChildren(buttons[worn].firstChild.cloneNode(),weapons[worn].name);
    $('arm-level').textContent='Level '+game.level;
    $('arm-fit').disabled=!!relic;
    view(!!relic || (inspect && !relics[previous]));
  }
  function build() {
    const canvas = $('arm-art');
    dress = fitting($('arm-hero'));
    $('arm-count').textContent=Object.keys(weapons).length;
    show = display(canvas,original,texture);
    for (const [id,spec] of Object.entries(all)) {
      const b = buttons[id] = document.createElement('button');
      b.dataset.item = id; b.title = spec.name; b.onclick = () => { game.snd.book(); select(id); };
      show(id,true);
      const img = document.createElement('img'); img.alt = ''; img.src = canvas.toDataURL();
      const label = document.createElement('span'); label.textContent = spec.name;
      b.append(img,label,document.createElement('small'));
      $(relics[id]?'arm-relics':'arm-grid').append(b);
    }
  }
  $('arm-equip').onclick = () => {
    game.equip(selected); game.snd.play('clank',{g:.45}); save(); select(selected); buttons[selected].focus({preventScroll:true});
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
      inspect=false; select(game.gear.primary); buttons[selected].focus({preventScroll:true});
    } catch (error) { box.close(); throw error; }
  };
}
