// crow.js: the Scythecrow. A scarecrow on a stake with a scythe for each hand. He stands dead still until you come close. Then he hops
// after you, drills himself into the road and turns once, all the way round. Only the steel at the end of his arms cuts: under his hat you
// are safe. When the hat drops he is lying: he folds the blades, leaps, and the straw on the ground shows where he comes down.
// Body: tools/crow/bake.py. Sounds: tools/crow/sounds.py. Try him alone at ?fight=crow
import * as THREE from 'three';
import { U } from './style.js';
import { depthOf, veil } from './hero.js';
import { finish, finishOf, FIN_IN, FIN_OUT, LIGHT } from './finish.js';

// metres, seconds. Steel cuts between `safe` and `edge` from the stake. The hero walks 6.1 a second and his sword reaches 2.15
export const CROW = { hp: 820, dmg: 26, land: 14, see: 11, lose: 20, leash: 17, safe: 1.42, edge: 2.85, hop: 2.5, air: .34, rest: .20, drill: 1.0, turn: .66, stuck: 1.5, tug: .5, leap: .62, cool: .55, soft: 1.5, scale: 1.12 };
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = x => { x = clamp(x); return x * x * (3 - 2 * x); }, turn = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), R = Math.random, TAU = Math.PI * 2;
const STRAW = [0xc9a24e, 0xa67f36, 0xe0c07a, 0x7d5f2c], MUD = [0x9fb3aa, 0x7f918a, 0x4a3f34], GOLD = [0xffd27a, 0xffa53c, 0xfff0c0], DEEP = .80;
const [ROOT, STAKE, WAIST, HEAD, HAT, TIP, ARML, BLADEL, ARMR, BLADER] = Array(10).keys();

