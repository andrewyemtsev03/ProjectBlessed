// hero.js: the Penitent. A sculpted body on a real skeleton, blended between recorded moves,
// with his cloak simulated as cloth, a sword in the right hand and a broken halo behind the hood.
import * as THREE from 'three';
import { U, MIST } from './style.js';

export const SIZE = 1.2;
// One attack, two directions. Times are seconds from the click; c holds the moments of the recorded swing they map to.
// wind: blade cocked, front foot down; hit: the blade crosses straight ahead; cut: the sweep is over; rest: the finish is held until here
// dir: +1 travels from his right to his left, -1 comes back; far: how long the sword stays on the other side afterwards
export const SWING = {
  slash: { dir: 1, up: .16, clip: 'slash', step: .16, wind: .13, hit: .2095, cut: .245, rest: .42, dodge: .27, move: .38, again: .44, end: .94, far: .70, c: [.33, .455, .67, .81, 1.22], pow: 1.35, arc: [.505, .662], blend: .07, out: .28 },
  back: { dir: -1, up: -.2, flat: [['Spine1', .20], ['RightArm', .42]], clip: 'combo', step: .17, wind: .115, hit: 0, cut: .235, rest: .40, dodge: .26, move: .37, again: .42, end: .52, far: 0, c: [1.80, 1.865, 2.118, 2.146, 2.152], pow: 1.25, arc: [1.935, 2.108], blend: .095, out: .34 },
};
const clamp = x => Math.max(0, Math.min(1, x)), cutAt = (w, c) => w.wind + (w.cut - w.wind) * ((c - w.c[1]) / (w.c[2] - w.c[1])) ** (1 / w.pow);
SWING.back.hit = cutAt(SWING.back, 1.988); for (const w of Object.values(SWING)) { w.a0 = cutAt(w, w.arc[0]); w.a1 = cutAt(w, w.arc[1]); }
// which moment of the recording to show: slow into the coil, whip through the cut, let the weight die away
const swingTime = (w, t) => { const c = w.c; return t < w.wind ? c[0] + (c[1] - c[0]) * (1 - (1 - t / w.wind) ** 2.6) : t < w.cut ? c[1] + (c[2] - c[1]) * ((t - w.wind) / (w.cut - w.wind)) ** w.pow : t < w.rest ? c[2] + (c[3] - c[2]) * (1 - (1 - (t - w.cut) / (w.rest - w.cut)) ** 3) : c[3] + (c[4] - c[3]) * (u => u * u * (3 - 2 * u))(clamp((t - w.rest) / (w.end - w.rest))); };
const MOVES = { hurt: { d: .5, clip: 'hit', a: .1, b: .9 }, dead: { d: 2.6, clip: 'dead', a: 0, b: 2.9, hold: 1 } };
let D = null; // loaded once, before the first hero is made
export const bytes = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
export const pic = async (url, n) => { const t = new THREE.Texture(await createImageBitmap(await (await fetch(url)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); t.flipY = false; t.premultiplyAlpha = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = n; t.needsUpdate = true; return t; };
export async function loadHero(base = 'hero/') {
  const names = ['body_c', 'body_n', 'sleeve_c', 'sleeve_n', 'sword_c', 'sword_n']; const [j, ...t] = await Promise.all([fetch(base + 'hero.json').then(r => r.json()), ...names.map(n => pic(base + n + '.webp', 4))]);
  const tex = Object.fromEntries(names.map((n, i) => [n, t[i]])), geo = {};
  for (const [k, g] of Object.entries(j.G)) { const b = new THREE.BufferGeometry(), at = (n, T, s, z) => b.setAttribute(n, new THREE.BufferAttribute(new T(bytes(s)), z, T !== Float32Array)); at('position', Int16Array, g.p, 4); at('normal', Int8Array, g.nm, 4); at('uv', Uint16Array, g.uv, 2); if (g.j) { b.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(bytes(g.j)), 4)); at('skinWeight', Uint8Array, g.w, 4); } if (g.cu) { at('aCu', Float32Array, g.cu, 2); at('aCo', Int16Array, g.co, 4); at('aCn', Int8Array, g.cn, 4); } b.setIndex(new THREE.BufferAttribute(g.n < 65536 ? new Uint16Array(bytes(g.i)) : new Uint32Array(bytes(g.i)), 1)); geo[k] = b; }
  const clips = {}, nb = j.bones.length, hip = j.bones[0].w; for (const [k, c] of Object.entries(j.clips)) { const q = new Int16Array(bytes(c.q)), h = new Float32Array(bytes(c.h)), Q = new Float32Array(q.length); for (let i = 0; i < q.length; i++) Q[i] = q[i] / 32767;
    // the game moves him, so travel is taken out of the clip and only the sway stays
    const s = k === 'roll' ? 0 : k === 'dead' ? 1e9 : 9; if (k === 'roll') for (let f = 0; f < c.f; f++) { h[f * 3] = hip[0]; h[f * 3 + 2] = hip[2]; } else if (k !== 'dead' && k !== 'slash') { const o = h.slice(); for (let f = 0; f < c.f; f++) for (const a of [0, 2]) { let m = 0, w = 0; for (let g = 0; g < c.f; g++) { const e = Math.exp(-(((g - f) / s) ** 2) / 2); m += o[g * 3 + a] * e; w += e; } h[f * 3 + a] = hip[a] + (o[f * 3 + a] - m / w) * .8; } } else { const f0 = k === 'slash' ? 10 : 0, x = h[f0 * 3], z = h[f0 * 3 + 2]; for (let f = 0; f < c.f; f++) { h[f * 3] += hip[0] - x; h[f * 3 + 2] += hip[2] - z; } }
    clips[k] = { f: c.f, len: (c.f - 1) / 30, Q, h }; }
  D = { bones: j.bones, geo, tex, clips, cloth: j.cloth, nb };
}

