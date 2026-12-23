// main.js: boots the world, runs the frame, moves the camera.
import * as THREE from 'three';
import { U, PAL, worldMaterial, mirrored, depthMat, shadowTarget, skyMaterial, fxMaterial, rainMaterial } from './style.js';
import { loadSurfaces } from './textures.js';
import { buildTown, bakeLight, heightAt } from './town.js';
import { loadSculpts } from './parts.js';
import { Ink } from './post.js';
import { Game } from './game.js';
import { Input } from './input.js';
import { Sound } from './audio.js';
import { UI } from './ui.js';

const $ = i => document.getElementById(i), canvas = $('c'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, TEST = window.__test;
const say = t => { $('go').textContent = t; }, rest = () => new Promise(r => setTimeout(r));
const YAW = Math.PI / 4, lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const TITLE = { p: [6.2, 1.7, -.6], t: [8.2, 4.9, -16], fov: 57 };
if (window.__test) window.TITLE = TITLE;

async function boot(saved) {
  let r; try { r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false }); } catch { $('oops').hidden = false; return; }
  r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; r.setPixelRatio(1); r.info.autoReset = false;
  [U.uTex.value, U.uNrm.value] = await loadSurfaces(p => say(`Loading ${Math.round(p * 70)}%`), matchMedia('(pointer:coarse)').matches ? 512 : 1024); await loadSculpts(); say('Building 75%'); await rest();
  const { T, solid, ground, church, holy, stage } = buildTown(); say('Lighting 85%'); await rest();
  const lm = bakeLight(T); U.uLM.value = lm.tex; U.uLMo.value.set(...lm.o); await rest();

  const scene = new THREE.Scene(), mat = worldMaterial(), town = new THREE.Mesh(solid, mat), floor = new THREE.Mesh(ground, worldMaterial()); scene.add(town, floor); const far = new THREE.Mesh(church, mat), near = new THREE.Mesh(stage.geo, mat); scene.add(far, near); near.visible = false;
  const cam = new THREE.PerspectiveCamera(20, 1, 1, 260), sky = new THREE.Mesh(new THREE.SphereGeometry(210, 32, 20), skyMaterial()); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky); backdrop(scene);
  // billboards: glows, flames, smoke
  const quad = new THREE.PlaneGeometry(2, 2), fxm = fxMaterial(), flames = list => { const g = new THREE.InstancedBufferGeometry(); g.index = quad.index; g.setAttribute('position', quad.attributes.position); const o = [...list].sort((a, b) => (a[4] === 0 ? 1 : 0) - (b[4] === 0 ? 1 : 0)), A = new Float32Array(o.length * 4), K = new Float32Array(o.length * 4); o.forEach((f, i) => { A.set(f.slice(0, 4), i * 4); K.set(f.slice(4, 8), i * 4); }); g.setAttribute('aP', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('aK', new THREE.InstancedBufferAttribute(K, 4)); g.instanceCount = o.length; const m = new THREE.Mesh(g, fxm); m.frustumCulled = false; m.renderOrder = 5; scene.add(m); return m; };
  const SPIRE = [-13, 1, -44], fx = flames(T.fx), fxChurch = flames(holy), fxFar = flames([...stage.fx, ...holy.map(f => [f[0] + SPIRE[0], f[1] + SPIRE[1], f[2] + SPIRE[2], ...f.slice(3)])]);
  const staging = on => { near.visible = fxFar.visible = on; fxChurch.visible = !on; far.position.set(...(on ? SPIRE : [0, 0, 0])); far.updateMatrixWorld(); };
  // rain
  const RN = 3400, rg = new THREE.InstancedBufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); rg.setIndex([0, 1, 2, 0, 2, 3]); const RA = new Float32Array(RN * 4).map(() => Math.random()); rg.setAttribute('aR', new THREE.InstancedBufferAttribute(RA, 4)); rg.instanceCount = RN; const rm = rainMaterial(); rm.side = THREE.DoubleSide; const rain = new THREE.Mesh(rg, rm); rain.frustumCulled = false; rain.renderOrder = 6; scene.add(rain);
  const splash = new Splashes(scene);

  // moon shadows: one large map for the town, drawn once, and a small one that follows the hero
  const moonCam = h => { const c = new THREE.OrthographicCamera(-h, h, h, -h, 1, 260); c.up.set(0, 1, 0); return c; }, sBig = shadowTarget(Math.min(4096, r.capabilities.maxTextureSize)), sDyn = shadowTarget(1024), cBig = moonCam(66), cDyn = moonCam(13);
  const aimMoon = (c, x, y, z) => { c.position.set(x, y, z).addScaledVector(U.uMoon.value, 130); c.lookAt(x, y, z); c.updateMatrixWorld(true); }; const shot = (c, rt, M, u) => { scene.overrideMaterial = depthMat; r.setRenderTarget(rt); r.clear(true, true); r.render(scene, c); scene.overrideMaterial = null; M.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); u.value = rt.depthTexture; };
  for (const o of [sky, fx, fxChurch, fxFar, rain, splash.m, floor]) o.userData.v = 1; const only = (a, f) => { const w = a.map(o => o.visible); a.forEach(o => o.visible = false); f(); a.forEach((o, i) => o.visible = w[i]); };
  aimMoon(cBig, 0, 4, -10); only([sky, fx, fxChurch, fxFar, rain, splash.m, scene.getObjectByName('backdrop')], () => shot(cBig, sBig, U.uShM, U.uSh)); staging(true);

  const snd = new Sound(), ui = new UI(cam), game = new Game(scene, T, ui, snd), input = new Input(canvas), ink = new Ink(r, TEST?.samples ?? (r.capabilities.isWebGL2 ? 4 : 0));
  cDyn.layers.set(1);
  // camera rig
  const rig = { t: new THREE.Vector3(0, 1, 6), d: 40, dw: 40, pitch: .76, mix: 0, cutT: 0, on: false, cut: 0 }; const basis = { f: [-Math.sin(YAW), -Math.cos(YAW)], r: [Math.cos(YAW), -Math.sin(YAW)] }; const a = new THREE.Vector3(), b = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), m4 = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0), ray = new THREE.Raycaster(), nd = new THREE.Vector2();
  let scale = TEST?.scale ?? 1, W = 1, H = 1, flash = 0, nextFlash = 9, bolt = 0, started = false, acc = 0, frames = 0, tollBell = 50;
  const resize = () => { W = innerWidth; H = innerHeight; const dpr = Math.min(devicePixelRatio || 1, 1.5) * scale, w = Math.max(64, Math.round(W * dpr)), h = Math.max(64, Math.round(H * dpr)); r.setSize(Math.round(W * Math.min(devicePixelRatio || 1, 1.5)), Math.round(H * Math.min(devicePixelRatio || 1, 1.5)), false); ink.size(w, h, r.domElement.width, r.domElement.height); cam.aspect = W / H; }; addEventListener('resize', resize); resize();

  const occluded = () => { const p = game.pos; for (let i = 1; i < 40; i++) { const t = i * .55, k = t / rig.dNow, x = lerp(p.x, cam.position.x, k), z = lerp(p.z, cam.position.z, k), y = lerp(p.y + .15, cam.position.y, k); for (const c of T.cols) if (c.tall && y < c.y + c.h + 1.5) { const dx = x - c.x, dz = z - c.z; if (dx * dx + dz * dz < (c.r + 1.3) ** 2 && Math.abs(c.c * dx - c.s * dz) < c.hw + .9 && Math.abs(c.s * dx + c.c * dz) < c.hd + .9) return true; } } return false; };
  function camera(dt) {
    const p = game.pos, hi = Math.min(1, Math.max(0, (p.y - .4) / 2.4)) * (p.z < -9 ? 1 : 0); rig.dw = Math.max(rig.min || 26, Math.min(60, rig.dw + input.wheel * 3)); input.wheel = 0; rig.d += (rig.dw + hi * 4 - rig.d) * Math.min(1, dt * (rig.cutT < 9 && rig.cutT > 1.9 ? 6 : 2.2)); const pw = .76 - hi * .05; rig.pitch += (pw - rig.pitch) * Math.min(1, dt * 1.6);
    const lead = game.state === 'free' ? .16 : .08; a.set(p.x + (game.aim.x - p.x) * .05 + game.vel[0] * lead, p.y + 1.25, p.z + (game.aim.z - p.z) * .05 + game.vel[1] * lead); rig.t.lerp(a, rig.snap ? 1 : Math.min(1, dt * 6.5)); rig.snap = false;
    const portrait = Math.max(1, 1.15 / (W / H)), d = rig.d * Math.min(1.5, portrait); rig.dNow = d; const cp = Math.cos(rig.pitch); a.set(rig.t.x + Math.sin(YAW) * cp * d, rig.t.y + Math.sin(rig.pitch) * d, rig.t.z + Math.cos(YAW) * cp * d); q1.setFromRotationMatrix(m4.lookAt(a, rig.t, up));
    if (rig.on && rig.cutT < 1.9) { rig.cutT += dt; ink.print.uniforms.dim.value = rig.cutT < .7 ? rig.cutT / .7 : Math.max(0, 1 - (rig.cutT - .8) / 1.1); if (rig.cutT >= .7 && rig.mix < 1) { rig.mix = 1; rig.snap = true; rig.d = 58; staging(false); scene.getObjectByName('backdrop').visible = false; } } const k = rig.mix, sway = (1 - k) * Math.sin(U.uT.value * .22) * .18; b.set(TITLE.p[0] + sway, TITLE.p[1] + sway * .3, TITLE.p[2]); q2.setFromRotationMatrix(m4.lookAt(b, nd3.set(...TITLE.t), up)); cam.position.lerpVectors(b, a, k); if (k > 0 && k < 1) cam.position.y += Math.sin(k * Math.PI) * 5; cam.quaternion.slerpQuaternions(q2, q1, ease(Math.min(1, rig.mix * 1.15)));
    cam.fov = lerp(TITLE.fov * (W / H < 1 ? 1.25 : 1), 20, 1 - (1 - k) ** 2); if (game.shake > 0 && !calm) { const s = game.shake * game.shake * .55; cam.position.x += (Math.random() - .5) * s; cam.position.y += (Math.random() - .5) * s; cam.position.z += (Math.random() - .5) * s; } cam.near = lerp(.3, 6, k); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    U.uFog.value.set(lerp(16, d + 1, k), lerp(120, d + 46, k), lerp(.86, .85, k)); U.uFogCol.value.setHex(PAL.mist).multiplyScalar(lerp(1.02, .46, k)); U.uWarmFog.value = 1; sky.position.copy(cam.position); rm.uniforms.uC.value.copy(rig.mix < .5 ? cam.position : rig.t); rm.uniforms.uW.value = lerp(.00105, .00036, k);
    rig.cut += ((rig.mix >= 1 && occluded() ? 2.9 : 0) - rig.cut) * Math.min(1, dt * 7); a.set(p.x, p.y + 1, p.z).applyMatrix4(cam.matrixWorldInverse); U.uCut.value.set(a.x, a.y, a.z, rig.cut);
  }
  const nd3 = new THREE.Vector3();
  function aim() { if (input.stick[0] || input.stick[1]) return; nd.set(input.mx / W * 2 - 1, 1 - input.my / H * 2); ray.setFromCamera(nd, cam); const o = ray.ray.origin, d = ray.ray.direction; let y = game.pos.y; for (let i = 0; i < 4; i++) { const t = (y - o.y) / d.y; a.copy(o).addScaledVector(d, t); y = heightAt(a.x, a.z); } if (isFinite(a.x)) { game.aim.copy(a); game.aim.y = y; } }

  function step(dt) {
    U.uT.value += dt; if (started && rig.mix > .55) aim(); else if (!started) game.aim.set(0, 0, 0); const hold = input.live; game.update(dt, input, basis); void hold; camera(dt); splash.update(dt, rig.mix < .5 ? cam.position : rig.t, T, game);
    // storm
    nextFlash -= dt; if (nextFlash < 0) { nextFlash = 14 + Math.random() * 22; if (!calm) { flash = 1; bolt = 1 + Math.random() * 50; } snd.thunder(.5 + Math.random() * 1.6); } flash = Math.max(0, flash - dt * 1.9); const fl = flash > .72 || (flash < .5 && flash > .34) ? flash : flash * .35; U.uFlash.value = fl * .75; sky.material.uniforms.uBolt.value = flash > .3 ? bolt : 0;
    // light the hero carries, and the flash of a toll
    const p = game.pos; U.uDL.value[0].set(p.x + Math.sin(game.face + 1) * .35, p.y + 1.15, p.z + Math.cos(game.face + 1) * .35, 4.6); U.uDC.value[0].set(.62, .33, .14); const rt = game.ring.visible ? game.ringT : 1; U.uDL.value[1].set(game.ring.position.x, game.ring.position.y + 1.2, game.ring.position.z, 9); U.uDC.value[1].set(1.5, .82, .3).multiplyScalar(Math.max(0, 1 - rt * 1.15));
    const st = near.visible; U.uDL.value[2].set(11.2, 5.6, -5.2, st ? 7.5 : .01); U.uDC.value[2].set(1.1, .76, .45); U.uDL.value[3].set(13.6, 2.6, -6.6, st ? 7 : .01); U.uDC.value[3].set(1.5, .68, .22); U.uLmK.value = st ? .5 : 1; U.uPud.value = st ? .22 : 0; // stage lights for the title only
    if (started) { ui.update(dt, game); snd.crackle(Math.max(0, 1 - Math.min(...T.lights.filter(l => l.r > 8.9 && l.i > 1.2).map(l => Math.hypot(l.x - p.x, l.z - p.z))) / 9)); tollBell -= dt; if (tollBell < 0) { tollBell = 70 + Math.random() * 50; snd.bell(65, .1, 7); } }
  }
  const flat = [floor, rain, splash.m, game.trail]; let ph = 0;
  function draw() {
    r.info.reset(); const p = game.pos; aimMoon(cDyn, p.x, p.y, p.z); shot(cDyn, sDyn, U.uShM2, U.uSh2);
    only(flat, () => { U.uMirror.value = 1; const keep = U.uRefl.value; U.uRefl.value = none; const res = U.uRes.value.clone(); mirrored.forEach(m => { m.userData.s = m.side; m.side = m.side === THREE.BackSide ? THREE.FrontSide : THREE.BackSide; }); r.setRenderTarget(ink.refl); r.clear(); r.render(scene, cam); mirrored.forEach(m => m.side = m.userData.s); U.uMirror.value = 0; U.uRefl.value = ink.refl.texture; U.uRes.value.copy(res); void keep; });
    r.setRenderTarget(ink.main); r.clear(); r.render(scene, cam); ink.finish(cam); ph++;
  }
  const none = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); none.needsUpdate = true;

  const setMode = c => { game.clickMove = c; $('m-click').setAttribute('aria-pressed', c); $('m-keys').setAttribute('aria-pressed', !c); try { localStorage.setItem('pb-walk', c ? 'click' : 'keys'); } catch { } }; const setSnd = () => { const o = snd.toggle(); $('b-snd').textContent = o ? 'Sound on' : 'Sound off'; $('b-snd').setAttribute('aria-pressed', o); };
  $('m-keys').onclick = e => { setMode(false); e.currentTarget.blur(); }; $('m-click').onclick = e => { setMode(true); e.currentTarget.blur(); }; $('b-snd').onclick = e => { setSnd(); e.currentTarget.blur(); }; $('b-help').onclick = e => { const s = $('panel').hidden; $('panel').hidden = !s; $('b-help').setAttribute('aria-expanded', s); e.currentTarget.blur(); }; input.onKey = c => { if (c === 'KeyM') setSnd(); if (c === 'Escape') { $('panel').hidden = true; $('b-help').setAttribute('aria-expanded', false); } };
  try { if (localStorage.getItem('pb-walk') === 'click') setMode(true); } catch { }
  input.bindTouch($('stick'), document.querySelectorAll('.sk')); addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { document.body.classList.add('touch'); $('stick').hidden = false; } }); if (matchMedia('(hover:none) and (pointer:coarse)').matches) { document.body.classList.add('touch'); $('stick').hidden = false; $('keys').innerHTML = '<li><b>Left thumb</b> walk</li><li><b>Right thumb</b> strike, toll, roll</li>'; }
  const enter = fast => { if (started) return; started = true; rig.on = true; if (fast) { rig.mix = 1; rig.cutT = 9; staging(false); scene.getObjectByName('backdrop').visible = false; } snd.start(); if (!fast) snd.bell(65, .22, 6); $('title').style.opacity = 0; setTimeout(() => { $('title').hidden = true; }, 520); setTimeout(() => { document.body.classList.add('play'); input.live = true; canvas.focus({ preventScroll: true }); }, fast ? 0 : 1300); };
  $('go').onclick = () => enter(false); $('go').disabled = false; say('Enter the town'); $('go').focus({ preventScroll: true });
  if (saved?.p) { game.pos.set(...saved.p); game.pos.y = heightAt(saved.p[0], saved.p[2]); rig.snap = true; enter(true); } window.claude?.hot?.snapshot?.(() => started ? { p: game.pos.toArray() } : {});

  if (TEST) { window.G = { game, rig, occluded, cam, input, U, T, r, ink, step, draw, enter, scene, ui, flash: v => { flash = v; bolt = 7; }, info: () => r.info.render }; step(.016); draw(); window.READY = true; return; }
  let last = performance.now(); const loop = now => { requestAnimationFrame(loop); const ms = now - last; last = now; const dt = Math.min(.05, ms / 1000); step(dt); draw();
    // keep the frame rate up by trimming resolution before anything else
    if (ms < 200) { acc += ms; if (++frames >= 50) { const m = acc / frames; acc = frames = 0; if (m > 21 && scale > .5) { scale = Math.max(.5, scale * .86); resize(); } else if (m < 11.5 && scale < 1) { scale = Math.min(1, scale * 1.08); resize(); } } } }; requestAnimationFrame(loop);
}