let D = null;
export async function loadCrow(base = 'crow/') {
  const bin = await fetch(base + 'crow.glb').then(r => { if (!r.ok) throw Error('crow.glb'); return r.arrayBuffer(); }), n = new DataView(bin).getUint32(12, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(bin, 20, n))), o = 28 + n;
  const get = i => { const a = J.accessors[i], v = J.bufferViews[a.bufferView], z = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[a.type]; return new THREE.BufferAttribute(new { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[a.componentType](bin, o + v.byteOffset, a.count * z), z); };
  const P = J.meshes[0].primitives[0], g = new THREE.BufferGeometry(); for (const [k, q] of [['position', 'POSITION'], ['normal', 'NORMAL'], ['uv', 'TEXCOORD_0'], ['skinIndex', 'JOINTS_0'], ['skinWeight', 'WEIGHTS_0'], ['aCl', '_CLOTH']]) g.setAttribute(k, get(P.attributes[q])); g.setIndex(get(P.indices)); await finishOf(base, g);
  const pic = async f => { const t = new THREE.Texture(await createImageBitmap(await (await fetch(base + f)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); t.flipY = false; t.premultiplyAlpha = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; }, [c, nm] = await Promise.all(['c.webp', 'n.webp'].map(pic));
  D = { g, c, nm, nodes: J.nodes.slice(0, 10), inv: get(J.skins[0].inverseBindMatrices).array };
}

const NOISE = `float bh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float bv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+1.),f.x),f.y);}`;
// the cloth was sculpted in the middle of a turn. Every loose point is swung about the rope at his waist: down when he stands (uFl.x small),
// out when he turns (uFl.x near one), and behind the turn by how far it is from the rope (uFl.y)
const VERT = `
#include <skinning_pars_vertex>
in vec3 aCl;uniform float uT;uniform vec4 uFl;uniform float uGr;${FIN_IN}out vec3 vW,vN,vV,vO;out vec2 vU;out float vS;
void main(){${FIN_OUT}
  vec3 p=position,nn=normal,q=p-vec3(-.07,1.66,.06);float l=aCl.x,L=max(length(q),1e-3),r=max(length(q.xz),1e-4),th=atan(r,-q.y),az=atan(q.x,q.z),wv=sin(uT*(2.1+uFl.z*7.)+az*3.+L*4.)*.6+sin(uT*(3.3+uFl.z*11.)-az*5.+L*7.)*.4;
  float t2=th*mix(1.,uFl.x,l)+wv*l*L*(.045+.09*uFl.z),z2=az-uFl.y*l*L*.55+wv*l*L*.05;t2=mix(t2,min(t2,1.95),l);vec2 er=vec2(sin(az),cos(az)),e2=vec2(sin(z2),cos(z2));float nr=dot(nn.xz,er),na=nn.x*er.y-nn.z*er.x,c=cos(t2-th),s=sin(t2-th);
  q=vec3(e2.x*sin(t2),-cos(t2),e2.y*sin(t2))*L;p=vec3(-.07,1.66,.06)+q;float r2=nr*c-nn.y*s;nn=vec3(e2.x*r2+e2.y*na,nn.y*c+nr*s,e2.y*r2-e2.x*na);
  p+=nn*wv*.02*aCl.z*(1.-l);
  mat4 m=getBoneMatrix(skinIndex.x)*skinWeight.x+getBoneMatrix(skinIndex.y)*skinWeight.y+getBoneMatrix(skinIndex.z)*skinWeight.z+getBoneMatrix(skinIndex.w)*skinWeight.w;
  vec4 w=vec4((m*vec4(p,1.)).xyz,1.);float fl=uGr+.03+.05*aCl.z*(.5+.5*sin(az*9.));if(w.y<fl)w.y=mix(w.y,fl,smoothstep(.15,.5,l));
  vO=position;vS=aCl.y;vW=w.xyz;vN=mat3(m)*nn;vU=uv;vec4 v=viewMatrix*w;vV=v.xyz;gl_Position=projectionMatrix*v;
}`;
// the steel is wet and catches light; its edge warms as the blades open. He goes the way straw burns
// Under the hat there is only a sack. What looks at you is the fire inside it, through two holes it has burned in the brim
const EYES = 'float look(vec2 q,float s,float w){float c=cos(.46*s),k=sin(.46*s);q=mat2(c,k,-k,c)*q;return length(q*vec2(1.,2.25+.5*step(0.,q.y)))+(n3(vO*31.)-.5)*w*.55;}';
const FR = finish({ decl: 'in float vS;uniform float uHot,uEye;' + EYES, stuff: `K.x=max(K.x,vS);K.z*=1.-vS;al*=mix(vec3(1.12,1.0,.84),vec3(1.0),vS);
  // sackcloth that has hung in the rain for years: dun, mouldy across the shoulders, black at the hems
  {float g=dot(al,vec3(.35,.5,.15)),gold=smoothstep(.08,.28,t.r-t.b)*(1.-vS);al=mix(al,mix(vec3(g),al,.66)*vec3(.96,.86,.74),gold);al*=mix(1.,.22,smoothstep(1.35,.45,vO.y+(p5-.5)*1.1)*(1.-vS));al=mix(al,al*vec3(.58,.72,.50),smoothstep(.50,.72,p5)*smoothstep(1.3,2.0,vO.y)*smoothstep(2.35,2.15,vO.y)*.75*(1.-vS));
   if(vS>.4){float y=n3(vec3(vO.xy*5.,vO.z*30.));al=mix(al,vec3(dot(al,vec3(.33)))*vec3(.92,1.,1.04),.55);al=mix(al,vec3(.24,.115,.06),smoothstep(.58,.80,y)*.45);ro=mix(ro,.16+.35*y,.7);}}
  float hole=0.,burnt=0.;for(int i=0;i<2;i++){float s=i==0?-1.:1.,d=9.;if(vO.y>2.36&&vO.y<2.74&&vO.z>.16)d=look(vO.xz-vec2(.12+s*.165,.405),s,.075)/.076;if(vO.z>.12&&vO.y<2.36)d=min(d,look(vec2(vO.x-.02-s*.105,-(vO.y-2.245)),s,.06)/.062);hole=max(hole,smoothstep(1.,.62,d)*step(2.36,vO.y));burnt=max(burnt,smoothstep(2.5,.9,d)*(vO.y<2.36?.6:1.));}
  al*=1.-burnt*.88;`,
  glow: `{float f=.75+.25*sin(uT*7.3)*sin(uT*3.1)+.2*(n3(vec3(vO.xz*16.,uT*2.2))-.5);float q0=hole*(.45+.75*n3(vec3(vO.xz*26.,uT*1.6)));vec3 fire=mix(vec3(.55,.07,.01),vec3(1.,.38,.05),smoothstep(.12,.55,q0));fire=mix(fire,vec3(1.,.80,.36),smoothstep(.62,1.02,q0));float em=n3(vO*52.+uT*.25)*.55+n3(vO*117.)*.45;lit+=fire*smoothstep(.0,.35,hole)*uEye*f*1.55+vec3(.85,.16,.02)*burnt*burnt*(1.-hole)*smoothstep(.50,.80,em)*uEye*.75*(vO.y<2.36?.5:1.);col*=1.-hole*.9;
   vec3 q=vO-vec3(.12,2.30,.42);float e=max(0.,1.-length(q)/.85);lit+=al*vec3(1.,.42,.12)*uEye*e*e*2.6*f*(1.-hole);}
  lit+=vec3(1.,.42,.12)*uHot*vS*(.10+.55*pow(1.-nv,2.))*(.6+.4*n3(vO*9.+uT));` });
// what he writes on the ground: where the steel will pass, hatched, and a clean circle round the stake where it will not; or straw where he will land
const FLOOR = `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec2 v;uniform vec4 uA,uB;uniform float uT;${NOISE}void main(){float r=length(v),an=atan(v.y,v.x),n=bv(v*9.)-.5,p=uA.z,a=uA.w;vec3 g=vec3(0.);float k=0.;
  if(a>.003){float I=uA.x,E=uA.y,in1=smoothstep(I-.02,I+.05,r+n*.04)*smoothstep(E+.02,E-.05,r+n*.04),fr=smoothstep(.0,-.06,r-mix(I,E,p))*in1,dash=smoothstep(.10,.18,abs(fract(an*6.366)-.5)),
      eo=smoothstep(.07,.03,abs(r-E)+n*.03)*dash,ei=smoothstep(.085,.035,abs(r-I)+n*.03);float hat=smoothstep(.34,.18,abs(fract(an*7.64+r*.9)-.5));
      g+=vec3(1.,.50,.14)*(eo*(.42+.5*p)+hat*in1*.07+hat*fr*(.12+.24*p)+smoothstep(.10,0.,abs(r-mix(I,E,p)))*in1*.35)*a;g+=vec3(.62,.95,.90)*ei*(.40+.35*p)*a;k=max(k,(.22*fr+.10*in1)*a);}
  if(uB.w>.003){float x=uB.x,p2=uB.z,s=0.;for(int i=0;i<3;i++){float fi=float(i),q=an*(5.+fi*3.)+fi*2.1,c=abs(fract(q)-.5),h=bh(vec2(floor(q),fi));s=max(s,smoothstep(.13,.03,c)*smoothstep(x*(.55+.5*h),x*(.25+.4*h),r)*smoothstep(.05,.2,r));}
      g+=vec3(.95,.70,.30)*s*(.30+.45*p2)*uB.w+vec3(1.,.55,.16)*smoothstep(.07,.03,abs(r-x*mix(1.9,1.,p2))+n*.03)*(.25+.6*p2)*uB.w;k=max(k,smoothstep(x*1.1,0.,r)*.45*(.3+.7*p2)*uB.w);}
  if(max(max(g.r,g.g),k)<.004)discard;oC=vec4(g,k);oG=vec4(0.);}`;
// the steel in the air: two pale arcs that follow the blades
const ARCS = `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec2 v;uniform vec4 uS;uniform vec2 uE;${NOISE}void main(){float r=length(v),an=atan(v.x,v.y),k=0.,w=0.;for(int i=0;i<2;i++){float E=i==0?uE.x:uE.y,b=mod(uS.x+(i==0?1.5708:-1.5708)-an,6.28318);if(b>uS.y)continue;float t=1.-b/uS.y,x=(r-1.15)/(E-1.15);if(x<0.||x>1.)continue;float s=bv(vec2(r*26.,floor(b*3.)*.2+float(i)*7.));float e=smoothstep(0.,.75,x)*smoothstep(1.,.95,x);k+=e*t*t*(.22+.6*smoothstep(.45,.95,s));w+=smoothstep(.10,.02,abs(x-.94))*t*1.1;}
  k=(k+w)*uS.z;if(k<.004)discard;oC=vec4(mix(vec3(.55,.72,.74),vec3(1.,.93,.80),clamp(w+.2,0.,1.))*k*.85,k*.25);oG=vec4(0.);}`;
const glaze = (fs, u) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uT: U.uT, ...u }, vertexShader: 'in vec2 aV;out vec2 v;void main(){v=aV;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: fs });
const NR = 7, NA = 48, disc = rad => { const g = new THREE.BufferGeometry(), I = [], a = new Float32Array((NR + 1) * (NA + 1) * 2); for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) { const k = i * (NA + 1) + j, t = j / NA * TAU, r = i / NR * rad; a[k * 2] = Math.sin(t) * r; a[k * 2 + 1] = Math.cos(t) * r; if (i < NR && j < NA) I.push(k, k + 1, k + NA + 1, k + 1, k + NA + 2, k + NA + 1); } g.setAttribute('aV', new THREE.BufferAttribute(a, 2)); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(a.length / 2 * 3), 3)); g.setIndex(I); return g; };
// a turn that takes one pair of directions (along, edge) onto another
const frame = (d, c) => { const X = V3(...d).normalize(), Y = V3(...c); Y.addScaledVector(X, -Y.dot(X)).normalize(); return new THREE.Matrix4().makeBasis(X, Y, V3().crossVectors(X, Y)); }, onto = (d0, c0, d1, c1) => new THREE.Quaternion().setFromRotationMatrix(frame(d1, c1).multiply(frame(d0, c0).transpose()));
const L0 = [[-.46, -.89, 0], [.89, -.46, 0]], R0 = [[.10, -1, 0], [-1, -.10, 0]];
// for each hand, in the sculpt's own space: at rest, open for the turn (steel flat, edge first), and folded up along the arm
const POSE = {
  rest: { armL: onto([-.9, .43, 0], [0, 0, 1], [-.80, -.05, .16], [.1, 0, 1]), armR: onto([1, -.05, 0], [0, 0, 1], [.94, -.24, .16], [-.1, 0, 1]), bL: onto(...L0, [-.10, -1, .22], [.9, 0, .35]), bR: onto(...R0, [.06, -1, .22], [-.9, 0, .35]) },
  open: { armL: onto([-.9, .43, 0], [0, 0, 1], [-1, -.12, 0], [0, 0, 1]), armR: onto([1, -.05, 0], [0, 0, 1], [1, -.02, 0], [0, 0, 1]), bL: onto(...L0, [-.98, -.26, -.05], [0, 0, 1]), bR: onto(...R0, [.98, -.24, .05], [0, 0, -1]) },
  fold: { armL: onto([-.9, .43, 0], [0, 0, 1], [-.62, .55, .25], [.3, 0, 1]), armR: onto([1, -.05, 0], [0, 0, 1], [.66, .50, .25], [-.3, 0, 1]), bL: onto(...L0, [.42, -.90, .30], [.7, .2, .5]), bR: onto(...R0, [-.42, -.90, .30], [-.7, .2, .5]) }
};