const VERT = `
#include <skinning_pars_vertex>
out vec3 vW,vN,vV;out vec2 vU;out float vG;uniform float uUV;
#ifdef CLOTH
in vec2 aCu;in vec4 aCo,aCn;uniform sampler2D uCl;
vec3 cl(ivec2 c,int k){return texelFetch(uCl,ivec2(c.x,c.y+k*CR),0).xyz;}
vec3 cm(int k){ivec2 c=ivec2(aCu);vec2 f=aCu-vec2(c);return mix(mix(cl(c,k),cl(c+ivec2(1,0),k),f.x),mix(cl(c+ivec2(0,1),k),cl(c+ivec2(1,1),k),f.x),f.y);}
#endif
void main(){
  vec3 p=position.xyz*2.2,n=normal;vG=0.;
  #ifdef USE_SKINNING
  mat4 m=getBoneMatrix(skinIndex.x)*skinWeight.x+getBoneMatrix(skinIndex.y)*skinWeight.y+getBoneMatrix(skinIndex.z)*skinWeight.z+getBoneMatrix(skinIndex.w)*skinWeight.w;
  vec4 w=vec4((m*vec4(p,1.)).xyz,1.);n=mat3(m)*n;
  vG=step(.085,p.x)*step(p.x,.215)*step(.885,p.y)*step(p.y,1.045)*step(.02,p.z);
  #else
  vec4 w=modelMatrix*vec4(p,1.);n=mat3(modelMatrix)*n;
  #endif
  #ifdef CLOTH
  {vec3 T=normalize(cm(1)),N=cm(2);N=normalize(N-T*dot(N,T));vec3 B=cross(N,T);vec3 o=aCo.xyz*.6*SIZE;vec3 q=cm(0)+T*o.x+B*o.y+N*o.z;w.xyz=mix(w.xyz,q,aCo.w);n=mix(normalize(n),T*aCn.x+B*aCn.y+N*aCn.z,aCo.w);}
  #endif
  vW=w.xyz;vN=n;vU=uv*uUV;vec4 v=viewMatrix*w;vV=v.xyz;gl_Position=projectionMatrix*v;
}`;
export const FRAG = `
#ifndef HK
#define HK 1.
#endif
precision highp float;precision highp sampler2DShadow;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;
in vec3 vW,vN,vV;in vec2 vU;in float vG;uniform sampler2D tC,tN,uLM;uniform sampler2DShadow uSh2;uniform mat4 uShM2;uniform vec4 uLMo,uDL[4];uniform vec3 uDC[4],uMoon,uMoonCol,uAmb;uniform float uT,uFlash,uHit,uId,uMet,uVP,uFd;${MIST}
void main(){
  if(uFd>0.){float d=length(cameraPosition-vW);if(d<uFd&&fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))>=smoothstep(uFd*.55,uFd,d))discard;}
  vec4 t=texture(tC,vU);vec3 nt=texture(tN,vU).rgb;vec3 G=normalize(vN);if(!gl_FrontFacing)G=-G;vec3 W=vW,V=normalize(uVP>.5?cameraPosition-W:vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]));
  vec3 a=dFdx(W),b=dFdy(W);vec2 c=dFdx(vU),d=dFdy(vU);vec3 bp=cross(b,G),ap=cross(G,a),T=bp*c.x+ap*d.x,B=bp*c.y+ap*d.y;float k=1./sqrt(max(max(dot(T,T),dot(B,B)),1e-14));vec2 nm=nt.xy*2.-1.;vec3 N=normalize(G+(T*nm.x-B*nm.y)*k*.9);
  float ro=nt.b;vec3 al=t.rgb;
  vec3 s=(uShM2*vec4(W+G*.03,1.)).xyz*.5+.5;float sh=0.;for(int i=0;i<4;i++)sh+=texture(uSh2,vec3(s.xy+vec2(i&1,i>>1)*.0011-.00055,s.z-.0012));sh*=.25;
  float nl=max(dot(N,uMoon),0.)*sh;vec3 cool=uMoonCol*(nl*.62+smoothstep(.05,.45,nl)*.16)*(1.+uFlash*3.);
  float gl=mix(48.,9.,ro);vec3 sp=uMoonCol*pow(max(dot(N,normalize(uMoon+V)),0.),gl)*sh*(1.-ro*.75)*(.6+uMet)*(1.+uFlash*2.);
  vec4 lm=texture(uLM,(W.xz+G.xz*.5-uLMo.xy)*uLMo.zw);vec3 wc=vec3(0.);
  if(lm.r>.003){vec3 q=vec3(lm.g/lm.r,lm.a/lm.r-W.y,lm.b/lm.r);vec3 L=normalize(q);float I=lm.r*HK*smoothstep(7.5,.8,abs(q.y));I=I/(1.+I*.32)*(1.+.06*sin(uT*11.)+.05*sin(uT*17.3));float n=clamp(dot(N,L)*.92+.08,0.,1.);float x=I*n;wc=mix(vec3(1.,.42,.15),vec3(1.,.66,.34),smoothstep(.05,.75,x))*(x*1.25+smoothstep(.1,.6,x)*.3);sp+=vec3(1.,.62,.28)*pow(max(dot(N,normalize(L+V)),0.),gl)*I*(1.-ro*.7)*(.6+uMet);}
  for(int i=0;i<4;i++){if(uDL[i].w<=0.)continue;vec3 q=uDL[i].xyz-W;float e=max(0.,1.-length(q)/uDL[i].w);if(e>0.){e*=e;vec3 L=normalize(q);wc+=uDC[i]*e*(max(dot(N,L),0.)*1.3+.06);}}
  vec3 amb=uAmb*(.62+.38*N.y);vec3 col=al*(amb*1.25+cool+wc)*1.35;
  float rim=pow(1.-max(dot(N,V),0.),3.)*smoothstep(-.2,.7,N.y);sp+=vec3(.20,.26,.27)*rim*(.5+uMet);
  // brushwork: deep blacks, light laid on in steps
  {float l=dot(col+sp*.6,vec3(.3,.55,.15)),h=dot(al,vec3(.33));float st=(floor(l*8.+(h-.3)*1.2+.35))/8.;col*=mix(1.,st/max(l,.02),.42);col*=mix(.42,1.,smoothstep(.012,.085,l));sp*=smoothstep(.05,.25,dot(sp,vec3(.4)));}
  col+=min(sp,vec3(.5));
  float glass=vG*smoothstep(.55,.8,al.r)*smoothstep(.22,.42,al.r-al.b);col=mix(col,al*vec3(1.75,1.5,1.2)*(1.+.08*sin(uT*9.)+.06*sin(uT*23.)),glass);
  col=mix(col,vec3(.95,.5,.35),uHit*.55);col=mist(col,W);oC=vec4(col,1.);oG=vec4(normalize(mat3(viewMatrix)*mix(G,N,.25)).xy*.5+.5,-vV.z*.01,uId);
}`;
const skinMat = (tex, id, o = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: VERT, fragmentShader: FRAG, defines: { SIZE: SIZE.toFixed(3), CR: D.cloth.R, ...(o.cloth ? { CLOTH: 1 } : {}) }, uniforms: { ...U, uHit: o.hit, tC: { value: D.tex[tex + '_c'] }, tN: { value: D.tex[tex + '_n'] }, uId: { value: id }, uMet: { value: o.met || 0 }, uUV: { value: o.uv || 1 }, uCl: { value: o.cloth || null } } });
// the same paint for the hands you see from behind your own eyes: always drawn in front of the world
const handMat = (tex, id, o = {}) => { const m = skinMat(tex, id, o); m.vertexShader = `out vec3 vW,vN,vV;out vec2 vU;out float vG;uniform float uUV;void main(){vec4 w=modelMatrix*vec4(position.xyz*${o.big ? '2.2' : '1.'},1.);vG=0.;vW=w.xyz;vN=mat3(modelMatrix)*normal;vU=uv*uUV;vec4 v=viewMatrix*w;vV=v.xyz;gl_Position=projectionMatrix*v;gl_Position.z=gl_Position.z*.05-gl_Position.w*.94;}`; m.defines = { HK: '.42' }; m.uniforms.uDC = HANDC; return m; };
export const HANDC = { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) }; // the lantern at his belt is an arm's length from his own hands: they get less of it
export const depthOf = m => { const d = m.clone(); d.uniforms = m.uniforms; d.fragmentShader = 'precision highp float;out vec4 o;void main(){o=vec4(1.);}'; d.polygonOffset = true; d.polygonOffsetFactor = 1.5; d.polygonOffsetUnits = 3; return d; };

