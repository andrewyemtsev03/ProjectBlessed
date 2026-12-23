// bell.js: the Bellwraith. A headless ringer with a bell hung in an iron yoke where his head should be.
// He strikes his own head, the sound goes out as a ring, and the blow leaves him reeling: that is the opening.
// Body moves are recorded; the bell, its clapper and the arm that swings the mallet are worked out live, so iron always meets bronze.
import * as THREE from 'three';
import { U } from './style.js';
import { FRAG, depthOf, bytes, pic, veil } from './hero.js';

export const BIG = 1.55, HP = 360;
// one toll: seconds of raising the mallet, reach of the ring in metres. Below half health he rings three times, each wider than the last
export const TOLL = [{ wind: .95, R: 4.1 }], FURY = [{ wind: .80, R: 3.2 }, { wind: .56, R: 4.3 }, { wind: .74, R: 5.6 }];
const SPEED = 1.95, SEE = 8.5, LOSE = 17, SLAM = .10, V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q4 = () => new THREE.Quaternion();
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = x => { x = clamp(x); return x * x * (3 - 2 * x); }, turn = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
let D = null;
export const info = () => D;
export async function loadBell(base = 'bell/') {
  const [j, bc, bn, mc, mn] = await Promise.all([fetch(base + 'bell.json').then(r => r.json()), pic(base + 'body_c.webp', 4), pic(base + 'body_n.webp', 4), pic(base + 'mallet_c.webp', 4), pic(base + 'mallet_n.webp', 4)]), geo = {};
  for (const [k, g] of Object.entries(j.G)) { const b = new THREE.BufferGeometry(), ib = new THREE.InterleavedBuffer(new Int16Array(bytes(g.p)), 4); b.setAttribute('position', new THREE.InterleavedBufferAttribute(ib, 3, 0, true)); b.setAttribute('aL', new THREE.InterleavedBufferAttribute(ib, 1, 3, true)); b.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(bytes(g.nm)), 4, true)); b.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(bytes(g.uv)), 2, true)); if (g.j) { b.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(bytes(g.j)), 4)); b.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(bytes(g.w)), 4, true)); } b.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(g.i)), 1)); geo[k] = b; }
  const clips = {}, hip = j.bones[0].w; for (const [k, c] of Object.entries(j.clips)) { const q = new Int16Array(bytes(c.q)), h = new Float32Array(bytes(c.h)), Q = new Float32Array(q.length); for (let i = 0; i < q.length; i++) Q[i] = q[i] / 32767;
    // travel comes out of the clip; the sway stays. The fall keeps its own path
    const s = 14; if (k === 'die') { const x = h[0], z = h[2]; for (let f = 0; f < c.f; f++) { h[f * 3] += hip[0] - x; h[f * 3 + 2] = hip[2] + (h[f * 3 + 2] - z) * .55; } } else { const o = h.slice(); for (let f = 0; f < c.f; f++) for (const a of [0, 2]) { let m = 0, w = 0; for (let g = 0; g < c.f; g++) { const e = Math.exp(-(((g - f) / s) ** 2) / 2); m += o[g * 3 + a] * e; w += e; } h[f * 3 + a] = hip[a] + (o[f * 3 + a] - m / w) * .8; } }
    clips[k] = { f: c.f, len: (c.f - 1) / 30, Q, h }; }
  D = { gait: gait(j.bones, clips.walk), ...j, geo, clips, nb: j.bones.length, tex: { body: [bc, bn], mallet: [mc, mn] } };
}

// reads the walk itself: when each foot is down, and how fast the ground passes under it at every moment
function gait(bones, c) {
  const n = c.f - 1, nb = bones.length, id = s => bones.findIndex(b => b.n === s), W = bones.map(() => [V3(), Q4()]), q = Q4(), F = [0, 1].map(() => ({ z: [], y: [], down: [] })); let lo = 9;
  for (let f = 0; f < n; f++) { bones.forEach((b, i) => { q.fromArray(c.Q, (f * nb + i) * 4); const [p, r] = W[i]; if (b.p < 0) { p.fromArray(c.h, f * 3); r.copy(q); } else { const [pp, pr] = W[b.p]; p.fromArray(b.t).applyQuaternion(pr).add(pp); r.copy(pr).multiply(q); } }); ['LeftToeBase', 'RightToeBase'].forEach((s, k) => { const p = W[id(s)][0]; F[k].z.push(p.z); F[k].y.push(p.y); }); lo = Math.min(lo, c.h[f * 3 + 1]); }
  const v = []; for (const k of F) { const m = Math.min(...k.y); k.down = k.y.map(y => y < m + .035); } for (let f = 0; f < n; f++) { let s = 0, w = 0; for (const k of F) if (k.down[f]) { s -= (k.z[(f + 1) % n] - k.z[(f - 1 + n) % n]) * 15; w++; } v.push(w ? s / w : NaN); } const g = v.map((_, f) => { let s = 0, w = 0; for (let d = -4; d <= 4; d++) { const x = v[(f + d + n) % n]; if (x === x) { s += Math.max(0, x); w++; } } return w ? s / w : 0; }), mean = g.reduce((a, b) => a + b) / n; return { n, v: g, mean, down: F.map(k => k.down), lo };
}

