// eyes.js: one camera with two habits. In town it is the painter's: far away, no perspective, looking down. Outside it is yours.
// Between the two nothing cuts: the painter's camera is simply an eye infinitely far off, so it comes closer until it is behind your eyes.
// Also here: looking around, and the two hands you see.
import * as THREE from 'three';
import { U } from './style.js';
import { SWING, Ribbon, HANDC } from './hero.js';

const YAW0 = Math.PI / 4, PITCH0 = -.76, T1 = .60, DV = 90, TIME = 2.35;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), mix = (a, b, k) => a + (b - a) * k;

export class Eyes {
  constructor(game, input, canvas, calm) {
    this.g = game; this.in = input; this.el = canvas; this.calm = calm; this.s = 0; this.out = false; this.yaw = Math.PI / 2; this.pitch = 0; this.cam = new THREE.Camera(); this.cam.matrixAutoUpdate = true; this.latch = null; this.basis = { f: [0, 0], r: [0, 0] }; this.bob = 0; this.sway = [0, 0]; this.low = 0; this.fov = 0; this.roll = 0; this.fall = 0; this.fwd = V3(); this.right = V3(); this.up = V3(); this.eye = V3(); this.kx = 0; this.locked = false; this.ex = null;
    document.addEventListener('pointerlockchange', () => { this.locked = document.pointerLockElement === canvas; this.onLock?.(this.locked); });
    canvas.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; let dx = e.movementX || 0, dy = e.movementY || 0; if (Math.abs(dx) > 260 || Math.abs(dy) > 260) return; this.turn(dx, dy, .0022); });
    canvas.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch' && this.s > .4 && this.in.live) this.grab(); });
    // on a phone the right side of the glass turns the head
    let id = null, px = 0, py = 0; canvas.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && id === null) { id = e.pointerId; px = e.clientX; py = e.clientY; } }); canvas.addEventListener('pointermove', e => { if (e.pointerId !== id) return; this.turn(e.clientX - px, e.clientY - py, .0052); px = e.clientX; py = e.clientY; }); const end = e => { if (e.pointerId === id) id = null; }; canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  }
  turn(dx, dy, k) { if (this.s < .5 || !this.in.live || this.g.paused || this.g.fallen) return; this.yaw = wrap(this.yaw - dx * k); this.pitch = clamp(this.pitch - dy * k, -1.25, 1.2); this.sway[0] += dx * k; this.sway[1] += dy * k; if (this.latch) this.latch.t += Math.abs(dx * k); }
  grab() { if (this.locked || this.in.byTouch) return; try { const p = this.el.requestPointerLock?.(); p?.catch?.(() => {}); } catch { /* not allowed here: the mouse still turns the head */ } }
  free() { if (this.locked) document.exitPointerLock?.(); }
  // which way "up" on the keys goes. A key held through the change keeps meaning what it meant
  steer() {
    const [x, y] = this.in.dir(), on = x || y; if (this.latch && (!on || Math.abs(x - this.latch.x) + Math.abs(y - this.latch.y) > .5 || this.latch.t > .3)) this.latch = null; const L = this.latch; if (L) return L; const a = this.out ? this.yaw : YAW0, b = this.basis; b.f[0] = -Math.sin(a); b.f[1] = -Math.cos(a); b.r[0] = Math.cos(a); b.r[1] = -Math.sin(a); return b;
  }
  go(out) { if (this.out === out) return; const b = this.steer(), [x, y] = this.in.dir(); this.latch = x || y ? { f: [...b.f], r: [...b.r], x, y, t: 0 } : null; this.out = out; if (out) { this.yaw = Math.PI / 2; this.pitch = 0; this.grab(); } else this.free(); this.onGo?.(out); }
  home() { this.out = false; this.s = 0; this.latch = null; this.free(); } // called back to the square
  // iso: the painter's view this frame { c: its centre in the world, h: metres it shows from top to bottom }
  update(dt, raw, iso, asp) {
    const g = this.g, was = this.s; this.s = clamp(this.s + (this.out ? raw : -raw) / TIME); const s = this.s; if (s <= 0) { U.uVP.value = 0; return false; } void was;
    const p = g.pos, w = this.in; if (s > .9 && !this.locked && !w.byTouch && w.live && !g.paused) { const m = w.mx / innerWidth, e = m < .06 ? .06 - m : m > .94 ? .94 - m : 0; if (e && w.mx > 0) this.yaw = wrap(this.yaw + e * 34 * raw); } // no lock: resting the mouse on the edge keeps turning
    const v = Math.hypot(...g.vel), walk = (g.state === 'free' || g.state === 'channel') ? Math.min(1, v / 6) : 0; this.bob += dt * v * 1.80; this.wk = (this.wk || 0) + (walk - (this.wk || 0)) * Math.min(1, raw * 8); const calm = this.calm ? 0 : 1;
    const roll = g.state === 'dodge' ? Math.sin(Math.min(1, g.st / .44) * Math.PI) : 0; this.low += (roll - this.low) * Math.min(1, raw * 22); this.fall += ((g.fallen ? 1 : 0) - this.fall) * Math.min(1, raw * (g.fallen ? 3.2 : 30)); const side = g.dd ? -(g.dd[0] * Math.cos(this.yaw) - g.dd[1] * Math.sin(this.yaw)) : 0;
    this.fov += (((g.state === 'dodge' ? .10 : 0) + (this.wk > .8 ? .015 : 0)) * calm - this.fov) * Math.min(1, raw * 10); for (let i = 0; i < 2; i++) this.sway[i] *= Math.exp(-raw * 9);
    const E = this.eye.set(p.x, p.y + 1.86 - .62 * this.low - 1.45 * this.fall + Math.abs(Math.sin(this.bob * .5 * Math.PI / 1.0)) * .045 * this.wk * calm, p.z), k = calm * .011, [kx, kz] = g.kick, rx = Math.cos(this.yaw), rz = -Math.sin(this.yaw);
    const T = (T1 + this.fov) * ss(0, 1, s), u = ss(.22, 1, s), h = iso.h * (1 - u) ** 2.1, near = s >= .999 ? 0 : h / (2 * T), a = wrap(this.yaw - YAW0) * ss(0, .50, s) + YAW0, live = ss(.8, 1, s), b = mix(PITCH0, this.pitch, ss(.34, .96, s)) + (kx * -Math.sin(this.yaw) + kz * -Math.cos(this.yaw)) * .0022 * calm * live, f = ss(.06, .72, s);
    this.fwd.set(-Math.sin(a) * Math.cos(b), Math.sin(b), -Math.cos(a) * Math.cos(b)); const D = Math.min(near, DV), c = this.cam; c.position.copy(iso.c).lerp(E, f).addScaledVector(this.fwd, -D);
    c.rotation.set(b, a, (this.low * side * .16 * calm - this.fall * 1.05 + (kx * rx + kz * rz) * -k * .25) * live, 'YXZ'); c.updateMatrixWorld(true); this.right.setFromMatrixColumn(c.matrixWorld, 0); this.up.setFromMatrixColumn(c.matrixWorld, 1);
    // the general lens: w = away + depth. Far off it is flat, close it is an eye
    const m = c.projectionMatrix.elements, away = near - D, q = away > 0 ? 1 / near : 1, n = Math.max(.05, D - 75), F = D + 330, W0 = (away + n) * q, W1 = (away + F) * q, A = (W1 + W0) / (F - n), B = -W0 - A * n, sy = q / T; m.fill(0); m[0] = sy / asp; m[5] = sy; m[10] = -A; m[14] = B; m[11] = -q; m[15] = away * q; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); this.near = near; this.T = T; this.D = D; this.q = q;
    U.uVP.value = s > 0 && away <= 0 ? 1 : 0; return true;
  }
}

