// game.js: rules. Movement and collision, path-finding, the hero's moves, straw targets,
// breakables, crows and scraps. No drawing decisions live here beyond placing meshes.
import * as THREE from 'three';
import { beginCombo, advanceCombo, resolveCombo, withinCombo } from './items/fencing.js';
import { DuskFX } from './items/eventide.js';
import { IrisFX } from './items/irisFX.js';
import { bearing } from './items/rail.js';
import { Firearms } from './items/firearms.js';
import { Equipment } from './items/equipment.js';
import { Kit, S, L, rng } from './kit.js';
import { PAL as P, U, worldMaterial, mirrored } from './style.js';
import { M, barrel, crate, pot } from './parts.js';
import { heightAt, inside, BOUNDS } from './town.js';
import { Hero, SWING } from './hero.js';
import { Spells, SPELLS } from './spells.js';
import { Passives, PER, need } from './passives.js';

const LIVES = 100, RING = 20, WAVE = 10.5;

const SPEED = 6.1, R0 = .42, COOL = { dodge: .75 }, REACH = 2.15, ARC = 1.5;
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

export class Game {
  constructor(scene, T, ui, snd) {
    this.scene = scene; this.T = T; this.ui = ui; this.snd = snd; this.cols = T.cols; this.R = rng(99); this.pos = new THREE.Vector3(0, 0, 9.2); this.vel = [0, 0]; this.face = 0; this.state = 'free'; this.st = 0; this.kick = [0, 0]; this.punch = 0; this.flash = { x: 0, y: 0, z: 0, k: 0 }; this.turn = 0; this.lunge = 0; this.sw = SWING.slash; this.far = 0; this.cd = { dodge: 0 }; this.stop = 0; this.shake = 0; this.path = null; this.aim = new THREE.Vector3(0, 0, 0); this.clickMove = false; this.stepAcc = 0; this.stats = { broken: 0 }; this.foes = []; this.waves = []; this.echoes = []; this.nt = 0; this.hp = this.maxHp = LIVES; this.safe = 0; this.kb = [0, 0]; this.fallen = 0; this.dim = 0; this.daze = 0; this.heal = 0; this.told = {};
    this.hero = new Hero(scene); this.mat = worldMaterial(); this.fxs(scene); this.buildDummies(); this.buildBreaks(); this.buildCrows(); this.grid(); this.spells = new Spells(this, scene); this.spell = null; this.mana = this.maxMana = 100; this.rest = 0; this.dry = false; this.legs = 0; this.level = 1; this.xp = 0; this.rolls = 0; this.calmT = 0; this.rite = 0; this.paused = false; this.gear = new Equipment(); this.P = new Passives(this);
  }
  /* ---- collision ---- */
  push(p, r) { const land = this.land, still = land ? land.near(p.x, p.z) : []; for (let n = 0; n < 3; n++) { let hit = false; for (const set of [this.cols, still]) for (const c of set) { const dx = p.x - c.x, dz = p.z - c.z; if (dx * dx + dz * dz > (c.r + r) ** 2) continue; if (c.disc) { const d = Math.hypot(dx, dz) || .001, o = c.r + r - d; if (o > 0) { p.x += dx / d * o; p.z += dz / d * o; hit = true; } continue; }
        const lx = c.c * dx - c.s * dz, lz = c.s * dx + c.c * dz, qx = Math.max(-c.hw, Math.min(c.hw, lx)), qz = Math.max(-c.hd, Math.min(c.hd, lz)); let ox = lx - qx, oz = lz - qz, d = Math.hypot(ox, oz); if (d >= r) continue; hit = true; if (d < 1e-5) { const ex = c.hw - Math.abs(lx), ez = c.hd - Math.abs(lz); if (ex < ez) { ox = Math.sign(lx) || 1; oz = 0; d = 1; const k = ex + r; p.x += c.c * ox * k; p.z += -c.s * ox * k; } else { oz = Math.sign(lz) || 1; const k = ez + r; p.x += c.s * oz * k; p.z += c.c * oz * k; } continue; } const k = (r - d) / d; ox *= k; oz *= k; p.x += c.c * ox + c.s * oz; p.z += -c.s * ox + c.c * oz; } if (!hit) break; }
    if (land) land.limit(p, r); else { p.x = Math.max(BOUNDS.x0 + r, Math.min(BOUNDS.x1 - r, p.x)); p.z = Math.max(BOUNDS.z0 + r, Math.min(BOUNDS.z1 - r, p.z)); } }
  blocked(x, z, r = .36) { for (const c of this.cols) if (inside(c, x, z, r)) return true; if (this.land) for (const c of this.land.near(x, z)) if (inside(c, x, z, r)) return true; return false; }
  stamp(G, cols) { for (const c of cols) { const r = c.r + .6; for (let j = Math.max(0, (c.z - r - G.z) * 2 | 0); j < Math.min(G.h, (c.z + r - G.z) * 2 + 1); j++) for (let i = Math.max(0, (c.x - r - G.x) * 2 | 0); i < Math.min(G.w, (c.x + r - G.x) * 2 + 1); i++) if (inside(c, G.x + (i + .5) / 2, G.z + (j + .5) / 2, .4)) G.b[j * G.w + i] = 1; } return G; }
  grid() { let G; if (this.land) { if (!this.base) this.base = this.stamp(this.land.grid(), this.land.cols); G = { ...this.base, b: this.base.b.slice() }; } else { G = { x: BOUNDS.x0, z: BOUNDS.z0, w: (BOUNDS.x1 - BOUNDS.x0) * 2, h: (BOUNDS.z1 - BOUNDS.z0) * 2 }; G.b = new Uint8Array(G.w * G.h); } this.G = this.stamp(G, this.cols); }
  walkLine(ax, az, bx, bz) { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / .25); for (let i = 1; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n, G = this.G; if (G.b[((z - G.z) * 2 | 0) * G.w + ((x - G.x) * 2 | 0)]) return false; } return true; }
  findPath(tx, tz, sx = this.pos.x, sz = this.pos.z) { // A* on half-metre cells, then pulled straight
    const G = this.G, id = (x, z) => Math.max(0, Math.min(G.h - 1, (z - G.z) * 2 | 0)) * G.w + Math.max(0, Math.min(G.w - 1, (x - G.x) * 2 | 0)), near = i => { if (!G.b[i]) return i; for (let r = 1; r < 9; r++) for (let a = -r; a <= r; a++) for (const [u, v] of [[a, -r], [a, r], [-r, a], [r, a]]) { const q = i + u + v * G.w; if (q >= 0 && q < G.b.length && !G.b[q]) return q; } return -1; };
    const s = near(id(sx, sz)), e = near(id(tx, tz)); if (s < 0 || e < 0) return null; const ex = e % G.w, ey = e / G.w | 0, g = new Map([[s, 0]]), from = new Map(), heap = [[0, s]], h = i => Math.hypot(i % G.w - ex, (i / G.w | 0) - ey);
    const pop = () => { const top = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let a = 2 * i + 1; if (a >= heap.length) break; if (a + 1 < heap.length && heap[a + 1][0] < heap[a][0]) a++; if (heap[a][0] >= heap[i][0]) break;[heap[a], heap[i]] = [heap[i], heap[a]]; i = a; } } return top; }, add = n => { heap.push(n); let i = heap.length - 1; while (i) { const q = i - 1 >> 1; if (heap[q][0] <= heap[i][0]) break;[heap[q], heap[i]] = [heap[i], heap[q]]; i = q; } };
    let n = 0; while (heap.length && n++ < 32000) { const [, c] = pop(); if (c === e) { const P = []; let q = e; while (q !== undefined) { P.unshift([G.x + (q % G.w + .5) / 2, G.z + ((q / G.w | 0) + .5) / 2]); q = from.get(q); } const out = []; let a = [sx, sz], i = 0; while (i < P.length) { let j = P.length - 1; while (j > i && !this.walkLine(...a, ...P[j])) j--; out.push(P[j]); a = P[j]; i = j + 1; } return out; } const gc = g.get(c); for (const [u, v, w] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [-1, 1, 1.42], [1, -1, 1.42], [-1, -1, 1.42]]) { const q = c + u + v * G.w; if (q < 0 || q >= G.b.length || G.b[q] || (w > 1 && (G.b[c + u] || G.b[c + v * G.w]))) continue; const t = gc + w; if (t < (g.get(q) ?? 1e9)) { g.set(q, t); from.set(q, c); add([t + h(q), q]); } } } return null;
  }

  /* ---- props ---- */
  mesh(geo, x, y, z, ry = 0, s = 1) { const m = new THREE.Mesh(geo, this.mat); m.position.set(x, y, z); m.rotation.y = ry; m.scale.setScalar(s); m.layers.enable(1); this.scene.add(m); return m; }
  buildDummies() {
    const k = new Kit(31, 0), st = S(0x9c7f4c, L.straw, { us: 1.6 }), sk = S(0x8a7753, L.cloth, { us: 2 }); k.cyl(.09, .08, 1.5, 6, M.timber, 0, 0, 0); k.rings([[0, .2], [.18, .34], [.6, .33], [.95, .24], [1.05, .1]], 9, st, 0, .72, 0, { pleat: .05 }); for (const y of [.95, 1.38]) k.rings([[0, .36], [.07, .36]], 9, S(0x5a4330, L.cloth), 0, y, 0, { ex: y > 1 ? .9 : 1, ez: y > 1 ? .9 : 1 }); k.beam([-.95, 1.56, 0], [.95, 1.5, 0], .1, .1, M.timber); for (const q of [-1, 1]) { k.aim([q * .3, 1.54, 0], [q * .92, 1.5, 0]); k.rings([[0, .12], [.35, .14], [.62, .2]], 7, st, 0, 0, 0, { pleat: .12 }); k.pop(); }
    k.rings([[0, .12], [.14, .23], [.36, .22], [.48, .1]], 8, sk, 0, 1.76, 0); k.cyl(.13, .11, .07, 8, S(0x5a4330, L.cloth), 0, 1.74, 0); for (const q of [-1, 1]) { k.box(.13, .025, .03, M.dark, q * .085, 1.98, .21, { rz: .75 }); k.box(.13, .025, .03, M.dark, q * .085, 1.98, .21, { rz: -.75 }); } k.box(.15, .02, .03, M.dark, 0, 1.87, .215); k.torus(.36, .025, 18, 4, S(P.gold, L.metal, { e: .35 }), 0, 2.05, -.2); k.slab([[-.2, -.3], [.2, -.3], [.17, .3], [-.17, .3]], .03, M.cream, 0, 1.28, .3, { rx: -.12 }); k.slab([[-.03, -.2], [.03, -.2], [.03, .05], [.12, .05], [.12, .1], [.03, .1], [.03, .2], [-.03, .2], [-.03, .1], [-.12, .1], [-.12, .05], [-.03, .05]], .02, M.red, 0, 1.28, .33, { rx: -.12 });
    for (let i = 0; i < 3; i++) k.beam([0, .5, 0], [Math.sin(i * 2.1) * .5, 0, Math.cos(i * 2.1) * .5], .07, .07, M.timber); const g = k.geometry(); this.dummies = this.T.dummies.map(([x, z], i) => { const c = { x, z, r: .42, h: 2, y: 0, disc: true }; this.cols.push(c); return { x, z, c, m: this.mesh(g, x, heightAt(x, z), z, .5 + i * .35), hp: 160, max: 160, tx: 0, tz: 0, vx: 0, vz: 0, dead: 0, hit: 0, r: .5, bar: 0 }; });
    for (const d of this.dummies) { d.m.material = worldMaterial(); d.m.material.uniforms.uHit = { value: 0 }; d.m.rotation.order = 'YXZ'; }
  }
  buildBreaks() { const G = {}; for (const [n, f] of Object.entries({ barrel, crate, pot })) { const k = new Kit(17, 0); f(k); G[n] = k.geometry(); } const r = { barrel: .44, crate: .5, pot: .34 }; this.breaks = this.T.breaks.map(b => { const c = { x: b.x, z: b.z, r: r[b.t] * b.s, h: 1, y: b.y, disc: true }; this.cols.push(c); return { ...b, c, r: c.r, m: this.mesh(G[b.t], b.x, b.y, b.z, b.ry, b.s) }; }); }
  buildCrows() {
    const mat = worldMaterial({ FIXID: 1 }), mk = f => { const k = new Kit(3, 0); k.part = function () { this.jit = 0; this.uo = [0, 0]; }; k.id = 77; f(k); return k.geometry(); }, bl = S(0x3a3d42, L.cloth, { us: 2 }), body = mk(k => { k.rings([[-.17, .025], [-.06, .085], [.06, .095], [.15, .06], [.2, .02]], 7, bl, 0, .15, 0, { rx: Math.PI / 2 - .45, ez: .95 }); k.rings([[-.06, .03], [0, .062], [.06, .055], [.1, .01]], 7, bl, 0, .3, .13); k.rings([[0, .024], [.11, 0]], 4, S(0xb09a62, L.cloth), 0, .3, .18, { rx: 1.75 }); k.box(.08, .018, .2, bl, 0, .06, -.2, { rx: -.35, tx: .8 }); for (const q of [-.03, .03]) k.box(.014, .08, .014, S(0x8a7a55, L.cloth), q, 0, 0); }), wing = mk(k => k.sheet([[0, 0, .1], [.2, 0, .12], [.44, 0, -.02], [.3, 0, -.09], [.18, 0, -.07], [0, 0, -.1]], bl));
    const spots = [...this.T.perches.filter(() => this.R() < .34).map(p => [...p]), [2.2, 0, -5.6], [3, 0, -5.1], [2.4, 0, -4.6], [-9.4, 0, 6.6], [-8.7, 0, 7.1], [19.4, TERRACE_Y, -31.3], [20.2, TERRACE_Y, -30.8], [18.9, TERRACE_Y, -30.6], [-3.4, TERRACE_Y, -20.4], [-2.7, TERRACE_Y, -20.9], [6.8, .05, 24.2]].slice(-26), list = this.T.crowSpots || spots;
    this.crows = list.map(([x, y, z]) => { const g = new THREE.Group(), b = new THREE.Mesh(body, mat), a = new THREE.Mesh(wing, mat), c = new THREE.Mesh(wing, mat); a.position.set(.05, .16, 0); c.position.set(-.05, .16, 0); c.rotation.y = Math.PI; c.rotation.order = a.rotation.order = 'YXZ'; g.add(b, a, c); g.traverse(o => o.layers.enable(1)); g.scale.setScalar(1.7); g.position.set(x, y, z); g.rotation.y = this.R() * 6; this.scene.add(g); return { g, a, c, h: [x, y, z], f: 0, v: [0, 0, 0], t: this.R() * 9 }; });
  }
  fxs(scene) {
    // scraps: planks, straw, sparks
    const k = new Kit(2, 0); k.box(1, 1, 1, S(0xffffff, L.wood, { v: 0, e: .42 }), 0, -.5, 0); this.chipN = 240; this.chipM = new THREE.InstancedMesh(k.geometry(), worldMaterial({ INST: 1, NOINK: 1 }), this.chipN); this.chipM.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.chipN * 3).fill(1), 3); this.chipM.frustumCulled = false; this.chipM.layers.enable(1); scene.add(this.chipM); this.chips = Array.from({ length: this.chipN }, () => ({ l: 0 })); this.chipI = 0; this.o3 = new THREE.Object3D(); this.o3.scale.setScalar(0); this.o3.updateMatrix(); for (let i = 0; i < this.chipN; i++) this.chipM.setMatrixAt(i, this.o3.matrix);
    const flat = (fs, u) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uT: U.uT, p: { value: 2 }, ...u }, vertexShader: `out vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec2 v;uniform float p,uT;${fs}` });
    // where the blade bites: a hard white streak along the cut, gone in a blink
    this.spark = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.6), flat(`void main(){vec2 q=(v*2.-1.)*vec2(2.1,.8);if(p>=1.)discard;float g=1.-p,x=q.x-p*.7;float s=exp(-abs(q.y)*mix(30.,110.,p))*smoothstep(2.*g+.05,.0,abs(x));float w=exp(-abs(q.x*.8+q.y)*60.)*smoothstep(.55*g,.0,abs(q.y));float c=exp(-dot(q,q)*mix(26.,90.,p));float k=(s*1.7+w*.7+c*1.2)*g;if(k<.004)discard;oC=vec4(mix(vec3(1.,.55,.2),vec3(1.,.97,.88),clamp(k*1.3,0.,1.))*k*1.25,k*.4);oG=vec4(0.);}`)); this.spark.frustumCulled = false; this.spark.visible = false; this.spark.renderOrder = 11; scene.add(this.spark);
    this.mark = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1).rotateX(-Math.PI / 2), flat(`void main(){vec2 q=v*2.-1.;float r=length(q),a=atan(q.y,q.x);float R=.9-p*.55;if(abs(r-R)>.07&&!(r>R&&r<R+.22&&abs(cos(a*4.))>.965))discard;if(p>=1.)discard;float k=.6*(1.-p);oC=vec4(vec3(.9,.62,.3)*k,k*.3);oG=vec4(0.);}`)); this.mark.visible = false; scene.add(this.mark);
  }
  scatter(x, y, z, n, col, o = {}) { const R = Math.random; for (let i = 0; i < n; i++) { const c = this.chips[this.chipI], a = R() * 6.28, s = (o.v || 3.4) * (.35 + R() * .8); c.p = [x + Math.sin(a) * .2, y + R() * (o.h || .8), z + Math.cos(a) * .2]; c.v = [Math.sin(a) * s + (o.dx || 0), 2 + R() * (o.up || 4), Math.cos(a) * s + (o.dz || 0)]; c.r = [R() * 6, R() * 6, R() * 6]; c.w = [(R() - .5) * 16, (R() - .5) * 16, (R() - .5) * 16]; c.s = o.s ? o.s(R) : [.09, .3 + R() * .3, .04]; c.l = c.m = (o.l || 1.4) * (.7 + R() * .6); const q = col[R() * col.length | 0], j = .8 + R() * .35; this.chipM.instanceColor.setXYZ(this.chipI, (q >> 16 & 255) / 255 * j, (q >> 8 & 255) / 255 * j, (q & 255) / 255 * j); this.chipI = (this.chipI + 1) % this.chipN; } this.chipM.instanceColor.needsUpdate = true; }

  equip(id) {
    if (this.sw.stage) this.sw = SWING.slash;
    this.gear.primary = id;
    if (this.gear.weapon.combo==='iris') this.comboFX = this.irisFX ||= new IrisFX(this.scene);
    else if (this.gear.weapon.combo==='dusk') this.comboFX = this.duskFX ||= new DuskFX(this.scene);
    else this.comboFX = null;
    this.hero.equip(id, this.gear.weapon);
    this.far = 0; this.goal = this.path = null;
    if (this.gear.weapon.shot) this.firearms ||= new Firearms(this.scene);
    this.firearms?.select(this.gear.weapon.shot);
    this.ui.weapon(!!this.gear.weapon.shot, this.gear.weapon.combo);
    this.hero.rate = this.P.pace; this.hero.long = this.P.reach;
  }
  /* ---- actions ---- */
  begin(a, input) {
    const p = this.pos; if (a === 'dodge') { if (this.cd.dodge > 0 && !(this.P.k.ghost && this.rolls < 1)) return false; this.rolls = this.cd.dodge > 0 ? this.rolls + 1 : 0; this.P.roll = 3; const d = this.want[0] || this.want[1] ? Math.atan2(this.want[0], this.want[1]) : this.face; this.face = d; this.state = 'dodge'; this.st = 0; this.far = 0; this.cd.dodge = this.P.rollBack; this.dd = [Math.sin(d), Math.cos(d)]; this.hero.stop(); this.snd.dodge(); this.noise(7); this.scatter(p.x, p.y, p.z, 7, [0x8fa39b, 0xb7c7bf], { v: 1.6, h: .1, up: 1.6, l: .35, s: R => [.04, .1 + R() * .1, .04] }); return true; }
    if (this.gear.weapon.combo) return beginCombo(this,input);
    const shot = this.gear.weapon.shot;
    if (shot) {
      if (this.cd.fire > 0) return false;
      if (!shot.pierce) {
        const target = input.byTouch ? this.nearest(shot.range) : this.hover;
        this.face = target ? Math.atan2(target.x-p.x,target.z-p.z) : this.handAim(input,...this.want);
      }
      this.sw = SWING.slash; this.state = 'fire'; this.st = 0; this.cd.fire = shot.interval; this.path = null;
      this.hero.stop(.07); this.firing = true; return true;
    }
    // turn to the cursor, lean toward something worth hitting, and step just far enough to reach it
    let f = Math.atan2(this.aim.x - p.x, this.aim.z - p.z), t = null; if (input.byTouch) { t = this.nearest(4); f = t ? Math.atan2(t.x - p.x, t.z - p.z) : this.face; } else { let best = .55; for (const q of this.targets()) { const d = Math.hypot(q.x - p.x, q.z - p.z), o = Math.abs(angDiff(Math.atan2(q.x - p.x, q.z - p.z), f)); if (d < 3.4 + q.r && (o - (q.home ? .35 : 0) < best || (d < 1.5 && Math.hypot(q.x - this.aim.x, q.z - this.aim.z) < 1.1))) { best = o - (q.home ? .35 : 0); t = q; } } if (t) f = Math.atan2(t.x - p.x, t.z - p.z); }
    const going = this.vel[0] * Math.sin(f) + this.vel[1] * Math.cos(f), gap = t ? Math.hypot(t.x - p.x, t.z - p.z) - t.r - .95 : 9; this.lunge = Math.max(0, Math.min(gap, t ? 1.7 : going > 2 ? 1.05 : .6)); this.turn = f; this.state = 'slash'; this.st = 0; this.did = this.whoosh = false; this.path = null; const back = this.far > 0; this.sw = back ? SWING.back : SWING.slash; this.far = this.sw.far; this.hero.play(back ? 'back' : 'slash'); return true; // sword still on the far side: bring it back the other way
  }
  targets() { return [...this.foes.filter(f => !f.dead), ...this.dummies.filter(d => !d.dead), ...this.breaks]; }
  nearest(r) { let b = null, m = r; for (const t of this.targets()) { const d = Math.hypot(t.x - this.pos.x, t.z - this.pos.z) - (t.home ? 1.5 : 0); if (d < m) { m = d; b = t; } } return b; }
  // the blade crosses in front: everything in its path is thrown the way it was travelling
  strike() {
    this.attack = this.gear.attack(this.sw.dir < 0);
    if (this.sw.stage) this.attack.power *= this.sw.power;
    const p = this.pos, fx = Math.sin(this.face), fz = Math.cos(this.face), D = this.sw.dir, side = this.sw.width ? 0 : D, sx = fz * side, sz = -fx * side, inReach = this.sw.stage ? t => withinCombo(this,t) : t => { const dx = t.x - p.x, dz = t.z - p.z, q = Math.hypot(dx, dz); return q < REACH * this.P.reach + t.r && Math.abs((t.y ?? heightAt(t.x, t.z)) - p.y) < 2 && (q < .9 || Math.abs(angDiff(Math.atan2(dx, dz), this.face)) < ARC); }; let near = null, nd = 9, beast = false, boxed = false, bronze = false, wood = false, straw = false, metal = false, lucky = false; const holy = [];  const touch = t => { const d = Math.hypot(t.x - p.x, t.z - p.z); if (d < nd) { nd = d; near = t; } };
    for (const d of this.dummies) if (!d.dead && inReach(d)) { straw = true; touch(d); const holyD = d.blessed > 0, B = this.P.sword(d), crit = B.crit, dmg = B.dmg * (B.twice ? 2 : 1); if (holyD && !B.judged) holy.push(d); if (B.judged) { d.blessed = 0; d.grace = 0; this.spells.verdict(d); } this.P.took(dmg); lucky ||= crit; d.hp -= dmg; d.hit = 1; d.bar = 3.5; d.tx += sx * .15 + fx * .07; d.tz += sz * .15 + fz * .07; d.vx += sx * 5.4 + fx * 2.4; d.vz += sz * 5.4 + fz * 2.4; this.ui.damage(d.x, 2.45, d.z, dmg, crit); this.scatter(d.x + .42, .95, d.z + .42, crit ? 34 : 24, [0xf0c060, 0xd9a040, 0xffdf98, 0xb07c34], { v: 2, up: 3.2, dx: sx * 3.6 + fx * 1.2, dz: sz * 3.6 + fz * 1.2, l: .8, s: R => [.034, .18 + R() * .26, .034] }); if (d.hp <= 0) { d.dead = 5; d.m.visible = false; this.cols.splice(this.cols.indexOf(d.c), 1); this.scatter(d.x, .8, d.z, 46, [0xd4ae62, 0xb98f48, 0x6b4c33, 0xc9b489], { v: 3.4, h: 1.4, l: 2, dx: sx * 3, dz: sz * 3 }); this.snd.smash(0, [d.x, d.z]); this.snd.smash(1, [d.x, d.z]); } }
    this.noise(11); for (const f of this.foes) if (!f.dead && inReach(f)) { metal = true; if (f.hound) { beast = true; boxed ||= f.state === 'coffin'; } else bronze = true; touch(f); const B = this.P.sword(f), crit = B.crit, dmg = B.dmg; if (f.blessed > 0 && !B.judged) holy.push(f); if (B.judged) { f.blessed = 0; f.grace = 0; this.spells.verdict(f); } this.P.took(dmg * (B.twice ? 2 : 1)); lucky ||= crit; f.poise += this.P.v('sg') / 100; if (B.twice) { f.hurt(B.dmg, 0, 0, this, true); this.ui.damage(f.x, f.y + (f.top || 3.0) + .75, f.z, B.dmg, crit); } f.hurt(dmg, sx * .8 + fx * .7, sz * .8 + fz * .7, this); this.ui.damage(f.x, f.y + (f.top || 3.0) + .2, f.z, dmg, crit); this.scatter(f.x + .35, f.y + 1.2, f.z + .35, crit ? 22 : 14, [0xd8c29a, 0xa98a5e, 0x7a4c38, 0x5a4030], { v: 1.9, up: 3, dx: sx * 3.4 + fx * 1.2, dz: sz * 3.4 + fz * 1.2, l: .7, s: R => [.05, .10 + R() * .16, .02] }); this.scatter(f.x + .2, f.y + 1.9, f.z + .2, crit ? 12 : 6, [0xffd27a, 0xffa53c, 0xfff0c0], { v: 2.6, h: .3, up: 3.4, dx: sx * 4, dz: sz * 4, l: .38, s: () => [.022, .09, .022] }); }
    for (const f of this.foes) if (f.off && f.off.rest < 9) { const b = { x: f.off.c.x, y: f.off.c.y, z: f.off.c.z, r: .3 }; if (inReach(b)) { touch(b); metal = bronze = true; f.off.rest = 0; f.off.v.set(sx * 3 + fx * 2, 2.6, sz * 3 + fz * 2); f.off.w.set(fz * 6 + (Math.random() - .5) * 4, (Math.random() - .5) * 6, -fx * 6); f.shiver = .03; this.snd.thud(1, [b.x, b.z]); } }
    for (const b of this.breaks) if (!b.burst && inReach(b)) { wood = true; touch(b); b.burst = .085; b.dir = [sx * 3.6 + fx * 2, sz * 3.6 + fz * 2]; }
    for (const t of holy) this.spells.repay(t); if (!near) return; const a = Math.atan2(near.x - p.x, near.z - p.z), r = Math.max(.7, nd - near.r * .6), X = p.x + Math.sin(a) * r, Z = p.z + Math.cos(a) * r, Y = p.y + (beast && !bronze ? .95 : metal ? 1.3 : straw ? 1.15 : .75);
    if (this.sw.stage) {
      this.comboFX.hit(this,X,Y,Z);
      this.snd.cut(boxed ? 'wood' : metal ? 'flesh' : straw ? 'straw' : 'wood', D, [X,Z], lucky);
      if (bronze) this.snd.dent(D,[X,Z],lucky);
      return;
    }
    this.stop = metal ? .095 : straw ? .085 : .07; this.snd.hold(this.stop * .97); this.punch = 1; this.jolt(sx * .8 + fx * .6, sz * .8 + fz * .6, 13); this.flash = { x: X, y: Y + .3, z: Z, k: 1 }; const q = this.ui.cam.quaternion, v = this.v3 || (this.v3 = new THREE.Vector3()); v.set(sx, this.sw.up, sz).applyQuaternion(q.clone().invert()); this.spark.position.set(X, Y, Z).add(v.clone().set(0, 0, 1.2).applyQuaternion(q)); this.spark.quaternion.copy(q); this.spark.rotateZ(Math.atan2(v.y, v.x)); this.spark.scale.setScalar(D > 0 ? 1 : .72); this.spark.visible = true; this.spark.material.uniforms.p.value = 0; this.snd.cut(boxed ? 'wood' : metal ? 'flesh' : straw ? 'straw' : 'wood', D, [X, Z], lucky); if (bronze) this.snd.dent(D, [X, Z], lucky);
  }
  mend(n) { const d = Math.round(this.P.heal(n)); if (d > 0) this.ui.pop(this.pos.x, this.pos.y + 2.5, this.pos.z, '+' + d, 'heal', 1.1, 52); }
  // a blow that no blade struck. sx, sz: which way it throws them, and how hard
  smite(t, dmg, sx, sz, o = {}) {
    if (o.el && t.max) { dmg *= o.el === 'fate' ? 1 : this.P.element(o.el, t); dmg = Math.floor(dmg) + (Math.random() < dmg % 1 ? 1 : 0); if (!dmg) return; if (o.el === 'chaos') this.P.leech(dmg * this.P.v('kl') / 100); this.P.dealt(dmg); }
    if (t.home) { if (t.dead) return; const crit = !o.quiet && !this.P.k.noluck && !this.P.k.dark && Math.random() < .12; if (crit) dmg = Math.round(dmg * 1.5); t.hurt(dmg, sx, sz, this, o.quiet && !o.rail); this.ui.damage(t.x, t.y + (t.top || 3.0) + .2, t.z, dmg, crit || o.big, o.cls); if (!o.quiet) { if (!o.soft) this.snd.cut('flesh', 1, [t.x, t.z], o.big); this.scatter(t.x, t.y + 1.3, t.z, 16, [0xd8c29a, 0xa98a5e, 0x7a4c38, 0x5a4030], { v: 2.6, up: 4, dx: sx * 2, dz: sz * 2, l: .8, s: R => [.05, .10 + R() * .16, .02] }); } }
    else if (t.max) { if (t.dead) return; t.hp -= dmg; t.hit = 1; t.bar = 3.5; t.vx += sx * 5; t.vz += sz * 5; this.ui.damage(t.x, 2.45, t.z, dmg, o.big, o.cls); this.scatter(t.x + .3, .95, t.z + .3, o.quiet ? 5 : 22, [0xf0c060, 0xd9a040, 0xffdf98, 0xb07c34], { v: 2.2, up: 3.4, dx: sx * 2, dz: sz * 2, l: .8, s: R => [.034, .18 + R() * .26, .034] }); if (!o.quiet && !o.soft) this.snd.cut('straw', 1, [t.x, t.z], false); if (t.hp <= 0) { t.dead = 5; t.m.visible = false; this.cols.splice(this.cols.indexOf(t.c), 1); this.scatter(t.x, .8, t.z, 46, [0xd4ae62, 0xb98f48, 0x6b4c33, 0xc9b489], { v: 3.4, h: 1.4, l: 2 }); this.snd.smash(0, [t.x, t.z]); } }
    else if (!t.burst) { t.burst = .05; t.dir = [sx * 3, sz * 3]; }
  }
  // the first ringer is dead: the light comes down, his wounds close, and the town holds still while a card is chosen
  ascend(raw) {
    const a = this.rite; this.rite += raw; const T = .95, C = 2.5; if (a < T && this.rite >= T) { this.level = 2; this.onPoints?.(); this.safe = 6; this.hp = this.maxHp; this.spells.ascend(); this.hero.hit.value = 1; this.punch = 1.4; this.jolt(0, 1, 18); this.snd.play('level', { w: .2, vary: 0 }); this.ui.level?.(2); }
    if (this.rite >= C) { this.rite = 0; this.paused = true; this.onLevel?.(); } return this.rite > T ? Math.max(.06, 1 - (this.rite - T) / (C - T - .3)) : 1;
  }
  // holding the right button: the left hand works, the feet are slow, the sword waits
  channel(dt, input) {
    const K = this.P.k, S0 = this.spell && !K.severed && SPELLS[this.spell], S = S0 && { drain: K.bloodprice ? 0 : S0.drain * Math.max(.3, 1 - this.P.v('mc') / 100), blood: K.bloodprice || !S0.drain ? (S0.blood || 12) * Math.max(.25, 1 - this.P.v('kc') / 100) : 0 }, veins = K.vessel ? this.P.ward : this.hp, hold = !!S && input.hold() && !this.fallen, fresh = input.castNew; input.castNew = false; if (!hold || (S.drain && this.mana >= 30)) this.dry = false;
    if (this.state === 'channel') {
      if ((this.hum = (this.hum || 0) - dt) <= 0) { this.hum = .4; this.noise(8); } input.lmbNew = false; if (input.act === 'slash') input.act = null; this.goal = null; if (!hold) this.state = 'free';
      else if (S.drain) { this.rest = .55; this.mana -= S.drain * dt; if (this.mana <= 0) { this.mana = 0; this.dry = true; this.state = 'free'; this.ui.no('spell'); } }
      else if (K.vessel) { this.P.wardT = 2; this.P.ward = Math.max(0, this.P.ward - S.blood * dt); if (this.P.ward <= 0) { this.dry = true; this.state = 'free'; this.ui.no('spell'); } } else { this.hp -= S.blood * dt; if (this.hp <= 5) { this.hp = 5; this.dry = true; this.state = 'free'; this.ui.no('spell'); } }
    } else {
      const ready = S && (S.drain ? this.mana >= 12 : veins > 10) && !this.dry, idle = this.state === 'free' || (this.state === 'slash' && this.st > this.sw.dodge);
      if (hold && ready && idle) { this.state = 'channel'; this.st = 0; this.far = 0; this.goal = null; this.legs = this.face; input.act = null; this.hero.stop(.14); this.spells.start(this.spell); } else if (fresh && this.spell && !ready) this.ui.no('spell');
    }
    if (this.state !== 'channel') { this.rest -= dt; if (this.rest <= 0) this.mana = Math.min(this.maxMana, this.mana + 11 * (1 + this.P.v('mr') / 100) * (K.silver ? .7 : 1) * dt); }
  }
  // the hand is a man's height above the street, so aim at where the cursor sits at that height
  handAim(input, wx, wz) { const p = this.pos; if (input.byTouch) { const t = this.nearest(10); return t ? Math.atan2(t.x - p.x, t.z - p.z) : Math.hypot(wx, wz) > .05 ? Math.atan2(wx, wz) : this.face; } const x = this.aim.x + 1.04 - p.x, z = this.aim.z + 1.04 - p.z; return Math.hypot(x, z) > .5 ? Math.atan2(x, z) : this.face; }
  learn(k) { this.spell = k; this.mana = this.maxMana; this.dry = false; this.paused = false; this.safe = Math.max(this.safe, 1.6); this.stop = 0; this.ui.spell(k, SPELLS[k]); }
  /* ---- the ring, and what it does ---- */
  toll(f, R, big, n) {
    const y = f.y, near = f.near(this); this.waves.push({ x: f.x, y: y + .1, z: f.z, r: .35, R, k: 1, big, from: f, done: new Set([f]) }); if (this.waves.length > 6) this.waves.shift(); this.snd.toll(n, f.crack, [f.x, f.z], big); if (near > .3) { const d = Math.hypot(this.pos.x - f.x, this.pos.z - f.z) || 1; this.jolt((this.pos.x - f.x) / d, (this.pos.z - f.z) / d, 9 * near * big); this.punch = Math.max(this.punch, .7 * near); }
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + Math.random() * .2; this.scatter(f.x + Math.sin(a) * .9, y, f.z + Math.cos(a) * .9, 1, [0x9fb3aa, 0xb7c7bf, 0x7f918a], { v: .3, h: .05, up: 2 + big, dx: Math.sin(a) * 5.5, dz: Math.cos(a) * 5.5, l: .42, s: Q => [.03, .10 + Q() * .10, .03] }); }
    for (const c of this.crows) if (!c.f && Math.hypot(c.h[0] - f.x, c.h[2] - f.z) < 13) { c.f = 1; const a = Math.atan2(c.h[0] - f.x, c.h[2] - f.z) + (this.R() - .5); c.v = [Math.sin(a) * 5, 4.4 + this.R() * 2, Math.cos(a) * 5]; c.g.rotation.set(0, a, 0); c.fl = -this.R() * .25; if (this.R() < .5) this.snd.wings([c.h[0], c.h[2]]); }
  }
  // a harmless ring that shows a sound travelling. probe: the hound that is listening for what comes back
  echo(x, y, z, R, k = 1, probe = null) { this.echoes.push({ x, y, z, r: .3, R, k0: k, k, probe, hit: false }); if (this.echoes.length > 5) this.echoes.shift(); }
  // everything you do has a loudness, in metres. Standing still has none
  noise(R, x, z) { if (x === undefined) { R *= this.P.quiet; x = this.pos.x; z = this.pos.z; if (R <= 0) return false; } let any = false; for (const f of this.foes) if (f.hear && f.on && Math.abs(f.y - this.pos.y) < 2.5 && f.hear(x, z, R, this)) any = true; return any; }
  ripple(dt) {
    const p = this.pos; this.nt -= dt; for (const w of [...this.echoes]) { w.r += (w.probe ? 9 : 5.5) * dt; w.k = w.k0 * Math.min(1, Math.max(0, (w.R - w.r) / (w.R * .4))); if (w.probe && !w.hit) { const d = Math.hypot(p.x - w.x, p.z - w.z); if (d < w.r && Math.abs(p.y - w.y) < 1.6) { if (this.state === 'dodge' && this.st < .42) { if (d + .5 < w.r) w.hit = true; } else { w.hit = true; if (!this.fallen) { this.echo(p.x, p.y + .1, p.z, 2, .9); w.probe.found(this); } } } } if (w.r >= w.R) this.echoes.splice(this.echoes.indexOf(w), 1); } for (const w of [...this.waves]) { w.r += WAVE * dt * (1.15 - .4 * w.r / w.R); w.k = Math.min(1, Math.max(0, (w.R - w.r) / (w.R * .3)) ** .8); if (w.r >= w.R) { this.waves.splice(this.waves.indexOf(w), 1); continue; } const at = (o, y, pad) => !w.done.has(o) && Math.abs((y ?? w.y) - w.y) < 1.4 && Math.hypot(o.x - w.x, o.z - w.z) - (pad || 0) < w.r;
      if (!w.done.has(p) && Math.abs(p.y - w.y) < 1.4) { const d = Math.hypot(p.x - w.x, p.z - w.z); if (d - .25 < w.r) { const slip = this.state === 'dodge' && this.st < .42; if (slip) { if (d + .45 < w.r) w.done.add(p); } else { w.done.add(p); if (d < w.R - .15) this.wound((p.x - w.x) / (d || 1), (p.z - w.z) / (d || 1), w); } } }
      for (const b of this.breaks) if (at(b, b.y, .2)) { w.done.add(b); if (!b.burst) { const d = Math.hypot(b.x - w.x, b.z - w.z) || 1; b.burst = .06; b.dir = [(b.x - w.x) / d * 5, (b.z - w.z) / d * 5]; } }
      for (const d of this.dummies) if (at(d, heightAt(d.x, d.z))) { w.done.add(d); const q = Math.hypot(d.x - w.x, d.z - w.z) || 1; d.vx += (d.x - w.x) / q * 6; d.vz += (d.z - w.z) / q * 6; }
      for (const f of this.foes) if (at(f, f.y)) { w.done.add(f); if (f.heard) { f.heard(this); continue; } f.thv += 1.6; f.phv -= 3; f.shiver = Math.max(f.shiver, .008); this.snd.hum([f.x, f.z]); } }
  }
  wound(dx, dz, w) {
    if ((this.safe > 0 && this.hurtBy !== w.from) || this.fallen || this.P.grace > 0) return; const dmg = this.P.stand(w.dmg || RING, w.from); if (dmg === null) return; this.hp = Math.max(0, this.hp - dmg); if (this.hp < .5) this.hp = 0;
    if (this.hp <= 0 && this.P.k.borrowed && this.P.borrow <= 0) { this.hp = 1; this.P.borrow = 60; this.P.grace = 2; this.ui.pop(this.pos.x, this.pos.y + 2.7, this.pos.z, 'Not yet', 'pale', 1.6, 60); this.snd.play('sealed', { w: .1, vary: 0 }); }
    if (this.hp > 0 && this.P.k.unbowed) { this.safe = .5; this.hurtBy = w.from; this.hero.hit.value = 1; this.punch = .7; this.jolt(dx, dz, 9); this.snd.wound(); this.ui.hurt?.(); return; } this.safe = 1.15; this.hurtBy = w.from; /* every ring of one wraith's combo can land; the pause only guards against the others */ { const kn = Math.max(0, 1 - this.P.v('kn') / 100); this.kb = [dx * 7.5 * w.big * kn, dz * 7.5 * w.big * kn]; } this.state = this.hp > 0 ? 'hurt' : 'fallen'; this.st = 0; this.path = this.goal = null; this.far = 0; this.hero.stop(); this.hero.ribbon.s.length = 0; this.hero.hit.value = 1; this.hero.play(this.hp > 0 ? 'hurt' : 'dead'); this.daze = 1; this.stop = .07; this.punch = 1; this.jolt(dx, dz, 16); this.hp > 0 ? this.snd.wound() : this.snd.fallen(); this.scatter(this.pos.x, this.pos.y + 1.2, this.pos.z, 12, [0x8e2a20, 0x5e1a14, 0xc9b489], { v: 2, up: 3, dx: dx * 3, dz: dz * 3, l: .8, s: R => [.04, .08 + R() * .12, .03] }); this.ui.hurt?.();
    if (this.hp <= 0) { this.fallen = 1e-3; this.ui.caption({ n: 'The bell calls you back', d: 'Every soul comes back.' }, 4); }
  }
  rise() { this.fallen = 0; this.state = 'free'; this.st = 0; this.hp = this.maxHp; this.mana = this.maxMana; this.pos.set(...(this.start || [0, 0, 9.2])); this.face = .8; this.vel = [0, 0]; this.kb = [0, 0]; this.safe = 2; this.hurtBy = null; this.waves.length = this.echoes.length = 0; this.hero.stop(.01); this.onRise?.(); this.P.ward = this.P.max; this.calmT = 0; for (const f of this.foes) this.wakeUp(f); this.snd.town(); }
  met(f) { if (f.hound) { if (!this.told.hound) { this.told.hound = 1; this.ui.caption({ n: 'Coffin Hound', d: 'It is blind. When he knocks twice, it leaps at the last sound you made: the pale ring. Roll away and hold still.' }, 5.5); } return; } if (!this.told.met) { this.told.met = 1; this.ui.caption({ n: 'Bellwraith', d: 'He strikes his own head. Get outside the gold circle, or roll through the ring.' }, 5.5); } }
  wakeUp(f) { f.reset(); f.on = null; this.P.toughen(f); }
  // every kill is worth experience, and every level three points for the tree
  gain(n) { this.xp += n * (1 + this.P.v('xp') / 100); let up = 0; while (this.xp >= need(this.level)) { this.xp -= need(this.level); this.level++; up++; } if (!up) return; this.hp = Math.max(this.hp, this.P.k.wound ? 1 : this.maxHp); this.mana = this.maxMana; this.ui.level?.(this.level); this.snd.play('level', { g: .55, w: .2, vary: 0 }); this.hero.hit.value = 1; this.onPoints?.(PER * up); }
  slain(f) { this.P.kill = 5; this.P.leech(this.P.v('lk') + this.gear.kill(this.level)); if (this.level > 1) this.gain(f.hound ? 120 : 100); this.stop = .16; this.punch = 1; this.snd.drop(f); if (!f.hound) this.snd.dying([f.x, f.z]); this.jolt(Math.sin(f.face), Math.cos(f.face), 14); if (this.level === 1 && !this.rite) { this.rite = 1e-3; this.spells.draw(f); } }
  knell(f) { if (!f.hound) this.snd.knell([f.x, f.z]); if (this.hp < this.maxHp && !this.fallen) { this.mend(15); this.snd.light(); } if (this.foes.every(q => q.dead) && !this.told.all) { this.told.all = 1; setTimeout(() => this.ui.caption({ n: 'The town is quiet', d: 'For now. They will wake again, and stronger.' }, 5), 2600); } }

  jolt(x, z, px) { const l = Math.hypot(x, z) || 1; this.kick = [x / l * px, z / l * px]; }
  shatter(b) { this.breaks.splice(this.breaks.indexOf(b), 1); this.cols.splice(this.cols.indexOf(b.c), 1); this.scene.remove(b.m); const pot = b.t === 'pot'; this.scatter(b.x, b.y + .15, b.z, pot ? 20 : 30, pot ? [0x9c7a4e, 0x7d5f3a, 0xd8c69c] : [0x7d5b3b, 0x4a3526, 0x9a7650, 0x3a2a1d], { v: 2.4, up: 4.4, dx: b.dir[0], dz: b.dir[1], l: 2.2, s: pot ? R => [.12 + R() * .12, .14 + R() * .12, .03] : R => [.11, .3 + R() * .45, .04] }); this.snd.smash(pot, [b.x, b.z]); this.noise(13, b.x, b.z); this.regrid = .1; }

  update(dt, input, basis) {
    this.firearms?.update(dt);
    this.irisFX?.update(dt); this.duskFX?.update(dt);
    // things that keep real time while the blow hangs: flash, camera, and whatever is about to come apart
    const raw = this.raw = dt; if (this.spark.visible) { const u = this.spark.material.uniforms.p; u.value += raw / .15; if (u.value >= 1) this.spark.visible = false; } this.flash.k *= Math.exp(-raw * 13); this.punch *= Math.exp(-raw * 11); for (let i = 0; i < 2; i++) this.kick[i] *= Math.exp(-raw * 12);
    for (const b of [...this.breaks]) if (b.burst > 0) { b.burst -= raw; const m = b.m.material.uniforms.uHit; if (m) m.value = Math.max(0, b.burst / .085) ** 1.5; b.m.position.x = b.x + (Math.random() - .5) * .07; b.m.position.z = b.z + (Math.random() - .5) * .07; if (b.burst <= 0) this.shatter(b); }
    if (this.rite && !this.fallen) dt *= this.ascend(raw); if (this.stop > 0) { this.stop -= dt; dt *= .03; } const p = this.pos, h = this.hero; this.P.update(dt); if (this.foes.length && this.foes.every(q => q.dead)) { this.calmT += dt; if (this.calmT > 30) { let n = 0; for (const f of this.foes) if (Math.hypot(f.home[0] - p.x, f.home[1] - p.z) > 15) { this.wakeUp(f); n++; } if (n) { this.calmT = 0; this.told.all = 0; this.ui.caption({ n: 'They are awake again', d: 'Whatever you kill here comes back a little stronger.' }, 4.5); } } } else this.calmT = 0; for (const k in this.cd) this.cd[k] = Math.max(0, this.cd[k] - dt); if (this.regrid && (this.regrid -= dt) <= 0) { this.regrid = 0; this.grid(); }
    // where the player wants to go
    const [ix, iy] = input.dir(); let wx = basis.r[0] * ix + basis.f[0] * iy, wz = basis.r[1] * ix + basis.f[1] * iy; if (this.fallen) { wx = wz = 0; input.act = null; input.lmbNew = false; this.path = this.goal = null; this.fallen += dt; if (this.fallen > 3.5) this.rise(); } this.safe = Math.max(0, this.safe - dt); this.daze = Math.max(0, this.daze - raw / 1.5); this.dim = this.fallen ? Math.min(1, Math.max(0, (this.fallen - 2.1) / 1.1)) : Math.max(0, this.dim - raw / .9); if (ix || iy) this.path = this.goal = null; this.hover = this.pick();
    const press = !this.fallen && (input.lmb || input.lmbNew), fresh = input.lmbNew; // a tap shorter than one frame still counts
    // one press is one swing; only a button that is still down when the next swing is ready asks for another
    this.held = input.lmb ? (this.held || 0) + raw : 0; const shot = this.gear.weapon.shot, rail = shot?.pierce, combo = this.gear.weapon.combo, again = shot ? this.state === 'free' && !this.cd.fire : (combo || this.held > .38) && (this.state === 'free' || (this.state === 'slash' && this.st > this.sw.again));
    if (this.clickMove && press && !input.k.has('ShiftLeft')) { if (input.lmbNew && this.hover && this.state !== 'channel') { this.goal = this.hover; this.goalHit = false; } else if (input.lmbNew || !this.goal) { this.goal = null; this.pathT = (this.pathT || 0) - dt; const d = Math.hypot(this.aim.x - p.x, this.aim.z - p.z); if (input.lmbNew || this.pathT <= 0) { this.pathT = .2; this.path = d < .5 ? null : this.walkLine(p.x, p.z, this.aim.x, this.aim.z) ? [[this.aim.x, this.aim.z]] : this.findPath(this.aim.x, this.aim.z); if (input.lmbNew && this.path) { this.mark.position.set(this.aim.x, this.aim.y + .06, this.aim.z); this.mark.visible = true; this.mark.material.uniforms.p.value = 0; } } } input.lmbNew = false; }
    else if (press || ((rail || combo) && input.k.has('KeyJ') && !this.fallen)) {
      // Two fast taps after the opener may request both remaining moves.
      if (combo && fresh && this.state === 'slash' && this.sw.stage === 1 && input.act === 'slash') input.comboThird = true;
      if ((fresh || (again && !input.act)) && this.state !== 'channel' && !(combo && input.act === 'dodge')) input.queue('slash');
      input.lmbNew = false;
    }
    if (this.goal) { const g = this.goal, d = Math.hypot(g.x - p.x, g.z - p.z); if (g.dead || (g.m && !g.m.parent)) this.goal = null; else if (d < (shot ? shot.range : 1.9 + g.r)) { this.path = null; if (!this.goalHit || again) { this.goalHit = true; if (!input.act) input.queue('slash'); } if (!press) this.goal = null; } else if (!this.path || (this.pathT -= dt) <= 0) { this.pathT = .3; this.path = this.walkLine(p.x, p.z, g.x, g.z) ? [[g.x, g.z]] : this.findPath(g.x, g.z); } }
    if (this.path?.length) { const [tx, tz] = this.path[0], dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz); if (d < .22) { this.path.shift(); } else { wx = dx / d; wz = dz / d; } }
    this.want = [wx, wz]; let sp = Math.min(1, Math.hypot(wx, wz));
    input.tick(dt); this.st += dt * (this.state === 'slash' ? this.P.pace : 1); if (this.far > 0) this.far -= dt; const busy = this.state !== 'free';
    // A late tap survives the recharge. An earlier tap must not fire long after release.
    if (rail && input.act === 'slash' && this.cd.fire > .16) input.take();
    const queued = rail && input.act === 'slash' && this.cd.fire > 0;
    if (input.act && !queued) { const a = input.act, can = !busy || (rail && this.state === 'fire' && a === 'dodge') || (this.state === 'slash' && (a === 'dodge' ? this.st < this.sw.wind * .6 || this.st > this.sw.dodge : this.st > this.sw.again)) || (this.state === 'channel' && a === 'dodge') || (this.state === 'dodge' && this.st > .36 && a !== 'dodge') || (this.state === 'hurt' && this.st > (a === 'dodge' ? .20 : .30)); if (can) { input.take(); this.begin(a, input); } }
    if (input.comboThird) {
      if (this.state === 'slash' && this.sw.stage === 2 && !input.act) input.queue('slash');
      if (this.state !== 'slash' || this.sw.stage !== 1 || input.act !== 'slash') input.comboThird = false;
    }
    this.channel(dt, input);
    let vx = 0, vz = 0, tumble = 0;
    if (this.state === 'free') { vx = wx * SPEED * this.P.speed; vz = wz * SPEED * this.P.speed; if (sp > .05) { const t = Math.atan2(wx, wz); this.face += angDiff(t, this.face) * Math.min(1, dt * 14); } }
    else if (this.state === 'channel') { { const q = SPEED * .36 * this.P.speed * (1 + this.P.v('cw') / 100); vx = wx * q; vz = wz * q; } this.face += angDiff(this.handAim(input, wx, wz), this.face) * Math.min(1, dt * 11); }
    else if (this.state === 'fire') {
      const speed = SPEED * (rail ? this.P.speed : .55);
      vx = wx * speed; vz = wz * speed;
      if (this.st >= .16) this.state = 'free';
    }
    else if (this.state === 'dodge') { const D = .44, t = this.st / D; if (t >= 1) this.state = 'free'; else { const v = 12.5 * this.P.rollFar * (1 - t * t * .75); vx = this.dd[0] * v; vz = this.dd[1] * v; tumble = Math.max(.001, t); } }
    else if (this.state === 'slash' && this.sw.stage) {
      const forward = advanceCombo(this,dt);
      const mobility = Math.max(0,Math.min(1,(this.st-this.sw.hit-.018)/.115));
      const step = mobility*SPEED*this.P.speed;
      h.comboWalk = mobility*sp;
      vx = Math.sin(this.turn)*forward + wx*step; vz = Math.cos(this.turn)*forward + wz*step;
    }
    else if (this.state === 'slash') { const t = this.st, w = this.sw; if (t < w.wind + .03) this.face += angDiff(this.turn, this.face) * Math.min(1, dt * 34); if (t < w.step) { const v = 2 * this.lunge / w.step * (1 - t / w.step) * this.P.pace; vx = Math.sin(this.turn) * v; vz = Math.cos(this.turn) * v; }
      if (!this.whoosh && t > w.hit - .115) { this.whoosh = true; this.snd.swing(w.dir); this.noise(7.5); } if (!this.did && t >= w.hit) { this.did = true; dt = Math.max(0, dt - (t - w.hit)); this.st = w.hit; this.jolt(Math.cos(this.face) * w.dir + Math.sin(this.face), Math.cos(this.face) - Math.sin(this.face) * w.dir, 3.5); this.strike(); this.scatter(p.x + Math.sin(this.face) * .5, p.y, p.z + Math.cos(this.face) * .5, 4, [0x9fb3aa, 0x7f918a], { v: 1.6, h: .05, up: 1.2, l: .3, s: R => [.03, .07 + R() * .06, .03] }); }
      if (t >= w.move && sp > .05) { this.state = 'free'; h.stop(.16); this.far = Math.min(this.far, .10); } else if (t >= w.end) this.state = 'free'; }
    else if (this.state === 'hurt') { const t = this.st; vx = this.kb[0] * Math.max(0, 1 - t / .3); vz = this.kb[1] * Math.max(0, 1 - t / .3); this.face += angDiff(Math.atan2(-this.kb[0], -this.kb[1]), this.face) * Math.min(1, dt * 16); if (t > .42) this.state = 'free'; }
    else if (this.state === 'fallen') { const t = this.st; vx = this.kb[0] * Math.max(0, 1 - t / .4); vz = this.kb[1] * Math.max(0, 1 - t / .4); }
    const tracking = rail && input.live && (this.state === 'free' || this.state === 'fire') && (input.pointed || input.byTouch || this.firing);
    const ac = this.state === 'free' || this.state === 'channel' || tracking ? Math.min(1, dt * 14) : 1; this.vel[0] += (vx - this.vel[0]) * ac; this.vel[1] += (vz - this.vel[1]) * ac; const n = Math.ceil(Math.hypot(...this.vel) * dt / .2) || 1; for (let i = 0; i < n; i++) { p.x += this.vel[0] * dt / n; p.z += this.vel[1] * dt / n; this.push(p, R0); if (this.state !== 'dodge') for (const f of this.foes) if (!f.dead && f.on) { const dx = p.x - f.x, dz = p.z - f.z, q = Math.hypot(dx, dz) || .01, o = R0 + f.r - q; if (o > 0) { p.x += dx / q * o * .6; p.z += dz / q * o * .6; f.x -= dx / q * o * .4; f.z -= dz / q * o * .4; } } } this.limit?.(p); const gy = heightAt(p.x, p.z); p.y += (gy - p.y) * Math.min(1, dt * 18); if (Math.abs(gy - p.y) > 1.2) p.y = gy;
    h.comboMove = combo && this.state === 'slash' ? this.sw : null;
    if (h.comboMove) resolveCombo(this);
    h.comboTime = this.st;
    if (tracking) this.face = bearing(this,input);
    const v = Math.hypot(...this.vel) / SPEED / (this.state === 'free' ? this.P.speed : 1); h.root.position.copy(p); { // feet walk where they are going, forwards or backwards; the rest of him faces what he is aiming at
      const ch = this.state === 'channel', strafe = ch || tracking; let to = this.face, back = 1; if (strafe && v > .06) { const m = Math.atan2(this.vel[0], this.vel[1]), q = angDiff(m, this.face); if (Math.abs(q) > (this.wasBack ? 1.45 : 1.75)) { back = -1; to = m + Math.PI; } else to = m; } this.wasBack = back < 0; if (strafe) {
        this.legs += angDiff(to,this.legs) * Math.min(1,dt*(tracking ? 18 : 11));
        if (tracking) this.legs = this.face - Math.max(-1.07,Math.min(1.07,angDiff(this.face,this.legs)));
      } else if (this.state === 'free') this.legs += angDiff(this.face, this.legs) * Math.min(1, dt * 18); else this.legs = this.face; h.root.rotation.y = this.legs; h.steer(ch, this.face, angDiff(this.face, this.legs), this.spell, back); }
    h.fireTime = rail ? (this.firing ? 0 : this.firearms.rail.age) : this.state === 'fire' ? this.st : -1;
    if (tracking) h.back = this.wasBack ? -1 : 1;
    if (h.comboMove && wx*Math.sin(this.face)+wz*Math.cos(this.face)<-.1) h.back = -1;
    h.tumble = tumble; h.update(dt, h.comboMove ? h.comboWalk : tracking || this.state === 'free' || this.state === 'channel' ? Math.min(1, v) : 0, p.y); if ((this.state === 'free' || this.state === 'channel') && v > .3) { this.stepAcc += v * SPEED * dt; if (this.stepAcc > 1.75) { this.stepAcc = 0; if (this.state === 'free') this.noise(9); this.snd.step((this.land && this.land.soft(p.x, p.z)) || (p.x > 12.6 && p.x < 30 && p.z < -18.5 && p.z > -51) || (p.x > 17.4 && p.x < 32 && p.z > -16 && p.z < -1.8)); if (p.y < .1) this.scatter(p.x, .02, p.z, 2, [0x9fb3aa], { v: .9, h: .05, up: .8, l: .25, s: R => [.03, .08 + R() * .06, .03] }); } }
    if (h.comboMove) this.comboFX.follow(this);
    if (rail) this.firearms.aim(this,input);
    else if (this.firing) this.firearms.fire(this);
    this.firing = false;
    if (this.state !== 'channel') this.spells.stop(); this.spells.update(dt, raw); this.ripple(dt); for (const f of this.foes) { const q = Math.hypot(f.x - p.x, f.z - p.z), on = q < 30; f.show(on); if (on) f.update(dt, this); } if (this.oven && this.hp < this.maxHp && !this.fallen && (this.wells || [this.oven]).some(q => Math.hypot(p.x - q[0], p.z - q[1]) < (q[2] || 2.6))) { this.heal += dt; if (this.heal > .55) { this.heal = 0; this.mend(20 * (1 + this.P.v('ov') / 100)); this.snd.light(); } } else this.heal = 0;
    this.props(dt); this.shake = Math.max(0, this.shake - dt * 1.9);
  }
  pick() { let b = null, m = .95; for (const t of [...this.foes, ...this.dummies, ...this.breaks]) { if (t.dead) continue; const d = t.home || (this.gear.weapon.shot && t.max) ? Math.min(Math.hypot(t.x - this.aim.x, t.z - this.aim.z), Math.hypot(t.x - this.aim.x - .9, t.z - this.aim.z - .9)) - .3 : Math.hypot(t.x - this.aim.x, t.z - this.aim.z); if (d < m) { m = d; b = t; } } return b; }
  props(dt) {
    const p = this.pos, o = this.o3;
    for (const d of this.dummies) { if (d.dead > 0) { d.dead -= dt; if (d.dead <= 0) { if (Math.hypot(d.x - p.x, d.z - p.z) < 1.3) { d.dead = .5; continue; } d.dead = 0; d.hp = d.max; d.m.visible = true; d.rise = 1; this.cols.push(d.c); } continue; } d.vx += (-d.tx * 230 - d.vx * 7.5) * dt; d.vz += (-d.tz * 230 - d.vz * 7.5) * dt; d.tx += d.vx * dt; d.tz += d.vz * dt; const c = Math.cos(d.m.rotation.y), s = Math.sin(d.m.rotation.y); if (d.bend) d.bend(d.tx, d.tz); else { d.m.rotation.x = (d.tx * s + d.tz * c) * .9; d.m.rotation.z = -(d.tx * c - d.tz * s) * .9; } d.hit = Math.max(0, d.hit - (this.raw || dt) * 17); d.m.material.uniforms.uHit.value = d.hit; if (d.bar > 0) d.bar -= dt; if (d.rise > 0) { d.rise = Math.max(0, d.rise - dt * 3); d.m.scale.set(1, 1 - d.rise * .9, 1); } }
    let any = false; for (let i = 0; i < this.chipN; i++) { const c = this.chips[i]; if (c.l <= 0) continue; any = true; c.l -= dt; c.v[1] -= 15 * dt; for (let a = 0; a < 3; a++) { c.p[a] += c.v[a] * dt; c.r[a] += c.w[a] * dt; } const g = heightAt(c.p[0], c.p[2]) + .04; if (c.p[1] < g) { c.p[1] = g; c.v[1] *= -.32; c.v[0] *= .6; c.v[2] *= .6; c.w = c.w.map(w => w * .5); } o.position.set(...c.p); o.rotation.set(...c.r); const k = c.l <= 0 ? 0 : Math.min(1, c.l * 4); o.scale.set(c.s[0] * k, c.s[1] * k, c.s[2] * k); o.updateMatrix(); this.chipM.setMatrixAt(i, o.matrix); } this.chipM.visible = any; if (any) this.chipM.instanceMatrix.needsUpdate = true;
    if (this.mark.visible) { const u = this.mark.material.uniforms.p; u.value += dt * 2.2; if (u.value >= 1) this.mark.visible = false; }
    for (const c of this.crows) { c.t += dt; if (!c.f) { const n = Math.hypot(c.h[0] - p.x, c.h[2] - p.z); c.a.visible = c.c.visible = false; c.g.rotation.x = Math.sin(c.t * 1.7) > .93 ? .5 : 0; if (n < (this.state === 'slash' ? 5 : 3.4) && Math.abs(c.h[1] - p.y) < 3) { c.f = 1; const a = Math.atan2(c.h[0] - p.x, c.h[2] - p.z) + (this.R() - .5); c.v = [Math.sin(a) * 5, 4.2 + this.R() * 2, Math.cos(a) * 5]; c.g.rotation.set(0, a, 0); c.fl = 0; this.snd.wings([c.h[0], c.h[2]]); } } else { c.a.visible = c.c.visible = true; c.fl += dt; const w = Math.sin(c.fl * 21) * .9; c.a.rotation.set(0, 0, w + .15); c.c.rotation.set(0, Math.PI, w + .15); if (c.fl < 5) { for (let a = 0; a < 3; a++) c.g.position.setComponent(a, c.g.position.getComponent(a) + c.v[a] * dt); c.v[1] += dt * .8; } else { c.g.visible = false; if (c.fl > 24 && Math.hypot(c.h[0] - p.x, c.h[2] - p.z) > 16) { c.f = 0; c.g.visible = true; c.g.position.set(...c.h); } } } }
  }
}
const TERRACE_Y = 3;
