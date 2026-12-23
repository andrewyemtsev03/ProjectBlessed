// broken-wheel.js: The Broken Wheel. A man lashed into an iron wheel. He has no legs to walk with, so all he can do is turn on the spot and roll.
// LAST REVOLUTION: he turns until the bend passes through you, the stones light up along it, and from that moment he cannot steer.
// The inside of the bend is safe. When he stops he hangs there, and that is when you hit him. Below half his life he rolls twice.
// Body and clips: tools/wheel/bake.py. The path and the swept hit test: wheel.js. One roll is one full turn, so he always ends upright.
import * as THREE from 'three';
import { U } from './style.js';
import { FRAG, depthOf, veil } from './hero.js';
import { wheelPath, wheelHit } from './wheel.js';

export const WHEEL = { hp: 520, dmg: 30, see: 11, lose: 24, aim: .45, r: .72 };
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = x => { x = clamp(x); return x * x * (3 - 2 * x); }, turn = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), R = Math.random;
const GOLD = [0xffd27a, 0xffa53c, 0xfff0c0], RUST = [0x6b4c33, 0x4a3526, 0x7a4c38, 0x2c211a], DUST = [0x9fb3aa, 0xb7c7bf, 0x7f918a], SEG = 64;

let D = null;
export async function loadWheel(base = 'wheel/') {
  const spec = await fetch(base + 'Broken-Wheel.json').then(r => r.json()), bin = await fetch(base + spec.asset).then(r => { if (!r.ok) throw Error(spec.asset); return r.arrayBuffer(); }), n = new DataView(bin).getUint32(12, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(bin, 20, n))), o0 = 28 + n;
  const get = i => { const a = J.accessors[i], v = J.bufferViews[a.bufferView], z = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[a.type], A = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[a.componentType]; return new THREE.BufferAttribute(new A(bin, o0 + (v.byteOffset || 0) + (a.byteOffset || 0), a.count * z), z); };
  const P = J.meshes[0].primitives[0], g = new THREE.BufferGeometry(); for (const [k, q] of [['position', 'POSITION'], ['normal', 'NORMAL'], ['uv', 'TEXCOORD_0'], ['skinIndex', 'JOINTS_0'], ['skinWeight', 'WEIGHTS_0']]) g.setAttribute(k, get(P.attributes[q])); g.setIndex(get(P.indices));
  const M = J.materials[0], pic = async i => { const m = J.images[J.textures[i].source], v = J.bufferViews[m.bufferView], t = new THREE.Texture(await createImageBitmap(new Blob([new Uint8Array(bin, o0 + (v.byteOffset || 0), v.byteLength)], { type: m.mimeType }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none', resizeWidth: 2048, resizeHeight: 2048, resizeQuality: 'high' })); t.flipY = false; t.premultiplyAlpha = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
  const [c, nm, orm] = await Promise.all([M.pbrMetallicRoughness.baseColorTexture.index, M.normalTexture.index, M.pbrMetallicRoughness.metallicRoughnessTexture.index].map(pic));
  // every key stands the same time apart, so a moment is found by its number
  const clip = name => { const A = J.animations.find(q => q.name === name); return A.channels.map(q => { const s = A.samplers[q.sampler], t = get(s.input).array, o = get(s.output); return { node: q.target.node, path: q.target.path, v: o.array, z: o.itemSize, n: t.length, f: (t.length - 1) / t[t.length - 1] }; }); };
  D = { spec, roll: clip('Last_Revolution'), idle: clip('Captive'), hang: spec.clips.find(q => q.name === 'Captive').duration, act: spec.clips[0], g, c, nm, orm, nodes: J.nodes, joints: J.skins[0].joints, inv: get(J.skins[0].inverseBindMatrices).array, turn: spec.charge.curvature * spec.charge.distance };
}

const NOISE = `float bh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float bv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+1.),f.x),f.y);}`;
const VERT = `
#include <skinning_pars_vertex>
out vec3 vW,vN,vV,vO;out vec2 vU;out float vG;
void main(){
  mat4 m=getBoneMatrix(skinIndex.x)*skinWeight.x+getBoneMatrix(skinIndex.y)*skinWeight.y+getBoneMatrix(skinIndex.z)*skinWeight.z+getBoneMatrix(skinIndex.w)*skinWeight.w;
  vO=position;vec4 w=vec4((m*vec4(position,1.)).xyz,1.);vG=0.;vW=w.xyz;vN=mat3(m)*normal;vU=uv;vec4 v=viewMatrix*w;vV=v.xyz;gl_Position=projectionMatrix*v;
}`;
// the hero's brushwork. Iron and skin are told apart by the metal map; the tread glows where it has been grinding
const FR = FRAG.replace('uHit,uId,uMet;', 'uHit,uId;').replace('void main(){', `
  in vec3 vO;uniform float uGone,uHot;uniform sampler2D tO;float uMet;
  ${NOISE}
  void main(){float gone=0.;if(uGone>0.){float q=bv(vO.zy*7.+vO.x*5.)*.65+bv(vO.yz*23.+vO.x*9.)*.35;float e=q-uGone*1.1;if(e<0.)discard;gone=smoothstep(.09,0.,e);}vec4 orm=texture(tO,vU);uMet=orm.b*.8;`)
  .replace('float ro=nt.b;', 'float ro=orm.g;').replace('vec3 al=t.rgb;', 'vec3 al=t.rgb*1.3;')
  .replace('oC=vec4(col,1.);', 'float rr=length(vO.yz);col+=vec3(1.,.34,.07)*uHot*smoothstep(1.16,1.38,rr)*(.35+.65*bv(vO.zy*5.+uT*.6));col=mix(col,vec3(1.,.55,.16)*1.6,gone);oC=vec4(col,1.);');
const FLOOR = `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec2 v;in vec3 w;uniform float uT,L,p,c,k,lock,hot;${NOISE}void main(){
  float s=v.x,x=abs(v.y),n=bv(w.xz*9.),W=.47,tip=smoothstep(L+.15,L-.35,s)*smoothstep(-.1,.3,s),ins=step(x,W),ah=step(c,s);
  float ed=smoothstep(.075,.03,abs(x-W)+(n-.5)*.03)*mix(smoothstep(.10,.20,abs(fract(s*.9)-.5)+.02),1.,lock);
  float fr=ins*step(s,L*p),ch=smoothstep(.34,.18,abs(fract((s+x*.75)*1.1-uT*(.5+p*1.8))-.5))*fr,front=ins*smoothstep(.13,0.,abs(s-L*p));
  vec3 g=vec3(1.,.47,.13)*(ed*(.35+.65*lock)+ch*(.16+.34*p)+front*.6)*k*ah*tip;float dk=ins*.24*k*ah*tip;
  // what he has rolled over: two scored lines and the heat going out of them
  float b=(1.-ah)*ins*tip,q=bv(w.xz*6.),vein=smoothstep(.10,0.,abs(q-.5)),rut=smoothstep(.07,.02,abs(x-.13+(n-.5)*.04));g+=vec3(1.,.36,.06)*(vein*.55+rut*1.1+.12*n)*hot*b*smoothstep(W,.1,x);dk+=b*(.16+.34*rut)*min(1.,hot*2.);
  float al=clamp(dk,0.,.6);if(max(g.r,al)<.004)discard;oC=vec4(g,al);oG=vec4(0.);}`;

export class BrokenWheel {
  constructor(scene, x, z, face, hgt) {
    // he answers to the rules of the heavy ones (see LastDoor): no bell in his sounds, and he tips over where he stands instead of flying
    this.door = this.wheel = true; this.name = 'The Broken Wheel'; this.scene = scene; this.hgt = hgt; this.home = [x, z, face]; this.r = WHEEL.r; this.mid = 1.4; this.top = 3.0;
    this.root = new THREE.Bone(); this.root.matrixAutoUpdate = false; scene.add(this.root); this.N = D.nodes.map(q => { const b = new THREE.Bone(); if (q.translation) b.position.fromArray(q.translation); b.userData.p = b.position.clone(); return b; }); D.nodes.forEach((q, i) => q.children?.forEach(j => this.N[i].add(this.N[j]))); this.root.add(this.N[0]);
    const inv = D.joints.map((_, i) => new THREE.Matrix4().fromArray(D.inv, i * 16)); this.skel = new THREE.Skeleton(D.joints.map(i => this.N[i]), inv); this.u = { uHit: { value: 0 }, uGone: { value: 0 }, uHot: { value: 0 } };
    const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: VERT, fragmentShader: FR, uniforms: { ...U, ...this.u, uId: { value: .37 }, tC: { value: D.c }, tN: { value: D.nm }, tO: { value: D.orm } } }), o = this.body = new THREE.SkinnedMesh(D.g, m); o.bindMode = 'detached'; o.bind(this.skel, new THREE.Matrix4()); o.frustumCulled = false; o.layers.enable(2); o.userData = { a: m, b: depthOf(m) }; scene.add(o); this.veil = veil(scene, [o], this.skel, [.95, .30, .12], 1.3);
    const g = new THREE.BufferGeometry(), I = []; for (let i = 0; i < SEG; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j; I.push(a, a + 1, a + 5, a + 1, a + 6, a + 5); } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((SEG + 1) * 15), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((SEG + 1) * 10), 2)); g.setIndex(I);
    this.f = { L: { value: D.spec.charge.distance }, p: { value: 0 }, c: { value: -1 }, k: { value: 0 }, lock: { value: 0 }, hot: { value: 0 } }; this.floor = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uT: U.uT, ...this.f }, vertexShader: 'out vec2 v;out vec3 w;void main(){v=uv;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: FLOOR })); this.floor.frustumCulled = false; this.floor.renderOrder = 2; scene.add(this.floor);
    this.lampAt = V3(); this.v = V3(); this.q = [0, 1, 2].map(() => new THREE.Quaternion()); this.M = [0, 1].map(() => new THREE.Matrix4()); this.reset(); this.show(false);
  }
  reset() {
    this.corpse = false; this.flight = null; [this.bx, this.bz, this.face] = this.home; this.x = this.px = this.bx; this.z = this.pz = this.bz; this.y = this.hgt(this.x, this.z); this.state = 'sleep'; this.st = this.ct = 0; this.hp = this.max = WHEEL.hp; this.dead = this.met = this.fell = this.hitYou = this.told = this.lit = false; this.t = R() * 8; this.w = 0; this.cool = .5; this.again = 0; this.u.uGone.value = this.u.uHot.value = 0; this.f.k.value = this.f.hot.value = 0; this.head = this.face;
    for (const k of ['bar', 'poise', 'hit', 'glow', 'gone', 'lean', 'leanV', 'tip', 'tipV', 'blessed', 'grace', 'doom', 'snag', 'blind', 'crack', 'thv', 'phv', 'shiver', 'heat', 'stuck', 'away', 'grind', 'spark']) this[k] = 0; if (this.on !== undefined) this.show(this.on, true);
  }
  shadow(on) { this.body.material = on ? this.body.userData.b : this.body.userData.a; }
  show(on, force) { if (on === this.on && !force) return; this.on = on; const v = !!on && this.gone < 1; for (const m of [this.body, ...this.veil.on, this.floor]) m.visible = v; }
  go(s) { this.state = s; this.st = 0; }
  near(g) { return clamp(1 - Math.hypot(g.pos.x - this.x, g.pos.z - this.z) / 20) ** 1.4; }
  snd(g, n, o) { g.snd.play(n, { at: [this.x, this.z], w: .12, far: 12, ...o }); }
  level(p) { return Math.abs((p.y ?? this.y) - this.y) < 1.3; }
  // a place on his bend, u from 0 to 1, side metres off its middle
  spot(u, side = 0, face = this.face) { const [x, z] = wheelPath(D.spec, u), a = face + D.turn * u, s = Math.sin(face), c = Math.cos(face); return [this.bx + x * c + z * s + Math.cos(a) * side, this.bz - x * s + z * c - Math.sin(a) * side]; }
  far(t) { const [a, b] = D.act.charges[0], q = clamp((t - a) / (b - a)); return q * q * (1.9 - .9 * q); }
  // which way to stand so that the bend runs through a point
  bend(x, z) { const d = Math.hypot(x - this.bx, z - this.bz); let a = 0, b = 1; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (Math.hypot(...wheelPath(D.spec, m)) < d) a = m; else b = m; } const [px, pz] = wheelPath(D.spec, Math.max(.05, b)); return Math.atan2(x - this.bx, z - this.bz) - Math.atan2(px, pz); }
  clear(g, face) { let [x, z] = [this.bx, this.bz], y = this.y; for (let i = 1; i <= 16; i++) { const [a, b] = this.spot(i / 16, 0, face), h = this.hgt(a, b); if (!g.walkLine(x, z, a, b) || g.blocked(a, b, .5) || Math.abs(h - y) > .3) return false; x = a; z = b; y = h; } return true; }
  // the bend he can really take that comes closest to the one he wants
  choose(g, want) { for (let i = 0; i <= 12; i++) for (const s of i ? [1, -1] : [1]) { const f = want + s * i * Math.PI / 12; if (this.clear(g, f)) return f; } return null; }

  /* ---- being hit ---- */
  hurt(dmg, sx, sz, g, quiet) {
    if (this.dead) return; this.hp -= dmg; this.hit = quiet ? Math.max(this.hit, .34) : 1; this.bar = 6; this.leanV -= (sx * Math.cos(this.head) - sz * Math.sin(this.head)) * (quiet ? .3 : 1.3); if (!quiet) this.snd(g, 'chain', { g: .55, r: .9 });
    if (this.hp <= 0) return this.die(g); if (this.state === 'sleep') this.wake(g);
  }
  heard(g) { if (!this.dead) this.leanV += .8; }
  wake(g) { this.go('turn'); this.cool = 1.1; this.snd(g, 'chain', { g: 1.1, w: .25 }); this.snd(g, 'creak', { g: 1, r: .7 }); if (!g.told.wheel) { g.told.wheel = 1; g.ui.caption({ n: 'The Broken Wheel', d: 'Once the stones burn he cannot steer. Step inside the bend, then strike while he hangs still.' }, 6); } }
  die(g) { this.dead = true; this.hp = 0; this.bar = 1.4; const u = this.state === 'roll' ? this.far(this.ct) : 0; [this.bx, this.bz] = [this.x, this.z]; this.face = this.head; this.stay = u; this.go('die'); this.snd(g, 'creak', { g: 1.3, r: .6, w: .25 }); this.snd(g, 'chain', { g: 1.2, r: .8 }); g.slain(this); }

  /* ---- one moment ---- */
  update(dt, g) {
    this.x = this.px; this.z = this.pz; this.t += dt; this.st += dt; const S = this.state, fury = this.hp < this.max * .5, dx = g.pos.x - this.x, dz = g.pos.z - this.z, d = Math.hypot(dx, dz), low = !this.level(g.pos) || g.fallen, slow = this.snag > 0 ? .6 : 1; if (this.snag > 0) this.snag -= dt; this.cool = Math.max(0, this.cool - dt); let heat = 0, k = 0, sw = 0;
    const face = (want, rate) => { const q = clamp(turn(want, this.face), -rate * dt, rate * dt); this.face += q; return Math.abs(q) / (dt || 1); };
    if (S === 'sleep') { if (!low && d < WHEEL.see) this.wake(g); }
    // he grinds round on the spot until the bend lies across you
    else if (S === 'turn') { this.away = low || d > WHEEL.lose ? this.away + dt : 0; if (this.away > 5) this.go('sleep'); const want = this.bend(g.pos.x + g.vel[0] * .3, g.pos.z + g.vel[1] * .3); if ((this.stuck -= dt) <= 0) { this.stuck = .25; const f = this.choose(g, want); this.off = f === null ? null : turn(f, want); } if (!low && this.off !== null) { const f = want + (this.off || 0); sw = face(f, (fury ? 3.4 : 2.5) * slow); if (this.cool <= 0 && Math.abs(turn(f, this.face)) < .10) { this.go('mark'); this.ct = 0; this.lit = false; this.hitYou = false; this.others = new Set(); this.off0 = this.off || 0; this.lay(); this.snd(g, 'creak', { g: 1.1, r: .75, w: .2 }); } } }
    // the stones light along the bend. For a moment he still follows you; then the edges close and he is committed
    else if (S === 'mark') { const t0 = D.act.charges[0][0]; this.ct += dt * (fury ? 1.15 : 1); if (this.ct < WHEEL.aim) { if (!low) { const f = this.bend(g.pos.x + g.vel[0] * .3, g.pos.z + g.vel[1] * .3) + this.off0, old = this.face; sw = face(f, 1.5 * slow); if (!this.clear(g, this.face)) this.face = old; this.lay(); } } else if (!this.lit) { this.lit = true; this.snd(g, 'chain', { g: 1.2, r: 1.1 }); this.snd(g, 'rattle', { g: .9, r: .7 }); g.jolt(Math.sin(this.face), Math.cos(this.face), 3 * this.near(g)); }
      k = ease(this.ct / .2); heat = .25 + .75 * clamp(this.ct / t0); this.f.p.value = clamp(this.ct / t0 * 1.12); if (this.lit) this.grit(dt, g, 26); if (this.ct >= t0) { this.go('roll'); this.last = t0; this.snd(g, 'lunge', { g: 1.2, r: .6, w: .2 }); this.snd(g, 'slam', { g: .7, r: 1.2 }); g.jolt(Math.sin(this.face), Math.cos(this.face), 9 * this.near(g)); } }
    // LAST REVOLUTION: one full turn of the wheel, along the marks and nowhere else
    else if (S === 'roll') { const end = D.act.charges[0][1], from = this.last, to = this.ct = Math.min(end, this.ct + dt * (fury ? 1.12 : 1)); this.last = to; k = 1; heat = 1; const u = this.far(to), a = this.face + D.turn * u, sn = Math.sin(this.face), cs = Math.cos(this.face); [this.x, this.z] = this.spot(u);
      const over = (p, r) => { const X = p.x - this.bx, Z = p.z - this.bz; return this.level(p) && wheelHit(D.spec, D.act, from, to, X * cs - Z * sn, X * sn + Z * cs, r); }, side = p => { const c = (p.x - this.x) * Math.cos(a) - (p.z - this.z) * Math.sin(a) < 0 ? -1 : 1, x = Math.sin(a) + Math.cos(a) * c * .7, z = Math.cos(a) - Math.sin(a) * c * .7, l = Math.hypot(x, z); return [x / l, z / l]; };
      if (!this.hitYou && !low && !(g.state === 'dodge' && g.st < .42) && over(g.pos, .30)) { this.hitYou = true; g.wound(...side(g.pos), { from: this, big: 1.5, dmg: WHEEL.dmg }); this.snd(g, 'slam', { g: 1, r: 1.1 }); }
      for (const o of g.foes) if (o !== this && !o.dead && o.on && !this.others.has(o) && over(o, .45)) { this.others.add(o); const [x, z] = side(o); g.ui.damage(o.x, o.y + (o.top || 3), o.z, 80, true); o.hurt(80, x * 2.4, z * 2.4, g); }
      for (const b of g.breaks) if (!b.burst && over(b, b.r)) { b.burst = .05; b.dir = [Math.sin(a) * 5, Math.cos(a) * 5]; }
      this.grit(dt, g, 110, a); if ((this.grind -= dt) <= 0) { this.grind = .13; this.snd(g, 'tread', { g: 1.3, r: .7 }); this.snd(g, 'clank', { g: .5, r: .6 }); g.jolt(R() - .5, R() - .5, 5 * this.near(g)); }
      if (to >= end) { this.go('open'); this.leanV += 1.2; this.snd(g, 'slam', { g: 1.25, r: .75, w: .25, far: 16 }); this.snd(g, 'chain', { g: 1.2, r: .8 }); g.jolt(Math.sin(a), Math.cos(a), 13 * this.near(g)); g.scatter(this.x, this.y + .1, this.z, 26, GOLD, { v: 3.4, h: .1, up: 3.6, l: .6, dx: Math.sin(a) * 3, dz: Math.cos(a) * 3, s: () => [.022, .11, .022] }); g.scatter(this.x, this.y, this.z, 16, DUST, { v: 2.6, h: .05, up: 2, l: .5, s: Q => [.04, .1 + Q() * .12, .03] }); this.again = fury && !this.again ? 1 : 0; } }
    // he hangs in the straps and swings. This is your moment; in his rage the first stop is a short one
    else if (S === 'open') { this.ct += dt; heat = Math.max(0, .5 - this.st * .8); const len = D.act.duration; if (this.ct >= len || (this.again && this.st > .75 && !low)) { [this.bx, this.bz] = this.spot(1); this.x = this.bx; this.z = this.bz; this.face += D.turn; if (this.ct >= len) { this.w = 0; this.t = 0; this.again = 0; this.cool = .3 + R() * .35; } else this.cool = 0; this.off = 0; this.stuck = 0; this.go('turn'); } }
    else if (S === 'die') this.fall(dt, g);
    if (this.dead) { this.x = this.bx; this.z = this.bz; }
    this.r = this.state === 'roll' ? .1 : WHEEL.r; // rolling, he runs you over instead of shoving you along
    this.px = this.x; this.pz = this.z; this.y += (this.hgt(this.x, this.z) - this.y) * Math.min(1, dt * 14); this.head = this.face + (this.state === 'roll' || this.state === 'open' ? D.turn * this.far(this.ct) : 0);
    // turning on the spot scrapes iron over stone
    if (sw > .5 && (this.grind -= dt) <= 0) { this.grind = .3; this.snd(g, 'creak', { g: .35, r: .8 + R() * .3 }); this.snd(g, 'tread', { g: .6, r: .8 }); g.scatter(this.x, this.y, this.z, 4, DUST, { v: 1.4, h: .05, up: 1, l: .3, s: Q => [.03, .08 + Q() * .07, .03] }); }
    const f = this.f; f.k.value += (k - f.k.value) * Math.min(1, dt * 14); f.lock.value += ((this.lit && k ? 1 : 0) - f.lock.value) * Math.min(1, dt * 16); if (this.state === 'mark') { f.c.value = -1; f.hot.value = 1; } else if (this.state === 'roll') f.c.value = this.far(this.ct) * f.L.value; else { f.c.value = f.L.value + 1; f.hot.value *= Math.exp(-dt * 1.1); }
    this.heat += (heat - this.heat) * Math.min(1, dt * 9); this.hit = Math.max(0, this.hit - (g.raw || dt) * 13); this.u.uHit.value = this.hit; this.u.uHot.value = this.heat * .9; if (this.bar > 0) this.bar -= dt; this.glow = this.heat * 1.1 * (1 - this.gone); this.lampAt.set(this.x + Math.cos(this.head) * .5, this.y + .55, this.z - Math.sin(this.head) * .5); this.pose(dt);
  }
  // the marks lie on the ground he will cross, steps and all
  lay() { const p = this.floor.geometry.attributes.position, q = this.floor.geometry.attributes.uv, L = D.spec.charge.distance; for (let i = 0; i <= SEG; i++) for (let j = 0; j < 5; j++) { const s = (j / 4 - .5) * 1.24, u = i / SEG, [x, z] = this.spot(u, s); p.setXYZ(i * 5 + j, x, this.hgt(x, z) + .035, z); q.setXY(i * 5 + j, u * L, s); } p.needsUpdate = q.needsUpdate = true; }
  grit(dt, g, n, a = this.face) { this.spark += n * dt; const c = this.spark | 0; this.spark -= c; if (c) g.scatter(this.x - Math.sin(a) * .2, this.y + .04, this.z - Math.cos(a) * .2, c, GOLD, { v: 1.6, h: .05, up: 2.6, l: .45, dx: -Math.sin(a) * 4, dz: -Math.cos(a) * 4, s: () => [.02, .10, .02] }); }
  // the wheel loses its balance and goes over on its back, the man facing the sky
  fall(dt, g) {
    if (!this.fell) { this.tipV += dt * (.7 + Math.sin(this.tip) * 7); this.tip += this.tipV * dt; if (this.tip >= Math.PI / 2) { this.tip = Math.PI / 2; this.fell = true; this.fellAt = this.st; this.snd(g, 'slam', { g: 1.5, r: .62, w: .35, far: 20 }); this.snd(g, 'chain', { g: 1.3, r: .7 }); this.snd(g, 'thump', { g: 1.2 }); g.jolt(0, 1, 16 * this.near(g)); for (let i = 0; i < 36; i++) { const s = R() * 6.28, q = R() * 1.4, X = -1.4 + Math.cos(s) * q, Z = Math.sin(s) * q; g.scatter(this.x + X * Math.cos(this.face) + Z * Math.sin(this.face), this.y + .1, this.z - X * Math.sin(this.face) + Z * Math.cos(this.face), 1, i % 3 ? DUST : RUST, { v: 2.4, h: .1, up: 2.4, l: .8, s: Q => [.04, .1 + Q() * .2, .03] }); } g.knell(this); } }
    else { this.gone = clamp((this.st - this.fellAt - 2) / 1.6); this.u.uGone.value = this.gone; if (this.gone >= 1) this.show(this.on, true); }
  }

  /* ---- the body ---- */
  pose(dt) {
    const S = this.state, acting = S === 'mark' || S === 'roll' || S === 'open', [a, b, c] = this.q, N = this.N; this.w = clamp(this.w + dt * (acting ? 7 : -5)); const w = ease(this.w), still = this.dead ? Math.exp(-this.st * 3) : 1;
    const read = (T, t, v, o) => { const x = clamp(t * T.f, 0, T.n - 1.001), i = x | 0, k = x - i, z = T.z; if (z === 4) o.fromArray(v, i * 4).slerp(c.fromArray(v, i * 4 + 4), k); else o.set(v[i * z] + (v[i * z + z] - v[i * z]) * k, v[i * z + 1] + (v[i * z + z + 1] - v[i * z + 1]) * k, v[i * z + 2] + (v[i * z + z + 2] - v[i * z + 2]) * k); return o; };
    if (!this.dead) { for (let i = 0; i < 3; i++) { N[i].quaternion.identity(); N[i].position.copy(N[i].userData.p); } for (const T of D.idle) read(T, this.t % D.hang, T.v, T.path === 'rotation' ? N[T.node].quaternion : T.path === 'scale' ? N[T.node].scale : N[T.node].position); if (w > 0) for (const T of D.roll) { const n = N[T.node]; if (T.node < 3 && !acting) continue; if (T.path === 'rotation') n.quaternion.slerp(read(T, this.ct, T.v, a), T.node < 3 ? 1 : w); else n[T.path === 'scale' ? 'scale' : 'position'].lerp(read(T, this.ct, T.v, this.v), T.node < 3 ? 1 : w); } }
    else { N[0].position.set(0, 0, 0); N[0].quaternion.identity(); N[1].quaternion.slerp(b.identity(), 1 - Math.exp(-dt * 6)); N[4].rotation.x += Math.sin(this.t * 9) * .02 * still; }
    this.leanV += (-this.lean * 90 - this.leanV * 7) * dt; this.lean = clamp(this.lean + this.leanV * dt, -.2, .2); const [A, B] = this.M, r = this.root, px = -.30; r.matrix.makeRotationY(this.face).setPosition(acting ? this.bx : this.x, this.y, acting ? this.bz : this.z);
    if (this.tip > 0) r.matrix.multiply(A.makeTranslation(px, .10 * Math.sin(this.tip), 0)).multiply(B.makeRotationZ(this.tip)).multiply(A.makeTranslation(-px, 0, 0)); N[1].rotateZ(this.lean * still); r.matrixWorldNeedsUpdate = true;
  }
}
