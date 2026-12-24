// chain.js: a length of broken chain that hangs from something and swings, drags and whips after it.
import * as THREE from 'three';
import { U } from './style.js';
import { depthOf } from './hero.js';
import { finish, FIN_IN, FIN_OUT, LIGHT } from './finish.js';

const V = () => new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0); let link = null, grey = null;
const VERT = `${FIN_IN}out vec3 vW,vN,vV,vO;out vec2 vU;void main(){${FIN_OUT}vec4 w=instanceMatrix*vec4(position,1.);vO=position*3.+float(gl_InstanceID)*.37;vW=w.xyz;vN=mat3(instanceMatrix)*normal;vU=uv;vec4 v=viewMatrix*w;vV=v.xyz;gl_Position=projectionMatrix*v;}`;
const FR = finish({ decl: 'uniform float uHot;', stuff: 'al=mix(vec3(.17,.155,.145),vec3(.26,.12,.06),smoothstep(.45,.75,n3(vO*9.)));ro=.42;nt=vec3(.5,.5,ro);', glow: 'lit+=vec3(1.,.34,.07)*uHot*.35;' });
export class Chain {
  constructor(scene, n, step, u) {
    if (!link) { link = new THREE.TorusGeometry(.040, .0135, 7, 14).scale(1, 1.55, 1); const k = link.attributes.position.count, f = (a, b, c, d) => new THREE.BufferAttribute(Float32Array.from({ length: k * 4 }, (_, i) => [a, b, c, d][i % 4]), 4); link.setAttribute('aF', f(.85, .35, .1, 0)); link.setAttribute('aK', f(1, 0, 0, 0)); grey = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); grey.needsUpdate = true; }
    const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FR, uniforms: { ...U, ...LIGHT, ...u, uId: { value: .29 }, tC: { value: grey }, tN: { value: grey } } }); this.mesh = new THREE.InstancedMesh(link, m, n); this.mesh.frustumCulled = false; this.mesh.layers.enable(2); this.mesh.userData = { a: m, b: depthOf(m) }; scene.add(this.mesh);
    this.n = n; this.L = step; this.p = Array.from({ length: n + 1 }, V); this.o = Array.from({ length: n + 1 }, V); this.fresh = true; this.a = V(); this.b = V(); this.q = new THREE.Quaternion(); this.r = new THREE.Quaternion(); this.M = new THREE.Matrix4(); this.one = new THREE.Vector3(1, 1, 1);
  }
  shadow(on) { this.mesh.material = this.mesh.userData[on ? 'b' : 'a']; }
  step(dt, at, hgt) {
    const P = this.p, O = this.o, n = this.n; if (this.fresh || P[0].distanceTo(at) > 2.5) { P.forEach((p, i) => { p.copy(at); p.y -= i * this.L; O[i].copy(p); }); this.fresh = false; }
    const N = Math.max(1, Math.min(6, Math.ceil(dt / .009))), h = dt / N, from = this.a.copy(P[0]); for (let s = 1; s <= N; s++) {
      for (let i = 1; i <= n; i++) { const p = P[i], o = O[i], vx = (p.x - o.x) * .992, vy = (p.y - o.y) * .992, vz = (p.z - o.z) * .992; o.copy(p); p.x += vx; p.y += vy - 20 * h * h; p.z += vz; }
      P[0].lerpVectors(from, at, s / N); for (let k = 0; k < 5; k++) for (let i = 0; i < n; i++) { const a = P[i], b = P[i + 1], d = this.b.subVectors(b, a), l = d.length() || 1e-4, e = (l - this.L) / l; if (i) { a.addScaledVector(d, e * .5); b.addScaledVector(d, -e * .5); } else b.addScaledVector(d, -e); }
      for (let i = 1; i <= n; i++) { const p = P[i], y = hgt(p.x, p.z) + .035; if (p.y < y) { p.y = y; O[i].x += (p.x - O[i].x) * .4; O[i].z += (p.z - O[i].z) * .4; O[i].y = y; } } }
    for (let i = 0; i < n; i++) { const d = this.b.subVectors(P[i + 1], P[i]).normalize(); this.q.setFromUnitVectors(UP, d).multiply(this.r.setFromAxisAngle(UP, i % 2 ? 1.5708 : 0)); this.M.compose(this.a.addVectors(P[i], P[i + 1]).multiplyScalar(.5), this.q, this.one); this.mesh.setMatrixAt(i, this.M); } this.mesh.instanceMatrix.needsUpdate = true;
  }
}