const VERT = `
#include <skinning_pars_vertex>
in float aL;out vec3 vW,vN,vV,vL;out vec2 vU;out float vG,vI;uniform vec3 uLag;uniform float uT,uShiver;
void main(){
  vec3 p=position*2.2,n=normal;vL=p;vG=0.;vI=0.;
  #ifdef USE_SKINNING
  mat4 m=getBoneMatrix(skinIndex.x)*skinWeight.x+getBoneMatrix(skinIndex.y)*skinWeight.y+getBoneMatrix(skinIndex.z)*skinWeight.z+getBoneMatrix(skinIndex.w)*skinWeight.w;
  vec4 w=vec4((m*vec4(p,1.)).xyz,1.);n=mat3(m)*n;
  // loose rags trail behind the body and stir in the wind
  float k=aL*aL;w.xyz+=(uLag+vec3(sin(uT*2.7+p.y*6.+p.x*8.),.35*sin(uT*3.9+p.x*11.),cos(uT*2.3+p.z*9.+p.y*5.))*.034)*k;w.y=max(w.y,modelMatrix[3][1]+.03);
  #else
  #ifdef BELL
  {float a=atan(p.z,p.x);p.xz*=1.+uShiver*cos(2.*a+.7)*sin(uT*160.);vI=-dot(normalize(p.xz-vec2(0.,-.013)),n.xz);}
  #endif
  vec4 w=modelMatrix*vec4(p,1.);n=mat3(modelMatrix)*n;
  #endif
  vW=w.xyz;vN=n;vU=uv;vec4 v=viewMatrix*w;vV=v.xyz;gl_Position=projectionMatrix*v;
}`;
// the hero's brushwork, plus what bronze does: cracks that open with every wound and light that gathers under the rim
const FR = FRAG.replace('void main(){', `in vec3 vL;in float vI;uniform float uGlow,uCrack,uGone;float bh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float bv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+1.),f.x),f.y);}
  void main(){float gone=0.;if(uGone>0.){float q=bv(vL.xy*13.+vL.z*7.)*.6+bv(vL.xy*41.+vL.z*23.)*.3+(1.-vL.y*.5)*.14;float e=q-uGone*1.12;if(e<0.)discard;gone=smoothstep(.07,0.,e);}`).replace('oC=vec4(col,1.);', `
  #ifdef BELL
  {float y=(vL.y-1.505)/.24,a=atan(vL.z+.013,vL.x);float in0=smoothstep(.1,.5,vI);
   col+=vec3(1.,.56,.17)*uGlow*(in0*(1.1+.5*smoothstep(.7,0.,y))+(1.-in0)*exp(-max(y,0.)*3.6)*.55*(.35+al.r));
   float cr=0.;for(int i=0;i<3;i++){float a0=float(i)*2.05+.55,len=clamp(uCrack*1.35-float(i)*.28,0.,1.)*(.95-float(i)*.12);float j=(bv(vec2(vL.y*46.,float(i)*7.))-.5)*.34+(bv(vec2(vL.y*140.,float(i)*3.))-.5)*.12;float d=abs(atan(sin(a-a0-j),cos(a-a0-j)))*length(vL.xz+vec2(0.,.013));cr=max(cr,smoothstep(.0125*(1.15-y/max(len,.01)*.8),.0040,d)*step(y,len)*step(.001,len)*step(-.1,y));float br=abs(y-len*(.42+.1*float(i))-(sin(a-a0)*.55))*.24;cr=max(cr,smoothstep(.008,.003,br)*step(.02,len)*smoothstep(.36*len,.30*len,abs(atan(sin(a-a0),cos(a-a0)))));}
   col=mix(col,vec3(.012,.008,.006)+vec3(1.,.5,.13)*(uGlow*1.5+.10*uCrack),cr*(1.-in0));}
  #endif
  col=mix(col,vec3(1.,.50,.14)*1.5,gone);oC=vec4(col,1.);`);
const mat = (tex, id, u, o = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: VERT, fragmentShader: FR, defines: o.bell ? { BELL: 1 } : {}, uniforms: { ...U, ...u, tC: { value: D.tex[tex][0] }, tN: { value: D.tex[tex][1] }, uId: { value: id }, uMet: { value: o.met || 0 } } });

// the ring as it hangs in the air round the bell: broken gold strokes either side, and a star where the mallet lands
const ARCS = `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec2 v;uniform float p,uP;uniform vec2 uS;float h(vec2 a){a=fract(a*vec2(123.34,456.21));a+=dot(a,a+45.32);return fract(a.x*a.y);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){vec2 q=(v*2.-1.)*3.;float r=length(q),a=atan(q.y,abs(q.x)),k=0.;float s=q.x>0.?1.:2.;
    for(int i=0;i<3;i++){float f=float(i),t=p*1.5-f*.13;if(t<=0.||t>=1.)continue;float R=.62+2.1*(1.-(1.-t)*(1.-t))+f*.02,w=.034*(1.-t*.7)*(1.-f*.18),half0=.62-.13*f;float g=n(vec2(a*9.+f*5.,s*7.+f*3.)),e=smoothstep(half0,half0-.22,abs(a-.12*(f-1.)))*step(.24,g+(1.-t)*.55);k=max(k,smoothstep(w,w*.35,abs(r-R)*(1.+g*.4))*e*pow(1.-t,.7));}
    vec3 c=vec3(1.,.66,.24)*k;float al=k*.5;
    vec2 z=q-uS;float zr=length(z),za=atan(z.y,z.x),u=clamp(p*5.2,0.,1.),sp=pow(abs(cos(za*4.+.4)),18.)*.62+pow(abs(cos(za*5.5+1.3)),26.)*.42+.12;float st=smoothstep(sp*(1.-u*u)*1.25,sp*(1.-u*u)*.55,zr)*(1.-u);c+=mix(vec3(1.,.50,.10),vec3(1.,.96,.80),smoothstep(.34,.05,zr))*st*1.7;al+=st*.8;
    if(max(c.r,al)<.004)discard;oC=vec4(c*uP,min(al,1.));oG=vec4(0.);}`;

