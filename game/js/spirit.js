// spirit.js: what the hero is before he puts anything on. There is no body, only power that keeps to the shape of one. Clothes lie over it, and
// wherever they leave a gap it shows. The shape is made by tools/models/hero-spirit/build.py.
// Four looks. The player chooses in the menu (models.js), or with V in the test mode ?bare
//   silk   his own picture: one long satin ribbon that keeps the shape of a man. It is in silk.js; this file then draws nothing
//   line   one unbroken stroke of light round an empty figure, and a heart
//   stars  a constellation: stars that hang where he would be, joined by threads, trailing after him when he moves
//   rings  a saint's halo, and turning rings of small marks where head, trunk and limbs would be
import * as THREE from 'three';
import { U } from './style.js';

export const LOOKS = { silk: 'Ribbon', line: 'One stroke', stars: 'Constellation', rings: 'Halo and rings' };
const NOISE = `float sh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float sn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(sh(i),sh(i+vec3(1,0,0)),f.x),mix(sh(i+vec3(0,1,0)),sh(i+vec3(1,1,0)),f.x),f.y),mix(mix(sh(i+vec3(0,0,1)),sh(i+vec3(1,0,1)),f.x),mix(sh(i+vec3(0,1,1)),sh(i+1.),f.x),f.y),f.z);}`;
const OUT = 'precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;';
// the figure, swollen by so many metres. Drawn from the inside, only the rim outside the empty figure is left: an outline of even width
const VERT = grow => `
#include <skinning_pars_vertex>
in vec4 aR;out vec3 vO;out vec4 vR;out float vF;uniform float uT;${NOISE}
void main(){vec3 p=position.xyz*2.2,n=normal;vO=p;vR=aR;vF=uv.x*1.6;mat4 m=getBoneMatrix(skinIndex.x)*skinWeight.x+getBoneMatrix(skinIndex.y)*skinWeight.y+getBoneMatrix(skinIndex.z)*skinWeight.z+getBoneMatrix(skinIndex.w)*skinWeight.w;vec4 w=vec4((m*vec4(p,1.)).xyz,1.);n=normalize(mat3(m)*n);
  ${grow ? `w.xyz+=n*${grow.toFixed(4)}*(1.-.62*aR.x)*(.55+.9*sn(p*vec3(6.,4.,6.)+vec3(0.,-uT*1.1,0.)));` : ''}gl_Position=projectionMatrix*viewMatrix*w;}`;
const HEAD = OUT + `in vec3 vO;in vec4 vR;in float vF;uniform float uT,uHit;uniform vec4 uCov;uniform vec3 uTint,uTint2;${NOISE}`, COVER = 'if(dot(step(.5,vR.xyz),uCov.xyz)>.5||(uCov.w>.5&&vO.y>1.70))discard;';
const STROKE = a => HEAD + `void main(){${COVER}float run=pow(.5+.5*sin(vF*7.-uT*3.4),5.);oC=vec4(mix(uTint,uTint2,${a > .5 ? '.12+.8*run' : '.0'})*(${a.toFixed(2)}+${(a * .5).toFixed(2)}*run)+vec3(1.,.4,.3)*uHit*${a.toFixed(2)},0.);oG=vec4(0.);}`;
// inside there is nothing but a breath of dusk, so the stroke reads on bright ground, and the heart
const HOLLOW = HEAD + `void main(){${COVER}float h=pow(vR.w,1.4)*(.8+.2*sin(uT*2.1)+.1*sin(uT*5.3));oC=vec4(mix(uTint,uTint2,h)*h*1.1,.30);oG=vec4(0.);}`;
const SPOT = OUT + `in vec2 v;in vec2 k;uniform vec3 uTint,uTint2;void main(){float d=length(v),c=smoothstep(.30,.0,d),g=pow(max(0.,1.-d),3.)*.45,s=k.y*(smoothstep(.055,.0,abs(v.x))*pow(max(0.,1.-abs(v.y)),2.)+smoothstep(.055,.0,abs(v.y))*pow(max(0.,1.-abs(v.x)),2.));float a=(c*1.1+g+s*.8)*k.x;if(a<.006)discard;oC=vec4(mix(uTint,uTint2,min(1.,c+s*.5))*a,0.);oG=vec4(0.);}`;
const LINK = OUT + `in vec2 v;in float k;uniform float uT;uniform vec3 uTint,uTint2;void main(){float a=(1.-v.x*v.x)*k*(.55+.45*sin(v.y*6.-uT*3.));if(a<.004)discard;oC=vec4(mix(uTint,uTint2,.25)*a,0.);oG=vec4(0.);}`;
// one ring: two fine circles, marks between them. A halo has rays as well
const RING = OUT + `in vec2 v;flat in vec4 k;uniform float uT;uniform vec3 uTint,uTint2;float h1(float x){return fract(sin(x*91.7)*437.5);}void main(){float r=length(v)*1.35,an=atan(v.y,v.x)/6.28318+.5,px=fwidth(r)*1.1+.012,w=k.y;
  float a=smoothstep(px,0.,abs(r-1.))+smoothstep(px,0.,abs(r-1.+w))*.65;float n=k.z,q=fract(an)*n,i=floor(q),f=abs(fract(q)-.5),m=h1(i+k.w*13.);float in1=step(1.-w,r)*step(r,1.);a+=in1*(m<.45?smoothstep(.16,.06,f):m<.7?smoothstep(.12,.04,abs(f-.24)):m<.85?smoothstep(.30,.18,length(vec2(f*2.,(r-1.+w*.5)/w*1.3))):0.)*.75;
  if(k.x<0.){float y=abs(fract(an*24.)-.5);a+=smoothstep(.07,.02,y*r)*step(1.05,r)*smoothstep(mod(floor(an*24.),2.)<.5?1.32:1.20,1.06,r)*.9;}
  a*=abs(k.x);if(a<.01)discard;oC=vec4(mix(uTint,uTint2,.35)*a,0.);oG=vec4(0.);}`;
