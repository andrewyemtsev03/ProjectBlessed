// broken-wheel.js: The Broken Wheel. A man lashed into an iron wheel. He has no legs, so he is never still: he rolls forward, only forward,
// and bends toward you all the time. When he has you in front of him he digs in, leans on you and comes. Walking aside is not enough;
// roll through him at the last moment. Then his own weight throws him: he goes over, lies there, and has to heave himself up again.
// That is when you hit him. Body: tools/wheel/bake.py. Sounds: tools/wheel/sounds.py.
import * as THREE from 'three';
import { U } from './style.js';
import { depthOf, veil } from './hero.js';
import { Chain } from './chain.js';
import { finish, finishOf, FIN_IN, FIN_OUT, LIGHT } from './finish.js';

// speeds in metres a second, turns in radians a second, times in seconds. The hero walks 6.1
export const WHEEL = { hp: 900, dmg: 34, brush: 12, see: 13, lose: 26, hunt: 5.5, bend: 2.5, wind: .60, rush: 12, home: 2.7, down: 2.7, rise: 2.0 };
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = x => { x = clamp(x); return x * x * (3 - 2 * x); }, turn = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), R = Math.random;
const GOLD = [0xffd27a, 0xffa53c, 0xfff0c0], RUST = [0x6b4c33, 0x4a3526, 0x7a4c38, 0x2c211a], DUST = [0x9fb3aa, 0xb7c7bf, 0x7f918a], SEG = 72, UP = Math.PI / 2;