/* ---- the hands ---- */
// where the grip is and which way the blade points: right, up, forward of the eye. The arm follows from the elbow, as arms do
const REST = [[.33, -.36, .60], [-.26, .80, .54]], ELBOW = [.62, -.80, -.10];
const CUT = {
  1: [[[.50, -.10, .42], [.50, .84, -.08]], [[.13, -.19, .62], [-.16, .66, .74]], [[-.22, -.29, .58], [-.86, .14, .50]], [[-.28, -.36, .52], [-.88, .02, .48]]],
  [-1]: [[[-.32, -.25, .48], [-.90, .36, .18]], [[.02, -.20, .62], [.02, .58, .82]], [[.38, -.17, .54], [.80, .46, .38]], [[.44, -.27, .50], [.66, .56, .50]]],
};
const OFF = [[[-.36, -.62, .42], [.10, .60, .8], [1, 0, 0]], [[-.27, -.27, .56], [.16, .56, .80], [.86, -.2, 0]]], LELBOW = [-.60, -.86, -.06], SCALE = .82;

export class Hands {
  constructor(hero, scene) {
    this.h = hero; this.g = new THREE.Group(); this.g.matrixAutoUpdate = false; this.g.visible = false; scene.add(this.g); hero.root.updateMatrixWorld(true); hero.skel.update(); const grp = l => { const g = new THREE.Group(); g.add(...l); g.scale.setScalar(SCALE); this.g.add(g); return g; }, R = hero.limb('Right'), L = hero.limb('Left'); this.R = grp(R.hand); this.RF = grp(R.fore); this.L = grp(L.hand); this.LF = grp(L.fore); this.RF.scale.y = this.LF.scale.y = SCALE * 1.9;
    const q = hero.sword.quaternion; this.sp = hero.sword.position.clone(); this.gR = this.basis(V3(0, -1, 0).applyQuaternion(q), V3(0, 1, 0)).invert(); this.fing = hero.b('LeftHandMiddle4').position.clone().normalize(); this.gL = this.basis(this.fing, V3(0, 0, 1)).invert();
    const f = a => V3(a[0], a[1], -a[2]), P = ([g, b]) => ({ p: f(g), b: f(b).normalize() }); this.rest = P(REST); this.keys = { 1: CUT[1].map(P), [-1]: CUT[-1].map(P) }; this.now = P(REST); this.from = P(REST); this.el = f(ELBOW); this.lel = f(LELBOW); this.off = OFF.map(([g, b, e]) => ({ p: f(g), q: this.basis(f(b), f(e)) }));
    this.key = null; this.up = 0; this.cast = 0; this.t = 0; this.last = 0; this.v = V3(); this.e = V3(); this.palm = V3(); this.q = new THREE.Quaternion(); this.trail = new Ribbon(this.g); this.trail.m.material.vertexShader = 'in vec3 aV;out vec3 v;void main(){v=aV;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'; this.trail.m.renderOrder = 13;
  }
  basis(b, e) { b = b.clone().normalize(); e = e.clone().addScaledVector(b, -e.dot(b)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(b, e, V3().crossVectors(b, e))); }
  // the forearm runs from the wrist to an elbow you never see
  arm(F, H, el) { F.position.copy(H.position); const y = V3().copy(H.position).sub(el).normalize(), x = V3(1, 0, 0).applyQuaternion(H.quaternion); x.addScaledVector(y, -x.dot(y)).normalize(); F.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, V3().crossVectors(x, y))); }
  // one swing: cock, a single unbroken arc through the point of contact, and the weight dying away. The times are the game's own, so the blade and the blow agree
  at(w, t, out) {
    const K = this.keys[w.dir], ease = k => k * k * (3 - 2 * k), lerp = (a, b, k) => { out.p.lerpVectors(a.p, b.p, k); out.b.copy(a.b).lerp(b.b, k).normalize(); return out; };
    if (t < w.wind) return lerp(this.from, K[0], 1 - (1 - t / w.wind) ** 2.4); if (t < w.cut) { const th = (w.hit - w.wind) / (w.cut - w.wind), pw = Math.log(.5) / Math.log(th), k = ((t - w.wind) / (w.cut - w.wind)) ** pw, bz = (a, m, b, o) => { const c = 2 * (1 - k) * k; for (const i of ['x', 'y', 'z']) o[i] = (1 - k) ** 2 * a[i] + c * (2 * m[i] - .5 * (a[i] + b[i])) + k * k * b[i]; return o; }; bz(K[0].p, K[1].p, K[2].p, out.p); bz(K[0].b, K[1].b, K[2].b, out.b).normalize(); return out; }
    if (t < w.rest) return lerp(K[2], K[3], 1 - (1 - (t - w.cut) / (w.rest - w.cut)) ** 3); return lerp(K[3], this.rest, ease(clamp((t - w.rest) / (w.end - w.rest))));
  }
  update(dt, raw, eyes, game) {
    const on = eyes.s > .80; this.up += ((on && !game.fallen ? 1 : 0) - this.up) * Math.min(1, raw * (on ? 7 : 14)); const vis = this.g.visible = eyes.s > .78 && this.up > .02; if (!vis) { this.trail.s.length = 0; this.trail.m.visible = false; return; } this.t += dt; const sw = game.sw, N = this.now, long = this.h.long || 1;
    HANDC.value.forEach((c, i) => c.copy(U.uDC.value[i]).multiplyScalar(i ? .8 : game.spells.lamp.k > .1 ? .5 : .22)); this.R.children[this.R.children.length - 1].scale.set(.70, .70 * long, .70);
    if (game.state === 'slash') { if (this.key !== sw || game.st < this.last) { this.from.p.copy(N.p); this.from.b.copy(N.b); this.key = sw; this.trail.start(); this.last = 0; }
      const a = this.last, b = game.st, t0 = sw.wind + .006, t1 = sw.cut + .035; if (b > t0 && a < t1) { const f = Math.max(a, t0), to = Math.min(b, t1), n = clamp(Math.ceil((to - f) / .003), 1, 16); for (let i = 1; i <= n; i++) { const t = f + (to - f) * i / n; this.at(sw, t, N); const T = V3().copy(N.p).addScaledVector(N.b, 1.05 * long), I = V3().copy(N.p).addScaledVector(N.b, .22 * long); this.trail.s.push([I.x, I.y, I.z, T.x, T.y, T.z, 0, clamp((t - t0) / (t1 - t0))]); if (this.trail.s.length > 46) this.trail.s.shift(); } }
      this.at(sw, b, N); this.last = b; } else { this.key = null; this.last = 0; const k = Math.min(1, dt * 7.5); N.p.lerp(this.rest.p, k); N.b.lerp(this.rest.b, k).normalize(); }
    this.trail.update(dt); const cast = game.state === 'channel' ? 1 : 0; this.cast += (cast - this.cast) * Math.min(1, dt * (cast ? 11 : 7)); const c = this.cast;
    // breath, step and the lag of a heavy thing behind the eyes
    const b = eyes.bob * Math.PI * .5, wk = eyes.wk, [sx, sy] = eyes.sway, e = this.e.set(Math.sin(b) * .018 * wk - clamp(sx, -.5, .5) * .16, -Math.abs(Math.cos(b)) * .022 * wk + Math.sin(this.t * 1.5) * .005 + clamp(sy, -.4, .4) * .12 - (1 - this.up) * .7 - eyes.low * .22, -.02 * wk);
    const el = V3().copy(this.el).add(e), lag = clamp(sx, -.4, .4) * .25, bl = V3().copy(N.b); bl.x -= lag; bl.y -= c * .25; bl.normalize(); const g = V3().copy(N.p).add(e); g.x += c * .07; g.y -= c * .10; this.R.quaternion.copy(this.basis(bl, V3().copy(g).sub(el))).multiply(this.gR); this.R.position.copy(g).sub(this.v.copy(this.sp).applyQuaternion(this.R.quaternion).multiplyScalar(SCALE)); this.arm(this.RF, this.R, el);
    const [A, B] = this.off, tr = c * .006; this.L.position.lerpVectors(A.p, B.p, c).add(e); this.L.position.x += Math.sin(this.t * 37) * tr; this.L.position.y += Math.sin(this.t * 43 + 1) * tr; this.L.quaternion.slerpQuaternions(A.q, B.q, c).multiply(this.gL); this.L.visible = this.LF.visible = c > .02; this.arm(this.LF, this.L, V3().copy(this.lel).add(e));
    this.g.matrix.copy(eyes.cam.matrixWorld); this.g.matrixWorldNeedsUpdate = true; this.palm.copy(this.fing).multiplyScalar(.12).applyQuaternion(this.L.quaternion).add(this.L.position); this.palm.y += .03; this.palm.z -= .07; this.palm.applyMatrix4(eyes.cam.matrixWorld);
  }
}