// a second copy of a figure that shows only where the picture hides it: comic hatching over roof and wall
export function veil(scene, parts, skel, col, tall = 1) {
  const u = { m: { value: null }, uF: { value: new THREE.Matrix4() }, uAt: { value: new THREE.Vector3() }, uCol: { value: new THREE.Vector3(...col) }, on: [] }; for (const p of [...parts]) { const a = p.userData.a, c = a.clone(); c.uniforms = { ...a.uniforms, m: u.m, uF: u.uF, uAt: u.uAt, uCol: u.uCol }; c.vertexShader = a.vertexShader.replace('void main()', `uniform sampler2D m;uniform mat4 uF;uniform vec4 uFg;uniform vec3 uAt;flat out float vH;
      float hid(vec3 p){if(uFg.w>.5)return 0.;vec4 c=uF*vec4(p,1.);vec2 S=vec2(textureSize(m,0));vec3 a=floor(texelFetch(m,ivec2((c.xy*.5+.5)*S),0).rgb*255.+.5);float h=(a.r*256.+a.g)/64.-4.;return a.b>50.&&(h-p.y)>.25?1.:0.;}
      void body();void main(){body();vH=hid(uAt+vec3(0.,${(1.95 * tall).toFixed(2)},0.))*.4+hid(uAt+vec3(0.,${(1.3 * tall).toFixed(2)},0.))*.4+hid(uAt+vec3(0.,.7,0.))*.2;}
      void body()`); c.fragmentShader = `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;flat in float vH;uniform vec3 uCol;void main(){float k=smoothstep(.2,.4,vH);if(k<=0.)discard;float l=step(.5,fract((gl_FragCoord.x+gl_FragCoord.y)*.14));oC=vec4(uCol*mix(.2,1.,l)*k,1.);oG=vec4(0.);}`; c.depthFunc = THREE.GreaterDepth; c.depthWrite = false; c.transparent = true; c.blending = THREE.CustomBlending; c.blendEquation = THREE.MaxEquation; c.blendSrc = c.blendDst = THREE.OneFactor;
    let q; if (p.isSkinnedMesh) { q = new THREE.SkinnedMesh(p.geometry, c); q.bindMode = 'detached'; q.bind(skel, new THREE.Matrix4()); scene.add(q); } else { q = new THREE.Mesh(p.geometry, c); q.position.copy(p.position); q.quaternion.copy(p.quaternion); q.scale.copy(p.scale); q.matrixAutoUpdate = p.matrixAutoUpdate; if (!p.matrixAutoUpdate) q.matrix = p.matrix; p.parent.add(q); } q.frustumCulled = false; q.renderOrder = -5; u.on.push(q); }
  return u;
}