let D = null;
export async function loadWheel(base = 'wheel/') {
  const spec = await fetch(base + 'Broken-Wheel.json').then(r => r.json()), bin = await fetch(base + spec.asset).then(r => { if (!r.ok) throw Error(spec.asset); return r.arrayBuffer(); }), n = new DataView(bin).getUint32(12, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(bin, 20, n))), o0 = 28 + n;
  const get = i => { const a = J.accessors[i], v = J.bufferViews[a.bufferView], z = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[a.type], A = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[a.componentType]; return new THREE.BufferAttribute(new A(bin, o0 + (v.byteOffset || 0) + (a.byteOffset || 0), a.count * z), z); };
  const P = J.meshes[0].primitives[0], g = new THREE.BufferGeometry(); for (const [k, q] of [['position', 'POSITION'], ['normal', 'NORMAL'], ['uv', 'TEXCOORD_0'], ['skinIndex', 'JOINTS_0'], ['skinWeight', 'WEIGHTS_0']]) g.setAttribute(k, get(P.attributes[q])); g.setIndex(get(P.indices)); await finishOf(base, g);
  const M = J.materials[0], pic = async i => { const m = J.images[J.textures[i].source ?? J.textures[i].extensions.EXT_texture_webp.source], v = J.bufferViews[m.bufferView], t = new THREE.Texture(await createImageBitmap(new Blob([new Uint8Array(bin, o0 + (v.byteOffset || 0), v.byteLength)], { type: m.mimeType }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none', resizeWidth: 2048, resizeHeight: 2048, resizeQuality: 'high' })); t.flipY = false; t.premultiplyAlpha = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
  const [c, nm, orm] = await Promise.all([M.pbrMetallicRoughness.baseColorTexture.index, M.normalTexture.index, M.pbrMetallicRoughness.metallicRoughnessTexture.index].map(pic));
  // every key stands the same time apart, so a moment is found by its number
  const clip = name => { const A = J.animations.find(q => q.name === name); return A.channels.map(q => { const s = A.samplers[q.sampler], t = get(s.input).array, o = get(s.output); return { node: q.target.node, path: q.target.path, v: o.array, z: o.itemSize, n: t.length, f: (t.length - 1) / t[t.length - 1] }; }); };
  // the rim is hewn, not turned: how high the axle rides for every angle it can stand at
  const V = g.attributes.position.array, sup = new Float32Array(181); for (let i = 0; i < 180; i++) { const a = i / 90 * Math.PI, c0 = Math.cos(a), s0 = Math.sin(a); let m = 0; for (let k = 0; k < V.length; k += 9) m = Math.min(m, V[k + 1] * c0 - V[k + 2] * s0); sup[i] = -m; } sup[180] = sup[0];
  D = { sup, roll: clip('Last_Revolution'), idle: clip('Captive'), hang: spec.clips.find(q => q.name === 'Captive').duration, act: spec.clips[0], g, c, nm, orm, nodes: J.nodes, joints: J.skins[0].joints, inv: get(J.skins[0].inverseBindMatrices).array };
}

const NOISE = `float bh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float bv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+1.),f.x),f.y);}`;
const VERT = `
#include <skinning_pars_vertex>
${FIN_IN}out vec3 vW,vN,vV,vO;out vec2 vU;
void main(){${FIN_OUT}
  mat4 m=getBoneMatrix(skinIndex.x)*skinWeight.x+getBoneMatrix(skinIndex.y)*skinWeight.y+getBoneMatrix(skinIndex.z)*skinWeight.z+getBoneMatrix(skinIndex.w)*skinWeight.w;
  vO=position;vec4 w=vec4((m*vec4(position,1.)).xyz,1.);vW=w.xyz;vN=mat3(m)*normal;vU=uv;vec4 v=viewMatrix*w;vV=v.xyz;gl_Position=projectionMatrix*v;
}`;
// iron and skin are told apart by the metal map; the tread glows where it has been grinding
const FR = finish({ decl: 'uniform float uHot;uniform sampler2D tO;',
  stuff: `vec4 orm=texture(tO,vU);ro=orm.g;float rr=length(vO.yz),cap=smoothstep(1.275,1.30,rr);K.x=max(max(K.x*.35,orm.b*(1.-K.y)*(1.-K.z*.6)),cap);K.w*=1.-K.x;al*=1.3;
  // the cleats are iron, whatever the picture says; the rim is nearly black
  {float g=dot(al,vec3(.33));al=mix(al,vec3(g)*vec3(.50,.47,.46)+vec3(.10,.035,.01)*smoothstep(.45,.75,p5),cap*.85);al*=1.-.30*K.x*(1.-cap);ro=mix(ro,.46+.3*p13,cap);edge*=1.-cap*.55;}
  // he has been up there a long time: bled white, bruised, raw where the ropes hold him
  {float g=dot(al,vec3(.35,.5,.15));vec3 pale=mix(al,vec3(g)*vec3(1.10,1.0,.93),.58)*1.12;float br=smoothstep(.55,.80,p5);pale=mix(pale,pale*vec3(.72,.62,.74),br*.7);
   float raw=0.;const vec3 Q[4]=vec3[4](vec3(.18,.76,-.73),vec3(.18,.86,.61),vec3(.24,-.78,-.73),vec3(.26,-.78,.71));for(int i=0;i<4;i++){vec3 q=vO-Q[i];float run=length(q*vec3(1.,1.,1.));raw=max(raw,smoothstep(.27,.06,run+(p13-.5)*.26));}
   pale=mix(pale,vec3(.34,.045,.025)*(.5+.9*p13),raw*.50);al=mix(al,pale,K.y);al=mix(al,al*vec3(.62,.30,.24),raw*.45*(1.-K.y)*(1.-K.x));ro=mix(ro,.28,raw*.7);}`,
  // the heat sits in the seams of the iron first, then in all of it
  glow: `{vec2 cr=cell(vec2(atan(vO.y,vO.z)*5.73,vO.x*4.5+rr*4.)+(p13-.5)*.5);float seam=smoothstep(.11,.0,cr.y-cr.x)*smoothstep(.30,.62,n3(vO*3.1+7.)+.12),face=smoothstep(1.12,1.36,rr);lit+=(vec3(1.,.30,.05)*seam*1.5+vec3(1.,.42,.10)*smoothstep(1.27,1.40,rr)*(.25+.75*n3(vec3(vO.zy*5.,uT*.6)))*1.15)*uHot*face*K.x;lit+=al*vec3(1.4,.5,.16)*uHot*smoothstep(.75,1.25,rr)*.8;}` });
// where he has been: two scored lines in the stone and the heat going out of them
const TRAIL = `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec3 v;in vec3 w;uniform float hot,head;${NOISE}void main(){float x=abs(v.y),n=bv(w.xz*9.),q=bv(w.xz*6.),age=head-v.x,t=smoothstep(11.,1.,age)*smoothstep(0.,.5,v.x)*v.z*hot;
  float rut=smoothstep(.075,.02,abs(x-.13+(n-.5)*.05)),vein=smoothstep(.10,0.,abs(q-.5))*smoothstep(.45,.1,x);vec3 g=vec3(1.,.38,.07)*(rut*1.15+vein*.5+.10*n*smoothstep(.45,.1,x))*t*(.35+.65*exp(-age*.35));float al=clamp((.12+.40*rut)*smoothstep(.5,.1,x)*min(1.,t*2.),0.,.6);if(max(g.r,al)<.004)discard;oC=vec4(g,al);oG=vec4(0.);}`;

export class BrokenWheel {
  static voice = 'a';
  constructor(scene, x, z, face, hgt) {
    // he answers to the rules of the heavy ones (see LastDoor): no bell in his sounds, and he tips over where he stands instead of flying
    this.door = this.wheel = true; this.name = 'The Broken Wheel'; this.scene = scene; this.hgt = hgt; this.home = [x, z, face];
    this.root = new THREE.Bone(); this.root.matrixAutoUpdate = false; scene.add(this.root); this.N = D.nodes.map(q => { const b = new THREE.Bone(); if (q.translation) b.position.fromArray(q.translation); return b; }); D.nodes.forEach((q, i) => q.children?.forEach(j => this.N[i].add(this.N[j]))); this.root.add(this.N[0]);
    const inv = D.joints.map((_, i) => new THREE.Matrix4().fromArray(D.inv, i * 16)); this.skel = new THREE.Skeleton(D.joints.map(i => this.N[i]), inv); this.u = { uHit: { value: 0 }, uGone: { value: 0 }, uHot: { value: 0 } };
    const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: VERT, fragmentShader: FR, uniforms: { ...U, ...LIGHT, ...this.u, uId: { value: .37 }, tC: { value: D.c }, tN: { value: D.nm }, tO: { value: D.orm } } }), o = this.body = new THREE.SkinnedMesh(D.g, m); o.bindMode = 'detached'; o.bind(this.skel, new THREE.Matrix4()); o.frustumCulled = false; o.layers.enable(2); o.userData = { a: m, b: depthOf(m) }; scene.add(o); this.veil = veil(scene, [o], this.skel, [.95, .30, .12], 1.3);
    const g = new THREE.BufferGeometry(), I = []; for (let i = 0; i < SEG; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j; I.push(a, a + 1, a + 5, a + 1, a + 6, a + 5); } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((SEG + 1) * 15), 3)); g.setAttribute('aV', new THREE.BufferAttribute(new Float32Array((SEG + 1) * 15), 3)); g.setIndex(I);
    this.f = { hot: { value: 0 }, head: { value: 0 } }; this.floor = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: this.f, vertexShader: 'in vec3 aV;out vec3 v;out vec3 w;void main(){v=aV;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: TRAIL })); this.floor.frustumCulled = false; this.floor.renderOrder = 2; scene.add(this.floor);
    // two ends of the chain that once stopped him
    this.chains = [[.34, .62, .98], [.30, -.98, -.52]].map(([x, y, z], i) => Object.assign(new Chain(scene, i ? 9 : 12, .092, this.u), { at: V3(x, y, z) }));
    this.lampAt = V3(); this.v = V3(); this.p = V3(); this.q = [0, 1].map(() => new THREE.Quaternion()); this.M = [0, 1].map(() => new THREE.Matrix4()); this.reset(); this.show(false);
  }
  reset() {
    this.corpse = false; this.flight = null; [this.cx, this.cz, this.face] = this.home; this.x = this.cx; this.z = this.cz; this.y = this.hgt(this.x, this.z); this.state = 'sleep'; this.st = this.ct = 0; this.hp = this.max = WHEEL.hp; this.lay = undefined; this.stood = this.dead = this.fell = this.told = this.hitYou = this.past = false; this.t = R() * 8; this.line = null; this.path = []; this.run = 0; this.pace = 1; this.open = true; this.route = null; this.others = new Set(); for (const c of this.chains) c.fresh = true; this.u.uGone.value = this.u.uHot.value = 0; this.f.hot.value = 0;
    for (const k of ['bar', 'poise', 'hit', 'glow', 'gone', 'sp', 'om', 'spin', 'bank', 'tilt', 'tiltV', 'w', 'cool', 'brush', 'away', 'heat', 'spark', 'jar', 'think', 'keep', 'way', 'seek', 'wedge', 'pull', 'heave', 'blessed', 'grace', 'doom', 'snag', 'blind', 'crack', 'thv', 'phv', 'shiver']) this[k] = 0; this.stance(); this.trail(); if (this.on !== undefined) this.show(this.on, true);
  }
  shadow(on) { this.body.material = on ? this.body.userData.b : this.body.userData.a; for (const c of this.chains) c.shadow(on); }
  dangle(dt) { this.root.updateMatrixWorld(true); for (const c of this.chains) c.step(dt, this.v.copy(c.at).applyMatrix4(this.N[2].matrixWorld), this.hgt); }
  show(on, force) { if (on === this.on && !force) return; this.on = on; const v = !!on && this.gone < 1; for (const m of [this.body, ...this.veil.on, this.floor, ...this.chains.map(c => c.mesh)]) m.visible = v; }
  go(s) { this.state = s; this.st = 0; this.line = null; }
  near(g) { return clamp(1 - Math.hypot(g.pos.x - this.x, g.pos.z - this.z) / 20) ** 1.4; }
  // which of his three voices speaks: a iron, b oak on stone, c weight only (tools/wheel/sounds.py)
  snd(g, n, o) { return g.snd.play('w' + BrokenWheel.voice + n, { at: [this.x, this.z], w: .10, far: 11, ...o }); }
  level(p) { return Math.abs((p.y ?? this.y) - this.y) < 1.3; }
  // how far his middle has gone from the point he stands on
  reach(t = this.tilt) { const px = -.30 * ease(t / 1.2); return px * (1 - Math.cos(t)) - 1.4 * Math.sin(t); }
  // where a sword finds him: over the rim while he stands, over the spokes when he lies on his back
  stance() { const k = Math.abs(Math.sin(this.tilt)), o = this.reach(); this.x = this.cx + Math.cos(this.face) * o; this.z = this.cz - Math.sin(this.face) * o; this.r = k > .7 ? 1.05 : this.sp > 2 ? .15 : .6; this.mid = 1.4 - .9 * k; this.top = 3 - 1.7 * k; }
  // how far he can roll on, bending this hard, before he meets a wall. The strip he already stands in does not count: he may be leaning on it
  room(g, om, sp, len) { let x = this.cx, z = this.cz, f = this.face, y = this.y, out = false; const G = g.G, shut = (a, b) => G.b[((b - G.z) * 2 | 0) * G.w + ((a - G.x) * 2 | 0)]; for (let s = .25; s <= len; s += .25) { f += om / sp * .25; x += Math.sin(f) * .25; z += Math.cos(f) * .25; const h = this.hgt(x, z); if (Math.abs(h - y) > .3) return s; y = h; if (shut(x, z)) { if (out || s > .9) return s; } else out = true; } return len; }

  /* ---- being hit ---- */
  hurt(dmg, sx, sz, g, quiet) {
    if (this.dead) return; this.hp -= dmg; this.hit = quiet ? Math.max(this.hit, .34) : 1; this.bar = 6; this.jar += quiet ? .2 : 1; if (!quiet) this.snd(g, 'hit', {});
    if (this.hp <= 0) return this.die(g); if (this.state === 'sleep') this.wake(g);
  }
  heard() { if (!this.dead) this.jar += .6; }
  wake(g) { this.go('hunt'); this.cool = 1.4; this.snd(g, 'strain', { g: .9, pick: 1 }); if (!g.told.wheel) { g.told.wheel = 1; g.ui.caption({ n: 'The Broken Wheel', d: 'He never stops and he always turns to you. Roll through him when he charges. His own weight will throw him down.' }, 6.5); } }
  die(g) { this.dead = true; this.hp = 0; this.bar = 1.4; this.go('die'); if (this.tilt > 1.3) this.fell = true; else this.tiltV = Math.max(this.tiltV, .8); g.slain(this); }

  /* ---- one moment ---- */
  update(dt, g) {
    this.t += dt; this.st += dt; const S = this.state, W = WHEEL, fury = this.hp < this.max * .5, k = fury ? 1.13 : 1, dx = g.pos.x - this.cx, dz = g.pos.z - this.cz, d = Math.hypot(dx, dz), low = !this.level(g.pos) || g.fallen, slow = this.snag > 0 ? .6 : 1; if (this.snag > 0) this.snag -= dt; this.cool = Math.max(0, this.cool - dt); this.brush = Math.max(0, this.brush - dt);
    // he aims at where you will be, not at where you are
    const lead = clamp(d / Math.max(6, this.sp + 2), 0, .7), to = Math.atan2(dx + g.vel[0] * lead, dz + g.vel[1] * lead), off = turn(to, this.face), straight = Math.abs(turn(Math.atan2(dx, dz), this.face)); let om = 0, want = 0, push = 5, heat = 0, grip = 9;
    if (S === 'sleep') { if (!low && d < W.see) this.wake(g); }
    // always moving, always bending your way. Too close to turn, he runs on past and comes round again
    else if (S === 'hunt') {
      want = W.hunt * k * slow; const max = W.bend * k; heat = fury ? .30 : .12; this.away = low || d > W.lose ? this.away + dt : 0; // round a corner he follows the way there, not the wall between you
      let o1 = off; if ((this.seek -= dt) <= 0) { this.seek = .35; this.open = low || g.walkLine(this.cx, this.cz, g.pos.x, g.pos.z); this.route = this.open ? null : g.findPath(g.pos.x, g.pos.z, this.cx, this.cz); } if (!this.open && this.route) { while (this.route.length > 1 && Math.hypot(this.route[0][0] - this.cx, this.route[0][1] - this.cz) < 1.1) this.route.shift(); const [a, b] = this.route[0] || [this.cx, this.cz]; o1 = turn(Math.atan2(a - this.cx, b - this.cz), this.face); this.keep = 0; }
      let aim = low ? .9 : clamp(o1 * 3.2, -max, max); if (!low && this.keep > 0) { this.keep -= dt; aim = clamp(off * .4, -.5, .5); if (d > 5.2) this.keep = 0; } else if (!low && this.open && d < 3.4 && Math.abs(off) > .9) this.keep = 1;
      // the wall ahead decides how wide he may swing: he slows and turns on a coin before he ever stops
      if ((this.think -= dt) <= 0) { this.think = .07; this.way = aim; this.pace = 1; if (this.room(g, aim, Math.max(3, this.sp), 3) < 3) { this.keep = 0; let best = -1e9; for (const [pace, hard] of [[1, max * 1.35], [.6, 3.6], [.34, 5.2]]) for (let i = -5; i <= 5; i++) { const o = i / 5 * hard, c = this.room(g, o, Math.max(1.6, want * pace), 3) * 2 - Math.abs(o - aim) * .35 - (1 - pace) * 2.2; if (c > best) { best = c; this.way = o; this.pace = pace; } } } } if (this.wedge > 0) { this.wedge -= dt; this.way = clamp(o1 * 9, -5.2, 5.2); this.pace = .3; } want *= this.pace; om = this.way;
      if (this.away > 6 && d > 28) { this.reset(); return; }
      if (!low && this.cool <= 0 && d > 3 && d < 9.5 && Math.abs(off) < .4 && !(g.safe > .4 && g.state === 'hurt') && g.walkLine(this.cx, this.cz, g.pos.x, g.pos.z)) { this.go('wind'); this.hitYou = this.past = false; this.others.clear(); this.path = []; this.run = 0; this.snd(g, 'dig', { g: 1 }); }
    }
    // he digs in: the rim starts to glow, the line on the stones swings with you
    else if (S === 'wind') { const T = W.wind / k, q = clamp(this.st / T); want = 2.6; push = 9; heat = .3 + .7 * q; om = clamp(off * 9, -4.2, 4.2); this.line = { x: this.cx, y: this.y, z: this.cz, dx: Math.sin(this.face), dz: Math.cos(this.face), L: Math.min(9, d + 2.2), w: .5, p: q }; this.grit(dt, g, 40 * q); if (q >= 1) { this.go('charge'); this.sp = Math.max(this.sp, 5); this.snd(g, 'thud', { g: .5 }); g.jolt(Math.sin(this.face), Math.cos(this.face), 6 * this.near(g)); } }
    // and he comes, still bending toward you until he is past
    else if (S === 'charge') {
      want = W.rush * k; push = 30; heat = 1; grip = 14; if (!this.past && straight > 1.35) { this.past = true; this.pastAt = this.st; } if (!this.past && !low && g.state !== 'dodge') om = clamp(off * 8, -W.home * k, W.home * k); /* a roll throws him off for as long as it lasts: too early and he has you again */ this.grit(dt, g, 120);
      if ((this.past && this.st - this.pastAt > .20) || this.st > 1.7) this.topple(g);
    }
    else if (S === 'fall') { want = 0; push = 0; this.sp *= Math.exp(-dt * (this.fell ? 7 : 2.4)); om = this.om0 * Math.exp(-this.st * 2); heat = .6 * Math.exp(-this.st * 2); this.over(dt, g); this.grit(dt, g, this.sp * 9); if (this.fell && this.st - this.fellAt > .7) { this.go('down'); this.heave = 0; } }
    // on his back. He lies there; then he throws himself against the straps, twice, and drops
    else if (S === 'down') {
      const T = W.down / (fury ? 1.3 : 1), at = [T - 1.55, T - .75]; this.sp = 0; let y = 0; this.pull = 0; at.forEach((a, i) => { const q = (this.st - a) / (.62 + i * .06); if (q > -.35 && q < 1) this.pull = q < 0 ? -.6 * ease((q + .35) / .35) : -.6 + 1.6 * ease(q / .3) - ease((q - .5) / .5); if (q > 0 && q < 1) y = (.17 + i * .20) * (q < .55 ? ease(q / .55) : 1 - ((q - .55) / .45) ** 2.2);
        if (this.heave === i && q > 0) { this.heave += .5; this.snd(g, 'strain', { g: .7 + i * .15, pick: 1 + i }); } if (this.heave === i + .5 && q >= 1) { this.heave = i + 1; this.jar = .8; this.snd(g, 'thud', { g: .55 + i * .2 }); g.jolt(0, 1, (3 + i * 2) * this.near(g)); this.dust(g, 7 + i * 7); } });
      this.tilt = UP - y; if (this.st > T) { this.go('rise'); this.face0 = this.face; this.mid0 = [this.x, this.z]; const w = low ? 1.6 : turn(to, this.face); this.swing = Math.abs(w) < .9 ? w + (w < 0 ? -1.2 : 1.2) : w; this.snd(g, 'strain', { g: 1, pick: 0 }); }
    }
    // the way a dropped coin settles, run backward: he rolls round on his own rim, higher and tighter with every bit of it, turning to face
    // you, until he is up. He goes a little too far, catches himself, and only then rolls
    else if (S === 'rise') {
      const q = clamp(this.st / W.rise), a = clamp((q - .06) / .66), up = a * a * (1.9 - .9 * a), wob = q > .72 ? Math.exp(-(q - .72) * 9) * Math.sin((q - .72) * 26) : 0, f0 = this.face; this.pull = q < .10 ? -.7 * ease(q / .10) : q < .72 ? -.7 + 1.7 * ease((q - .10) / .16) : 1 - ease((q - .72) / .2);
      this.tilt = UP * (1 - up) + .07 * Math.sin(a * 15) * (1 - a) * a * 2 - .30 * wob; this.face = this.face0 + this.swing * ease(a) ** .9; this.spin -= turn(this.face, f0) * Math.max(0, Math.sin(this.tilt)); const o = this.reach(); this.cx = this.mid0[0] - Math.cos(this.face) * o; this.cz = this.mid0[1] + Math.sin(this.face) * o;
      if ((this.spark += dt * 26 * a * (1 - a) * 4) > 1) { this.spark = 0; g.scatter(this.cx, this.y + .03, this.cz, 2, DUST, { v: 1.2, h: .05, up: 1.1, l: .4, s: Q => [.02, .06 + Q() * .08, .02] }); }
      if (q > .72 && !this.stood) { this.stood = true; this.jar = 1; this.snd(g, 'thud', { g: .8 }); g.jolt(Math.cos(this.face), -Math.sin(this.face), 5 * this.near(g)); this.dust(g, 9); }
      if (q >= 1) { this.tilt = this.tiltV = this.pull = 0; this.fell = this.stood = false; this.om = 0; this.go('hunt'); this.keep = 0; this.cool = fury ? .5 : 1.1; }
    }
    else if (S === 'die') { this.sp *= Math.exp(-dt * 3); this.over(dt, g); if (this.fell && (this.lay ??= this.st) !== null) { this.gone = clamp((this.st - this.lay - 1.8) / 1.6); this.u.uGone.value = this.gone; if (this.gone >= 1) this.show(this.on, true); } }

    /* rolling: only ever forward, and the wheel turns exactly as far as it travels */
    if (want > this.sp) this.sp = Math.min(want, this.sp + push * dt); else if (push) this.sp = Math.max(want, this.sp - 7 * dt); this.om += (om - this.om) * Math.min(1, dt * grip); this.face += this.om * dt;
    if (this.sp > .02) {
      const n = Math.ceil(this.sp * dt / .12), h = this.sp * dt / n; let lost = 0; for (let i = 0; i < n; i++) { const p = this.p.set(this.cx + Math.sin(this.face) * h, 0, this.cz + Math.cos(this.face) * h), ax = p.x, az = p.z; g.push(p, .34); if (Math.abs(this.hgt(p.x, p.z) - this.hgt(this.cx, this.cz)) > .3) { lost += h; continue; } lost += Math.hypot(p.x - ax, p.z - az); this.cx = p.x; this.cz = p.z; this.touch(g, low, dt); }
      { const K = BrokenWheel.voice === 'c' ? 2 : 8, a = Math.floor(this.spin * K / 6.2832); this.spin += this.sp * dt / 1.41; if (a !== Math.floor(this.spin * K / 6.2832) && !this.fell) this.snd(g, 'stud', { g: .30 + this.sp * .05, r: .94 + this.sp * .012, w: .05, vary: .05 }); } this.run += this.sp * dt; if (lost > .5 * this.sp * dt) { if (S === 'charge') { g.jolt(-Math.sin(this.face), -Math.cos(this.face), 12 * this.near(g)); this.sp *= .25; this.topple(g); } else { this.sp = Math.max(1.4, this.sp * Math.exp(-dt * 9)); if (S === 'hunt') this.wedge = .45; } }
      if (S === 'charge' || (S === 'fall' && !this.fell)) this.score();
    }
    // he leans into every bend
    const lean = this.state === 'hunt' || this.state === 'wind' || this.state === 'charge' ? clamp(-this.sp * this.om / 9.8 * .55, -.55, .55) : 0; this.bank += (lean - this.bank) * Math.min(1, dt * 7); this.jar *= Math.exp(-dt * 7);
    if (this.tilt > .3 && this.state !== 'rise') { this.stance(); const p = this.p.set(this.x, 0, this.z); g.push(p, .95); const q = Math.min(1, dt * 9); this.cx += (p.x - this.x) * q; this.cz += (p.z - this.z) * q; }
    this.y += (this.hgt(this.cx, this.cz) - this.y) * Math.min(1, dt * 14); this.stance(); this.f.hot.value = this.state === 'charge' ? 1 : this.f.hot.value * Math.exp(-dt * .9); this.f.head.value = this.run - (this.base || 0);
    this.heat += (heat - this.heat) * Math.min(1, dt * 8); this.hit = Math.max(0, this.hit - (g.raw || dt) * 13); this.u.uHit.value = this.hit; this.u.uHot.value = this.heat * .9; if (this.bar > 0) this.bar -= dt; this.glow = this.heat * 1.1 * (1 - this.gone); this.lampAt.set(this.cx, this.y + .5, this.cz); this.hum(g); this.pose(dt); this.dangle(dt);
  }
  // whatever the rim meets goes under it
  touch(g, low) {
    const s = Math.sin(this.face), c = Math.cos(this.face), rush = this.state === 'charge', on = p => { const X = p.x - this.cx, Z = p.z - this.cz; return this.level(p) && [X * c - Z * s, X * s + Z * c]; }, under = (p, r) => { const q = on(p); return q && Math.abs(q[0]) < .34 + r && q[1] < .95 + r && q[1] > -.6 ? q : null; }; if (this.sp < 2 || this.dead || this.fell) return;
    if (!low && !(rush ? this.hitYou : this.brush > 0) && !(g.state === 'dodge' && g.st < .42)) { const q = under(g.pos, .34); if (q) { const e = q[0] < 0 ? -1 : 1, a = rush ? 1 : .5, x = s * a + c * e * .8, z = c * a - s * e * .8, l = Math.hypot(x, z); if (rush) this.hitYou = true; this.brush = 1.3; g.wound(x / l, z / l, { from: this, big: rush ? 1.6 : .9, dmg: rush ? WHEEL.dmg : WHEEL.brush }); this.snd(g, 'thud', { g: rush ? 1 : .6 }); } }
    if (rush) for (const o of g.foes) if (o !== this && !o.dead && o.on && !this.others.has(o) && under(o, .45)) { this.others.add(o); g.ui.damage(o.x, o.y + (o.top || 3), o.z, 80, true); o.hurt(80, s * 2.4, c * 2.4, g); }
    for (const b of g.breaks) if (!b.burst && under(b, b.r)) { b.burst = .05; b.dir = [s * this.sp * .5, c * this.sp * .5]; }
  }
  // he cannot hold it: the rim slides out and he goes over on his back
  topple(g) { this.go('fall'); this.om0 = clamp(this.om + (R() - .5), -2.4, 2.4) * 1.3; this.fell = false; this.tiltV = .9; this.tilt = Math.max(0, this.bank); this.bank = Math.min(0, this.bank); this.snd(g, 'strain', { g: .6, pick: 2 }); }
  over(dt, g) {
    if (this.fell) { const q = this.st - this.fellAt; this.tilt = UP - .13 * Math.exp(-q * 5) * Math.abs(Math.sin(q * 11)); return; }
    this.tiltV += dt * (1.4 + Math.sin(clamp(this.tilt, 0, UP)) * 8.5); this.tilt += this.tiltV * dt; if (this.tilt < UP) return; this.tilt = UP; this.fell = true; this.fellAt = this.st; this.snd(g, 'crash', { g: 1, w: .16, far: 14 }); g.jolt(Math.sin(this.face), Math.cos(this.face), 12 * this.near(g)); g.punch = Math.max(g.punch, .5 * this.near(g)); this.dust(g, 34); if (this.dead) g.knell(this);
  }