export class Scythecrow {
  constructor(scene, x, z, face, hgt) {
    // he answers to the rules of the heavy ones (see LastDoor): no bell in his sounds
    this.door = this.crow = true; this.name = 'Scythecrow'; this.scene = scene; this.hgt = hgt; this.home = [x, z, face];
    this.N = D.nodes.map(q => { const b = new THREE.Bone(); b.position.fromArray(q.translation); return b; }); D.nodes.forEach((q, i) => q.children?.forEach(j => this.N[i].add(this.N[j]))); this.root = this.N[ROOT]; this.root.matrixAutoUpdate = false; scene.add(this.root);
    this.skel = new THREE.Skeleton(this.N, this.N.map((_, i) => new THREE.Matrix4().fromArray(D.inv, i * 16))); this.u = { uHit: { value: 0 }, uGone: { value: 0 }, uHot: { value: 0 }, uEye: { value: 0 }, uFl: { value: new THREE.Vector4(.4, 0, 0, 0) }, uGr: { value: 0 } };
    const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: VERT, fragmentShader: FR, uniforms: { ...U, ...LIGHT, ...this.u, uId: { value: .43 }, tC: { value: D.c }, tN: { value: D.nm } } }), b = this.body = new THREE.SkinnedMesh(D.g, m); b.bindMode = 'detached'; b.bind(this.skel, new THREE.Matrix4()); b.frustumCulled = false; b.layers.enable(2); b.userData = { a: m, b: depthOf(m) }; scene.add(b); this.veil = veil(scene, [b], this.skel, [.95, .62, .18], 1.35);
    this.f = { uA: { value: new THREE.Vector4(CROW.safe, CROW.edge, 0, 0) }, uB: { value: new THREE.Vector4() } }; this.g2 = { uA: { value: new THREE.Vector4() }, uB: { value: new THREE.Vector4(.95, 0, 0, 0) } }; this.a = { uS: { value: new THREE.Vector4(0, 1.9, 0, 0) }, uE: { value: new THREE.Vector2(2.80, 2.68) } }; const flat = (rad, mat, o) => { const q = new THREE.Mesh(disc(rad), mat); q.frustumCulled = false; q.renderOrder = o; scene.add(q); return q; }; this.floor = flat(3.4, glaze(FLOOR, this.f), 2); this.spot = flat(2, glaze(FLOOR, this.g2), 2); this.arcs = flat(3.4, glaze(ARCS, this.a), 9);
    this.lampAt = V3(); this.v = V3(); this.p = V3(); this.q = new THREE.Quaternion(); this.q2 = new THREE.Quaternion(); this.M = new THREE.Matrix4(); this.s3 = V3(); this.reset(); this.show(false);
  }
  reset() {
    this.corpse = false; this.flight = this.fly = null; [this.x, this.z, this.face] = this.home; this.y = this.hgt(this.x, this.z); this.state = 'sleep'; this.st = 0; this.hp = this.max = CROW.hp; this.dead = this.fell = this.told = this.quit = false; this.t = R() * 8; this.line = this.tell = null; this.r = .42; this.top = 3.1; this.mid = 1.5; this.others = new Set(); this.route = null; for (const c of this.birds || []) if (c.lent) { this.giveBack(c); c.g.position.set(...c.h); } this.birds = null; if (this.u) this.u.uEye.value = 0; this.u.uGone.value = this.u.uHot.value = 0;
    for (const k of ['bar', 'poise', 'hit', 'glow', 'gone', 'spin', 'spinV', 'lag', 'lagV', 'air', 'cool', 'heat', 'jar', 'hug', 'turns', 'blessed', 'grace', 'doom', 'snag', 'blind', 'crack', 'thv', 'phv', 'shiver', 'lean', 'leanV', 'hatV', 'hatX', 'bend', 'bendV', 'ink', 'land', 'arc', 'kx', 'kz', 'spark', 'stage', 'lie']) this[k] = 0; this.sink = .14; this.flare = .4; this.mix = { open: 0, fold: 0 }; this.g2.uB.value.w = 0; this.pose(0); if (this.on !== undefined) this.show(this.on, true);
  }
  shadow(on) { this.body.material = on ? this.body.userData.b : this.body.userData.a; }
  show(on, force) { if (on === this.on && !force) return; this.on = on; const v = !!on && this.gone < 1; for (const m of [this.body, ...this.veil.on]) m.visible = v; this.floor.visible = this.spot.visible = this.arcs.visible = v && !this.corpse; }
  go(s) { this.state = s; this.st = 0; this.stage = 0; }
  near(g) { return clamp(1 - Math.hypot(g.pos.x - this.x, g.pos.z - this.z) / 18) ** 1.4; }
  snd(g, n, o) { return g.snd.play('crow' + n, { at: [this.x, this.z], w: .10, far: 11, ...o }); }
  level(p) { return Math.abs((p.y ?? this.y) - this.y) < 1.3; }
  get fury() { return this.hp < this.max * .5; }

  /* ---- being hit ---- */
  hurt(dmg, sx, sz, g, quiet) {
    if (this.dead) return; const s = Math.sin(this.face + this.spin), c = Math.cos(this.face + this.spin); if (this.state === 'stuck') dmg *= CROW.soft; this.hp -= dmg; this.hit = quiet ? Math.max(this.hit, .34) : 1; this.bar = 6; const k = quiet ? .25 : 1; this.leanV += (sx * s + sz * c) * 3.4 * k; this.bendV += (sx * c - sz * s) * 3.4 * k; this.hatV += 5 * k; this.jar += k;
    if (!quiet) { this.snd(g, 'hit', {}); this.chaff(g, 9, 1.4, sx * 2.4, sz * 2.4); } if (this.hp <= 0) return this.die(g); if (this.state === 'sleep') this.wake(g);
  }
  heard() { if (!this.dead) { this.jar += .5; this.hatV += 3; } }
  stare(dt, want) { const e = this.u.uEye; e.value += (want - e.value) * (1 - Math.exp(-dt * 7)); }
  // as long as he stands still, the crows take him for what he pretends to be
  perch(g) {
    if (!g.crows?.length) return; if (!this.birds) { this.birds = g.crows.filter(c => !c.f && !c.lent && Math.hypot(c.h[0] - this.x, c.h[2] - this.z) > 34).slice(0, 2); this.birds.forEach((c, i) => { c.lent = c.h; c.g.rotation.y = this.face + (i ? -1.9 : 1.2); }); this.root.updateMatrixWorld(true); }
    this.birds.forEach((c, i) => { if (c.f) return this.giveBack(c); const b = i ? ARMR : ARML; this.v.set(...(i ? [.80, 2.09, .02] : [-.60, 2.18, -.02])).applyMatrix4(this.skel.boneInverses[b]).applyMatrix4(this.N[b].matrixWorld); c.h = [this.v.x, this.v.y, this.v.z]; c.g.position.copy(this.v); });
  }
  giveBack(c) { if (c.lent) { c.h = c.lent; c.lent = null; } }
  shoo(g) { for (const c of this.birds || []) if (!c.f && c.lent) { const a = Math.random() * 6.28; c.f = 1; c.fl = 0; c.v = [Math.sin(a) * 5, 4.6 + Math.random() * 2, Math.cos(a) * 5]; c.g.rotation.set(0, a, 0); g.snd.wings?.([this.x, this.z]); this.giveBack(c); } }
  wake(g) { this.shoo(g); this.go('wake'); this.snd(g, 'tug', { g: .9 }); if (!g.told.crow) { g.told.crow = 1; g.ui.caption({ n: 'Scythecrow', d: 'Only the ends of his arms cut. Step in under his hat before he turns, or stay well outside. If the hat drops, watch where the straw falls.' }, 6.5); } }
  die(g) { this.dead = true; this.hp = 0; this.bar = 1.4; this.go('die'); this.tell = null; g.slain(this); }

  /* ---- one moment ---- */
  update(dt, g) {
    this.t += dt; this.st += dt; const W = CROW, S = this.state, dx = g.pos.x - this.x, dz = g.pos.z - this.z, d = Math.hypot(dx, dz), far = Math.hypot(this.home[0] - this.x, this.home[1] - this.z), low = !this.level(g.pos) || g.fallen || this.quit, to = Math.atan2(dx, dz), slow = this.snag > 0 ? 1.45 : 1; if (this.snag > 0) this.snag -= dt; this.cool = Math.max(0, this.cool - dt); let open = 0, fold = 0, flare = .40, ink = 0, heat = 0, wantSink = 0, spinTo = null;
    this.hug = !low && d < W.safe + .1 ? this.hug + dt : Math.max(0, this.hug - dt * 2);
    this.stare(dt, S === 'sleep' ? 0 : S === 'wake' ? 1.5 : S === 'stuck' ? .5 : .85 + this.heat * .6);
    if (S === 'sleep') { wantSink = .14; this.perch(g); if (!low && d < W.see) this.wake(g); }
    // the head comes round first, then he pulls himself out of the ground
    else if (S === 'wake') { wantSink = this.st > .75 ? 0 : .14; if (this.st > .3) this.jar = Math.max(this.jar, .5); if (this.st > .75 && !this.stage) { this.stage = 1; this.free(g, .7); } this.face += turn(to, this.face) * Math.min(1, dt * 3); if (this.st > 1.05) this.go('stand'); }
    // on the ground between two hops: he picks what comes next
    else if (S === 'stand') {
      // too far from his field, he turns round and hops back to it. Come close again and he changes his mind
      if (d > W.lose || far > W.leash) this.quit = true; else if (this.quit && d < 6 && far < W.leash - 5) this.quit = false; if (low && far < .3) { this.reset(); return; } this.face += turn(to, this.face) * Math.min(1, dt * 9);
      if (this.st > (this.fury ? .13 : W.rest) * slow) { if (!low && this.cool <= 0 && d < 3.3 && (d > .9 || this.hug > .2)) this.plant(g); else this.hop(g, low, d, to); }
    }
    else if (S === 'hop' || S === 'leap') {
      const leap = S === 'leap', T = (leap ? W.leap : W.air) * (leap ? 1 : slow), q = clamp(this.st / T), e = leap ? ease(q) : q; const p = this.p.set(this.from[0] + (this.goal[0] - this.from[0]) * e, 0, this.from[1] + (this.goal[1] - this.from[1]) * e); this.x = p.x; this.z = p.z; this.air = (leap ? 2.1 : .62) * 4 * q * (1 - q); flare = leap ? .95 : .55 + .25 * q; if (leap) { fold = 1; const B = this.g2.uB.value; B.z = q; B.w = 1; } else this.face += turn(to, this.face) * Math.min(1, dt * 6);
      if (q >= 1) { this.air = 0; this.touch(g, leap); }
    }
    // he drills in: a slow turn backward, the blades scrape open, the ring fills outward
    else if (S === 'plant') {
      const T = (this.quick ? .72 : W.drill) * (this.fury ? .9 : 1) * slow, q = clamp(this.st / T); wantSink = DEEP * ease(q / .7); open = ease((q - .12) / .55); flare = .40 + .2 * q; ink = ease(q / .12); heat = q; this.f.uA.value.z = q; spinTo = -.95 * ease(q); this.grind(dt, g, 34 * (1 - q)); this.tell = null;
      const bite = [.10, .30, .50][this.stage]; if (q > bite && bite) { this.stage++; this.jar = .9; g.jolt(0, 1, 2.5 * this.near(g)); this.splash(g, 7); }
      // the hat drops: it was never this place he meant
      if (this.lie && q > .58) { this.lie = 0; this.quick = true; this.hatV -= 9; this.hatX = -.10; this.snd(g, 'fold'); this.leapTo(g, d, to, low); }
      else if (q >= 1) { this.go('reap'); this.spin0 = this.spin; this.others.clear(); this.cutYou = false; this.snd(g, 'reap', { g: 1.05 }); g.jolt(Math.cos(this.face), -Math.sin(this.face), 5 * this.near(g)); }
    }
    // once round. Slow off the mark, fastest in the middle, and he winds down past it
    else if (S === 'reap') {
      const T = W.turn / (this.fury ? 1.1 : 1), q = clamp(this.st / T), a = this.spin; this.spin = this.spin0 + (TAU + .95) * q * q * (2.1 - 1.1 * q); this.spinV = (this.spin - a) / Math.max(dt, 1e-4); wantSink = DEEP; open = 1; flare = 1.06; heat = 1; ink = 1 - ease(q * 1.6); this.arc = 1; this.cut(g, a, this.spin, low); this.spark += dt * 60; if (this.spark > 1) { this.spark = 0; this.chaff(g, 1, 1.2, 0, 0, 1.4); }
      if (q >= 1) { this.spin -= TAU * Math.round(this.spin / TAU); this.turns++; if (this.fury && this.turns % 2) { this.quick = true; this.leapTo(g, d, to, low); this.free(g, .8); } else { this.go('stuck'); this.quick = false; this.turns = 0; } }
    }
    // the stake is stuck. He hauls at it, twice, and the second time it comes
    else if (S === 'stuck') { const q = this.st, T = W.stuck; wantSink = DEEP - .12 * ease((q - T * .42) / .12) * (1 - ease((q - T * .6) / .2)); open = .75 * (1 - ease((q - .2) / 1)); flare = .40 + .6 * Math.exp(-q * 4); heat = Math.exp(-q * 5); for (const [i, a] of [T * .40, T * .72].entries()) if (this.stage === i && q > a) { this.stage++; this.jar = 1.2; this.leanV += i ? -4 : -3; this.snd(g, 'tug', { g: .7 + i * .2, pick: i }); this.splash(g, 6); } if (q > T) { this.go('stand'); this.free(g, 1); this.cool = this.fury ? .3 : W.cool; } }
    else if (S === 'die') { this.fling(g, Math.sin(this.face), Math.cos(this.face), 2.5, 3); return; }
    this.carry(dt, g, { open, fold, flare, ink, heat, wantSink, spinTo });
  }
  // everything that follows by itself: springs, cloth, ink, light
  carry(dt, g, o) {
    const k = r => 1 - Math.exp(-dt * r); if (o.spinTo !== null) { const a = this.spin; this.spin += (o.spinTo - this.spin) * k(16); this.spinV = (this.spin - a) / Math.max(dt, 1e-4); } else if (this.state !== 'reap') { const a = this.spin; this.spin *= Math.exp(-dt * 5); this.spinV = (this.spin - a) / Math.max(dt, 1e-4); }
    this.sink += (o.wantSink - this.sink) * k(this.state === 'stand' || this.state === 'hop' ? 30 : 18); this.mix.open += (o.open - this.mix.open) * k(22); this.mix.fold += (o.fold - this.mix.fold) * k(16); this.flare += (o.flare - this.flare) * k(o.flare > this.flare ? 10 : 4.5);
    const n = Math.max(1, Math.ceil(dt / .012)), h = dt / n; for (let i = 0; i < n; i++) { this.lagV += (clamp(this.spinV * .085, -1.1, 1.1) - this.lag) * 160 * h - this.lagV * 13 * h; this.lag += this.lagV * h; this.leanV += -this.lean * 190 * h - this.leanV * 11 * h; this.lean += this.leanV * h; this.bendV += -this.bend * 190 * h - this.bendV * 11 * h; this.bend += this.bendV * h; this.hatV += -this.hatX * 260 * h - this.hatV * 10 * h; this.hatX += this.hatV * h * .12; }
    this.lean = clamp(this.lean, -.55, .55); this.bend = clamp(this.bend, -.55, .55); this.jar *= Math.exp(-dt * 7); this.heat += (o.heat - this.heat) * k(9); this.arc = this.state === 'reap' ? 1 : this.arc * Math.exp(-dt * 11); if (this.state !== 'leap') this.g2.uB.value.w *= Math.exp(-dt * 12);
    this.p.set(this.x, 0, this.z); if (!this.air) { g.push(this.p, .4); this.x = this.p.x; this.z = this.p.z; } this.y += (this.hgt(this.x, this.z) - this.y) * k(14); this.hit = Math.max(0, this.hit - (g.raw || dt) * 13); this.u.uHit.value = this.hit; this.u.uHot.value = this.heat; if (this.bar > 0) this.bar -= dt; this.glow = Math.max(this.heat * .55, this.u.uEye.value * .16); this.lampAt.set(this.x, this.y + 1.2, this.z); this.top = 3.1 - this.sink + this.air;
    this.ink = o.ink; const A = this.f.uA.value; A.w = this.ink; if (this.ink > .003) this.lay(this.floor, this.x, this.z); if (this.arc > .01) this.steel(); this.a.uS.value.set(this.face + this.spin, 1.9, this.arc, 0); this.pose(dt);
  }
  lay(m, x, z, h) { const P = m.geometry.attributes.position, a = m.geometry.attributes.aV.array; if (m.at && m.at[0] === x && m.at[1] === z && m.at[2] === h) return; m.at = [x, z, h]; for (let i = 0; i < P.count; i++) P.setXYZ(i, x + a[i * 2], h ?? this.hgt(x + a[i * 2], z + a[i * 2 + 1]) + .035, z + a[i * 2 + 1]); P.needsUpdate = true; }
  steel() { this.lay(this.arcs, this.x, this.z, Math.round((this.y + 1.2) * 50) / 50); }

  /* ---- what he does ---- */
  clear(g, x, z, r = .55) { const h = this.hgt(x, z), p = this.p.set(x, 0, z); g.push(p, r); return Math.hypot(p.x - x, p.z - z) < .05 && Math.abs(h - this.y) < .5; }
  hop(g, low, d, to) {
    const home = Math.hypot(this.home[0] - this.x, this.home[1] - this.z); let a = to, L = clamp(d - 1.9, -1.6, CROW.hop); if (low) { a = Math.atan2(this.home[0] - this.x, this.home[1] - this.z); L = Math.min(home, CROW.hop); }
    else if (!g.walkLine(this.x, this.z, g.pos.x, g.pos.z)) { const r = g.findPath(g.pos.x, g.pos.z, this.x, this.z); if (r) { while (r.length > 1 && Math.hypot(r[0][0] - this.x, r[0][1] - this.z) < .6) r.shift(); a = Math.atan2(r[0][0] - this.x, r[0][1] - this.z); L = Math.min(CROW.hop, Math.hypot(r[0][0] - this.x, r[0][1] - this.z)); } }
    // never quite straight at you
    const w = Math.abs(L) > 1.5 && !low ? (R() - .5) * .7 : 0; for (const [q, m] of [[w, 1], [-w, 1], [0, .7], [.7, .8], [-.7, .8], [1.3, .7], [-1.3, .7], [0, .35]]) { const x = this.x + Math.sin(a + q) * L * m, z = this.z + Math.cos(a + q) * L * m; if (!(low && home <= CROW.hop) && !this.clear(g, x, z) || !g.walkLine(this.x, this.z, x, z)) continue; this.from = [this.x, this.z]; this.goal = [x, z]; this.go('hop'); this.leanV += 3.2; this.hatV -= 5; return; } this.st = 0; if (this.cool <= 0 && !low && d < 4.5) this.plant(g);
  }
  plant(g, quick) { this.quick = !!quick; this.lie = !quick && !this.first ? 0 : !quick && R() < (this.hug > .5 ? .6 : .34) ? 1 : 0; this.first = true; this.go('plant'); this.snd(g, 'drill', { g: 1, r: quick ? 1.2 : 1 }); this.snd(g, 'open', { g: .9, wait: quick ? .12 : .22 }); }
  leapTo(g, d, to, low) {
    // he comes down beside you, so that where you stand is where the steel will pass
    let best = null; const px = g.pos.x + g.vel[0] * .3, pz = g.pos.z + g.vel[1] * .3; for (let i = 0; i < 14; i++) { const a = R() * TAU, l = 1.9 + R() * .5, x = px + Math.sin(a) * l, z = pz + Math.cos(a) * l, m = Math.hypot(x - this.x, z - this.z); if (m > 6 || m < 1.4 || !this.clear(g, x, z) || !g.walkLine(px, pz, x, z)) continue; const s = Math.abs(m - 3.2); if (!best || s < best[2]) best = [x, z, s]; } this.from = [this.x, this.z]; this.goal = low || !best ? [this.x, this.z] : best; this.go('leap'); this.tell = null; this.leanV += 4; this.lay(this.spot, this.goal[0], this.goal[1]); this.straw(g);
  }
  // a tuft of straw falls where he will come down
  straw(g) { const [x, z] = this.goal, y = this.hgt(x, z); g.scatter(x, y + 1.6, z, 16, STRAW, { v: .9, h: .5, up: .4, l: .8, s: Q => [.03, .16 + Q() * .2, .03] }); this.chaff(g, 12, .6, 0, 0); this.splash(g, 8); }
  touch(g, leap) {
    this.leanV -= leap ? 4.5 : 2; this.hatV -= leap ? 14 : 7; this.jar = leap ? 1 : .4; this.snd(g, 'hop', { g: leap ? 1.5 : .8, r: leap ? .85 : 1 }); this.splash(g, leap ? 20 : 6);
    if (leap) { const d = Math.hypot(g.pos.x - this.x, g.pos.z - this.z); g.jolt(0, 1, 9 * this.near(g)); if (d < .95 && this.level(g.pos) && !(g.state === 'dodge' && g.st < .42)) { const a = d > .05 ? Math.atan2(g.pos.x - this.x, g.pos.z - this.z) : this.face; g.wound(Math.sin(a), Math.cos(a), { from: this, big: .8, dmg: CROW.land }); } this.plant(g, true); } else this.go('stand');
  }
  // from one angle to the next: whoever a blade went over. Left hand and right hand are half a turn apart
  cut(g, a, b, low) {
    const over = (x, z, r) => { const X = x - this.x, Z = z - this.z, l = Math.hypot(X, Z); if (l < CROW.safe - r * .25 || l > CROW.edge + r * .4) return false; const an = Math.atan2(X, Z) - this.face; for (const o of [Math.PI / 2, -Math.PI / 2]) { const q = ((an - o - a) % TAU + TAU) % TAU; if (q <= b - a) return true; } return false; }; if (b <= a) return;
    if (!this.cutYou && !low && over(g.pos.x, g.pos.z, .3) && !(g.state === 'dodge' && g.st < .42)) { this.cutYou = true; const X = g.pos.x - this.x, Z = g.pos.z - this.z, l = Math.hypot(X, Z) || 1; g.wound(X / l * .6 + Z / l * .8, Z / l * .6 - X / l * .8, { from: this, big: 1.25, dmg: CROW.dmg }); }
    for (const o of g.foes) if (o !== this && !o.dead && o.on && !this.others.has(o) && this.level(o) && over(o.x, o.z, .4)) { this.others.add(o); const l = Math.hypot(o.x - this.x, o.z - this.z) || 1; g.ui.damage(o.x, o.y + (o.top || 3), o.z, 60, true); o.hurt(60, (o.x - this.x) / l * 2, (o.z - this.z) / l * 2, g); }
    for (const q of g.breaks) if (!q.burst && over(q.x, q.z, q.r)) { const l = Math.hypot(q.x - this.x, q.z - this.z) || 1; q.burst = .05; q.dir = [(q.z - this.z) / l * 5, -(q.x - this.x) / l * 5]; }
  }
  free(g, v) { this.snd(g, 'free', { g: v }); this.leanV += 3; this.hatV += 8; this.splash(g, 14); }

  /* ---- scraps ---- */
  chaff(g, n, h, dx = 0, dz = 0, r = .3) { for (let i = 0; i < n; i++) { const a = R() * TAU; g.scatter(this.x + Math.sin(a) * r, this.y + this.air + h * (.5 + R() * .7), this.z + Math.cos(a) * r, 1, STRAW, { v: 1.4, h: .3, up: 1.6, dx: dx + Math.cos(a) * r * 1.6, dz: dz - Math.sin(a) * r * 1.6, l: 1.1, s: Q => [.022, .14 + Q() * .2, .022] }); } }
  splash(g, n) { for (let i = 0; i < n; i++) { const a = R() * TAU; g.scatter(this.x + Math.sin(a) * .15, this.y + .04, this.z + Math.cos(a) * .15, 1, i % 4 ? MUD : [0xd8e6e0], { v: .5, h: .04, up: 2, dx: Math.sin(a) * 1.9, dz: Math.cos(a) * 1.9, l: .42, s: Q => [.022, .07 + Q() * .10, .022] }); } }
  grind(dt, g, n) { this.spark += n * dt; const c = this.spark | 0; this.spark -= c; for (let i = 0; i < c; i++) { const a = R() * TAU; g.scatter(this.x, this.y + .04, this.z, 1, i % 3 ? MUD : GOLD, { v: .8, h: .03, up: 1.8, dx: Math.sin(a) * 1.5, dz: Math.cos(a) * 1.5, l: .4, s: () => [.02, .07, .02] }); } }

  /* ---- thrown ---- */
  // killed, he goes the way the blow was going, end over end like the pole he is, and lies there until the straw burns away
  fling(g, x, z, speed, lift) {
    this.corpse = true; this.st = 0; this.bar = 0; this.glow = 0; this.tell = null; this.floor.visible = this.spot.visible = this.arcs.visible = false; const a = Math.atan2(x, z); this.fly = { p: V3(this.x, this.y + 1.45 - this.sink + this.air, this.z), v: V3(x * speed * .9, Math.max(lift, 3), z * speed * .9), a, th: this.lean, w: 5 + speed * .22, land: 0, still: 0, yaw: this.face + this.spin - a, roll: this.spinV * .4 + (R() - .5) * 3 }; this.sink = this.air = this.lean = this.bend = 0; this.chaff(g, 26, 1.5, x * 2.5, z * 2.5);
  }
  drift(g, dt) {
    this.st += dt; this.t += dt; const F = this.fly; this.hit = Math.max(0, this.hit - dt * 13); this.u.uHit.value = this.hit; this.heat *= Math.exp(-dt * 5); this.u.uHot.value = this.heat; this.stare(dt, 0); const k = 1 - Math.exp(-dt * 6); this.mix.open += (.35 - this.mix.open) * k; this.mix.fold *= 1 - k; this.jar *= Math.exp(-dt * 6); this.lag *= Math.exp(-dt * 4);
    if (F.still) { F.still += dt; this.flare += (.55 - this.flare) * k; if (F.still > 1.7) { this.gone = clamp((F.still - 1.7) / 1.4); this.u.uGone.value = this.gone; if (R() < dt * 22 * (1 - this.gone)) this.chaff(g, 1, .3, 0, 0, .9); if (this.gone >= 1) this.show(false); } return this.pose(dt); }
    this.flare += (.9 - this.flare) * k; const N = Math.max(1, Math.ceil(dt * 120)), h = dt / N; for (let i = 0; i < N && !F.still; i++) {
      const p = this.p.set(F.p.x + F.v.x * h, 0, F.p.z + F.v.z * h), ax = p.x, az = p.z; g.push(p, .6); g.limitFoe?.(p); const nx = p.x - ax, nz = p.z - az, l = Math.hypot(nx, nz); if (l > 1e-4) { const into = (nx * F.v.x + nz * F.v.z) / l; if (into < 0) { F.v.x -= 1.45 * into * nx / l; F.v.z -= 1.45 * into * nz / l; if (into < -5) this.snd(g, 'hit', { g: 1.2 }); } } F.p.x = p.x; F.p.z = p.z; F.v.y -= 34 * h; F.p.y += F.v.y * h; F.th += F.w * h; F.yaw += F.roll * h; this.x = F.p.x; this.z = F.p.z; this.y = this.hgt(this.x, this.z);
      const up = Math.abs(Math.cos(F.th)), floor = this.y + .34 + 1.05 * up; if (F.p.y > floor || F.v.y > 0 && F.p.y > floor - .2) continue; F.p.y = floor; F.land++; const hard = -F.v.y; if (F.land === 1) { g.knell(this); this.snd(g, 'fall', { g: 1, w: .15, far: 14 }); this.chaff(g, 24, .3, 0, 0, .7); g.jolt(F.v.x, F.v.z, 9 * this.near(g)); } this.splash(g, 10);
      // it can only come to rest flat: the next quarter turn that lays him down is where he stops
      if (hard > 4.5 && F.land < 3) { F.v.y = hard * .34; F.v.x *= .6; F.v.z *= .6; F.w = Math.max(3, F.w * .55); } else { F.v.x *= Math.exp(-h * 7); F.v.z *= Math.exp(-h * 7); F.v.y = 0; F.end ??= Math.PI / 2 + Math.PI * Math.ceil((F.th - Math.PI / 2 - .25) / Math.PI); F.w = Math.min(9, F.w + 26 * h * Math.max(.15, Math.abs(Math.sin(F.th)))); F.roll *= Math.exp(-h * 6); if (F.th >= F.end) { F.th = F.end; F.still = .001; this.fell = true; this.jar = 1; this.snd(g, 'hop', { g: 1.2, r: .8 }); this.chaff(g, 14, .3, 0, 0, .8); this.splash(g, 12); } }
    } this.pose(dt);
  }

  /* ---- the body ---- */
  pose(dt) {
    const N = this.N, S = CROW.scale, F = this.fly, t = this.t, calm = this.state === 'sleep' ? .25 : 1, shake = Math.sin(t * 41) * .03 * this.jar, m = this.mix, W = 1 - clamp(m.open + m.fold); const set = (i, a, b, c) => N[i].rotation.set(a, b, c);
    // hands: the three poses, mixed; the scythe is then carried by the arm it hangs from
    const hand = (arm, bl, A, B, sw) => { const q = N[arm].quaternion, p = this.q; q.copy(POSE.rest[A]).slerp(POSE.open[A], ease(m.open)); if (m.fold > .001) q.slerp(POSE.fold[A], ease(m.fold)); p.copy(POSE.rest[B]).slerp(POSE.open[B], ease(m.open)); if (m.fold > .001) p.slerp(POSE.fold[B], ease(m.fold)); N[bl].quaternion.copy(this.q2.copy(q).invert()).multiply(p); if (W > .01) { N[arm].rotateZ(sw * (.05 * Math.sin(t * 1.3 + arm) * calm + this.jar * .10) * W); N[bl].rotateX((.09 * Math.sin(t * 1.7 + arm) * calm - this.leanV * .035 + shake * 3) * W); } }; hand(ARML, BLADEL, 'armL', 'bL', -1); hand(ARMR, BLADER, 'armR', 'bR', 1);
    const br = Math.sin(t * 1.1) * .02 * calm, tw = clamp(this.lag * .22, -.3, .3), droop = this.state === 'sleep' ? .34 : 0; this.dr = (this.dr ?? droop) + (droop - (this.dr ?? droop)) * Math.min(1, dt * 5); set(WAIST, br + this.lean * .7 + shake, -tw, this.bend * -.7); set(HEAD, this.dr + this.lean * .5 + Math.sin(t * .9) * .05 * calm, tw * .8, .06 * Math.sin(t * .7) * calm - shake * 2); set(HAT, clamp(this.hatX * .9 + this.dr * .25, -.25, .3), 0, shake); N[HAT].position.y = D.nodes[HAT].translation[1] + clamp(this.hatX * .5, -.10, .12) - .06 * this.dr; set(TIP, clamp(this.hatV * .05, -.5, .5), 0, clamp(-this.lag * .4 + this.leanV * .05, -.5, .5) + .12 * Math.sin(t * 2.3)); set(STAKE, this.lean * .5, 0, -this.bend * .5);
    const r = this.root.matrix, p = this.v; if (F) { // about the middle of the pole
      const a = this.q.setFromAxisAngle(p.set(Math.cos(F.a), 0, -Math.sin(F.a)), F.th).multiply(this.q2.setFromAxisAngle(this.s3.set(0, 1, 0), F.a + F.yaw)); r.compose(p.set(0, 0, 0), a, this.s3.set(S, S, S)); p.set(0, -1.3 * S, 0).applyQuaternion(a).add(F.p); r.setPosition(p);
    } else r.compose(p.set(this.x, this.y + this.air - this.sink, this.z), this.q.setFromAxisAngle(this.s3.set(0, 1, 0), this.face + this.spin), this.s3.set(S, S, S));
    this.root.matrixWorldNeedsUpdate = true; this.u.uFl.value.set(this.flare, this.lag, clamp(Math.abs(this.spinV) * .07 + this.air * .25 + (F && !F.still ? .5 : 0)), 0); this.u.uGr.value = F ? this.y : this.y + (this.air > .3 ? -9 : 0);
  }
}