// little crowns where drops land
class Splashes {
  constructor(scene) { const n = this.n = 260, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aS', this.a); g.instanceCount = n; this.l = Array.from({ length: n }, () => Math.random() * .3);
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: `in vec4 aS;out vec2 v;out float t;void main(){v=position.xy;t=aS.w;vec4 q=viewMatrix*vec4(aS.xyz,1.);q.xyz+=normalize(-q.xyz)*.3;q.xy+=position.xy*vec2(.07,.12)*(.6+t);gl_Position=projectionMatrix*q;}`, fragmentShader: `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec2 v;in float t;void main(){float x=abs(v.x);float a=step(abs(x-(.18+v.y*.6*(.5+t))),.13)*step(v.y,.35+t*.65)*step(t*.8,v.y+.12);if(a<.5||t>=1.)discard;oG=vec4(0.);oC=vec4(.6,.72,.69,.42*(1.-t));}` })); this.m.frustumCulled = false; this.m.renderOrder = 4; scene.add(this.m); }
  update(dt, c, T, g) { const A = this.a.array; for (let i = 0; i < this.n; i++) { this.l[i] += dt / .26; if (this.l[i] >= 1) { this.l[i] = Math.random() * .2; const x = c.x + (Math.random() - .5) * 34, z = c.z + (Math.random() - .5) * 34, G = g.G, gi = (z - G.z) * 2 | 0, gj = (x - G.x) * 2 | 0, ok = gi >= 0 && gj >= 0 && gi < G.h && gj < G.w && !G.b[gi * G.w + gj]; A[i * 4] = x; A[i * 4 + 1] = ok ? heightAt(x, z) + .02 : -9; A[i * 4 + 2] = z; } A[i * 4 + 3] = this.l[i]; } this.a.needsUpdate = true; }
}

