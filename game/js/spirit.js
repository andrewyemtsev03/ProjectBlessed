// spirit.js: what the hero is before he puts anything on. There is no body, only power that keeps to the shape of one: outlines, a heart,
// currents that run from it to the fingertips, and light that comes off him in threads and drifts away behind. Clothes lie over it, and
// wherever they leave a gap it shows. The figure is made by tools/models/hero-spirit/build.py
import * as THREE from 'three';
import { U } from './style.js';

const NOISE = `float sh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float sn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(sh(i),sh(i+vec3(1,0,0)),f.x),mix(sh(i+vec3(0,1,0)),sh(i+vec3(1,1,0)),f.x),f.y),mix(mix(sh(i+vec3(0,0,1)),sh(i+vec3(1,0,1)),f.x),mix(sh(i+vec3(0,1,1)),sh(i+1.),f.x),f.y),f.z);}`;
// shell 0: the figure itself. shell 1: the light around it, blown upward and back
const VERT = shell => `
#include <skinning_pars_vertex>
in vec4 aR;out vec3 vW,vN,vO;out vec4 vR;out float vF;uniform float uT;uniform vec3 uDrag;${NOISE}
void main(){vec3 p=position.xyz*2.2,n=normal;vO=p;vR=aR;vF=uv.x*1.6;
  mat4 m=getBoneMatrix(skinIndex.x)*skinWeight.x+getBoneMatrix(skinIndex.y)*skinWeight.y+getBoneMatrix(skinIndex.z)*skinWeight.z+getBoneMatrix(skinIndex.w)*skinWeight.w;vec4 w=vec4((m*vec4(p,1.)).xyz,1.);n=normalize(mat3(m)*n);
  ${shell ? '' : 'w.xyz+=n*(sn(vec3(p.x*6.,p.y*5.-uT*1.3,p.z*6.))-.55)*.035*smoothstep(.1,.9,uv.x*1.6);'}${shell ? `float a=sn(vec3(p.x*7.,p.y*4.5-uT*1.9,p.z*7.)),b=sn(vec3(p.x*17.,p.y*8.-uT*3.4,p.z*17.));float l=.022+.11*a*a+.09*b*a;w.xyz+=n*l*.75+(vec3(0.,1.7,0.)+uDrag*1.3)*l*(.5+a);` : ''}
  vW=w.xyz;vN=n;gl_Position=projectionMatrix*viewMatrix*w;}`;
const HEAD = `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec3 vW,vN,vO;in vec4 vR;in float vF;uniform float uT,uHit,uBare;uniform vec4 uCov;uniform vec3 uTint,uTint2;${NOISE}`, COVER = 'if(dot(step(.5,vR.xyz),uCov.xyz)>.5)discard;';
// nothing of him is solid: strokes of light, and what stands behind him seen through them. The further from the heart, the more of it is missing
const BODY = HEAD + `void main(){${COVER}
  vec3 V=normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]));float e=1.-abs(dot(normalize(vN),V)),far=smoothstep(.25,1.35,vF),n1=sn(vO*vec3(7.,4.,7.)+vec3(0.,-uT*.9,0.)),n2=sn(vO*vec3(16.,9.,16.)+vec3(3.,-uT*1.6,0.)),fray=smoothstep(far*.62-.10,far*.62+.16,n1*.7+n2*.3);
  // the outline: a stroke that swells, thins and breaks, never the same twice
  float w=mix(.44,.66,n1),line=smoothstep(w,w+.22,e)*fray;
  // currents: threads that wander from the heart outward, and pulses that run along them
  float q=abs(sn(vec3(vO.x*9.,vO.y*3.6-uT*.5,vO.z*9.)+vec3(0.,0.,uT*.22))-.5),q2=abs(sn(vec3(vO.x*17.,vO.y*7.-uT*1.1,vO.z*17.)+7.)-.5),pulse=pow(.5+.5*sin(vF*12.-uT*4.4+n1*4.),4.),thread=(smoothstep(.060,.0,q)+smoothstep(.045,.0,q2)*.4)*fray*(1.-far*.35);
  float heart=pow(vR.w,1.5)*(.8+.22*sin(uT*2.1)+.12*sin(uT*5.3)),mist=(1.-e)*n1*n1*(1.-far*.7);
  vec3 g=uTint*(line*1.25+thread*(.30+1.0*pulse)+mist*.20+heart*.5)+uTint2*(line*line*.45+thread*pulse*.7+heart*1.2);g+=vec3(1.,.45,.3)*uHit*line;float k=.34*(1.-e*e)*(1.-far*.6);/* a breath of dusk behind the strokes, so they read on bright ground. It has no edge */if(max(k,max(g.r,max(g.g,g.b)))<.004)discard;oC=vec4(g,k);oG=vec4(0.);}`;