export class Hero {
  constructor(scene) {
    const nb = D.nb; this.fd = { value: 0 }; this.hit = { value: 0 }; // fd: outside, he fades as your eye moves into his
    this.root = new THREE.Group(); this.root.scale.setScalar(SIZE); scene.add(this.root); this.scene = scene; this.t = 0; this.run = 0; this.phase = 0; this.tumble = 0; this.move = null; this.mt = 0; this.key = ''; this.fade = 1; this.fadeT = .1;
    this.bones = D.bones.map(b => { const o = new THREE.Bone(); o.name = b.n; o.position.fromArray(b.t); o.quaternion.fromArray(b.q); return o; }); D.bones.forEach((b, i) => (b.p < 0 ? this.root : this.bones[b.p]).add(this.bones[i]));
    const sc = this.root.scale.x; this.root.scale.setScalar(1); this.root.updateMatrixWorld(true); const inv = this.bones.map(b => b.matrixWorld.clone().invert()); this.root.scale.setScalar(sc); this.skel = new THREE.Skeleton(this.bones, inv); this.b = n => this.bones[D.bones.findIndex(b => b.n === n)];
    this.P = { q: new Float32Array(nb * 4), h: new Float32Array(3) }; this.F = { q: new Float32Array(nb * 4), h: new Float32Array(3) }; this.A = { q: new Float32Array(nb * 4), h: new Float32Array(3) }; this.B = { q: new Float32Array(nb * 4), h: new Float32Array(3) };
    this.cloak = new Cloak(this, scene); this.parts = []; const add = (geo, mat, parent, skinned) => { const m = skinned ? new THREE.SkinnedMesh(D.geo[geo], mat) : new THREE.Mesh(D.geo[geo], mat); if (skinned) { m.bindMode = 'detached'; m.bind(this.skel, new THREE.Matrix4()); } m.frustumCulled = false; m.layers.enable(2); m.userData = { a: mat, b: depthOf(mat) }; parent.add(m); this.parts.push(m); return m; };
    add('body', skinMat('body', .30, { hit: this.hit }), scene, 1); add('sleeve', skinMat('sleeve', .30, { hit: this.hit, uv: 4 }), scene, 1); this.cloak.m = add('cloak', skinMat('body', .62, { hit: this.hit, cloth: this.cloak.tex }), scene, 1);
    // sword: grip in the palm, blade out past the thumb
    const hand = this.b('RightHand'), tip = this.b('RightHandMiddle4'); this.root.updateMatrixWorld(true); const hq = hand.getWorldQuaternion(new THREE.Quaternion()), hp = hand.getWorldPosition(new THREE.Vector3()), tp = tip.getWorldPosition(new THREE.Vector3()), fing = tp.clone().sub(hp).normalize(), blade = new THREE.Vector3(0, .1, 1).addScaledVector(fing, .35); blade.normalize(); const flat = new THREE.Vector3().crossVectors(fing, blade).normalize(), wide = new THREE.Vector3().crossVectors(blade, flat).normalize();
    // the model's blade points down -Y, its edge along X
    const m4 = new THREE.Matrix4().makeBasis(wide, blade.clone().negate(), new THREE.Vector3().crossVectors(wide, blade.clone().negate())), q = new THREE.Quaternion().setFromRotationMatrix(m4); this.sword = new THREE.Group(); this.sword.quaternion.copy(hq.clone().invert().multiply(q)); this.sword.position.copy(tip.position).multiplyScalar(.62); this.sword.scale.setScalar(.70); hand.add(this.sword); const sw = add('sword', skinMat('sword', .85, { met: 1, hit: this.hit }), this.sword, 0); sw.position.y = -1.67; for (const m of this.parts) m.userData.a.uniforms.uFd = this.fd;
    // where a roof or wall hides him he is still drawn, as gold hatching over the paint
    this.veil = veil(scene, this.parts, this.skel, [1, .72, .34]);
    // the halo: a broken gold ring and its rays, standing behind the hood
    const gold = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: { uT: U.uT, uFd: this.fd }, vertexShader: 'out vec3 n;out float z;void main(){n=normalize(mat3(modelViewMatrix)*normal);vec4 v=modelViewMatrix*vec4(position,1.);z=-v.z*.01;gl_Position=projectionMatrix*v;}', fragmentShader: 'precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec3 n;in float z;uniform float uT,uFd;void main(){if(uFd>0.&&fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))>=smoothstep(uFd*.55,uFd,z*100.))discard;float l=.55+.45*smoothstep(-.4,.7,dot(normalize(n),vec3(-.3,.8,.5)));oC=vec4(vec3(.98,.62,.20)*l*(1.02+.06*sin(uT*3.1)),1.);oG=vec4(n.xy*.5+.5,z,.95);}' }); this.halo = new THREE.Group(); const H = this.b('Head'); const hw = H.getWorldQuaternion(new THREE.Quaternion()); this.halo.quaternion.copy(hw.invert()); this.halo.position.set(0, .13, -.17).applyQuaternion(this.halo.quaternion); H.add(this.halo);
    const seg = (a0, a1) => new THREE.TorusGeometry(.225, .0075, 5, 40, a1 - a0).rotateZ(a0); for (const g of [seg(-.95, 2.15), seg(2.42, 4.35), ...[-.75, -.3, .15, .6, 1.05, 1.5, 1.95, 2.55, 3.0, 3.45, 3.9].map((a, i) => { const L = i % 2 ? .055 : .095; return new THREE.ConeGeometry(.011, L, 4).translate(0, .235 + L / 2, 0).rotateZ(a - Math.PI / 2); })]) { const m = new THREE.Mesh(g, gold); m.frustumCulled = false; this.halo.add(m); }
    this.ribbon = new Ribbon(scene); this.carry = [['RightArm', .68], ['RightForeArm', .75], ['RightHand', .8]].map(([n, k]) => [D.bones.findIndex(b => b.n === n), k]); this.lamp = new THREE.Vector3(); this.pose(this.P, 'idle', 0, 1); this.apply(this.P);
  }
  get mat() { return this.parts[0].material; }
  // a forearm and its hand cut out of him as he stands now, as still shapes in the hand's own space; the right one brings the sword and is closed round it
  limb(side) {
    const at = this.b(side + 'Hand').matrixWorld.clone().invert(), who = re => D.bones.map((b, i) => [i, b.n]).filter(([, n]) => n.startsWith(side) && re.test(n)).map(q => q[0]), hd = who(/Hand/), fa = who(/ForeArm/), out = { hand: [], fore: [] }, M = D.bones.map((_, i) => new THREE.Matrix4().multiplyMatrices(this.bones[i].matrixWorld, this.skel.boneInverses[i]).premultiply(at)), v = new THREE.Vector3(), q = new THREE.Vector3(), N3 = new THREE.Matrix3();
    // the grip, for closing the fingers: h along the handle, u the way the fingers point, w the way the palm looks
    const h = new THREE.Vector3(0, -1, 0).applyQuaternion(this.sword.quaternion), u = new THREE.Vector3(0, 1, 0); u.addScaledVector(h, -u.dot(h)).normalize(); const w = new THREE.Vector3().crossVectors(u, h); if (w.x < 0) w.negate(); const c = this.sword.position.clone().addScaledVector(w, .010), a0 = -.004, R0 = .034;
    const curl = (p, n) => { const d = p.clone().sub(c), a = d.dot(u) - a0, s = d.dot(h), r = -d.dot(w); if (a <= 0) return; const t = Math.min(2.75, a / R0), C = Math.cos(t), S = Math.sin(t), over = Math.max(0, a - 2.75 * R0) * .3, rr = Math.max(r, .010) * (1 - .10 * t / 2.75); p.copy(c).addScaledVector(h, s).addScaledVector(u, a0 + rr * S - over * S).addScaledVector(w, -rr * C + over * .5); const nh = n.dot(h), nu = n.dot(u), nw = n.dot(w); n.set(0, 0, 0).addScaledVector(h, nh).addScaledVector(u, nu * C - nw * S).addScaledVector(w, nu * S + nw * C); };
    for (const [name, tex, uv] of [['body', 'body', 1], ['sleeve', 'sleeve', 4]]) { const G = D.geo[name], P = G.attributes.position, N = G.attributes.normal, T = G.attributes.uv, J = G.attributes.skinIndex, W = G.attributes.skinWeight, n = P.count, of = L => { const k = new Float32Array(n); for (let i = 0; i < n; i++) for (let e = 0; e < 4; e++) if (L.includes(J.array[i * 4 + e])) k[i] += W.array[i * 4 + e] / 255; return k; }, wh = of(hd), wf = of(fa), I = G.index.array;
      for (const part of ['hand', 'fore']) { const id = new Int32Array(n).fill(-1), pos = [], nor = [], tx = [], ix = [], take = i => { if (id[i] >= 0) return id[i]; v.set(P.getX(i), P.getY(i), P.getZ(i)).multiplyScalar(2.2); const sum = new THREE.Vector3(), nn = new THREE.Vector3(); for (let e = 0; e < 4; e++) { const k = W.array[i * 4 + e] / 255; if (!k) continue; const m = M[J.array[i * 4 + e]]; sum.addScaledVector(q.copy(v).applyMatrix4(m), k); nn.addScaledVector(q.set(N.getX(i), N.getY(i), N.getZ(i)).applyMatrix3(N3.setFromMatrix4(m)), k); } nn.normalize(); if (part === 'hand' && side === 'Right') curl(sum, nn); pos.push(sum.x, sum.y, sum.z); nor.push(nn.x, nn.y, nn.z); tx.push(T.getX(i), T.getY(i)); return id[i] = pos.length / 3 - 1; };
        for (let i = 0; i < I.length; i += 3) { const t = [I[i], I[i + 1], I[i + 2]]; if (!t.every(k => wh[k] + wf[k] > .5)) continue; const hand = t.reduce((a, k) => a + wh[k] - wf[k], 0) > 0; if (hand === (part === 'hand')) ix.push(...t.map(take)); }
        if (!ix.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(tx, 2)); g.setIndex(ix); const m = new THREE.Mesh(g, handMat(tex, .94, { hit: this.hit, uv })); m.frustumCulled = false; m.renderOrder = 8; out[part].push(m); } }
    if (side === 'Right') { const g = new THREE.Group(); g.position.copy(this.sword.position); g.quaternion.copy(this.sword.quaternion); g.scale.setScalar(.70); const m = new THREE.Mesh(D.geo.sword, handMat('sword', .97, { hit: this.hit, met: 1, big: 1 })); m.position.y = -1.67; m.frustumCulled = false; m.renderOrder = 8; g.add(m); out.hand.push(g); } return out;
  }
  // seen from inside: his body only casts a shadow
  ghost(on) { if (this.gone === on) return; this.gone = on; for (const m of this.parts) on ? m.layers.disable(0) : m.layers.enable(0); this.halo.visible = !on; for (const m of this.veil.on) m.visible = !on; this.ribbon.m.layers.set(on ? 5 : 0); }
  shadow(on) { for (const m of this.parts) m.material = on ? m.userData.b : m.userData.a; }
  // reads one moment of a clip into p
  pose(p, clip, t, loop) { const c = D.clips[clip], n = c.f - (loop ? 1 : 0); let x = t * 30; x = loop ? ((x % n) + n) % n : Math.max(0, Math.min(c.f - 1.001, x)); const i = x | 0, j = loop ? (i + 1) % n : i + 1, k = x - i, W = D.nb * 4, a = i * W, b = j * W, Q = c.Q; for (let o = 0; o < W; o += 4) { const s = Q[a + o] * Q[b + o] + Q[a + o + 1] * Q[b + o + 1] + Q[a + o + 2] * Q[b + o + 2] + Q[a + o + 3] * Q[b + o + 3] < 0 ? -1 : 1; for (let e = 0; e < 4; e++) p.q[o + e] = Q[a + o + e] + (Q[b + o + e] * s - Q[a + o + e]) * k; } for (let e = 0; e < 3; e++) p.h[e] = c.h[i * 3 + e] + (c.h[j * 3 + e] - c.h[i * 3 + e]) * k; return p; }
  mix(a, b, k) { // b into a
    for (let o = 0; o < a.q.length; o += 4) { const s = a.q[o] * b.q[o] + a.q[o + 1] * b.q[o + 1] + a.q[o + 2] * b.q[o + 2] + a.q[o + 3] * b.q[o + 3] < 0 ? -1 : 1; let l = 0; for (let e = 0; e < 4; e++) { const v = a.q[o + e] + (b.q[o + e] * s - a.q[o + e]) * k; a.q[o + e] = v; l += v * v; } l = 1 / Math.sqrt(l || 1); for (let e = 0; e < 4; e++) a.q[o + e] *= l; } for (let e = 0; e < 3; e++) a.h[e] += (b.h[e] - a.h[e]) * k; return a; }
  apply(p) { for (let i = 0; i < this.bones.length; i++) { this.bones[i].quaternion.set(p.q[i * 4], p.q[i * 4 + 1], p.q[i * 4 + 2], p.q[i * 4 + 3]).normalize(); } this.bones[0].position.fromArray(p.h); }
  play(name) { this.sw = SWING[name]; this.move = this.sw || MOVES[name]; this.name = name; this.mt = 0; this.key = ''; if (this.sw) this.ribbon.start(); }
  stop(ft) { this.move = null; this.out = ft; }
  // the free hand thrown out toward `a`, raised by `up`: laid over whatever the rest of him is doing
  reach(a, up) { this.cast = 0; this.castA = a; this.castUp = up; }
  steer(on, a, tw, kind, back) { this.chOn = on; this.chA = a; this.chTw = tw; this.chK = kind; this.back = on ? back * 1.3 : 1; }
  gesture(dt) {
    const Q = this.q5 || (this.q5 = [0, 1, 2, 3].map(() => new THREE.Quaternion())), V = this.v5 || (this.v5 = [0, 1, 2].map(() => new THREE.Vector3())), Y = V[2]; this.ch = (this.ch || 0) + ((this.chOn ? 1 : 0) - (this.ch || 0)) * Math.min(1, dt * (this.chOn ? 13 : 9));
    if (Math.abs(this.chTw || 0) > .01) for (const n of ['Spine', 'Spine1', 'Spine2']) { const b = this.b(n); b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(Q[1]); Q[3].setFromAxisAngle(Y.set(0, 1, 0), this.chTw / 3); Q[2].copy(Q[1]).invert().multiply(Q[3]).multiply(Q[1]); b.quaternion.premultiply(Q[2]); }
    if (this.ch > .01) { const e = this.ch * this.ch * (3 - 2 * this.ch), t = this.t, sh = this.chK === 'chaos' ? .07 : this.chK === 'bless' ? .018 : .01, j = n => Math.sin(t * 47 + n * 9) * sh + Math.sin(t * 31 + n * 4) * sh, U3 = { bless: [.10, .06, 1.05], chaos: [-.02, .20, .10], fate: [.34, .62, .50] }[this.chK] || [0, 0, 0];
      ['LeftArm', 'LeftForeArm', 'LeftHand'].forEach((n, i) => { const m = ['LeftForeArm', 'LeftHand', 'LeftHandMiddle4'][i], b = this.b(n), c = this.b(m), up = U3[i] + j(i), a = this.chA + (i === 0 ? .16 : 0) + j(i + 3), k = Math.cos(up); b.updateWorldMatrix(true, true); V[0].setFromMatrixPosition(b.matrixWorld); V[1].setFromMatrixPosition(c.matrixWorld).sub(V[0]).normalize(); V[2].set(Math.sin(a) * k, Math.sin(up), Math.cos(a) * k); Q[0].setFromUnitVectors(V[1], V[2]); Q[3].identity().slerp(Q[0], e); b.parent.getWorldQuaternion(Q[1]); Q[2].copy(Q[1]).invert().multiply(Q[3]).multiply(Q[1]); b.quaternion.premultiply(Q[2]); }); }
    this.raise(dt);
  }
  raise(dt) {
    if (!(this.cast < .62)) return; this.cast += dt; const t = this.cast, k0 = clamp(t / .07) * (1 - clamp((t - .30) / .32)), k = k0 * k0 * (3 - 2 * k0); if (k <= 0) return; const Q = this.q5 || (this.q5 = [0, 1, 2, 3].map(() => new THREE.Quaternion())), V = this.v5 || (this.v5 = [0, 1, 2].map(() => new THREE.Vector3())), c = Math.cos(this.castUp);
    for (const [n, m] of [['LeftArm', 'LeftForeArm'], ['LeftForeArm', 'LeftHand']]) { const b = this.b(n), e = this.b(m); b.updateWorldMatrix(true, true); V[0].setFromMatrixPosition(b.matrixWorld); V[1].setFromMatrixPosition(e.matrixWorld).sub(V[0]).normalize(); V[2].set(Math.sin(this.castA) * c, Math.sin(this.castUp), Math.cos(this.castA) * c); Q[0].setFromUnitVectors(V[1], V[2]); Q[3].identity().slerp(Q[0], k); b.parent.getWorldQuaternion(Q[1]); Q[2].copy(Q[1]).invert().multiply(Q[3]).multiply(Q[1]); b.quaternion.premultiply(Q[2]); }
  }
  // roll chosen joints about the way he is facing, which lays a steep cut down toward level
  flatten(w, t) {
    const k = clamp((t - .02) / .09), e = k * k * (3 - 2 * k), Q = this.q4 || (this.q4 = [0, 1, 2].map(() => new THREE.Quaternion())), f = this.root.rotation.y, ax = (this.f3 || (this.f3 = new THREE.Vector3())).set(Math.sin(f), 0, Math.cos(f));
    for (const [n, a] of w.flat) { const b = this.b(n), i = this.bones.indexOf(b); b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(Q[0]); Q[1].setFromAxisAngle(ax, -a * e); Q[2].copy(Q[0]).invert().multiply(Q[1]).multiply(Q[0]); b.quaternion.premultiply(Q[2]); b.quaternion.toArray(this.P.q, i * 4); }
  }
  // one instant of the swing, blended out of whatever he was doing when it began
  swingPose(t) { const w = this.sw; this.pose(this.A, w.clip, swingTime(w, t)); const k = clamp(t / w.blend), e = k * k * (3 - 2 * k); this.P.q.set(this.F.q); this.P.h.set(this.F.h); this.mix(this.P, this.A, e); this.apply(this.P); if (w.flat) this.flatten(w, t); const u = clamp((t - w.wind) / (w.cut - w.wind + .03)); this.sword.scale.set(.7, .7 * (this.long || 1) * (1 + .16 * Math.sin(u * Math.PI)), .7); }
  update(dt, speed, ground) {
    this.t += dt; this.run += (speed - this.run) * Math.min(1, dt * 11); const r = this.run, P = this.A; this.phase = (this.phase + dt * (this.back || 1) * (this.stride || 1) * (r < .5 ? .97 : .97 + (r - .5) * 2 * 1.05) + 1) % 1; let key = 'loco', ft = .13;
    if (this.move && this.move === this.sw) {
      const w = this.sw; if (this.key !== 'swing') { this.F.q.set(this.P.q); this.F.h.set(this.P.h); this.key = 'swing'; }
      const a = this.mt, b = this.mt + dt * (this.rate || 1); this.mt = b; const from = Math.max(a, w.a0), to = Math.min(b, w.a1);
      // the trail is read off the blade itself, several times a frame, so it bends exactly as the sword does
      if (to > from) { const n = Math.max(1, Math.min(14, Math.ceil((to - from) / .002))); for (let i = 1; i <= n; i++) { this.swingPose(from + (to - from) * i / n); this.root.updateMatrixWorld(true); this.ribbon.add(this.sword.matrixWorld, (from + (to - from) * i / n - w.a0) / (w.a1 - w.a0), this.lamp.setFromMatrixPosition(this.b('Spine2').matrixWorld)); } }
      this.swingPose(b); if (b >= w.end) this.stop(w.out);
    } else {
      this.sword.scale.set(.7, .7 * (this.long || 1), .7);
      if (this.tumble > 0) { key = 'roll'; ft = .05; this.pose(P, 'roll', D.clips.roll.len * (.04 + .92 * this.tumble)); }
      else if (this.move) { const m = this.move; this.mt += dt / m.d; key = 'm' + this.name; ft = .07; this.pose(P, m.clip, m.a + (m.b - m.a) * Math.min(1, this.mt)); if (this.mt >= 1 && !m.hold) this.move = null; }
      else if (r < .5) { this.pose(P, 'idle', this.t * .8, 1); this.mix(P, this.pose(this.B, 'walk', this.phase * D.clips.walk.len, 1), r * 2); }
      else { this.pose(P, 'walk', this.phase * D.clips.walk.len, 1); this.mix(P, this.pose(this.B, 'run', this.phase * D.clips.run.len, 1), r * 2 - 1); }
      if (key === 'loco' && r > .02) { const I = this.pose(this.B, 'idle', this.t * .8, 1); for (const [i, k] of this.carry) { const o = i * 4, g = k * Math.min(1, r * 1.5); let d = 0; for (let e = 0; e < 4; e++) d += P.q[o + e] * I.q[o + e]; for (let e = 0; e < 4; e++) P.q[o + e] += (I.q[o + e] * Math.sign(d || 1) - P.q[o + e]) * g; } } // the sword arm trails instead of pumping
      if (key !== this.key) { this.F.q.set(this.P.q); this.F.h.set(this.P.h); if (key === 'loco' && this.out) ft = this.out; this.out = 0; this.key = key; this.fade = 0; this.fadeT = ft; } this.fade = Math.min(1, this.fade + dt / this.fadeT); const k = this.fade * this.fade * (3 - 2 * this.fade);
      this.P.q.set(this.F.q); this.P.h.set(this.F.h); this.mix(this.P, P, k); this.apply(this.P);
    }
    this.gesture(dt); this.hit.value = Math.max(0, this.hit.value - dt * 5); this.ribbon.update(dt);
    this.root.updateMatrixWorld(true); this.skel.update(); const h = this.bones[0]; this.lamp.set(.155, -.12, .15).applyMatrix4(h.matrixWorld); this.cloak.update(dt, ground);
  }
}

