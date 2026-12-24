// urns.js: thousands of fired urns standing in rows. They never block: whoever runs through them breaks them, and everything that hunts by ear hears it.
// One small picture per urn, seen by the same camera as the painting. Broken ones leave their foot and their ash.
import * as THREE from 'three';
const CELL = 9, H = .92; // metres of a box of urns that is drawn together; height of an urn on the picture plane

export class Urns {
  constructor(scene, U, pic, atlas, list, hgt, back) {
    this.U = U; this.cells = new Map(); this.go = []; this.quiet = 0; let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; this.n = list.length; this.broken = 0;
    for (const [x, z, s] of list) { const k = Math.floor(x / CELL) + ',' + Math.floor(z / CELL); let c = this.cells.get(k); if (!c) this.cells.set(k, c = { x: (Math.floor(x / CELL) + .5) * CELL, z: (Math.floor(z / CELL) + .5) * CELL, u: [] }); const q = rnd(), i = q < .84 ? rnd() * 4 | 0 : q < .965 ? 4 : 5; c.u.push({ x, z, y: hgt(x, z), i, r: rnd() * 2 | 0, s: s * (.86 + rnd() * .26), f: rnd() < .5 ? -1 : 1, c }); }
    const uv = n => atlas[n], u = { uT: U.uT, pic: { value: pic }, uLM: U.uLM, uLMo: U.uLMo, uDL: U.uDL, uDC: U.uDC, uB: { value: new THREE.Vector3(...back) } }; this.uv = uv;
    // the picture stands parallel to the screen and turns about its foot, a little nearer to the eye than the ground it stands on
    const mat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: u, vertexShader: `in vec4 aA,aU;in vec2 aS;uniform float uT;out vec2 v;out float z;out vec3 W;flat out float br;void main(){br=step(.001,aS.x);float k=br>.5?clamp((uT-aS.x)*9.,0.,1.):1.;vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),P=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vec2 q=vec2(position.x*aU.z/aU.w*(2048./3072.)*aA.w*sign(aS.y),position.y*aA.w*mix(1.,mix(1.25,1.,k),br));W=aA.xyz+R*q.x+P*(q.y-.07*aA.w)+vec3(0.,.02,0.);v=vec2(aU.x+(position.x+.5)*aU.z,1.-aU.y-(1.-position.y)*aU.w);vec4 e=viewMatrix*vec4(W,1.);z=-e.z*.01;gl_Position=projectionMatrix*e;gl_Position.z=(projectionMatrix*viewMatrix*vec4(aA.xyz+vec3(0.,q.y*.72,0.),1.)).z;}`,
      fragmentShader: `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;uniform sampler2D pic,uLM;uniform vec4 uLMo,uDL[4];uniform vec3 uDC[4];in vec2 v;in float z;in vec3 W;flat in float br;void main(){vec4 c=texture(pic,v);if(c.a<.5)discard;float w=texture(uLM,(W.xz-uLMo.xy)*uLMo.zw).r;w=w/(1.+w*.5);vec3 k=c.rgb*(vec3(.62,.66,.74)+vec3(1.5,.82,.34)*w);for(int i=0;i<4;i++){if(uDL[i].w<=0.)continue;float d=max(0.,1.-length(uDL[i].xyz-W)/uDL[i].w);k+=(c.rgb*1.5+.01)*uDC[i]*d*d*(i==0?.7:1.6);}oC=vec4(k,1.);oG=vec4(.5,.5,z,.77);}` });
    const shade = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, vertexShader: `in vec4 aA;in vec2 aS;out vec2 v;void main(){v=position.xy*2.-vec2(0.,1.);vec2 q=v*aA.w*vec2(.52,.40)*(aS.x>0.?1.25:1.);vec3 p=aA.xyz+vec3((q.x+q.y)*.7071+.10,.015,(q.y-q.x)*.7071+.06);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec2 v;void main(){float a=1.-.62*smoothstep(1.,.35,length(v));oC=vec4(vec3(a),1.);oG=vec4(1.);}` });
    for (const c of this.cells.values()) {
      c.u.sort((a, b) => a.x + a.z - b.x - b.z); const n = c.u.length, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n; const at = (k, s, f) => { const A = new Float32Array(n * s); c.u.forEach((t, i) => A.set(f(t), i * s)); const b = new THREE.InstancedBufferAttribute(A, s); g.setAttribute(k, b); return b; };
      c.u.forEach((t, i) => { t.k = i; }); c.A = at('aA', 4, t => [t.x, t.y, t.z, H * t.s]); c.U = at('aU', 4, t => uv(`urn${t.r}${t.i}`).slice(0, 4)); c.S = at('aS', 2, t => [0, t.f]); c.m = new THREE.Mesh(g, mat); c.h = new THREE.Mesh(g, shade); for (const m of [c.m, c.h]) { m.frustumCulled = false; m.visible = false; scene.add(m); } c.m.renderOrder = 3; c.h.renderOrder = -3;
    }
  }
  near(x, z, r, f) { for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) { const c = this.cells.get(i + ',' + j); if (c) for (const u of c.u) if (!u.b) { const d = Math.hypot(u.x - x, u.z - z); if (d < r) f(u, d); } } }
  crack(u, dx, dz, game, snd, wait = 0) {
    if (u.b) return; u.b = this.U.uT.value + wait + .001; this.broken++; this.go.push([u, dx, dz]);
  }
  burst(u, dx, dz, game, snd) {
    const c = u.c, A = this.uv((Math.random() < .55 ? 'foot' : 'heap') + u.i), w = this.uv(`urn${u.r}${u.i}`), k = u.k; c.A.array[k * 4 + 3] = H * u.s * A[3] / w[3]; c.A.needsUpdate = true; c.U.array.set(A.slice(0, 4), k * 4); c.U.needsUpdate = true; c.S.array[k * 2] = this.U.uT.value; c.S.needsUpdate = true;
    const d = Math.hypot(u.x - game.pos.x, u.z - game.pos.z); if (d > 20) return; const l = Math.hypot(dx, dz) || 1; game.scatter(u.x, u.y + .15, u.z, 7, u.i === 5 ? [0x3a2418, 0x241711, 0x5a1712] : [0x3a2418, 0x241711, 0x553522], { v: 1.7, h: .5, up: 2.6, dx: dx / l * 1.6, dz: dz / l * 1.6, l: .8, s: R => [.06 + R() * .1, .07 + R() * .1, .025] }); game.scatter(u.x, u.y + .1, u.z, 4, [0x8f9095, 0x6d6e74], { v: 1.1, h: .4, up: 1.4, l: .5, s: R => [.03, .03, .03] });
    if (this.quiet <= 0) { this.quiet = .055; snd.play('pot', { at: [u.x, u.z], g: .30 + Math.random() * .16, r: 1.02 + Math.random() * .42, w: .06, far: 15, vary: .12 }); game.noise(12, u.x, u.z); }
  }
  strike(game, snd, reach = 2.6) { const p = game.pos, fx = Math.sin(game.face), fz = Math.cos(game.face); let n = 0; this.near(p.x, p.z, reach, (u, d) => { const dx = u.x - p.x, dz = u.z - p.z; if ((dx * fx + dz * fz) / (d || 1) > .05 && Math.abs(u.y - p.y) < 1) { this.crack(u, dx, dz, game, snd, d * .03); n++; } }); return n; }
  update(dt, game, snd) {
    const p = game.pos, T = this.U.uT.value; this.quiet -= dt; for (const c of this.cells.values()) c.m.visible = c.h.visible = Math.abs(c.x - p.x) < 27 && Math.abs(c.z - p.z) < 27;
    const who = [[p.x, p.z, p.y, game.vel[0], game.vel[1], .5]]; for (const f of game.foes) if (!f.dead && f.on && f.state !== 'sleep' && f.state !== 'coffin') { const o = f.pots ||= { x: f.x, z: f.z }; who.push([f.x, f.z, f.y, (f.x - o.x) / (dt || .016), (f.z - o.z) / (dt || .016), .75]); o.x = f.x; o.z = f.z; }
    for (const [x, z, y, vx, vz, r] of who) if (Math.hypot(vx, vz) > .7) this.near(x, z, r, u => { if (Math.abs(u.y - y) < 1) this.crack(u, vx, vz, game, snd); });
    // whatever strikes the ground nearby breaks them in a ring
    for (const w of game.waves) this.near(w.x, w.z, w.r + .4, (u, d) => { if (d > w.r - 1.2) this.crack(u, u.x - w.x, u.z - w.z, game, snd); });
    if (this.go.length) this.go = this.go.filter(([u, dx, dz]) => { if (u.b > T) return true; this.burst(u, dx, dz, game, snd); return false; });
  }
}