/* ---- thrown ---- */
  // killed by a blow, he flies the way the blow was going, like every other body here (items/impact.js decides where and how hard).
  // He is a wheel, so he tumbles end over end and spins on his axle, bounces on his rim, and rings himself flat like a dropped coin
  fling(g, x, z, speed, lift) {
    this.corpse = true; this.st = 0; this.bar = 0; this.glow = 0; this.line = null; this.hum(g); const n = this.N[1], F = this.fly = { p: V3(this.cx, this.y, this.cz), v: V3(x * speed * .9, lift * .9, z * speed * .9), q: new THREE.Quaternion(), w: V3(z, 0, -x).multiplyScalar(6 + speed * .16), land: 0, rest: null, still: 0 };
    this.root.updateMatrixWorld(true); F.p.setFromMatrixPosition(n.matrixWorld); F.q.setFromRotationMatrix(n.matrixWorld); this.axle = V3(1, 0, 0); F.w.addScaledVector(this.axle.clone().applyQuaternion(F.q), 5); this.f.hot.value *= .5; n.position.set(0, 0, 0); n.quaternion.identity(); this.N[0].position.set(0, 0, 0); this.N[0].quaternion.identity(); this.place();
  }
  place() { const F = this.fly; this.root.matrix.compose(F.p, F.q, this.v.set(1, 1, 1)); this.root.matrixWorldNeedsUpdate = true; this.dangle(1 / 60); this.x = this.cx = F.p.x; this.z = this.cz = F.p.z; this.lampAt.copy(F.p); }
  // how high his middle has to be so that no part of him is in the ground
  prop(n) { return 1.40 * Math.sqrt(Math.max(0, 1 - n.y * n.y)) + (n.y > 0 ? .34 : .52) * Math.abs(n.y); }
  drift(g, dt) {
    this.st += dt; this.hit = Math.max(0, this.hit - dt * 13); this.u.uHit.value = this.hit; this.heat *= Math.exp(-dt * 5); this.u.uHot.value = this.heat; this.f.hot.value *= Math.exp(-dt * 2); const F = this.fly, n = this.v; if (F.still) { F.still += dt; if (F.still > 2.2) { this.gone = clamp((F.still - 2.2) / 1.5); this.u.uGone.value = this.gone; if (this.gone >= 1) this.show(false); } return; }
    if (F.rest) return this.ring(g, dt); const N = Math.max(1, Math.ceil(dt * Math.max(120, F.v.length() / .1))), h = dt / N, q = this.q[1];
    for (let i = 0; i < N; i++) {
      const dx = F.v.x * h, dz = F.v.z * h, p = this.p.set(F.p.x + dx, this.y, F.p.z + dz); g.push(p, .9); g.limitFoe?.(p); const nx = p.x - F.p.x - dx, nz = p.z - F.p.z - dz, l = Math.hypot(nx, nz); if (l > 1e-4) { const into = (nx * F.v.x + nz * F.v.z) / l; if (into < 0) { if (into < -6) this.bang(g, -into); F.v.x -= 1.5 * into * nx / l; F.v.z -= 1.5 * into * nz / l; F.w.multiplyScalar(-.6); } } F.p.x = p.x; F.p.z = p.z; this.y = this.hgt(p.x, p.z);
      F.v.y -= 38 * h; F.p.y += F.v.y * h; const w = F.w.length(); if (w > .01) { q.setFromAxisAngle(this.p.copy(F.w).divideScalar(w), w * h); F.q.premultiply(q); } n.copy(this.axle).applyQuaternion(F.q); const floor = this.y + this.prop(n); if (F.p.y > floor) continue; if (F.v.y > 0) { F.p.y += (floor - F.p.y) * Math.min(1, h * 60); continue; } F.p.y = floor; const hard = -F.v.y; F.land++; if (F.land === 1) { g.knell(this); this.snd(g, 'crash', { g: 1.1, w: .16, far: 16 }); } this.bang(g, hard, F.land === 1);
      if (hard > 5 && F.land < 4) { F.v.y = hard * .36; F.v.x *= .62; F.v.z *= .62; F.w.multiplyScalar(.45).addScaledVector(this.p.set(F.v.z, 0, -F.v.x), .55); }
      else { // from here on he only rings himself flat. Which face is up is whichever is nearer
        const up = n.y >= 0 ? 1 : -1, th = Math.acos(clamp(Math.abs(n.y))), az = Math.atan2(n.x * up, n.z * up); F.rest = { th: Math.max(.02, th), az, up, dir: F.w.y < 0 ? -1 : 1, knock: 0, base: F.q.clone().premultiply(this.tip(th, az, new THREE.Quaternion()).invert()) }; F.v.y = 0; break; }
    }
    this.place();
  }
  tip(th, az, q) { return q.setFromAxisAngle(this.p.set(Math.cos(az), 0, -Math.sin(az)), th); }
  ring(g, dt) {
    const F = this.fly, r = F.rest, k = Math.exp(-dt * 5), dx = F.v.x * dt, dz = F.v.z * dt; F.v.x *= k; F.v.z *= k; const p = this.p.set(F.p.x + dx, this.y, F.p.z + dz); g.push(p, .9); g.limitFoe?.(p); F.p.x = p.x; F.p.z = p.z; this.y = this.hgt(p.x, p.z); r.th *= Math.exp(-dt * (r.th > .5 ? 4.2 : 2.6)); const turnRate = Math.min(19, 4.6 / Math.sqrt(r.th)); r.az += r.dir * turnRate * dt;
    if ((r.knock += turnRate * dt) > 3.1416) { r.knock -= 3.1416; if (r.th > .03) { this.snd(g, 'stud', { g: clamp(r.th * 3.2, .12, 1), r: .8 }); g.jolt(R() - .5, R() - .5, r.th * 5 * this.near(g)); } }
    this.tip(r.th, r.az, F.q).multiply(r.base); F.p.y = this.y + (r.up > 0 ? .34 : .52) * Math.cos(r.th) + 1.40 * Math.sin(r.th); if (r.th < .012) { F.p.y -= .017; F.still = .001; } this.place();
  }
  bang(g, v, first) { if (!first) this.snd(g, 'thud', { g: clamp(v / 11, .3, 1.1) }); g.jolt(R() - .5, 1, Math.min(14, v) * this.near(g)); this.dust(g, first ? 26 : v > 7 ? 14 : 6); }
  dust(g, n) { for (let i = 0; i < n; i++) { const a = R() * 6.28, q = 1 + R() * .5; g.scatter(this.x + Math.sin(a) * q, this.y + .05, this.z + Math.cos(a) * q, 1, i % 4 ? DUST : RUST, { v: .8, h: .05, up: 1.8, dx: Math.sin(a) * 2.4, dz: Math.cos(a) * 2.4, l: .6, s: Q => [.03, .08 + Q() * .15, .03] }); } }
  grit(dt, g, n) { this.spark += n * dt; const c = this.spark | 0, s = Math.sin(this.face), k = Math.cos(this.face); this.spark -= c; if (c) g.scatter(this.cx - s * .2, this.y + .04, this.cz - k * .2, c, GOLD, { v: 1.4, h: .05, up: 2.4, l: .42, dx: -s * 4, dz: -k * 4, s: () => [.018, .09, .018] }); }
  score() { const P = this.path, l = P[P.length - 1]; if (l && this.run - l[3] < .2) return; P.push([this.cx, this.cz, this.face, this.run]); if (P.length > SEG + 1) P.shift(); this.trail(); }
  trail() { const P = this.path, p = this.floor.geometry.attributes.position, v = this.floor.geometry.attributes.aV; for (let i = 0; i <= SEG; i++) { const q = P[Math.min(i, P.length - 1)] || [this.cx, this.cz, 0, 0], c = Math.cos(q[2]), s = Math.sin(q[2]); for (let j = 0; j < 5; j++) { const e = (j / 4 - .5) * 1.1, x = q[0] + c * e, z = q[1] - s * e; p.setXYZ(i * 5 + j, x, this.hgt(x, z) + .035, z); v.setXYZ(i * 5 + j, q[3] - (P[0]?.[3] || 0), e, 1); } } p.needsUpdate = v.needsUpdate = true; this.base = P[0]?.[3] || 0; this.f.head.value = this.run - this.base; }

  // one loop that follows his speed. Each moment only pays for the next quarter of a second, so when he is gone, or the game stands
  // still, it dies away by itself
  hum(g) {
    const A = g.snd, c = A.c, n = 'w' + BrokenWheel.voice + 'bed0'; if (!c || !A.buf[n]) return; const T = c.currentTime; if (this.au?.n !== n || this.au.c !== c) { if (this.au) { this.au.G.gain.cancelScheduledValues(T); this.au.G.gain.setTargetAtTime(0, T, .05); this.au.s.stop(T + .5); } const pan = c.createStereoPanner?.(), end = pan || c.createGain(), wet = c.createGain(), s = c.createBufferSource(), G = c.createGain(), F = c.createBiquadFilter(); wet.gain.value = .08; end.connect(A.dry); end.connect(wet); wet.connect(A.send); s.buffer = A.buf[n]; s.loop = true; F.type = 'lowpass'; F.Q.value = .3; G.gain.value = 0; s.connect(F); F.connect(G); G.connect(end); s.start(T, R() * 6); this.au = { c, n, pan, s, G, F }; }
    const u = this.au, dx = this.x - A.lx, dz = this.z - A.lz, v = this.fell || this.dead ? 0 : this.sp; u.pan?.pan.setTargetAtTime(clamp((dx * A.rx + dz * A.rz) / 11, -.6, .6), T, .08); u.G.gain.cancelScheduledValues(T); u.G.gain.setTargetAtTime(clamp(v / 12) ** 1.2 / (1 + (Math.hypot(dx, dz) / 9) ** 1.8), T, .07); u.G.gain.setTargetAtTime(0, T + .25, .12); u.s.playbackRate.setTargetAtTime(.86 + v * .018, T, .1); u.F.frequency.setTargetAtTime(900 + v * 420, T, .1);
  }

  /* ---- the body ---- */
  pose(dt) {
    const S = this.state, act = S === 'wind' || S === 'charge' || S === 'fall' || S === 'down', [a, c] = this.q, N = this.N; this.w = clamp(this.w + dt * (act ? 6 : -3)); const w = ease(this.w) * .9; this.ct = S === 'wind' ? 1.1 * clamp(this.st / WHEEL.wind) : S === 'charge' ? 1.1 + clamp(this.st, 0, 1.1) : S === 'fall' ? 2.22 + clamp(this.st, 0, .5) : S === 'down' ? 2.72 + clamp(this.st, 0, 1.08) : this.ct; if (S === 'rise' || S === 'down') this.t += dt * (S === 'rise' ? 1.4 : .7); // out of breath
    const read = (T, t, v, o) => { const x = clamp(t * T.f, 0, T.n - 1.001), i = x | 0, k = x - i, z = T.z; if (z === 4) o.fromArray(v, i * 4).slerp(c.fromArray(v, i * 4 + 4), k); else o.set(v[i * z] + (v[i * z + z] - v[i * z]) * k, v[i * z + 1] + (v[i * z + z + 1] - v[i * z + 1]) * k, v[i * z + 2] + (v[i * z + z + 2] - v[i * z + 2]) * k); return o; };
    if (!this.dead) { for (const T of D.idle) read(T, this.t % D.hang, T.v, N[T.node][T.path === 'rotation' ? 'quaternion' : T.path === 'scale' ? 'scale' : 'position']); if (w > 0) for (const T of D.roll) if (T.node > 2) { const n = N[T.node]; if (T.path === 'rotation') n.quaternion.slerp(read(T, this.ct, T.v, a), w); else n[T.path === 'scale' ? 'scale' : 'position'].lerp(read(T, this.ct, T.v, this.v), w); } }
    if (!this.dead && this.pull) { const k = this.pull; N[3].rotateZ(-.20 * k); N[4].rotateZ(-.34 * k); N[4].rotateY(.10 * Math.sin(this.t * 17) * Math.max(0, k)); N[7].rotateZ(-.16 * k); N[8].rotateZ(-.16 * k); N[11].rotateZ(.14 * k); }
    const turns = this.spin % (2 * Math.PI), i = turns / Math.PI * 90, j = Math.min(179, i | 0), h = D.sup[j] + (D.sup[j + 1] - D.sup[j]) * (i - j), lean = this.bank + this.tilt + Math.sin(this.t * 38) * .02 * this.jar; N[0].position.set(0, 0, 0); N[1].position.set(0, h + .16 * Math.min(1, Math.abs(Math.sin(this.bank)) * 2), 0); N[1].quaternion.identity(); N[2].rotation.set(turns, 0, 0);
    const [A, B] = this.M, r = this.root, px = -.30 * ease(this.tilt / 1.2), sn = Math.sin(this.tilt), lift = this.tilt < 0 ? -.17 * sn : Math.max((.17 + px) * sn, (.389 + px) * sn - 1.4 * Math.cos(this.tilt)); /* the edge of the rim carries him, and at the very end the hub */ r.matrix.makeRotationY(this.face).setPosition(this.cx, this.y, this.cz).multiply(A.makeTranslation(px, lift, 0)).multiply(B.makeRotationZ(lean)).multiply(A.makeTranslation(-px, 0, 0)); r.matrixWorldNeedsUpdate = true;
  }
}