// the hill city behind the cathedral: three painted flats, seen only from the title view
function backdrop(scene) {
  const g = new THREE.Group(); g.name = 'backdrop'; let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  [[-92, 40, 0x3f524e, 11], [-122, 58, 0x4d625c, 18], [-158, 78, 0x5b716a, 26]].forEach(([z, h, col, base], n) => {
    const w = 380, c = document.createElement('canvas'); c.width = 2048; c.height = 512; const x = c.getContext('2d'), hx = '#' + col.toString(16).padStart(6, '0'), S = 512 / h; x.fillStyle = hx; const hill = u => base * (.55 + .5 * Math.exp(-(((u - .47) / .2) ** 2)) + .12 * Math.sin(u * 17 + n * 2)); for (let u = -.01; u < 1.01;) { const bw = .006 + R() * .012, y = hill(u) + R() * 5, X = u * 2048, W2 = bw * 2048, Y = 512 - y * S; x.fillRect(X, Y, W2 + 2, 512); x.beginPath(); const rh = (2 + R() * 4) * S; x.moveTo(X - 3, Y + 1); x.lineTo(X + W2 / 2, Y - rh); x.lineTo(X + W2 + 3, Y + 1); x.fill(); if (R() < .3) x.fillRect(X + W2 * .7, Y - rh * .9, 6, rh); if (R() < .07) { x.fillRect(X + 2, Y - 9 * S, W2 * .6, 9 * S); x.beginPath(); x.moveTo(X, Y - 9 * S); x.lineTo(X + W2 * .32, Y - 17 * S); x.lineTo(X + W2 * .66, Y - 9 * S); x.fill(); } u += bw * .92; }
    if (n < 2) { const y = 512 - (base * 1.05 + 4) * S, a = (n ? .1 : .62) * 2048; x.fillRect(a, y - 10, 520, 12); for (let i = 0; i < 9; i++) x.fillRect(a + i * 62, y, 12, 512); x.lineWidth = 10; x.strokeStyle = hx; for (let i = 0; i < 8; i++) { x.beginPath(); x.arc(a + 37 + i * 62, y + 32, 27, Math.PI, 0); x.stroke(); } }
    x.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 130; i++) { x.fillStyle = `rgba(255,${150 + R() * 50 | 0},70,${.35 + R() * .5})`; x.fillRect(R() * 2048, 512 - R() * base * 1.25 * S, 4, 8); } const gr = x.createLinearGradient(0, 512 - base * 1.5 * S, 0, 512); gr.addColorStop(0, '#75897f00'); gr.addColorStop(1, '#75897fcc'); x.fillStyle = gr; x.fillRect(0, 0, 2048, 512);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, uniforms: { t: { value: t }, uFlash: U.uFlash }, vertexShader: `out vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `precision highp float;in vec2 v;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;uniform sampler2D t;uniform float uFlash;void main(){vec4 c=texture(t,v);if(c.a<.5)discard;oG=vec4(0.);oC=vec4(c.rgb/max(c.a,.01)*(1.+uFlash*.6),1.);}` }); const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(0, h / 2 - 3, z); q.renderOrder = -9 + (2 - n); g.add(q);
  }); g.children.sort((p, q) => p.position.z - q.position.z).forEach((o, i) => o.renderOrder = -9 + i); scene.add(g);
}

if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data ?? {});