export class Bellwraith {
  constructor(scene, x, z, face, hgt) {
    this.scene = scene; this.hgt = hgt; this.home = [x, z, face]; const nb = D.nb, buf = () => ({ q: new Float32Array(nb * 4), h: new Float32Array(3) }); this.root = new THREE.Group(); scene.add(this.root); this.P = buf(); this.F = buf(); this.A = buf(); this.B = buf();
    this.bones = D.bones.map(b => { const o = new THREE.Bone(); o.name = b.n; o.position.fromArray(b.t); o.quaternion.fromArray(b.q); return o; }); D.bones.forEach((b, i) => (b.p < 0 ? this.root : this.bones[b.p]).add(this.bones[i])); this.root.updateMatrixWorld(true); this.skel = new THREE.Skeleton(this.bones, this.bones.map(b => b.matrixWorld.clone().invert())); this.b = Object.fromEntries(D.bones.map((b, i) => [b.n, this.bones[i]])); this.bi = Object.fromEntries(D.bones.map((b, i) => [b.n, i]));
    const hand = this.b.RightHand, hq = hand.getWorldQuaternion(Q4()); this.handBind = hq.clone(); this.root.scale.setScalar(BIG);
    this.u = { uHit: { value: 0 }, uLag: { value: V3() }, uShiver: { value: 0 }, uGlow: { value: 0 }, uCrack: { value: 0 }, uGone: { value: 0 } }; const solid = { ...this.u, uGone: { value: 0 } }; this.parts = [];
    const add = (g, m, parent, skinned) => { const o = skinned ? new THREE.SkinnedMesh(D.geo[g], m) : new THREE.Mesh(D.geo[g], m); if (skinned) { o.bindMode = 'detached'; o.bind(this.skel, new THREE.Matrix4()); } else o.matrixAutoUpdate = false; o.frustumCulled = false; o.layers.enable(2); o.userData = { a: m, b: depthOf(m) }; parent.add(o); this.parts.push(o); return o; };
    this.body = add('body', mat('body', .30, this.u), scene, 1); this.bell = add('bell', mat('body', .72, solid, { bell: 1, met: 1 }), scene, 0); this.clap = add('clapper', mat('body', .82, solid, { met: 1 }), scene, 0); this.mallet = add('mallet', mat('mallet', .90, this.u, { met: 1 }), scene, 0); this.veil = veil(scene, [this.body, this.bell, this.mallet], this.skel, [.95, .30, .12], 1.25);
    // the mallet lies across the palm, head out past the thumb
    this.grip = new THREE.Matrix4().compose(V3(...D.grip).applyQuaternion(hq.clone().invert()), hq.clone().invert().multiply(Q4().setFromUnitVectors(V3(0, 1, 0), V3(0, .06, 1).normalize())), V3(1.22, 1.22, 1.22)); this.gripAt = V3(...D.grip);
    const q = new THREE.PlaneGeometry(6, 6); this.arcs = new THREE.Mesh(q, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { p: { value: 1 }, uP: { value: 1 }, uS: { value: new THREE.Vector2() } }, vertexShader: 'out vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: ARCS })); this.arcs.visible = false; this.arcs.renderOrder = 11; this.arcs.frustumCulled = false; scene.add(this.arcs);
    this.v = Array.from({ length: 12 }, () => V3()); this.q = Array.from({ length: 6 }, Q4); this.M = Array.from({ length: 6 }, () => new THREE.Matrix4()); this.Y = new THREE.Matrix4(); this.axle = V3(); this.ax0 = V3(); this.av = V3(); this.lampAt = V3(); this.r = .55; this.reset(); this.show(false);
  }
  reset() { this.flight = null; const [x, z, f] = this.home; this.x = x; this.z = z; this.y = this.hgt(x, z); this.face = f; this.state = 'sleep'; this.st = 0; this.hp = this.max = HP; this.bar = 0; this.poise = 0; this.cool = 0; this.hit = 0; this.vx = this.vz = 0; this.kx = this.kz = 0; this.path = null; this.pt = 0; this.t = Math.random() * 9; this.phase = 0; this.walk = 0; this.key = ''; this.fade = 1; this.fadeT = .2; this.slump = 1; this.lean = this.leanV = 0; this.roll = this.rollV = 0; this.arm = 0; this.glow = 0; this.shiver = 0; this.th = this.thv = this.ph = this.phv = 0; this.tolls = null; this.ti = 0; this.gone = 0; this.dead = false; this.off = null; this.fresh = 1; this.crack = this.crackTo = 0; this.met = false; this.cap = 0; this.snag = 0; this.doom = 0; this.grace = 0; this.blessed = 0; this.u.uGone.value = 0; this.body.visible = this.mallet.visible = true; this.seen = false; this.tell = null; }
  shadow(on) { for (const m of this.parts) m.material = on ? m.userData.b : m.userData.a; }
  show(on) { if (on === this.on) return; this.on = on; for (const m of [...this.parts, ...this.veil.on]) m.visible = on; if (!on) this.arcs.visible = false; if (on && this.gone >= 1) this.body.visible = this.mallet.visible = this.veil.on[0].visible = this.veil.on[2].visible = false; }

  /* ---- pose ---- */
  pose(p, clip, t, loop) { const c = D.clips[clip], n = c.f - (loop ? 1 : 0); let x = t * 30; x = loop ? ((x % n) + n) % n : clamp(x, 0, c.f - 1.001); const i = x | 0, j = loop ? (i + 1) % n : i + 1, k = x - i, W = D.nb * 4, a = i * W, b = j * W, Q = c.Q; for (let o = 0; o < W; o += 4) { const s = Q[a + o] * Q[b + o] + Q[a + o + 1] * Q[b + o + 1] + Q[a + o + 2] * Q[b + o + 2] + Q[a + o + 3] * Q[b + o + 3] < 0 ? -1 : 1; for (let e = 0; e < 4; e++) p.q[o + e] = Q[a + o + e] + (Q[b + o + e] * s - Q[a + o + e]) * k; } for (let e = 0; e < 3; e++) p.h[e] = c.h[i * 3 + e] + (c.h[j * 3 + e] - c.h[i * 3 + e]) * k; return p; }
  mix(a, b, k) { for (let o = 0; o < a.q.length; o += 4) { const s = a.q[o] * b.q[o] + a.q[o + 1] * b.q[o + 1] + a.q[o + 2] * b.q[o + 2] + a.q[o + 3] * b.q[o + 3] < 0 ? -1 : 1; let l = 0; for (let e = 0; e < 4; e++) { const v = a.q[o + e] + (b.q[o + e] * s - a.q[o + e]) * k; a.q[o + e] = v; l += v * v; } l = 1 / Math.sqrt(l || 1); for (let e = 0; e < 4; e++) a.q[o + e] *= l; } for (let e = 0; e < 3; e++) a.h[e] += (b.h[e] - a.h[e]) * k; return a; }
  // turn a joint about an axis given in the space he faces: x to his left, z ahead
  bend(name, ax, ay, az, a) { if (Math.abs(a) < 1e-4) return; const b = this.b[name], [v] = this.v, [q, w, e] = this.q; v.set(ax, ay, az).applyQuaternion(this.root.quaternion); b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(q); w.setFromAxisAngle(v, a); e.copy(q).invert().multiply(w).multiply(q); b.quaternion.premultiply(e); }
  // two-bone reach: puts the right palm at `at` with the mallet lying along `dir`, blended over whatever the arm was doing
  reach(at, dir, k) {
    if (k <= 0) return; const { RightArm: A, RightForeArm: E, RightHand: H } = this.b, v = this.v, q = this.q; A.updateWorldMatrix(true, true); const s = v[1].setFromMatrixPosition(A.matrixWorld), e = v[2].setFromMatrixPosition(E.matrixWorld), h = v[3].setFromMatrixPosition(H.matrixWorld), l1 = s.distanceTo(e), l2 = e.distanceTo(h);
    // the hand's own turn first: thumb line on the mallet, fingers carrying on from the forearm
    const hq = H.getWorldQuaternion(q[3]), fore = v[4].copy(at).sub(s).normalize(); fore.addScaledVector(dir, -fore.dot(dir)).normalize(); const a1 = v[5].set(0, .06, 1).normalize(), a2 = v[6].set(-1, 0, 0), a3 = v[7].crossVectors(a1, a2), b3 = v[8].crossVectors(dir, fore), m = this.M[0].makeBasis(a1, a2, a3), w = this.M[1].makeBasis(dir, fore, b3); m.transpose(); w.multiply(m); const goal = q[4].setFromRotationMatrix(w).multiply(this.handBind); hq.slerp(goal, k);
    const wrist = v[4].copy(this.gripAt).applyQuaternion(q[5].copy(this.handBind).invert()).multiplyScalar(-BIG).applyQuaternion(goal).add(at); wrist.lerpVectors(h, wrist, k);
    const d = v[5].subVectors(wrist, s), L = clamp(d.length(), Math.abs(l1 - l2) + .02, (l1 + l2) * .998); d.normalize(); const pole = v[6].set(-.75, -.62, -.25).applyQuaternion(this.root.quaternion); pole.addScaledVector(d, -pole.dot(d)); const cur = v[7].subVectors(e, s); cur.addScaledVector(d, -cur.dot(d)).normalize(); pole.normalize().lerp(cur, 1 - k); pole.addScaledVector(d, -pole.dot(d)).normalize(); const c = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), el = v[8].copy(s).addScaledVector(d, l1 * c).addScaledVector(pole, l1 * Math.sqrt(Math.max(0, 1 - c * c))), wr = v[9].copy(s).addScaledVector(d, L);
    const aim = (b, from, to0, to1) => { const f = v[10].subVectors(to0, from).normalize(), t = v[11].subVectors(to1, from).normalize(); q[0].setFromUnitVectors(f, t); b.parent.getWorldQuaternion(q[1]); q[2].copy(q[1]).invert().multiply(q[0]).multiply(q[1]); b.quaternion.premultiply(q[2]); b.updateWorldMatrix(false, true); };
    aim(A, s, e, el); e.setFromMatrixPosition(E.matrixWorld); h.setFromMatrixPosition(H.matrixWorld); aim(E, e, h, wr); E.getWorldQuaternion(q[1]); H.quaternion.copy(q[1].invert().multiply(hq)); H.updateWorldMatrix(false, true);
  }
  yoke() { this.b.Spine2.updateWorldMatrix(true, false); return this.Y.multiplyMatrices(this.b.Spine2.matrixWorld, this.skel.boneInverses[this.bi.Spine2]); }
  bellM(out, a, o) { const [x, y, z] = o || D.axle; return out.makeTranslation(x, y, z).multiply(this.M[5].makeRotationX(a)).multiply(this.M[4].makeTranslation(-x, -y, -z)).premultiply(this.Y); }

