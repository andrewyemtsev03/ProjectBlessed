// feel.js: what running feels like. Stride: he gathers speed while nothing stops him. Leap: a dodge clears a gap he could not walk. The ground answers his feet.
import * as THREE from 'three';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class Feel {
  constructor(game, land, U, scene, kinds) {
    this.g = game; this.land = land; this.U = U; this.kinds = kinds; this.run = 0; this.lead = [0, 0]; game.stride = 0; game.onStep = p => this.step(p); game.canLeap = (p, d) => this.off ? 0 : this.gap(p, d);
    // rings on shallow water
    const n = this.n = 14, q = new THREE.InstancedBufferGeometry(), p = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); q.index = p.index; q.setAttribute('position', p.attributes.position); this.rA = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.rA.setUsage(THREE.DynamicDrawUsage); q.setAttribute('aR', this.rA); q.instanceCount = n; this.ri = 0; for (let i = 0; i < n; i++) this.rA.array[i * 4 + 3] = -99;
    const m = new THREE.Mesh(q, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { uT: U.uT }, vertexShader: `in vec4 aR;uniform float uT;out vec2 v;out float t;void main(){t=(uT-aR.w)/.95;v=position.xz;float r=t<1.&&t>=0.?.25+aR.z*sqrt(t):0.;gl_Position=projectionMatrix*viewMatrix*vec4(aR.x+position.x*r,.02,aR.y+position.z*r,1.);}`, fragmentShader: `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec2 v;in float t;void main(){float r=length(v),a=smoothstep(.16,.02,abs(r-.86))+.5*smoothstep(.12,.02,abs(r-.52));oC=vec4(vec3(.40,.50,.60),a*(1.-t)*(1.-t)*.55);oG=vec4(0.);}` })); m.frustumCulled = false; m.renderOrder = -2; scene.add(m);
  }
  kind(x, z) { return this.kinds ? this.kinds(x, z) : 0; }
  // is there ground to land on behind the gap?
  gap(p, d) { const L = this.land; let shut = 0; for (let s = .5; s < 6.1; s += .15) { const r = L.room(p.x + d[0] * s, p.z + d[1] * s); if (r < .1) shut = s; else if (shut && r > .5) { const far = Math.max(3.7, s + .25); const y = L.height(p.x + d[0] * far, p.z + d[1] * far); if (L.room(p.x + d[0] * far, p.z + d[1] * far) < .42 || y - p.y > 1.3 || y - p.y < -7) continue; this.g.leapTo = y; this.drop = p.y - y; return far / 4.125; } } return 0; }
  splash(x, z, r) { const i = this.ri++ % this.n; this.rA.array.set([x, z, r, this.U.uT.value], i * 4); this.rA.needsUpdate = true; }
  noise(f0, f1, len, g, q = .8) { const s = this.g.snd, c = s.c; if (!c || !s.on || !s.dry) return; const T = c.currentTime; if (!this.nb) { this.nb = c.createBuffer(1, c.sampleRate, c.sampleRate); const a = this.nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const b = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain(); b.buffer = this.nb; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, T); f.frequency.exponentialRampToValueAtTime(f1, T + len); v.gain.setValueAtTime(0, T); v.gain.linearRampToValueAtTime(g, T + .006); v.gain.exponentialRampToValueAtTime(.0004, T + len); b.connect(f).connect(v).connect(s.dry); b.start(T, Math.random() * .8, len + .05); }
  step(p) {
    const g = this.g, k = this.kind(p.x, p.z), s = g.stride; if (k === 2) { this.splash(p.x, p.z, .7 + s * .5); g.scatter(p.x, p.y, p.z, 2 + (s * 4 | 0), [0x8fa6b8, 0xaebfca], { v: 1.1 + s * 1.6, h: .05, up: 1.1 + s * 1.4, l: .28, s: R => [.03, .03 + R() * .04, .03], dx: g.vel[0] * .18, dz: g.vel[1] * .18 }); this.noise(1500, 520, .15, .10 + s * .06); }
    else if (k === 1) { g.scatter(p.x, p.y, p.z, 2 + (s * 3 | 0), [0xc9ccd0, 0x9fa3aa], { v: .9 + s, h: .04, up: .8 + s, l: .3, s: R => [.04 + R() * .04, .02, .04 + R() * .04] }); this.noise(3400, 2100, .05, .055, 1.6); this.noise(2600, 1700, .045, .04, 2.2); }
    else if (s > .5 && k !== 5) g.scatter(p.x, p.y, p.z, 2, k === 4 ? [0x77777a, 0x56565a] : k === 6 ? [0x4a2422, 0x35191a] : k === 7 ? [0x5e3d24, 0x3f2919] : [0x3a3a40, 0x2b2c31], { v: .8, h: .04, up: .9, l: .3, s: R => [.04 + R() * .05, .03, .04 + R() * .05] });
    if (k === 9) { g.scatter(p.x, p.y, p.z, 7 + (s * 6 | 0), [0xffc25a, 0xff8a2a, 0xffe2a0], { v: 1.3 + s, h: .05, up: 2.4 + s * 1.5, l: .7, s: R => [.02, .03 + R() * .04, .02] }); g.flash = { x: p.x, y: p.y + .3, z: p.z, k: .55 }; this.noise(900, 300, .09, .05, .6); }
    this.onStep?.(p, k); return k;
  }
  update(dt) {
    if (this.off) { this.g.stride = 0; this.lead = [0, 0]; return; }
    const g = this.g, v = Math.hypot(...g.vel), free = g.state === 'free' || g.state === 'dodge', danger = g.foes.some(f => !f.dead && f.on && f.state !== 'sleep' && f.state !== 'coffin' && f.state !== 'home' && Math.hypot(f.x - g.pos.x, f.z - g.pos.z) < 8);
    this.run = free && v > 4.6 && !g.fallen ? this.run + dt : Math.max(0, this.run - dt * 5); const want = danger ? clamp(this.run - 1.6, 0, .4) : clamp((this.run - .9) / 1.3, 0, 1); g.stride += (want - g.stride) * Math.min(1, dt * (want > g.stride ? 2.2 : 6));
    if (g.leapt) { g.leapt = false; if (this.drop > 2) { g.jolt(0, 1, 9); g.snd.play('thump', { g: .9, r: 1.15, w: .08 }); g.scatter(g.pos.x, g.pos.y, g.pos.z, 16, [0x8b8f98, 0x6b6f78, 0xa9adb5], { v: 3.4, h: .05, up: 1.2, l: .55, s: R => [.05 + R() * .06, .03, .05 + R() * .06] }); } this.drop = 0; const k = this.kind(g.pos.x, g.pos.z); g.scatter(g.pos.x, g.pos.y, g.pos.z, 9, k === 2 ? [0x8fa6b8, 0xaebfca] : k === 1 ? [0xc9ccd0, 0x9fa3aa] : [0x4a463f, 0x35322d], { v: 2.2, h: .04, up: 1.6, l: .4, s: R => [.04 + R() * .05, .03 + R() * .03, .04] }); if (k === 2) { this.splash(g.pos.x, g.pos.z, 1.7); this.noise(1100, 300, .3, .22); } }
    const lx = (g.vel[0] - g.vel[1]) * .7071, ly = (g.vel[0] + g.vel[1]) * .7071, k = v > .5 ? g.stride / Math.max(v, 1) : 0; for (const [i, t] of [[0, lx * k * 190], [1, ly * k * 120]]) this.lead[i] += (t - this.lead[i]) * Math.min(1, dt * 1.5);
  }
}