// The cut hanging in the air: a band between two points on the blade, thinning toward the tip as it fades.
const RB = 64, LIFE = .15, EYE = new THREE.Vector3(Math.SQRT1_2 * Math.cos(.76), Math.sin(.76), Math.SQRT1_2 * Math.cos(.76));
export class Ribbon {
  constructor(scene) {
    this.s = []; this.n = 0; const g = this.g = new THREE.BufferGeometry(), ix = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(RB * 6), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aV', new THREE.BufferAttribute(new Float32Array(RB * 6), 3).setUsage(THREE.DynamicDrawUsage)); for (let i = 0; i < RB - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(ix);
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: 'in vec3 aV;out vec3 v;void main(){v=aV;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec3 v;
      float h(vec2 a){a=fract(a*vec2(123.34,456.21));a+=dot(a,a+45.32);return fract(a.x*a.y);}float n2(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      // v: age, place along the blade, place along the arc. A brushed crescent, fattest where it lands.
      void main(){float a=clamp(v.x,0.,1.),e=v.y,q=v.z;float w=pow(max(sin(3.1416*clamp(q*.92+.06,0.,1.)),0.),.75)*(1.-.72*a*a);float in0=1.-.74*w;float t=(e-in0)/max(1.-in0,.02);
      float br=n2(vec2(e*30.,q*4.+2.))*.6+n2(vec2(e*88.,q*9.))*.4;float dry=smoothstep(.0,.5,t+(br-.62)*(.55+a*1.1));float edge=smoothstep(.80,.96,t+(br-.5)*.12)*smoothstep(1.,.97,e);
      float k=(dry*(.20+.72*br*t)+edge*.62)*step(0.,t)*smoothstep(0.,.10,q)*pow(1.-a,1.1);if(k<.006)discard;vec3 c=mix(vec3(1.,.95,.84),vec3(.96,.44,.14),smoothstep(.0,.75,a*1.2+(1.-t)*.5));oC=vec4(c*k,k*.7);oG=vec4(0.);}` })); this.m.frustumCulled = false; this.m.renderOrder = 10; this.m.visible = false; scene.add(this.m); this.a = new THREE.Vector3(); this.b = new THREE.Vector3();
  }
  start() { this.s.length = 0; this.side = 0; }
  // tip of the blade, and an inner edge laid flat to the camera so the band never turns edge-on: along the blade, leaning in toward his chest
  add(M, u, chest) { const a = this.a.set(0, -.30, 0).applyMatrix4(M), b = this.b.set(0, -1.74, 0).applyMatrix4(M), e = this.e || (this.e = new THREE.Vector3()); a.sub(b); const seen = Math.sqrt(Math.max(0, a.lengthSq() - a.dot(EYE) ** 2)); e.copy(chest).sub(b); a.addScaledVector(e, .5); a.addScaledVector(EYE, -a.dot(EYE)); const len = Math.max(.66, Math.min(1.25, seen * .84));
    // and set square to the way the tip is moving, so a cut coming straight at the camera still opens into a crescent
    const l = this.s[this.s.length - 1]; if (l) { e.set(b.x - l[3], b.y - l[4], b.z - l[5]); e.addScaledVector(EYE, -e.dot(EYE)); if (e.lengthSq() > 1e-7) { e.normalize(); a.addScaledVector(e, -a.dot(e) * .85); const n = (this.n || (this.n = new THREE.Vector3())).crossVectors(EYE, e), k = a.dot(n); if (!this.side || Math.abs(k) > .3) this.side = Math.sign(k) || 1; a.addScaledVector(n, this.side * .45); } } a.setLength(len).add(b); this.s.push([a.x, a.y, a.z, b.x, b.y, b.z, 0, u]); if (this.s.length > RB) this.s.shift(); }
  update(dt) { const S = this.s; for (const q of S) q[6] += dt / LIFE; while (S.length && S[0][6] > 1) S.shift(); this.m.visible = S.length > 1; if (!this.m.visible) return; const P = this.g.attributes.position, V = this.g.attributes.aV; S.forEach((q, i) => { P.setXYZ(i * 2, q[0], q[1], q[2]); P.setXYZ(i * 2 + 1, q[3], q[4], q[5]); V.setXYZ(i * 2, q[6], 0, q[7]); V.setXYZ(i * 2 + 1, q[6], 1, q[7]); }); P.needsUpdate = V.needsUpdate = true; this.g.setDrawRange(0, (S.length - 1) * 6); }
}

// Cloth: a coarse sheet hung from the shoulders; the sculpted cloak rides on it.
class Cloak {
  constructor(h) {
    const { C, R, rest } = D.cloth; this.h = h; this.C = C; this.R = R; this.r = rest; const n = C * R * 3; this.p = new Float32Array(n); this.q = new Float32Array(n); this.g = new Float32Array(n); this.data = new Float32Array(C * R * 3 * 4); this.tex = new THREE.DataTexture(this.data, C, R * 3, THREE.RGBAFormat, THREE.FloatType); this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter; this.n = 0;
    this.sp = h.b('Spine2'); this.hp = h.b('Hips'); const inv = b => h.skel.boneInverses[h.bones.indexOf(b)]; this.si = inv(this.sp); this.hi = inv(this.hp); this.M = new THREE.Matrix4(); this.N = new THREE.Matrix4(); this.v = new THREE.Vector3(); this.w = new THREE.Vector3();
    const d = (a, b) => Math.hypot(rest[a] - rest[b], rest[a + 1] - rest[b + 1], rest[a + 2] - rest[b + 2]) * SIZE; this.S = []; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const o = (r * C + c) * 3; if (r) this.S.push([o - C * 3, o, d(o - C * 3, o)]); if (c && r) this.S.push([o - 3, o, d(o - 3, o)]); if (r > 1) this.S.push([o - C * 6, o, d(o - C * 6, o), .25]); if (c > 1 && r) this.S.push([o - 6, o, d(o - 6, o), .2]); }
  }
  update(dt, ground) {
    const { C, R, p, q, g, r: S0, v, w } = this, n = p.length; dt = Math.min(dt, .033); this.M.multiplyMatrices(this.sp.matrixWorld, this.si); this.N.multiplyMatrices(this.hp.matrixWorld, this.hi);
    // where the sheet would hang if it were stiff: shoulders above, drifting to the hips below
    for (let r = 0; r < R; r++) { const k = Math.min(1, r / 6) * .5; for (let c = 0; c < C; c++) { const o = (r * C + c) * 3; v.set(S0[o], S0[o + 1], S0[o + 2]); w.copy(v).applyMatrix4(this.N); v.applyMatrix4(this.M).lerp(w, k); g[o] = v.x; g[o + 1] = v.y; g[o + 2] = v.z; } }
    if (!this.n || Math.hypot(p[0] - g[0], p[1] - g[1], p[2] - g[2]) > 1.6) { p.set(g); q.set(g); this.n = 1; } if (dt <= 0) dt = 1e-4;
    const t = this.h.t, wind = Math.sin(t * 1.3) * .8 + 1.1, gr = -10 * dt * dt; for (let r = 1; r < R; r++) for (let c = 0; c < C; c++) { const o = (r * C + c) * 3, e = wind * dt * dt * (1 + Math.sin(t * 3.7 + c * .8 + r * .5) * .9) * r / R; for (let a = 0; a < 3; a++) { const x = p[o + a], vel = (x - q[o + a]) * .94; q[o + a] = x; p[o + a] = x + vel + (a === 1 ? gr : a ? e * .4 : e); } const k = 1 - Math.exp(-dt * (16 * (1 - r / R) ** 2 + 1.1)); for (let a = 0; a < 3; a++) p[o + a] += (g[o + a] - p[o + a]) * k; }
    const A = v.setFromMatrixPosition(this.hp.matrixWorld), B = w.setFromMatrixPosition(this.sp.matrixWorld), ax = B.x - A.x, ay = B.y - A.y, az = B.z - A.z, al = ax * ax + ay * ay + az * az || 1, legs = this.L || (this.L = ['LeftLeg', 'RightLeg'].map(b => this.h.b(b))), limb = this.limb || (this.limb = ['LeftLeg', 'LeftFoot', 'LeftToe_End', 'RightLeg', 'RightFoot', 'RightToe_End'].map(b => [this.h.b(b), new THREE.Vector3()])), lv = this.lv || (this.lv = [new THREE.Vector3(), new THREE.Vector3()]); legs.forEach((b, i) => lv[i].setFromMatrixPosition(b.matrixWorld)); const up = B.y > A.y + .15, ry = this.h.root.rotation.y, fs = Math.sin(ry), fc = Math.cos(ry); for (const [b, v] of limb) v.setFromMatrixPosition(b.matrixWorld);
    // whatever a leg does behind him, the cloth goes over it: each shin and boot holds the sheet off its back, tenting it to either side
    const hold = this.hold || (this.hold = new Float32Array(C * R).fill(-9)); for (let i = 0; i < hold.length; i++) hold[i] = Math.max(-9, hold[i] - dt * (hold[i] < -.3 ? 99 : .95)); if (!up) hold.fill(-9); // once lifted it sinks slowly, so it streams instead of pumping
    const over = () => { if (!up) return; for (let r = 4; r < R; r++) for (let c = 1; c < C - 1; c++) { const o = (r * C + c) * 3, px = p[o] - A.x, pz = p[o + 2] - A.z, x = px * fc - pz * fs, y = p[o + 1], b = -(px * fs + pz * fc); let need = b; for (const [i, j, rad] of [[0, 1, .19], [1, 2, .20], [3, 4, .19], [4, 5, .20]]) { const P = limb[i][1], Q = limb[j][1], x0 = (P.x - A.x) * fc - (P.z - A.z) * fs, b0 = -((P.x - A.x) * fs + (P.z - A.z) * fc), x1 = (Q.x - A.x) * fc - (Q.z - A.z) * fs, b1 = -((Q.x - A.x) * fs + (Q.z - A.z) * fc); for (let k = 0; k <= 4; k++) { const t = k / 4, dx = x - x0 - (x1 - x0) * t, dy = y - P.y - (Q.y - P.y) * t, d = (dx * dx) / .1 + (dy * dy) / (dy > 0 ? .22 : .12); if (d < 1) { const bb = b0 + (b1 - b0) * t; if (bb > -.12) need = Math.max(need, -.12 + (bb + rad + .12) * (1 - d * d)); } } } const hi = r * C + c; if (need > b) hold[hi] = Math.max(hold[hi], need); need = Math.max(need, Math.min(hold[hi], b + .5)); const m = need - b; if (m > 0) { p[o] -= fs * m; p[o + 2] -= fc * m; q[o] -= fs * m * .8; q[o + 2] -= fc * m * .8; } } };
    for (let it = 0; it < 7; it++) { for (let i = 0; i < C * 3; i++) p[i] = g[i];
      for (const [a, b, l, s] of this.S) { const dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2], d = Math.hypot(dx, dy, dz) || 1e-4, k = (d - l) / d * (s || 1), wa = a < C * 3 ? 0 : b < C * 3 ? 1 : .5, wb = b < C * 3 ? 0 : 1 - wa; p[a] += dx * k * wa; p[a + 1] += dy * k * wa; p[a + 2] += dz * k * wa; p[b] -= dx * k * wb; p[b + 1] -= dy * k * wb; p[b + 2] -= dz * k * wb; }
      for (let o = C * 3; o < n; o += 3) { let k = ((p[o] - A.x) * ax + (p[o + 1] - A.y) * ay + (p[o + 2] - A.z) * az) / al; const ball = (x, y, z, rad) => { const dx = p[o] - x, dy = p[o + 1] - y, dz = p[o + 2] - z, d = Math.hypot(dx, dy, dz) || 1e-4; if (d < rad) { const e = rad / d; p[o] = x + dx * e; p[o + 1] = y + dy * e; p[o + 2] = z + dz * e; } }; const kk = Math.max(0, Math.min(1, k)); ball(A.x + ax * kk, A.y + ay * kk, A.z + az * kk, .20); if (k < .1) for (const L of lv) { const lx = L.x - A.x, ly = L.y - A.y, lz = L.z - A.z, e = Math.max(0, Math.min(1.15, ((p[o] - A.x) * lx + (p[o + 1] - A.y) * ly + (p[o + 2] - A.z) * lz) / (lx * lx + ly * ly + lz * lz || 1))); ball(A.x + lx * e, A.y + ly * e, A.z + lz * e, .17); } if (p[o + 1] < ground + .05) { p[o + 1] = ground + .05; q[o] += (p[o] - q[o]) * .4; q[o + 2] += (p[o + 2] - q[o + 2]) * .4; } } if (it > 2) over(); }
    const T = this.data, W = C * R * 4; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const i = r * C + c, o = i * 3, a = (r * C + Math.max(0, c - 1)) * 3, b = (r * C + Math.min(C - 1, c + 1)) * 3, e = (Math.max(0, r - 1) * C + c) * 3, f = (Math.min(R - 1, r + 1) * C + c) * 3; let tx = p[b] - p[a], ty = p[b + 1] - p[a + 1], tz = p[b + 2] - p[a + 2], l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l; const dx = p[f] - p[e], dy = p[f + 1] - p[e + 1], dz = p[f + 2] - p[e + 2]; let nx = dy * tz - dz * ty, ny = dz * tx - dx * tz, nz = dx * ty - dy * tx; l = Math.hypot(nx, ny, nz) || 1; T[i * 4] = p[o]; T[i * 4 + 1] = p[o + 1]; T[i * 4 + 2] = p[o + 2]; T[W + i * 4] = tx; T[W + i * 4 + 1] = ty; T[W + i * 4 + 2] = tz; T[W * 2 + i * 4] = nx / l; T[W * 2 + i * 4 + 1] = ny / l; T[W * 2 + i * 4 + 2] = nz / l; } this.tex.needsUpdate = true;
  }
}