  /* ---- being hit ---- */
  wake(g) { if (this.state === 'sleep' || this.state === 'home') { this.go('alert'); this.st = .35; this.meet(g); } }
  hurt(dmg, sx, sz, g, quiet) {
    if (this.dead) return; this.hp -= dmg; this.hit = quiet ? Math.max(this.hit, .34) : 1; this.bar = 6; this.poise += quiet ? .16 : 1; this.pcool = 1.6; const c = Math.cos(this.face), s = Math.sin(this.face), f = sx * s + sz * c, l = sx * c - sz * s; // the blow in his own terms: ahead, to his left
    this.leanV += f * 3.2; this.rollV += -l * 3.6; this.thv -= f * 4 + (Math.random() - .5) * (quiet ? .3 : 2); this.phv += (Math.random() - .5) * (quiet ? .6 : 5); this.shiver = Math.max(this.shiver, quiet ? .004 : .012); const push = this.state === 'wind' ? .5 : 1.7; this.kx += sx * push; this.kz += sz * push; this.crackTo = clamp(1 - this.hp / this.max);
    if (this.hp <= 0) return this.die(g); if (this.state === 'sleep' || this.state === 'home') { this.go('alert'); this.st = .35; this.meet(g); } else if (this.poise >= 5 && !(this.firm > 0) && this.state !== 'wind' && this.state !== 'stagger') { this.poise = 0; this.firm = 6; this.go('stagger'); }
  }
  die(g) { this.dead = true; this.hp = 0; this.go('die'); this.tell = null; this.tolls = null; this.bar = 1.2; g.slain(this); }
  go(s) { this.state = s; this.st = 0; this.path = null; }
  meet(g) { if (!this.met) { this.met = true; g.met(this); } }
  dist(g) { return Math.hypot(g.pos.x - this.x, g.pos.z - this.z); }

