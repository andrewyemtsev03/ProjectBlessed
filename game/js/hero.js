// hero.js: a hero with no body, only power (spirit.js) and what is worn over it: hat, coat, belt, gloves and boots, each on or off, blended between
// recorded moves. The coat's skirt is simulated as cloth (coat.js); the pieces are made by tools/models/hero-outfit/.
import * as THREE from 'three';
import { study } from './items/designs.js';
import { bloodStyle } from './items/bloodletter.js';
import { twoHandPose } from './items/eventide.js';
import { fencePose } from './items/irisPose.js';
import { brace } from './items/railPose.js';
import { forge, loadBlades } from './items/forge.js';
import { weaponMetal } from './items/metal.js';
import { U, DEEP } from './style.js';
import { SHEET } from './world.js';
import { Skirt } from './coat.js';
import { Spirit, TINTS } from './spirit.js';
import { Silk } from './silk.js';
import { PIECES } from './items/worn.js';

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
const shapes = G => { const geo = {};
  for (const [k, g] of Object.entries(G)) { const b = new THREE.BufferGeometry(), at = (n, T, s, z) => b.setAttribute(n, new THREE.BufferAttribute(new T(bytes(s)), z, T !== Float32Array)); at('position', Int16Array, g.p, 4); at('normal', Int8Array, g.nm, 4); at('uv', Uint16Array, g.uv, 2); if (g.j) { b.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(bytes(g.j)), 4)); at('skinWeight', Uint8Array, g.w, 4); } if (g.r) at('aR', Uint8Array, g.r, 4); if (g.q) { at('aQ', Int16Array, g.q, 4); at('aT', Int8Array, g.tg, 4); } if (g.cu) { at('aCu', Float32Array, g.cu, 2); at('aCo', Int16Array, g.co, 4); at('aCn', Int8Array, g.cn, 4); } b.setIndex(new THREE.BufferAttribute(g.n < 65536 ? new Uint16Array(bytes(g.i)) : new Uint32Array(bytes(g.i)), 1)); geo[k] = b; }
  return geo; };