const AURA = HEAD + `void main(){${COVER}if(uCov.w>.5&&vO.y>1.62)discard;
  vec3 V=normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]));float f=abs(dot(normalize(vN),V)),a=sn(vec3(vO.x*9.,vO.y*3.4-uT*1.9,vO.z*9.)),s=smoothstep(.34,.78,a);float k=smoothstep(.0,.55,f)*smoothstep(1.,.45,f)*(.05+.60*s)*(.35+.65*uBare);if(k<.004)discard;oC=vec4(uTint*k,0.);oG=vec4(0.);}`;
const WISP = `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec2 v;in float l;uniform vec3 uTint,uTint2;void main(){float d=length(v),k=smoothstep(1.,0.,d);k=k*k*sin(l*3.1416);if(k<.01)discard;oC=vec4(mix(uTint,uTint2,k*.6)*k,0.);oG=vec4(0.);}`;
const HALO = `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec2 v;uniform float uT,uBare;uniform vec3 uTint;void main(){float d=length(v),k=pow(max(0.,1.-d),2.2)*(.17+.02*sin(uT*2.1))*uBare;if(k<.003)discard;oC=vec4(uTint*k,0.);oG=vec4(0.);}`;
const add = { glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
// himself, and what each hand of power does to him while he holds it
export const TINTS = { none: [[.50, .82, 1.0], [1.0, .95, .82]], bless: [[1.0, .70, .24], [1.0, .96, .80]], chaos: [[1.0, .20, .14], [1.0, .74, .52]], fate: [[.52, .56, 1.0], [.95, .95, 1.0]] };

export class Spirit {
  constructor(hero, scene, geo) {
    this.hero = hero; const u = this.u = { uT: U.uT, uHit: hero.hit, uBare: { value: 1 }, uCov: { value: new THREE.Vector4() }, uTint: { value: new THREE.Vector3(...TINTS.none[0]) }, uTint2: { value: new THREE.Vector3(...TINTS.none[1]) }, uDrag: { value: new THREE.Vector3() } };
    const mesh = (m, order) => { const q = new THREE.SkinnedMesh(geo, m); q.bindMode = 'detached'; q.bind(hero.skel, new THREE.Matrix4()); q.frustumCulled = false; q.renderOrder = order; scene.add(q); return q; };
    // first only his depth, so that no line of the far side shows through the near one
    this.first = mesh(new THREE.ShaderMaterial({ ...add, uniforms: u, vertexShader: VERT(0), fragmentShader: HEAD + `void main(){${COVER}oC=vec4(0.);oG=vec4(0.);}`, depthWrite: true, colorWrite: false }), 4);
    const m = new THREE.ShaderMaterial({ ...add, uniforms: u, vertexShader: VERT(0), fragmentShader: BODY }); this.body = mesh(m, 5); this.body.userData = { a: m }; this.aura = mesh(new THREE.ShaderMaterial({ ...add, uniforms: u, vertexShader: VERT(1), fragmentShader: AURA }), 6);
    // threads of light that leave him and stay behind in the air
    const n = this.n = 130, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.pw = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.pv = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('aP', this.pw); g.setAttribute('aV', this.pv); g.instanceCount = n;
    this.wisps = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...add, uniforms: u, vertexShader: `in vec4 aP,aV;out vec2 v;out float l;void main(){v=position.xy;l=aP.w;vec4 c=viewMatrix*vec4(aP.xyz,1.);vec2 d=(viewMatrix*vec4(aV.xyz,0.)).xy;float m=length(d);d=m>.001?d/m:vec2(0.,1.);vec2 s=vec2(d.y,-d.x);c.xy+=(s*v.x+d*v.y*(1.8+m*2.2))*aV.w*step(.001,l);gl_Position=projectionMatrix*c;}`, fragmentShader: WISP })); this.wisps.frustumCulled = false; this.wisps.renderOrder = 7; scene.add(this.wisps);
    const h = this.halo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ ...add, uniforms: u, vertexShader: 'out vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: HALO })); h.scale.setScalar(1.7); h.frustumCulled = false; h.renderOrder = 1; scene.add(h);
    this.L = Array.from({ length: n }, () => ({ l: 0, p: new THREE.Vector3(), v: new THREE.Vector3() })); this.next = 0; this.due = 0; this.a = new THREE.Vector3(); this.b = new THREE.Vector3(); this.was = null; const b = k => hero.b(k); this.seg = [['Head', 'HeadTop_End', 'hat', 2], ['Spine', 'Neck', 'coat', 2], ['LeftArm', 'LeftForeArm', 'coat', 1], ['LeftForeArm', 'LeftHand', 'coat', 1], ['RightArm', 'RightForeArm', 'coat', 1], ['RightForeArm', 'RightHand', 'coat', 1], ['LeftHand', 'LeftHandMiddle4', 'gloves', 2], ['LeftUpLeg', 'LeftLeg', 'coat', 1], ['RightUpLeg', 'RightLeg', 'coat', 1], ['LeftLeg', 'LeftFoot', 'boots', 1], ['RightLeg', 'RightFoot', 'boots', 1]].map(([p, q, w, k]) => ({ p: b(p), q: b(q), w, k }));
  }
  loose(x, y, z, vx, vy, vz, l, s) { const o = this.L[this.next]; this.next = (this.next + 1) % this.n; o.p.set(x, y, z); o.v.set(vx, vy, vz); o.l = o.m = l; o.s = s; }
  // a garment coming on or off throws light
  burst(points) { for (const [x, y, z] of points) { const a = Math.random() * 6.28, k = .4 + Math.random() * .9; this.loose(x, y, z, Math.sin(a) * k, .5 + Math.random() * 1.1, Math.cos(a) * k, .5 + Math.random() * .5, .016 + Math.random() * .014); } }
  update(dt, form) {
    const u = this.u, h = this.hero, t = TINTS[h.chOn ? h.chK : 'none'] || TINTS.none, k = 1 - Math.exp(-dt * 7); for (const [q, c] of [[u.uTint, t[0]], [u.uTint2, t[1]]]) { q.value.x += (c[0] - q.value.x) * k; q.value.y += (c[1] - q.value.y) * k; q.value.z += (c[2] - q.value.z) * k; }
    // covered only once the garment is whole; until then he shines through its holes
    u.uCov.value.set(form.gloves >= 1 ? 1 : 0, form.boots >= 1 ? 1 : 0, form.coat >= 1 ? 1 : 0, form.hat > .6 ? 1 : 0); const on = (form.hat + form.coat * 2 + form.gloves * .5 + form.boots * .5 + form.belt * .2) / 4.2; u.uBare.value = 1 - on * .85;
    const r = h.root.position; if (this.was && dt > 0) { const lim = x => Math.max(-1.6, Math.min(1.6, x)); this.a.set(lim((this.was.x - r.x) / dt * .28), 0, lim((this.was.z - r.z) / dt * .28)); u.uDrag.value.lerp(this.a, 1 - Math.exp(-dt * 9)); } (this.was ||= new THREE.Vector3()).copy(r); this.halo.position.set(r.x, r.y + .045, r.z);
    this.due += dt * (62 + 40 * Math.min(1, u.uDrag.value.length())) * u.uBare.value; while (this.due > 1) { this.due--; let w = 0; for (const s of this.seg) w += form[s.w] < 1 ? s.k : 0; if (!w) break; w *= Math.random(); const s = this.seg.find(q => form[q.w] < 1 && (w -= q.k) <= 0); if (!s) break; this.a.setFromMatrixPosition(s.p.matrixWorld).lerp(this.b.setFromMatrixPosition(s.q.matrixWorld), Math.random()); const j = () => (Math.random() - .5) * .16; this.loose(this.a.x + j(), this.a.y + j(), this.a.z + j(), j(), .35 + Math.random() * .5, j(), .7 + Math.random() * .8, .008 + Math.random() * .010); }
    const P = this.pw.array, V = this.pv.array; for (let i = 0; i < this.n; i++) { const o = this.L[i]; if (o.l > 0) { o.l -= dt; const w = Math.sin(o.p.y * 7 + i) * .5; o.v.x += w * dt; o.v.z += Math.cos(o.p.y * 6 + i * 2) * .5 * dt; o.v.multiplyScalar(Math.exp(-dt * 1.1)); o.p.addScaledVector(o.v, dt); } const l = Math.max(0, o.l) / (o.m || 1); P[i * 4] = o.p.x; P[i * 4 + 1] = o.p.y; P[i * 4 + 2] = o.p.z; P[i * 4 + 3] = l; V[i * 4] = o.v.x; V[i * 4 + 1] = o.v.y; V[i * 4 + 2] = o.v.z; V[i * 4 + 3] = o.s || 0; } this.pw.needsUpdate = this.pv.needsUpdate = true;
  }
}