  /* ---- one moment ---- */
  update(dt, g) {
    this.t += dt; this.st += dt; const d = this.dist(g), away = Math.abs(g.pos.y - this.y) > 1.3 || g.fallen, to = Math.atan2(g.pos.x - this.x, g.pos.z - this.z), fury = this.hp < this.max * .5; this.cool = Math.max(0, this.cool - dt); if (this.pcool > 0 && (this.pcool -= dt) <= 0) this.poise = 0; this.firm = Math.max(0, (this.firm || 0) - dt); let vx = 0, vz = 0, want = 0, look = null;
    const S = this.state, walkTo = (x, z, sp) => { this.pt -= dt; if (this.pt <= 0 || !this.path) { this.pt = .35 + Math.random() * .2; this.path = g.walkLine(this.x, this.z, x, z) ? [[x, z]] : g.findPath(x, z, this.x, this.z) || [[x, z]]; } while (this.path.length > 1 && Math.hypot(this.path[0][0] - this.x, this.path[0][1] - this.z) < .3) this.path.shift(); const [tx, tz] = this.path[0], a = Math.atan2(tx - this.x, tz - this.z), al = Math.max(0, Math.cos(turn(a, this.face))); look = a; want = sp; vx = Math.sin(this.face) * sp * al; vz = Math.cos(this.face) * sp * al; };
    if (S === 'sleep') { if (!away && d < SEE) { this.go('alert'); this.meet(g); } }
    else if (S === 'alert') { look = to; if (this.st > .95) this.go('chase'); }
    else if (S === 'chase') {
      if (g.fallen || d > LOSE) this.go('home'); else if (!away && d < (fury ? 3.3 : 2.9) && this.cool <= 0 && (d < 2.4 || g.walkLine(this.x, this.z, g.pos.x, g.pos.z))) { this.go('wind'); this.tolls = fury ? FURY : TOLL; this.ti = 0; g.snd.raise(this.tolls[0].wind, 0, [this.x, this.z], 1, this); }
      else if (d > 1.75 || away) walkTo(g.pos.x, g.pos.z, SPEED * (fury ? 1.25 : 1)); else look = to;
    } else if (S === 'home') { const [hx, hz, hf] = this.home, q = Math.hypot(hx - this.x, hz - this.z); if (!g.fallen && !away && d < SEE * .8) this.go('chase'); else if (q > .9) walkTo(hx, hz, SPEED * .8); else { look = hf; this.hp = Math.min(this.max, this.hp + dt * 60); this.crackTo = clamp(1 - this.hp / this.max); if (this.st > 1 && this.hp >= this.max) this.go('sleep'); } }
    else if (S === 'wind') {
      const w = this.tolls[this.ti], first = this.ti === 0; if (this.st < w.wind * .6) look = to; this.tell = { x: this.x, y: this.y, z: this.z, R: w.R, p: clamp(this.st / w.wind) };
      if (this.st >= w.wind) { this.ring(g, w); if (++this.ti >= this.tolls.length) { this.tell = null; this.go('dizzy'); this.spin = this.tolls === FURY ? 2.5 : 1.75; } else { this.st = 0; g.snd.raise(this.tolls[this.ti].wind, this.ti, [this.x, this.z], 0, this); } } void first;
    } else if (S === 'dizzy') { if (this.st > this.spin) { this.go('chase'); this.cool = fury ? .3 : .55; } }
    else if (S === 'stagger') { if (this.st > .72) { this.go('chase'); this.cool = 0; } }
    if (this.snag > 0) { this.snag -= dt; vx *= .8; vz *= .8; }
    // walking, shoving, solid ground
    if (look !== null) { const a = turn(look, this.face); this.face += clamp(a, -dt * (S === 'wind' ? 2.4 : 3.6), dt * (S === 'wind' ? 2.4 : 3.6)); } const ac = Math.min(1, dt * 6); this.vx += (vx - this.vx) * ac; this.vz += (vz - this.vz) * ac; const kd = Math.exp(-dt * 7); this.kx *= kd; this.kz *= kd;
    if (S !== 'die') { { const e = 1 + (clamp(D.gait.v[Math.min(D.gait.n - 1, this.phase * D.gait.n | 0)] / D.gait.mean, .35, 1.7) - 1) * .75 * this.walk; this.x += (this.vx * e + this.kx) * dt; this.z += (this.vz * e + this.kz) * dt; } for (const o of g.foes) if (o !== this && !o.dead) { const q = Math.hypot(this.x - o.x, this.z - o.z) || .01, e = 1.3 - q; if (e > 0) { this.x += (this.x - o.x) / q * e * .5; this.z += (this.z - o.z) / q * e * .5; } } const p = this.v[0].set(this.x, 0, this.z); g.push(p, .40); this.x = p.x; this.z = p.z; } const gy = this.hgt(this.x, this.z); this.y += (gy - this.y) * Math.min(1, dt * 14); if (Math.abs(gy - this.y) > 1.2) this.y = gy;
    const sp = Math.hypot(this.vx, this.vz); this.walk += (clamp(sp / 1.1) - this.walk) * Math.min(1, dt * 7); const L = D.clips.walk.len, nat = D.gait.mean * BIG; this.rate = clamp(sp / nat / 1.35, .8, 2.9); this.stride = clamp(sp / nat / this.rate, .5, 1.7); this.phase = (this.phase + dt * this.rate / L + 1) % 1; void want;
    this.animate(dt, this.state, fury, g); this.swing(dt, g); this.look(dt, g, fury);
  }
  near(g) { return clamp(1 - this.dist(g) / 20) ** 1.4; }
  // the strike: sound leaves the bell, the bell leaves its place
  ring(g, w) { const big = w.R / 4.1; this.thv += 5.2; this.phv -= 9; this.leanV -= 5.5; this.shiver = .035; this.glow = 1.6; this.arcs.visible = true; this.arcs.material.uniforms.p.value = 0; this.arcs.material.uniforms.uP.value = 1; this.slam = 1; g.toll(this, w.R, big, this.ti); }