const HALO = OUT + `in vec2 v;uniform float uT,uBare;uniform vec3 uTint;void main(){float d=length(v),k=pow(max(0.,1.-d),2.2)*(.20+.02*sin(uT*2.1))*uBare;if(k<.003)discard;oC=vec4(uTint*k,0.);oG=vec4(0.);}`;
const add = { glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
// himself, and what each hand of power does to him while he holds it
export const TINTS = { none: [[.55, .80, 1.0], [1.0, .97, .88]], bless: [[1.0, .68, .24], [1.0, .96, .80]], chaos: [[1.0, .20, .14], [1.0, .74, .52]], fate: [[.52, .56, 1.0], [.95, .95, 1.0]] };
const R = Math.random, V3 = () => new THREE.Vector3();
// joints, the garment that hides them, and how wide he is there
const LIMBS = [['Head', 'HeadTop_End', 'hat', .11, 0], ['Hips', 'Spine', 'coat', .135, 2], ['Spine1', 'Spine2', 'coat', .15, 2], ['Spine2', 'Neck', 'coat', .175, 1], ['LeftArm', 'LeftForeArm', 'coat', .062, 2], ['LeftForeArm', 'LeftHand', 'coat', .050, 3], ['RightArm', 'RightForeArm', 'coat', .062, 2], ['RightForeArm', 'RightHand', 'coat', .050, 3], ['LeftHand', 'LeftHandMiddle4', 'gloves', .040, 1], ['RightHand', 'RightHandMiddle4', 'gloves', .044, 1], ['LeftUpLeg', 'LeftLeg', 'coat', .092, 3], ['RightUpLeg', 'RightLeg', 'coat', .092, 3], ['LeftLeg', 'LeftFoot', 'boots', .064, 3], ['RightLeg', 'RightFoot', 'boots', .064, 3]];

export class Spirit {
  constructor(hero, scene, geo) {
    this.hero = hero; this.look = 'silk'; const u = this.u = { uT: U.uT, uHit: hero.hit, uBare: { value: 1 }, uCov: { value: new THREE.Vector4() }, uTint: { value: new THREE.Vector3(...TINTS.none[0]) }, uTint2: { value: new THREE.Vector3(...TINTS.none[1]) } };
    const skin = (grow, fs, order, o = {}) => { const q = new THREE.SkinnedMesh(geo, new THREE.ShaderMaterial({ ...add, uniforms: u, vertexShader: VERT(grow), fragmentShader: fs, ...o })); q.bindMode = 'detached'; q.bind(hero.skel, new THREE.Matrix4()); q.frustumCulled = false; q.renderOrder = order; scene.add(q); return q; };
    // line: the empty figure first, then the strokes behind it, wide and faint, narrow and bright
    this.body = skin(0, HOLLOW, 4, { depthWrite: true }); this.body.userData = { a: this.body.material }; const back = { side: THREE.BackSide }; this.lines = [skin(.085, STROKE(.09), 5, back), skin(.050, STROKE(.20), 5, back), skin(.021, STROKE(1.0), 6, back)];
    const inst = (n, names, corners, vs, fs, order) => { const g = new THREE.InstancedBufferGeometry(), A = {}; g.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (const k of names) { A[k] = new Float32Array(n * 4); const b = new THREE.InstancedBufferAttribute(A[k], 4); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); } g.instanceCount = n; const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...add, side: THREE.DoubleSide, uniforms: u, vertexShader: vs, fragmentShader: fs })); m.frustumCulled = false; m.renderOrder = order; scene.add(m); return { m, A, n, i: 0, put(...v) { if (this.i >= n) return; names.forEach((k, j) => A[k].set(v[j], this.i * 4)); this.i++; }, done() { g.instanceCount = this.i; for (const k of names) g.attributes[k].needsUpdate = true; m.visible = this.i > 0; this.i = 0; } }; }, Q = [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0];
    // spots of light (x y z size, brightness glint), threads (from, to, width brightness), rings (centre radius, two directions, look)
    this.spots = inst(420, ['aP', 'aK'], Q, 'in vec4 aP,aK;out vec2 v;out vec2 k;void main(){v=position.xy;k=aK.xy;vec4 c=viewMatrix*vec4(aP.xyz,1.);c.xy+=v*aP.w;c.z+=.05;gl_Position=projectionMatrix*c;}', SPOT, 8);
    this.links = inst(420, ['aA', 'aB'], Q, 'in vec4 aA,aB;out vec2 v;out float k;void main(){vec4 a=viewMatrix*vec4(aA.xyz,1.),b=viewMatrix*vec4(aB.xyz,1.);vec2 d=b.xy-a.xy;d=length(d)>1e-5?normalize(d):vec2(0.,1.);float t=position.y*.5+.5;vec4 c=mix(a,b,t);c.xy+=vec2(d.y,-d.x)*position.x*aA.w;v=vec2(position.x,t*length(aB.xyz-aA.xyz)*8.);k=aB.w;gl_Position=projectionMatrix*c;}', LINK, 7);
    this.rings = inst(48, ['aC', 'aX', 'aY', 'aL'], Q, 'in vec4 aC,aX,aY,aL;out vec2 v;flat out vec4 k;void main(){v=position.xy;k=aL;gl_Position=projectionMatrix*viewMatrix*vec4(aC.xyz+(aX.xyz*v.x+aY.xyz*v.y)*aC.w*1.35,1.);}', RING, 7);
    const h = this.halo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ ...add, uniforms: u, vertexShader: 'out vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: HALO })); h.scale.setScalar(1.7); h.frustumCulled = false; h.renderOrder = 1; scene.add(h);
    this.limbs = LIMBS.map(([a, b, w, r, n]) => ({ a: hero.b(a), b: hero.b(b), w, r, n })); this.L = Array.from({ length: 64 }, () => ({ l: 0, p: V3(), v: V3() })); this.next = 0; this.due = 0; this.T = Array.from({ length: 8 }, V3); this.scatterStars(geo);
  }
  // places on the figure, evenly far apart, and the threads between neighbours
  scatterStars(geo) {
    const P = geo.attributes.position, S = geo.attributes.skinIndex, W = geo.attributes.skinWeight, A = geo.attributes.aR, n = P.count, L = this.stars = []; let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let t = 0; t < 9000 && L.length < 190; t++) { const i = rnd() * n | 0, p = V3().fromBufferAttribute(P, i).multiplyScalar(2.2), hand = A.getX(i) > .5, gap = hand ? .035 : p.y > 1.62 ? .062 : .088; if (L.some(o => o.p.distanceToSquared(p) < gap * gap)) continue; L.push({ p, j: [0, 1, 2, 3].map(k => [S.getComponent(i, k), W.getComponent(i, k)]).filter(q => q[1] > .02), w: hand ? 'gloves' : A.getY(i) > .5 ? 'boots' : p.y > 1.66 ? 'hat' : A.getZ(i) > .5 || p.y > .4 ? 'coat' : 'boots', at: V3(), big: rnd(), ph: rnd() * 6.28, lag: 24 + rnd() * 46 }); }
    this.pairs = []; L.forEach((a, i) => { const near = L.map((b, j) => [a.p.distanceTo(b.p), j]).filter(q => q[1] !== i && q[0] < .17).sort((x, y) => x[0] - y[0]).slice(0, 3); for (const [, j] of near) if (!this.pairs.some(q => q[0] === j && q[1] === i)) this.pairs.push([i, j]); });
  }
  // a garment coming on or off throws light
  loose(p, vx, vy, vz, l, s) { const o = this.L[this.next]; this.next = (this.next + 1) % this.L.length; o.p.copy(p); o.v.set(vx, vy, vz); o.l = o.m = l; o.s = s; }
  burst(points) { for (const [x, y, z] of points) { const a = R() * 6.28, k = .4 + R() * .9; this.loose(this.T[0].set(x, y, z), Math.sin(a) * k, .5 + R() * 1.1, Math.cos(a) * k, .5 + R() * .5, .03 + R() * .03); } }
  update(dt, form) {
    const u = this.u, h = this.hero, t = TINTS[h.chOn ? h.chK : 'none'] || TINTS.none, k = 1 - Math.exp(-dt * 7), T = this.T, time = U.uT.value; for (const [q, c] of [[u.uTint, t[0]], [u.uTint2, t[1]]]) { q.value.x += (c[0] - q.value.x) * k; q.value.y += (c[1] - q.value.y) * k; q.value.z += (c[2] - q.value.z) * k; }
    // covered only once the garment is whole; until then he shines through its holes
    u.uCov.value.set(form.gloves >= 1 ? 1 : 0, form.boots >= 1 ? 1 : 0, form.coat >= 1 ? 1 : 0, form.hat >= 1 ? 1 : 0); u.uBare.value = 1 - (form.hat + form.coat * 2 + form.gloves * .5 + form.boots * .5 + form.belt * .2) / 4.2 * .85; const r = h.root.position; this.halo.position.set(r.x, r.y + .045, r.z);
    this.halo.visible = this.look !== 'silk' && !!LOOKS[this.look]; if (!this.halo.visible) { this.body.visible = false; for (const m of [...this.lines, this.spots.m, this.links.m, this.rings.m]) m.visible = false; return; } const line = this.look === 'line'; this.body.visible = line; for (const m of this.lines) m.visible = line; const at = (b, o) => o.setFromMatrixPosition(b.matrixWorld), hurt = 1 + h.hit.value;
    const heart = at(h.b('Spine2'), T[7]), beat = .8 + .2 * Math.sin(time * 2.1); if (this.look === 'stars') this.constellation(dt, form, time, hurt); else if (this.look === 'rings') this.armature(form, time, hurt);
    if (!line && form.coat < 1) this.spots.put([heart.x, heart.y + .02, heart.z, .30], [.95 * beat * hurt, .6, 0, 0]);
    // sparks that leave him
    this.due += dt * (line ? 12 : 9) * u.uBare.value; while (this.due > 1) { this.due--; const L = this.limbs.filter(q => form[q.w] < 1); if (!L.length) break; const q = L[R() * L.length | 0]; at(q.a, T[0]).lerp(at(q.b, T[1]), R()); this.loose(T[0], (R() - .5) * .3, .3 + R() * .5, (R() - .5) * .3, .6 + R() * .8, .016 + R() * .018); }
    for (const o of this.L) if (o.l > 0) { o.l -= dt; o.v.multiplyScalar(Math.exp(-dt * 1.1)); o.p.addScaledVector(o.v, dt); if (o.l > 0) this.spots.put([o.p.x, o.p.y, o.p.z, o.s], [Math.sin(o.l / o.m * 3.1416), 0, 0, 0]); }
    this.spots.done(); this.links.done(); this.rings.done();
  }
  constellation(dt, form, time, hurt) {
    const M = this.M ||= new THREE.Matrix4(), v = this.T[0], w = this.T[1], bones = this.hero.skel.bones, inv = this.hero.skel.boneInverses, step = Math.min(dt, .05);
    for (const s of this.stars) { w.set(0, 0, 0); let sum = 0; for (const [j, a] of s.j) { w.addScaledVector(v.copy(s.p).applyMatrix4(M.multiplyMatrices(bones[j].matrixWorld, inv[j])), a); sum += a; } w.divideScalar(sum); /* each star has its own weight, so he draws out when he runs */ if (!s.set || s.at.distanceToSquared(w) > 4) { s.at.copy(w); s.set = true; } else s.at.lerp(w, 1 - Math.exp(-step * s.lag)); s.on = form[s.w] < 1; if (s.on) { const tw = .65 + .35 * Math.sin(time * (1.4 + s.big * 2) + s.ph); this.spots.put([s.at.x, s.at.y, s.at.z, s.big > .86 ? .135 : .044 + s.big * .036], [(s.big > .86 ? 1.1 : .9) * tw * hurt, s.big > .86 ? 1 : 0, 0, 0]); } }
    for (const [i, j] of this.pairs) { const a = this.stars[i], b = this.stars[j]; if (!a.on || !b.on) continue; const d = a.at.distanceTo(b.at), f = Math.max(0, 1 - d / .55); if (f > 0) this.links.put([a.at.x, a.at.y, a.at.z, .0100], [b.at.x, b.at.y, b.at.z, .80 * f * hurt]); }
  }
  armature(form, time, hurt) {
    const [A, B, D, X, Y] = this.T, head = this.limbs[0], ring = (c, x, y, r, a, w, n, seed) => this.rings.put([c.x, c.y, c.z, r], [x.x, x.y, x.z, 0], [y.x, y.y, y.z, 0], [a, w, n, seed]), spin = (x, y, an) => { const c = Math.cos(an), s = Math.sin(an), ax = x.x, ay = x.y, az = x.z; x.set(ax * c + y.x * s, ay * c + y.y * s, az * c + y.z * s); y.set(y.x * c - ax * s, y.y * c - ay * s, y.z * c - az * s); }; let id = 0;
    for (const q of this.limbs) { id++; if (form[q.w] >= 1 || q === head) continue; A.setFromMatrixPosition(q.a.matrixWorld); B.setFromMatrixPosition(q.b.matrixWorld); D.copy(B).sub(A).normalize(); this.links.put([A.x, A.y, A.z, .012], [B.x, B.y, B.z, .85 * hurt]); this.spots.put([A.x, A.y, A.z, .040], [.9 * hurt, 0, 0, 0]); X.set(D.y, -D.x, 0); if (X.lengthSq() < .02) X.set(0, D.z, -D.y); X.normalize(); Y.crossVectors(D, X); spin(X, Y, time * (id % 2 ? .7 : -.55) + id); for (let i = 0; i < q.n; i++) { const f = (i + .5) / q.n, c = this.T[5].copy(A).lerp(B, f); ring(c, X, Y, (q.r + .012 * Math.sin(time * 1.7 + id + i)) * 1.2 * (1 - .12 * Math.abs(f - .5)), .62 * hurt, .26, q.r > .12 ? 26 : 12, id * 3 + i); } }
    // the halo stands behind where a head would be, and one star burns in it
    if (form.hat < 1) { A.setFromMatrixPosition(head.a.matrixWorld); B.setFromMatrixPosition(head.b.matrixWorld); const c = this.T[5].copy(A).lerp(B, .55), f = this.hero.root.rotation.y; X.set(Math.cos(f), 0, -Math.sin(f)); Y.set(-Math.sin(f) * .35, .94, -Math.cos(f) * .35); spin(X, Y, time * .18); ring(this.T[6].set(c.x - Math.sin(f) * .05, c.y + .02, c.z - Math.cos(f) * .05), X, Y, .30, -1.1 * hurt, .16, 36, 5); this.spots.put([c.x, c.y, c.z, .15], [1.0 * hurt, 1, 0, 0]); const n = this.T[6].setFromMatrixPosition(this.hero.b('Neck').matrixWorld); this.links.put([n.x, n.y, n.z, .010], [c.x, c.y, c.z, .6]); }
  }
}