export async function loadHero(base = 'hero/') {
  const names = ['coat', 'lining', 'belt', 'hat', 'gloveL', 'gloveR', 'boot', 'sword'].flatMap(n => [n + '_c', n + '_n']); const [, j, fit, soul, silk, ...t] = await Promise.all([loadBlades(base), fetch(base + 'hero.json').then(r => r.json()), fetch(base + 'outfit.json').then(r => r.json()), fetch(base + 'spirit.json').then(r => r.json()), fetch(base + 'silk.json').then(r => r.json()), ...names.map(n => pic(base + n + '.webp', 4))]);
  const tex = Object.fromEntries(names.map((n, i) => [n, t[i]])), geo = {};
  Object.assign(geo, shapes({ ...j.G, ...fit.G, ...soul.G, ...silk.G }));
  const clips = {}, nb = j.bones.length, hip = j.bones[0].w; for (const [k, c] of Object.entries(j.clips)) { const q = new Int16Array(bytes(c.q)), h = new Float32Array(bytes(c.h)), Q = new Float32Array(q.length); for (let i = 0; i < q.length; i++) Q[i] = q[i] / 32767;
    // the game moves him, so travel is taken out of the clip and only the sway stays
    const s = k === 'roll' ? 0 : k === 'dead' ? 1e9 : 9; if (k === 'roll') for (let f = 0; f < c.f; f++) { h[f * 3] = hip[0]; h[f * 3 + 2] = hip[2]; } else if (k !== 'dead' && k !== 'slash') { const o = h.slice(); for (let f = 0; f < c.f; f++) for (const a of [0, 2]) { let m = 0, w = 0; for (let g = 0; g < c.f; g++) { const e = Math.exp(-(((g - f) / s) ** 2) / 2); m += o[g * 3 + a] * e; w += e; } h[f * 3 + a] = hip[a] + (o[f * 3 + a] - m / w) * .8; } } else { const f0 = k === 'slash' ? 10 : 0, x = h[f0 * 3], z = h[f0 * 3 + 2]; for (let f = 0; f < c.f; f++) { h[f * 3] += hip[0] - x; h[f * 3 + 2] += hip[2] - z; } }
    clips[k] = { f: c.f, len: (c.f - 1) / 30, Q, h }; }
  D = { bones: j.bones, geo, tex, clips, cloth: fit.cloth, nb, base };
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
  #else
  vec4 w=modelMatrix*vec4(p,1.);n=mat3(modelMatrix)*n;
  #endif
  #ifdef CLOTH
  {vec3 T=normalize(cm(1)),N=cm(2);N=normalize(N-T*dot(N,T));vec3 B=cross(N,T);vec3 o=aCo.xyz*.6*SIZE;vec3 q=cm(0)+T*o.x+B*o.y+N*o.z;w.xyz=mix(w.xyz,q,aCo.w);n=mix(normalize(n),T*aCn.x+B*aCn.y+N*aCn.z,aCo.w);}
  #endif
  vW=w.xyz;vN=n;vU=uv*uUV;vec4 v=viewMatrix*w;vV=v.xyz;gl_Position=projectionMatrix*v;
}`;
export const FRAG = `
precision highp float;precision highp sampler2DShadow;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;
in vec3 vW,vN,vV;in vec2 vU;in float vG;uniform sampler2D tC,tN,uLM;uniform sampler2DShadow uSh2;uniform mat4 uShM2;uniform vec4 uLMo,uDL[4];uniform vec3 uDC[4],uMoon,uMoonCol,uAmb,uHero;uniform float uT,uFlash,uHit,uKey,uId,uMet;
void main(){
  vec4 t=texture(tC,vU);vec3 nt=texture(tN,vU).rgb;vec3 G=normalize(vN);if(!gl_FrontFacing)G=-G;vec3 W=vW,V=normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]));
  vec3 a=dFdx(W),b=dFdy(W);vec2 c=dFdx(vU),d=dFdy(vU);vec3 bp=cross(b,G),ap=cross(G,a),T=bp*c.x+ap*d.x,B=bp*c.y+ap*d.y;float k=1./sqrt(max(max(dot(T,T),dot(B,B)),1e-14));vec2 nm=nt.xy*2.-1.;vec3 N=normalize(G+(T*nm.x-B*nm.y)*k*.9);
  float ro=nt.b;vec3 al=t.rgb;
  vec3 s=(uShM2*vec4(W+G*.03,1.)).xyz*.5+.5;float sh=0.;for(int i=0;i<4;i++)sh+=texture(uSh2,vec3(s.xy+vec2(i&1,i>>1)*.0011-.00055,s.z-.0012));sh*=.25;
  float nl=max(dot(N,uMoon),0.)*sh;vec3 cool=uMoonCol*(nl*.62+smoothstep(.05,.45,nl)*.16)*(1.+uFlash*3.);
  float gl=mix(48.,9.,ro);vec3 sp=uMoonCol*pow(max(dot(N,normalize(uMoon+V)),0.),gl)*sh*(1.-ro*.75)*(.6+uMet)*(1.+uFlash*2.);
  vec4 lm=texture(uLM,(W.xz+G.xz*.5-uLMo.xy)*uLMo.zw);vec3 wc=vec3(0.);
  if(lm.r>.003){vec3 q=vec3(lm.g/lm.r,lm.a/lm.r-W.y,lm.b/lm.r);vec3 L=normalize(q);float I=lm.r*smoothstep(7.5,.8,abs(q.y));I=I/(1.+I*.32)*(1.+.06*sin(uT*11.)+.05*sin(uT*17.3));float n=clamp(dot(N,L)*.92+.08,0.,1.);float x=I*n;wc=mix(vec3(1.,.42,.15),vec3(1.,.66,.34),smoothstep(.05,.75,x))*(x*1.25+smoothstep(.1,.6,x)*.3);sp+=vec3(1.,.62,.28)*pow(max(dot(N,normalize(L+V)),0.),gl)*I*(1.-ro*.7)*(.6+uMet);}
  for(int i=0;i<4;i++){if(uDL[i].w<=0.)continue;vec3 q=uDL[i].xyz-W;float e=max(0.,1.-length(q)/uDL[i].w);if(e>0.){e*=e;vec3 L=normalize(q);wc+=uDC[i]*e*(max(dot(N,L),0.)*1.3+.06);}}
  // a figure must read at a glance: a soft key over the viewer's shoulder, and the lantern at the hero's belt for whoever comes near him
  {float ky=max(dot(N,normalize(V+vec3(-.35,.75,.15))),0.);wc+=vec3(.92,.97,1.)*uKey*(.10+.62*ky*ky);vec3 q=uHero-W;float e=max(0.,1.-length(q*vec3(1.,.5,1.))/6.5);wc+=vec3(1.,.74,.44)*uKey*e*e*(.22+.55*max(dot(N,normalize(q+vec3(0.,.4,0.))),0.));}
  vec3 amb=uAmb*(.62+.38*N.y);vec3 col=al*(amb*1.25+cool+wc)*1.35;
  float rim=pow(1.-max(dot(N,V),0.),3.)*smoothstep(-.2,.7,N.y);sp+=vec3(.20,.26,.27)*rim*(.5+uMet)*(1.+uKey);
  // brushwork: deep blacks, light laid on in steps
  {float l=dot(col+sp*.6,vec3(.3,.55,.15)),h=dot(al,vec3(.33));float st=(floor(l*8.+(h-.3)*1.2+.35))/8.;col*=mix(1.,st/max(l,.02),.42);col*=mix(.42,1.,smoothstep(.012,.085,l));sp*=smoothstep(.05,.25,dot(sp,vec3(.4)));}
  col+=min(sp,vec3(.5));
  float glass=vG*smoothstep(.55,.8,al.r)*smoothstep(.22,.42,al.r-al.b);col=mix(col,al*vec3(1.75,1.5,1.2)*(1.+.08*sin(uT*9.)+.06*sin(uT*23.)),glass);
  col=mix(col,vec3(.95,.5,.35),uHit*.55);oC=vec4(col,1.);oG=vec4(normalize(mat3(viewMatrix)*mix(G,N,.25)).xy*.5+.5,-vV.z*.01,uId);
}`;
// a garment comes out of the light that he is, and goes back into it: uForm 0 to 1
const WEAR = FRAG.replace('void main(){', `uniform float uForm;float wh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float wn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(wh(i),wh(i+vec3(1,0,0)),f.x),mix(wh(i+vec3(0,1,0)),wh(i+vec3(1,1,0)),f.x),f.y),mix(mix(wh(i+vec3(0,0,1)),wh(i+vec3(1,0,1)),f.x),mix(wh(i+vec3(0,1,1)),wh(i+1.),f.x),f.y),f.z);}
  void main(){float glow=0.;if(uForm<1.){float q=wn(vec3(vU*9.,1.))*.6+wn(vec3(vU*31.,4.))*.4,e=uForm*1.25-q;if(e<0.)discard;glow=smoothstep(.22,.0,e);}`).replace('oC=vec4(col,1.);', 'col=mix(col,vec3(.62,.90,1.05)*1.5,glow);oC=vec4(col,1.);');
const skinMat = (tex, id, o = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: VERT, fragmentShader: o.form ? WEAR : FRAG, defines: { SIZE: SIZE.toFixed(3), CR: D.cloth.R, ...(o.cloth ? { CLOTH: 1 } : {}) }, uniforms: { ...U, uHit: o.hit, tC: { value: D.tex[tex + '_c'] }, tN: { value: D.tex[tex + '_n'] }, uId: { value: id }, uMet: { value: o.met || 0 }, uUV: { value: o.uv || 1 }, uForm: o.form || { value: 1 }, uCl: { value: o.cloth || null } } });
export const depthOf = m => { const d = m.clone(); d.uniforms = m.uniforms; d.fragmentShader = 'precision highp float;out vec4 o;void main(){o=vec4(1.);}'; d.polygonOffset = true; d.polygonOffsetFactor = 1.5; d.polygonOffsetUnits = 3; return d; };

// a second copy of a figure that shows only where the picture hides it: comic hatching over roof and wall
export function veil(scene, parts, skel, col, tall = 1) {
  const u = { m: { value: null }, m2: { value: null }, uO: { value: new THREE.Vector4() }, uF: { value: new THREE.Matrix4() }, uAt: { value: new THREE.Vector3() }, uCol: { value: new THREE.Vector3(...col) }, on: [] }; for (const p of [...parts]) { const a = p.userData.a, c = a.clone(); c.uniforms = { ...a.uniforms, m: u.m, m2: u.m2, uO: u.uO, uF: u.uF, uAt: u.uAt, uCol: u.uCol }; c.vertexShader = a.vertexShader.replace('void main()', `uniform sampler2D m,m2;uniform vec4 uO;uniform mat4 uF;uniform vec3 uAt;flat out float vH;
      float hid(vec3 p){vec4 c=uF*vec4(p,1.);vec2 q=vec2((c.x*.5+.5)*${SHEET.PW}.,(.5-c.y*.5)*${SHEET.PH}.),u=q-uO.xy*1024.;bool A=u.y>=0.&&u.y<1024.;if(!A)u=q-uO.zw*1024.;ivec2 k=ivec2(int(u.x)+16,1039-int(u.y));vec3 a=floor((A?texelFetch(m,k,0):texelFetch(m2,k,0)).rgb*255.+.5);float h=(a.r*256.+a.g)/64.-${DEEP.v.toFixed(1)};return a.b>50.&&(h-p.y)>.25?1.:0.;}
      void body();void main(){body();vH=hid(uAt+vec3(0.,${(1.95 * tall).toFixed(2)},0.))*.4+hid(uAt+vec3(0.,${(1.3 * tall).toFixed(2)},0.))*.4+hid(uAt+vec3(0.,.7,0.))*.2;}
      void body()`); c.fragmentShader = `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;flat in float vH;uniform vec3 uCol;void main(){float k=smoothstep(.2,.4,vH);if(k<=0.)discard;float l=step(.5,fract((gl_FragCoord.x+gl_FragCoord.y)*.14));oC=vec4(uCol*mix(.2,1.,l)*k,1.);oG=vec4(0.);}`; c.depthFunc = THREE.GreaterDepth; c.depthWrite = false; c.transparent = true; c.blending = THREE.CustomBlending; c.blendEquation = THREE.MaxEquation; c.blendSrc = c.blendDst = THREE.OneFactor;
    let q; if (p.isSkinnedMesh) { q = new THREE.SkinnedMesh(p.geometry, c); q.bindMode = 'detached'; q.bind(skel, new THREE.Matrix4()); scene.add(q); } else { q = new THREE.Mesh(p.geometry, c); q.position.copy(p.position); q.quaternion.copy(p.quaternion); q.scale.copy(p.scale); q.matrixAutoUpdate = p.matrixAutoUpdate; if (!p.matrixAutoUpdate) q.matrix = p.matrix; p.parent.add(q); } q.frustumCulled = false; q.renderOrder = -5; u.on.push(q); }
  return u;
}

export class Hero {
  constructor(scene) {
    const nb = D.nb; this.hit = { value: 0 }; this.root = new THREE.Group(); this.root.scale.setScalar(SIZE); scene.add(this.root); this.scene = scene; this.t = 0; this.run = 0; this.phase = 0; this.tumble = 0; this.move = null; this.mt = 0; this.key = ''; this.fade = 1; this.fadeT = .1;
    this.bones = D.bones.map(b => { const o = new THREE.Bone(); o.name = b.n; o.position.fromArray(b.t); o.quaternion.fromArray(b.q); return o; }); D.bones.forEach((b, i) => (b.p < 0 ? this.root : this.bones[b.p]).add(this.bones[i]));
    const sc = this.root.scale.x; this.root.scale.setScalar(1); this.root.updateMatrixWorld(true); const inv = this.bones.map(b => b.matrixWorld.clone().invert()); this.root.scale.setScalar(sc); this.skel = new THREE.Skeleton(this.bones, inv); this.b = n => this.bones[D.bones.findIndex(b => b.n === n)];
    this.P = { q: new Float32Array(nb * 4), h: new Float32Array(3) }; this.F = { q: new Float32Array(nb * 4), h: new Float32Array(3) }; this.A = { q: new Float32Array(nb * 4), h: new Float32Array(3) }; this.B = { q: new Float32Array(nb * 4), h: new Float32Array(3) };
    this.cloak = new Skirt(this, D.cloth, SIZE); this.parts = []; const add = (geo, mat, parent, skinned) => { const m = skinned ? new THREE.SkinnedMesh(D.geo[geo], mat) : new THREE.Mesh(D.geo[geo], mat); if (skinned) { m.bindMode = 'detached'; m.bind(this.skel, new THREE.Matrix4()); } m.frustumCulled = false; m.layers.enable(2); m.userData = { a: mat, b: depthOf(mat) }; parent.add(m); this.parts.push(m); return m; };
    const hit = this.hit, cloth = this.cloak.tex; this.forms = Object.fromEntries(PIECES.map(k => [k, { value: 0 }])); this.model = 'silk'; this.wants = Object.fromEntries(PIECES.map(k => [k, false])); this.form = {}; const { hat: fHat, coat: fCoat, belt: fBelt, gloves: fGlove, boots: fBoot } = this.forms; add('coat', skinMat('coat', .30, { hit, cloth, form: fCoat }), scene, 1); add('lining', skinMat('lining', .62, { hit, cloth, uv: 8, form: fCoat }), scene, 1); add('belt', skinMat('belt', .45, { hit, cloth, met: .2, form: fBelt }), scene, 1);
    const boot = skinMat('boot', .38, { hit, form: fBoot }); add('bootL', boot, scene, 1); add('bootR', boot, scene, 1); this.open = add('gloveL', skinMat('gloveL', .52, { hit, form: fGlove }), scene, 1);
    // the hat rides a little loose over where a head would be; the gripping gloves go wherever the weapon goes
    const loose = b => { const g = new THREE.Group(); this.b(b).add(g); return g; }, grip = skinMat('gloveR', .52, { hit, form: fGlove }); this.hat = loose('Head'); this.hatV = [0, 0, 0, 0, 0, 0]; add('hat', skinMat('hat', .75, { hit, form: fHat }), this.hat, 0); this.fist = loose('RightHand'); add('gloveR', grip, this.fist, 0); this.fist2 = loose('LeftHand'); this.shut = add('fistL', grip, this.fist2, 0);
    // sword: grip in the palm, blade out past the thumb
    const hand = this.b('RightHand'), tip = this.b('RightHandMiddle4'); this.root.updateMatrixWorld(true); const hq = hand.getWorldQuaternion(new THREE.Quaternion()), hp = hand.getWorldPosition(new THREE.Vector3()), tp = tip.getWorldPosition(new THREE.Vector3()), fing = tp.clone().sub(hp).normalize(), blade = new THREE.Vector3(0, .1, 1).addScaledVector(fing, .35); blade.normalize(); const flat = new THREE.Vector3().crossVectors(fing, blade).normalize(), wide = new THREE.Vector3().crossVectors(blade, flat).normalize();
    // the model's blade points down -Y, its edge along X
    const m4 = new THREE.Matrix4().makeBasis(wide, blade.clone().negate(), new THREE.Vector3().crossVectors(wide, blade.clone().negate())), q = new THREE.Quaternion().setFromRotationMatrix(m4); this.sword = new THREE.Group(); this.sword.quaternion.copy(hq.clone().invert().multiply(q)); this.sword.position.copy(tip.position).multiplyScalar(.95); this.sword.scale.setScalar(.70); hand.add(this.sword); const sw = add('sword', skinMat('sword', .85, { met: 1, hit: this.hit }), this.sword, 0); sw.position.y = -1.67;
    // where a roof or wall hides him he is still drawn, as gold hatching over the paint
    this.spirit = new Spirit(this, scene, D.geo.spirit); this.silk = new Silk(this, scene, D.geo.silk, { FRAG, depthOf, SIZE }); this.veil = veil(scene, [...this.parts, this.spirit.body, ...this.silk.meshes], this.skel, [1, .72, .34]); this.pieces = { coat: [0, 1], belt: [2], boots: [3, 4], hat: [6], gloves: [5, 7, 8] }; /* places in parts */
    this.blade = sw; this.originalBlade = sw.geometry; this.original = sw.userData.a; this.outline = this.veil.on[this.parts.indexOf(sw)]; this.openV = this.veil.on[this.parts.indexOf(this.open)]; this.shutV = this.veil.on[this.parts.indexOf(this.shut)]; this.handQ = this.sword.quaternion.clone();
    this.ribbon = new Ribbon(scene); this.carry = [['RightArm', .68], ['RightForeArm', .75], ['RightHand', .8]].map(([n, k]) => [D.bones.findIndex(b => b.n === n), k]); this.lamp = new THREE.Vector3(); this.pose(this.P, 'idle', 0, 1); this.apply(this.P);
  }
  equip(id, weapon) {
    this.gun = weapon.shot; this.combo = weapon.combo; this.comboMove = this.twoHandPose = this.irisPose = null;
    this.socket ||= this.sword.position.clone();
    this.sword.position.copy(this.socket);
    this.grip ||= this.sword.quaternion.clone();
    this.sword.quaternion.copy(this.grip);
    const old = id === 'penitent', m = this.blade;
    m.geometry = this.outline.geometry = old ? D.geo.sword : id==='dusk' ? study(id) : forge(id);
    m.position.set(this.gun ? -.18 : 0, old ? -1.67 : this.gun ? .10 : 0, 0);
    this.outline.matrix.makeTranslation(m.position);
    this.outline.matrixWorldNeedsUpdate = true;
    m.material = m.userData.a = old ? this.original :
      (this.weaponMetal ||= weaponMetal(false, this.hit))(m.geometry);
    if (!old) m.material.uniforms.finish.value = this.gun ? 2 : weapon.origin === 'ink' ? 1 : 0;
    this.ribbon.m.material.uniforms.uTrail.value.set(...weapon.trail);
  }
  // Bring the right elbow up, then align the grip and barrel to the firing direction.
  aimGun() {
    if (this.gun.pierce && !this.chOn) return brace(this);
    this.sword.position.copy(this.socket);
    const a = this.chA ?? this.root.rotation.y, kick = this.fireTime >= 0 ? Math.sin(Math.PI*this.fireTime/.16) : 0;
    const [turn,parent,world] = this.q5, [from,to,axis] = this.v5;
    const up = this.fireTime >= 0 ? kick*.11 : -.17;
    for (const [name,child,pitch,yaw] of [['RightArm','RightForeArm',-.65-kick*.15,a-.36],['RightForeArm','RightHand',.44+kick*.15,a+.36]]) {
      const b = this.b(name); b.updateWorldMatrix(true,true);
      from.setFromMatrixPosition(b.matrixWorld);
      to.setFromMatrixPosition(this.b(child).matrixWorld).sub(from).normalize();
      axis.set(Math.sin(yaw)*Math.cos(pitch), Math.sin(pitch), Math.cos(yaw)*Math.cos(pitch));
      turn.setFromUnitVectors(to,axis); b.parent.getWorldQuaternion(parent);
      b.quaternion.premultiply(world.copy(parent).invert().multiply(turn).multiply(parent));
    }
    to.set(-Math.sin(a)*Math.cos(up),-Math.sin(up),-Math.cos(a)*Math.cos(up));
    axis.set(Math.cos(a),0,-Math.sin(a)); from.crossVectors(to,axis);
    const basis = this.gunBasis ||= new THREE.Matrix4();
    world.setFromRotationMatrix(basis.makeBasis(from,to,axis));
    this.sword.parent.getWorldQuaternion(parent);
    this.sword.quaternion.copy(parent.invert().multiply(world));
  }
  // which figure he is (models.js). The Penitent is fetched the first time he is chosen
  async become(id) {
    this.asked = id; if (id === 'penitent' && !this.old) { const base = D.base, names = ['body_c', 'body_n', 'sleeve_c', 'sleeve_n']; this.oldLoad ||= Promise.all([fetch(base + 'penitent.json').then(r => r.json()), import('./penitent.js'), ...names.map(n => pic(base + n + '.webp', 4))]); const [j, { Penitent }, ...t] = await this.oldLoad;
      if (!this.old) { names.forEach((n, i) => { D.tex[n] = t[i]; }); const p = new Penitent(this, this.scene, { skinMat, depthOf, geo: shapes(j.G), cloth: j.cloth, SIZE, U }), v = veil(this.scene, p.parts, this.skel, [1, .72, .34]); for (const q of v.on) for (const k of ['m', 'm2', 'uO', 'uF', 'uAt']) q.material.uniforms[k] = this.veil[k]; p.veils = v.on; this.old = p; } if (this.asked !== id) return; }
    this.model = this.spirit.look = id; const on = id === 'penitent'; (this.socket ||= this.sword.position.clone()).copy(this.b('RightHandMiddle4').position).multiplyScalar(on ? .62 : .95); this.sword.position.copy(this.socket); this.old?.show(on); this.cover(0);
  }
  // put a piece on, or take it off. now: without the show
  dress(k, on, now) { if (this.wants[k] === on && !now) return; this.wants[k] = on; if (now) this.forms[k].value = on ? 1 : 0; else { const L = [], v = new THREE.Vector3(); for (const [a, b] of { hat: [['Head', 'HeadTop_End']], coat: [['Hips', 'Neck'], ['LeftArm', 'LeftHand'], ['RightArm', 'RightHand'], ['LeftUpLeg', 'LeftLeg'], ['RightUpLeg', 'RightLeg']], belt: [['Hips', 'Spine']], gloves: [['LeftHand', 'LeftHandMiddle4'], ['RightHand', 'RightHandMiddle4']], boots: [['LeftLeg', 'LeftFoot'], ['RightLeg', 'RightFoot']] }[k]) for (let i = 0; i < 7; i++) { v.setFromMatrixPosition(this.b(a).matrixWorld).lerp(this.lamp2 = (this.lamp2 || new THREE.Vector3()).setFromMatrixPosition(this.b(b).matrixWorld), i / 6); L.push([v.x + (Math.random() - .5) * .3, v.y + (Math.random() - .5) * .15, v.z + (Math.random() - .5) * .3]); } this.spirit.burst(L); } }
  // who shows: every garment as far as it has formed, and the light wherever there is none
  cover(dt) { for (const k of PIECES) { const f = this.forms[k]; f.value = Math.max(0, Math.min(1, f.value + (this.wants[k] ? 1 : -1) * dt / .55)); this.form[k] = f.value; const on = f.value > 0 && this.model !== 'penitent'; for (const i of this.pieces[k]) { const m = this.parts[i], v = this.veil.on[i], hand = m === this.open ? !this.two : m === this.shut ? this.two : true; m.visible = v.visible = on && hand; } } this.spirit.update(dt, this.form); const silk = this.spirit.look === 'silk', n = this.parts.length; this.silk.show(silk); this.veil.on[n].visible = this.spirit.body.visible; this.veil.on[n + 1].visible = this.veil.on[n + 2].visible = silk; }
  // gloves close on the weapon, and the hat drags behind every start, stop and turn
  wear(dt) {
    this.fist.position.copy(this.sword.position); this.fist.quaternion.copy(this.gun ? this.handQ : this.sword.quaternion);
    const two = (this.combo === 'blood' || this.combo === 'dusk') && !this.chOn && !(this.cast < .62) && !this.tumble; this.two = two;
    this.root.updateMatrixWorld(true);
    if (two) { const Q = this.w4 || (this.w4 = [new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Vector3(), new THREE.Vector3()]); this.sword.getWorldQuaternion(Q[0]); this.fist2.parent.getWorldQuaternion(Q[1]); this.fist2.quaternion.copy(Q[1].invert().multiply(Q[0])); this.b('LeftHand').getWorldPosition(Q[2]); this.sword.getWorldPosition(Q[3]); const v = this.w5 || (this.w5 = new THREE.Vector3()); v.set(0, 1, 0).applyQuaternion(Q[0]); Q[2].copy(Q[3]).addScaledVector(v, Math.max(.16, Q[2].sub(Q[3]).dot(v))); this.fist2.position.copy(this.fist2.parent.worldToLocal(Q[2])); }
    const V = this.hatV, m = this.b('Head').matrixWorld.elements, f = this.root.rotation.y, c = Math.cos(f), s = Math.sin(f); if (this.hatP && dt > 0) { const k = Math.min(dt, .033), vx = (m[12] - this.hatP[0]) / dt, vy = (m[13] - this.hatP[1]) / dt, vz = (m[14] - this.hatP[2]) / dt, lim = (x, a) => Math.max(-a, Math.min(a, x)), want = [lim(-(vx * s + vz * c) * .035, .22), lim((vx * c - vz * s) * .03, .16), lim(-vy * .022, .06) + .012 * Math.sin(this.t * 1.9)]; for (let i = 0; i < 3; i++) { V[i + 3] += ((want[i] - V[i]) * 150 - V[i + 3] * 13) * k; V[i] += V[i + 3] * k; } } (this.hatP ||= [0, 0, 0]).splice(0, 3, m[12], m[13], m[14]);
    this.hat.rotation.set(V[0], 0, V[1] - .07); this.hat.position.set(0, Math.max(-.03, V[2]), -Math.max(0, -V[0]) * .12);
  }
  get mat() { return this.parts[0].material; }
  shadow(on) { for (const m of [...this.parts, ...this.silk.meshes, ...(this.old?.parts || [])]) m.material = on ? m.userData.b : m.userData.a; }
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
  // steps a second. One round of the walk carries him 2.05 m and one of the run 4.25, so this is what keeps his feet from sliding
  beat(r) { const L = r < .5 ? 2.05 : 2.05 + (r - .5) * 2 * 2.2; return Math.max(r < .5 ? .55 * Math.min(1, r * 6) : 0, r * 6.1 / L); }
  // he leans into a start and a turn, and sits back into a stop
  weigh(dt, r) {
    const L = this.lean3 ||= [0, 0, 0, 0], f = this.root.rotation.y, still = this.tumble > 0 || (this.move && this.move !== this.sw && !this.sw); if (dt <= 0) return; const w = this.wasF === undefined ? 0 : Math.atan2(Math.sin(f - this.wasF), Math.cos(f - this.wasF)) / dt; this.wasF = f; const a = this.wasR === undefined ? 0 : (r - this.wasR) / dt; this.wasR = r; const lim = (x, m) => Math.max(-m, Math.min(m, x));
    L[0] += ((still ? 0 : lim(a * .05, .22)) - L[0]) * Math.min(1, dt * 9); L[1] += ((still ? 0 : lim(-w * .045 * r, .30)) - L[1]) * Math.min(1, dt * 8); if (Math.abs(L[0]) + Math.abs(L[1]) < .002) return; const q = this.q6 ||= new THREE.Quaternion(), e = this.e6 ||= new THREE.Euler(); this.bones[0].quaternion.premultiply(q.setFromEuler(e.set(L[0], 0, L[1])));
  }
  update(dt, speed, ground) {
    this.t += dt; this.run += (speed - this.run) * Math.min(1, dt * 11); const r = this.run, P = this.A; this.phase = (this.phase + dt * (this.back || 1) * (this.stride || 1) * this.beat(r) + 1) % 1; let key = 'loco', ft = .13;
    if (this.move && this.move === this.sw) {
      const w = this.sw; if (this.key !== 'swing') { this.F.q.set(this.P.q); this.F.h.set(this.P.h); this.key = 'swing'; }
      const a = this.mt, b = this.mt + dt * (this.rate || 1); this.mt = b; const from = Math.max(a, w.a0), to = Math.min(b, w.a1);
      // the trail is read off the blade itself, several times a frame, so it bends exactly as the sword does
      if (to > from) { const n = Math.max(1, Math.min(14, Math.ceil((to - from) / .002))); for (let i = 1; i <= n; i++) { this.swingPose(from + (to - from) * i / n); this.root.updateMatrixWorld(true); this.ribbon.add(this.sword.matrixWorld, (from + (to - from) * i / n - w.a0) / (w.a1 - w.a0), this.lamp.setFromMatrixPosition(this.b('Spine2').matrixWorld)); } }
      this.swingPose(b); if (b >= w.end) this.stop(w.out);
    } else {
      this.sword.scale.set(.7, .7 * (this.gun ? 1 : this.long || 1), .7);
      if (this.tumble > 0) { key = 'roll'; ft = .05; this.pose(P, 'roll', D.clips.roll.len * (.04 + .92 * this.tumble)); }
      else if (this.move) { const m = this.move; this.mt += dt / m.d; key = 'm' + this.name; ft = .07; this.pose(P, m.clip, m.a + (m.b - m.a) * Math.min(1, this.mt)); if (this.mt >= 1 && !m.hold) this.move = null; }
      else if (r < .5) { this.pose(P, 'idle', this.t * .8, 1); this.mix(P, this.pose(this.B, 'walk', this.phase * D.clips.walk.len, 1), r * 2); }
      else { this.pose(P, 'walk', this.phase * D.clips.walk.len, 1); this.mix(P, this.pose(this.B, 'run', this.phase * D.clips.run.len, 1), r * 2 - 1); }
      if (key === 'loco' && r > .02) { const I = this.pose(this.B, 'idle', this.t * .8, 1); for (const [i, k] of this.carry) { const o = i * 4, g = k * Math.min(1, r * 1.5) * (1 - clamp(r * 2 - 1)); let d = 0; for (let e = 0; e < 4; e++) d += P.q[o + e] * I.q[o + e]; for (let e = 0; e < 4; e++) P.q[o + e] += (I.q[o + e] * Math.sign(d || 1) - P.q[o + e]) * g; } } // the sword arm hangs while he walks. The run has its own way of carrying it (tools/models/hero-run)
      if (key !== this.key) { this.F.q.set(this.P.q); this.F.h.set(this.P.h); if (key === 'loco' && this.out) ft = this.out; this.out = 0; this.key = key; this.fade = 0; this.fadeT = ft; } this.fade = Math.min(1, this.fade + dt / this.fadeT); const k = this.fade * this.fade * (3 - 2 * this.fade);
      this.P.q.set(this.F.q); this.P.h.set(this.F.h); this.mix(this.P, P, k); this.apply(this.P);
    }
    this.weigh(dt, r);
    this.gesture(dt);
    if (this.combo) {
      if (!this.move && !this.tumble && !this.chOn) {
        if(this.combo==='blood') twoHandPose(this,dt,bloodStyle);
        else if(this.combo==='dusk') twoHandPose(this,dt);
        else fencePose(this,dt);
      } else if(this.combo==='dusk'||this.combo==='blood') {
        this.sword.position.copy(this.socket); this.sword.quaternion.copy(this.grip); this.twoHandPose=null;
      }
      else this.sword.quaternion.copy(this.grip);
    }
    if (this.gun && !this.move && !this.tumble) this.aimGun();
    else if (this.gun?.pierce) { this.sword.position.copy(this.socket); this.sword.quaternion.copy(this.grip); }
    this.hit.value = Math.max(0, this.hit.value - dt * 5); this.ribbon.update(dt);
    this.wear(dt); this.cover(dt); this.root.updateMatrixWorld(true); this.skel.update(); this.silk.update(dt, this.form); const h = this.bones[0]; this.lamp.set(.155, -.12, .15).applyMatrix4(h.matrixWorld); this.cloak.update(dt, ground); if (this.model === 'penitent') this.old.cloak.update(dt, ground);
  }
}

// The cut hanging in the air: a band between two points on the blade, thinning toward the tip as it fades.
const RB = 64, LIFE = .15, EYE = new THREE.Vector3(Math.SQRT1_2 * Math.cos(.76), Math.sin(.76), Math.SQRT1_2 * Math.cos(.76));
class Ribbon {
  constructor(scene) {
    this.s = []; this.n = 0; const g = this.g = new THREE.BufferGeometry(), ix = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(RB * 6), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aV', new THREE.BufferAttribute(new Float32Array(RB * 6), 3).setUsage(THREE.DynamicDrawUsage)); for (let i = 0; i < RB - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(ix);
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uTrail: { value: new THREE.Vector3(.96,.44,.14) } }, vertexShader: 'in vec3 aV;out vec3 v;void main(){v=aV;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec3 v;uniform vec3 uTrail;
      float h(vec2 a){a=fract(a*vec2(123.34,456.21));a+=dot(a,a+45.32);return fract(a.x*a.y);}float n2(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      // v: age, place along the blade, place along the arc. A brushed crescent, fattest where it lands.
      void main(){float a=clamp(v.x,0.,1.),e=v.y,q=v.z;float w=pow(max(sin(3.1416*clamp(q*.92+.06,0.,1.)),0.),.75)*(1.-.72*a*a);float in0=1.-.74*w;float t=(e-in0)/max(1.-in0,.02);
      float br=n2(vec2(e*30.,q*4.+2.))*.6+n2(vec2(e*88.,q*9.))*.4;float dry=smoothstep(.0,.5,t+(br-.62)*(.55+a*1.1));float edge=smoothstep(.80,.96,t+(br-.5)*.12)*smoothstep(1.,.97,e);
      float k=(dry*(.20+.72*br*t)+edge*.62)*step(0.,t)*smoothstep(0.,.10,q)*pow(1.-a,1.1);if(k<.006)discard;vec3 c=mix(vec3(1.,.95,.84),uTrail,smoothstep(.0,.75,a*1.2+(1.-t)*.5));oC=vec4(c*k,k*.7);oG=vec4(0.);}` })); this.m.frustumCulled = false; this.m.renderOrder = 10; this.m.visible = false; scene.add(this.m); this.a = new THREE.Vector3(); this.b = new THREE.Vector3();
  }
  start() { this.s.length = 0; this.side = 0; }
  // tip of the blade, and an inner edge laid flat to the camera so the band never turns edge-on: along the blade, leaning in toward his chest
  add(M, u, chest) { const a = this.a.set(0, -.30, 0).applyMatrix4(M), b = this.b.set(0, -1.74, 0).applyMatrix4(M), e = this.e || (this.e = new THREE.Vector3()); a.sub(b); const seen = Math.sqrt(Math.max(0, a.lengthSq() - a.dot(EYE) ** 2)); e.copy(chest).sub(b); a.addScaledVector(e, .5); a.addScaledVector(EYE, -a.dot(EYE)); const len = Math.max(.66, Math.min(1.25, seen * .84));
    // and set square to the way the tip is moving, so a cut coming straight at the camera still opens into a crescent
    const l = this.s[this.s.length - 1]; if (l) { e.set(b.x - l[3], b.y - l[4], b.z - l[5]); e.addScaledVector(EYE, -e.dot(EYE)); if (e.lengthSq() > 1e-7) { e.normalize(); a.addScaledVector(e, -a.dot(e) * .85); const n = (this.n || (this.n = new THREE.Vector3())).crossVectors(EYE, e), k = a.dot(n); if (!this.side || Math.abs(k) > .3) this.side = Math.sign(k) || 1; a.addScaledVector(n, this.side * .45); } } a.setLength(len).add(b); this.s.push([a.x, a.y, a.z, b.x, b.y, b.z, 0, u]); if (this.s.length > RB) this.s.shift(); }
  update(dt) { const S = this.s; for (const q of S) q[6] += dt / LIFE; while (S.length && S[0][6] > 1) S.shift(); this.m.visible = S.length > 1; if (!this.m.visible) return; const P = this.g.attributes.position, V = this.g.attributes.aV; S.forEach((q, i) => { P.setXYZ(i * 2, q[0], q[1], q[2]); P.setXYZ(i * 2 + 1, q[3], q[4], q[5]); V.setXYZ(i * 2, q[6], 0, q[7]); V.setXYZ(i * 2 + 1, q[6], 1, q[7]); }); P.needsUpdate = V.needsUpdate = true; this.g.setDrawRange(0, (S.length - 1) * 6); }
}