  // weight: the hips ride low, each foot stays exactly where it lands until it is lifted, and the body sinks onto it
  legs(dt, g) {
    const w = this.walk; this.dipV = (this.dipV || 0) + (-(this.dip || 0) * 260 - (this.dipV || 0) * 21) * dt; this.dip = (this.dip || 0) + this.dipV * dt; if (w < .02) { this.feet = null; return; }
    const G = D.gait, s = Math.sin(this.face), c = Math.cos(this.face), f = Math.min(G.n - 1, this.phase * G.n | 0), F = this.feet || (this.feet = [0, 1].map(() => ({ on: false, p: V3(), o: V3(), k: 0 }))), aim = this.legAim || (this.legAim = [V3(), V3()]);
    ['Left', 'Right'].forEach((n, i) => { const a = aim[i].setFromMatrixPosition(this.b[n + 'Foot'].matrixWorld), ahead = (a.x - this.x) * s + (a.z - this.z) * c, m = ahead * (this.stride - 1) * w; a.x += s * m; a.z += c * m; const t = F[i], down = G.down[i][f] && w > .5;
      const landed = down && !t.was && U.uT.value - (this.trod ?? -9) > .3; t.was = down; if (down && !t.on) { t.on = true; t.p.copy(a).add(t.o); } if (landed) { this.trod = U.uT.value; this.dipV -= .85 * w; this.leanV += .5; const q = this.near(g); g.snd.tread([this.x, this.z]); g.scatter(a.x, this.y, a.z, 3, [0x9fb3aa, 0x7f918a], { v: 1, h: .05, up: 1, l: .28, s: R => [.03, .08 + R() * .07, .03] }); if (q > .55) g.jolt(0, 1, 2.2 * q); } if (!down) t.on = false;
      if (t.on) { t.o.subVectors(t.p, a); t.o.y = 0; if (t.o.length() > .55) t.on = false; } else t.o.multiplyScalar(Math.exp(-dt * 9)); a.x += t.o.x; a.z += t.o.z; });
    const h = this.bones[0]; h.position.y = h.position.y + (G.lo + (h.position.y - G.lo) * .38 - .035 - h.position.y) * w + (this.dip || 0) / BIG; h.updateMatrixWorld(true);
    ['Left', 'Right'].forEach((n, i) => this.plant(n, aim[i]));
  }
  plant(n, at) {
    const A = this.b[n + 'UpLeg'], E = this.b[n + 'Leg'], H = this.b[n + 'Foot'], v = this.v, q = this.q, s = v[1].setFromMatrixPosition(A.matrixWorld), e = v[2].setFromMatrixPosition(E.matrixWorld), h = v[3].setFromMatrixPosition(H.matrixWorld), l1 = s.distanceTo(e), l2 = e.distanceTo(h), sole = H.getWorldQuaternion(q[3]), d = v[4].subVectors(at, s), L = clamp(d.length(), Math.abs(l1 - l2) + .02, (l1 + l2) * .995); d.normalize(); const pole = v[5].subVectors(e, s), fw = v[6].set(Math.sin(this.face), 0, Math.cos(this.face)); pole.addScaledVector(d, -pole.dot(d)).addScaledVector(fw, .12); pole.addScaledVector(d, -pole.dot(d)).normalize(); const c = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), kn = v[7].copy(s).addScaledVector(d, l1 * c).addScaledVector(pole, l1 * Math.sqrt(Math.max(0, 1 - c * c))), an = v[8].copy(s).addScaledVector(d, L);
    const aim = (b, from, a, z) => { v[9].subVectors(a, from).normalize(); v[10].subVectors(z, from).normalize(); q[0].setFromUnitVectors(v[9], v[10]); b.parent.getWorldQuaternion(q[1]); q[2].copy(q[1]).invert().multiply(q[0]).multiply(q[1]); b.quaternion.premultiply(q[2]); b.updateWorldMatrix(false, true); };
    aim(A, s, e, kn); e.setFromMatrixPosition(E.matrixWorld); h.setFromMatrixPosition(H.matrixWorld); aim(E, e, h, an); E.getWorldQuaternion(q[1]); H.quaternion.copy(q[1].invert().multiply(sole)); H.updateWorldMatrix(false, true);
  }

  animate(dt, S, fury, g) {
    const P = this.A; let key = 'loco', ft = .22; const flight=this.flight;
    this.root.position.set(this.x, this.y+(flight?.lift||0), this.z);
    this.root.rotation.set(0,this.face,0,'YXZ');
    if(flight){
      const s=Math.sin(this.face),c=Math.cos(this.face);
      this.root.rotation.x=flight.lean*(flight.x*s+flight.z*c);
      this.root.rotation.z=flight.lean*(flight.z*s-flight.x*c);
    }
    if (S === 'wind') { key = 'wind'; ft = .16; this.pose(P, 'idle', this.t * .9, 1); }
    else if (S === 'dizzy') { key = 'dizzy'; ft = .2; this.pose(P, 'dizzy', Math.min(D.clips.dizzy.len, .1 + this.st * 1.15)); }
    else if (S === 'stagger') { key = 'stagger'; ft = .06; this.pose(P, 'hit', .30 + this.st * 1.55); }
    else if (S === 'die') { key = 'die'; ft = .14; const t = this.st; this.pose(P, 'die', 1.0 + (t < 1.1 ? t * 2.1 : 2.31 + (t - 1.1) * 2.6)); }
    else { this.pose(P, 'idle', this.t * (S === 'sleep' ? .55 : 1), 1); if (this.walk > .01) this.mix(P, this.pose(this.B, 'walk', this.phase * D.clips.walk.len, 1), this.walk); }
    if (key !== this.key) { this.F.q.set(this.P.q); this.F.h.set(this.P.h); this.fade = this.key ? 0 : 1; this.key = key; this.fadeT = ft; } this.fade = Math.min(1, this.fade + dt / this.fadeT); const k = ease(this.fade); if (k < 1) { this.P.q.set(this.F.q); this.P.h.set(this.F.h); this.mix(this.P, P, k); } else { this.P.q.set(P.q); this.P.h.set(P.h); }
    for (let i = 0; i < this.bones.length; i++) this.bones[i].quaternion.fromArray(this.P.q, i * 4).normalize(); this.bones[0].position.fromArray(this.P.h); this.root.updateMatrixWorld(true);
    if (key === 'loco') this.legs(dt, g); else this.feet = null;
    // the trunk: asleep he hangs forward; winding up he opens his chest; then he throws his head into the mallet
    this.slump += ((S === 'sleep' ? 1 : 0) - this.slump) * Math.min(1, dt * 4); let aim = 0, twist = 0, w = null, u = 0; if (S === 'wind') { w = this.tolls[this.ti].wind; u = this.st; const q = ease(u / (w - SLAM)), s = clamp((u - (w - SLAM)) / SLAM); aim = -.34 * q + (.34 + .42) * s * s; twist = -.38 * q + .62 * s * s; }
    this.twist = (this.twist || 0) + (twist - (this.twist || 0)) * Math.min(1, dt * (S === 'wind' ? 40 : 7)); this.aimL = (this.aimL || 0) + (aim - (this.aimL || 0)) * Math.min(1, dt * (S === 'wind' ? 40 : 6)); this.leanV += (-this.lean * 90 - this.leanV * 9) * dt; this.lean += this.leanV * dt; this.rollV += (-this.roll * 90 - this.rollV * 9) * dt; this.roll += this.rollV * dt; this.lean = clamp(this.lean, -.6, .6); this.roll = clamp(this.roll, -.5, .5);
    if (S !== 'die') { const L = this.lean + this.aimL + this.slump * .50; for (const [n, k] of [['Spine', .34], ['Spine1', .33], ['Spine2', .33]]) { this.bend(n, 1, 0, 0, L * k); this.bend(n, 0, 0, 1, this.roll * k); this.bend(n, 0, 1, 0, this.twist * k); } }
    // the mallet arm, worked out from where the bell is right now
    const on = S === 'wind' || (this.slam || 0) > 0; if (this.slam > 0 && S !== 'wind') this.slam = Math.max(0, this.slam - dt / .34); else if (S === 'wind' && this.ti > 0 && this.st > .12) this.slam = 0; if (S === 'die') this.slam = 0; this.arm += ((on ? 1 : 0) - this.arm) * Math.min(1, dt * (on ? 14 : 5)); if (S === 'stagger' || S === 'die') this.arm *= Math.exp(-dt * 14);
    if (this.arm > .01) {
      const Y = this.yoke(), n = this.nn || (this.nn = V3(-Math.sin(.75), .16, Math.cos(.75)).normalize()), C = this.cc || (this.cc = V3()), dir = this.dd || (this.dd = V3()), at = this.at || (this.at = V3()), up = this.uu || (this.uu = V3()); this.bellM(this.M[3], this.th * (S === 'wind' ? clamp((u - (w - SLAM)) / SLAM) : 1)); C.set(-Math.sin(.75) * .158, 1.532, -.013 + Math.cos(.75) * .158).applyMatrix4(this.M[3]); const face = D.face * 1.22 * BIG, N = this.nw || (this.nw = V3()); N.copy(n).transformDirection(Y);
      // k: 0 mallet cocked away, 1 iron on bronze
      let k = 0, lift = 1; if (S === 'wind') { const s = clamp((u - (w - SLAM)) / SLAM); k = s * s; lift = this.ti > 0 ? ease(u / Math.min(.3, w * .5)) : 1; if (this.ti > 0) k = Math.max(k, 1 - lift); } else k = Math.max(0, 1 - (1 - this.slam) * 3.2);
      // raised: arm thrown up and out, head of the mallet cocked back over it. Struck: an arc round to the front of the bell
      const shake = S === 'wind' ? Math.sin(this.t * 46) * .014 * ease(u / w) : 0, sh = up.set(-.221, 1.381, -.009).applyMatrix4(Y), cx = this.c2 || (this.c2 = V3()), nd = this.n2 || (this.n2 = V3()); at.set(-.66, .66, .36).normalize().transformDirection(Y).multiplyScalar(.50 * BIG).add(sh); at.y += shake; dir.set(-.18, .78, -.60).normalize().transformDirection(Y); cx.copy(C).addScaledVector(N, face); const mid = this.md || (this.md = V3()); mid.set(-.80, .30, .52).normalize().transformDirection(Y).multiplyScalar(.50 * BIG).add(sh);
      const a = (1 - k) * (1 - k), m1 = 2 * k * (1 - k), c1 = k * k; at.multiplyScalar(a).addScaledVector(mid, m1).addScaledVector(cx, c1); nd.copy(N).negate(); const qa = this.qa || (this.qa = Q4()), qi = this.qi || (this.qi = Q4()); qa.setFromUnitVectors(dir, nd); qi.identity().slerp(qa, k); dir.applyQuaternion(qi).normalize(); this.reach(at, dir, ease(this.arm));
    }
    this.root.updateMatrixWorld(true); this.skel.update();
  }
  // bell and clapper as two pendulums on one axle, pulled by gravity and by every lurch of the shoulders
  swing(dt, g) {
    const Y = this.yoke(), a = this.v[0].set(...D.axle).applyMatrix4(Y); if (this.fresh || dt <= 0) { this.ax0.copy(a); this.av.set(0, 0, 0); this.fresh = 0; } const nv = this.v[1].subVectors(a, this.ax0).divideScalar(Math.max(dt, 1e-3)), ac = this.v[2].subVectors(nv, this.av).divideScalar(Math.max(dt, 1e-3)).clampLength(0, 30); this.av.lerp(nv, .5); this.ax0.copy(a);
    const L = this.u.uLag.value, lx = clamp(-nv.x * .07, -.22, .22), lz = clamp(-nv.z * .07, -.22, .22), lk = Math.min(1, dt * 7); L.x += (lx - L.x) * lk; L.z += (lz - L.z) * lk; L.y += (clamp(-nv.y * .05, -.1, .14) - L.y) * lk;
    if (!this.off) {
      const e = this.v[3].set(-ac.x * .20, -9.8 - ac.y * .1, -ac.z * .20), q = this.q[0].setFromRotationMatrix(this.M[0].extractRotation(Y)).invert(); e.applyQuaternion(q); const rest = Math.atan2(-e.z, -e.y), hold = this.state === 'wind' ? 5 : .95, n = Math.ceil(dt / .006) || 1, h = dt / n;
      for (let i = 0; i < n; i++) { this.thv += (-30 * Math.sin(this.th - rest) - this.thv * hold) * h; this.th += this.thv * h; this.phv += (-46 * Math.sin(this.ph - rest) - this.phv * .8) * h; this.ph += this.phv * h; const r = this.ph - this.th, m = .36; if (Math.abs(r) > m) { const s = Math.sign(r), rv = this.phv - this.thv; this.ph = this.th + s * m; if (rv * s > 0) { const v = Math.abs(rv); if (v > 1.4 && !(this.quiet > 0)) { this.quiet = .11; g.snd.clank(clamp(v / 9), [this.x, this.z]); if (v > 3) this.shiver = Math.max(this.shiver, .004); } this.phv = this.thv - rv * .42; } } }
      this.quiet = (this.quiet || 0) - dt; this.bellM(this.bell.matrix, this.th); this.bellM(this.clap.matrix, this.ph, D.clap);
    } else this.tumble(dt, g);
    this.b.RightHand.updateWorldMatrix(true, false); this.mallet.matrix.multiplyMatrices(this.b.RightHand.matrixWorld, this.grip);
    for (const o of [this.bell, this.clap, this.mallet]) o.matrixWorldNeedsUpdate = true; this.lampAt.set(0, 1.54, 0).applyMatrix4(this.off ? this.bell.matrix : Y);
  }
  // cut loose: the bell drops, knocks, rolls and lies where it stops
  drop(g) { const m = this.bell.matrix, p = V3(), q = Q4(), s = V3(), c = V3(0, 1.62, 0).applyMatrix4(m); m.decompose(p, q, s); this.off = { c, q, v: V3(Math.sin(this.face) * 1.5 + (Math.random() - .5), .9, Math.cos(this.face) * 1.5 + (Math.random() - .5)), w: V3(Math.cos(this.face) * 5, (Math.random() - .5) * 3, -Math.sin(this.face) * 5), rest: 0 }; void g; }
  tumble(dt, g) {
    const o = this.off, m = this.bell.matrix, S = BIG; if (o.rest < 1) { o.v.y -= 15 * dt; o.c.addScaledVector(o.v, dt); const a = o.w.length(); if (a > 1e-3) o.q.premultiply(this.q[0].setFromAxisAngle(this.v[4].copy(o.w).divideScalar(a), a * dt));
      // lowest point of rim and crown against the ground
      let low = 1e9; const lp = this.v[5], P = this.v[6]; for (let i = 0; i < 14; i++) { const rim = i < 10, r = rim ? .165 : .10, y = rim ? -.115 : .235, t = i * (rim ? .6283 : 1.571); P.set(Math.sin(t) * r, y, Math.cos(t) * r).multiplyScalar(S).applyQuaternion(o.q); if (P.y < low) { low = P.y; lp.copy(P); } } const gy = this.hgt(o.c.x, o.c.z) + .02, pen = gy - (o.c.y + low);
      if (pen > 0) { o.c.y += pen; const rv = this.v[7].crossVectors(o.w, lp).add(o.v); if (rv.y < 0) { const j = -rv.y * 1.32 * .55; o.v.y += j; const t = this.v[8].set(-rv.x * .30, 0, -rv.z * .30); o.v.x += t.x; o.v.z += t.z; t.y = j; o.w.add(this.v[9].crossVectors(lp, t).multiplyScalar(9)); if (j > .35) { g.snd.thud(clamp(j / 3), [o.c.x, o.c.z]); this.shiver = .012; if (j > .8) g.scatter(o.c.x, gy, o.c.z, 7, [0x9fb3aa, 0xb7c7bf], { v: 1.8, h: .05, up: 1.6, l: .35, s: R => [.04, .1 + R() * .1, .04] }); } } o.w.multiplyScalar(Math.exp(-dt * 2.4)); o.v.x *= Math.exp(-dt * 1.4); o.v.z *= Math.exp(-dt * 1.4);
        const p = this.v[9].copy(o.c); g.push(p, .3); o.c.x = p.x; o.c.z = p.z; if (o.v.lengthSq() + o.w.lengthSq() * .05 < .05) o.rest += dt * 2; else o.rest = 0; } }
    m.compose(o.c, o.q, this.v[4].set(S, S, S)).multiply(this.M[4].makeTranslation(0, -1.62, 0)); this.clap.matrix.copy(m); this.x0 = o.c.x; this.z0 = o.c.z;
  }
  look(dt, g, fury) {
    const S = this.state, u = this.u; let gl = S === 'sleep' || S === 'home' ? .05 : fury ? .30 : .14; if (S === 'alert') gl = .2 + .5 * Math.max(0, Math.sin(this.st * 7)); if (S === 'wind') gl = .2 + 1.05 * (this.st / this.tolls[this.ti].wind) ** 1.6; if (this.off) gl = Math.max(0, .5 - this.st * .06); this.glow += (gl - this.glow) * Math.min(1, dt * (this.glow > gl ? 3.4 : 12)); u.uGlow.value = Math.max(0, this.glow * (1 + .09 * Math.sin(this.t * 21)));
    this.hit = Math.max(0, this.hit - (g.raw || dt) * 9); u.uHit.value = this.hit; this.shiver *= Math.exp(-dt * 3.4); u.uShiver.value = this.shiver; this.crack += ((this.crackTo || 0) - this.crack) * Math.min(1, dt * 9); u.uCrack.value = this.crack; if (this.bar > 0) this.bar -= dt;
    if (S === 'die') { if (!this.off && this.st > 1.32) { this.drop(g); g.knell(this); } if (this.st > 4.2 && this.gone < 1) { if (!this.gone) g.snd.ash([this.x, this.z]); this.gone = Math.min(1, this.gone + dt / 2.2); u.uGone.value = Math.max(1e-3, this.gone); if (this.gone < .85 && Math.random() < dt * 40) { const b = this.bones[Math.random() * this.bones.length | 0], p = this.v[0].setFromMatrixPosition(b.matrixWorld); g.scatter(p.x, p.y, p.z, 1, [0xffa040, 0xff7a20, 0xffc870], { v: .5, h: .1, up: 2.2, l: .9, s: () => [.025, .04, .025] }); } if (this.gone >= 1) { this.body.visible = this.mallet.visible = this.veil.on[0].visible = this.veil.on[2].visible = false; } } }
    if (this.arcs.visible) { const q = this.arcs.material.uniforms; q.p.value += (g.raw || dt) / .62; if (q.p.value >= 1) this.arcs.visible = false; const cam = g.ui.cam, s = this.v[1].set(-Math.sin(.75) * .158, 1.532, -.013 + Math.cos(.75) * .158).applyMatrix4(this.bell.matrix); if (q.p.value < .02 || !this.starAt) this.starAt = s.clone(); this.arcs.position.copy(this.lampAt); this.arcs.quaternion.copy(cam.quaternion); const e = this.v[2].copy(this.starAt).sub(this.lampAt).applyQuaternion(this.q[0].copy(cam.quaternion).invert()); q.uS.value.set(e.x, e.y); } else this.starAt = null;
  }
}
