// gate.js: an iron gate between two posts. From one side it is shut. Whoever comes from the other side finds that it was only bolted there
import * as THREE from 'three';
export class Gate {
  constructor(scene, U, game, hgt, { a, b, h = 2.5, open }) { // a, b: the two posts [x, z]; open: a point [x, z] on the side it opens from
    const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, w = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / w, (b[1] - a[1]) / w], y = hgt(x, z), n = Math.round(w / .3), P = []; this.at = [x, y, z]; this.g = game; this.t = t; this.n = [t[1], -t[0]]; if ((open[0] - x) * this.n[0] + (open[1] - z) * this.n[1] < 0) this.n = this.n.map(q => -q); this.k = 0; this.go = 0; this.told = 0;
    const box = (u, v, W, H, D = .06) => { const g = new THREE.BoxGeometry(W, H, D); g.translate(u, v, 0); P.push(g); };
    for (let i = 0; i <= n; i++) { const u = (i / n - .5) * w, q = h + (i % 2 ? .1 : .34) - .5 * Math.pow(Math.abs(u) / w * 2, 2); box(u, q / 2, .055, q); const c = new THREE.ConeGeometry(.07, .26, 4); c.translate(u, q + .1, 0); P.push(c); } for (const v of [.32, 1.15, h - .55]) box(0, v, w, .1, .09);
    const pos = [], nor = []; for (const g0 of P) { const g = g0.toNonIndexed(); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { uY: { value: y - .3 }, uMoon: U.uMoon, uHero: U.uHero, uLM: U.uLM, uLMo: U.uLMo }, vertexShader: `out vec3 N,W;out float z;void main(){vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;N=mat3(modelMatrix)*normal;vec4 e=viewMatrix*w;z=-e.z*.01;gl_Position=projectionMatrix*e;}`,
      fragmentShader: `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;uniform float uY;uniform vec3 uMoon,uHero;uniform sampler2D uLM;uniform vec4 uLMo;in vec3 N,W;in float z;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
        void main(){if(W.y<uY)discard;vec3 n=normalize(N);float g=h(floor(W.xy*34.)+floor(W.z*34.));vec3 b=mix(vec3(.13,.12,.12),vec3(.27,.17,.11),smoothstep(.55,.95,g));vec4 l=texture(uLM,(W.xz-uLMo.xy)*uLMo.zw);vec3 c=b*(.55+.75*max(dot(n,uMoon),0.));c+=b*vec3(2.1,1.15,.5)*min(1.4,l.r)*(.4+.6*abs(n.y+n.x*.5));float k=max(0.,1.-length(uHero+vec3(0.,1.,0.)-W)/6.);c+=b*vec3(1.2,.8,.45)*k*k;oC=vec4(c,1.);oG=vec4((mat3(viewMatrix)*n).xy*.5+.5,z,.62);}` }));
    this.m.position.set(x, y - .1, z); this.m.rotation.y = Math.atan2(-t[1], t[0]); this.m.layers.enable(1); this.m.renderOrder = 3; scene.add(this.m); this.c = { x, z, hw: w / 2, hd: .22, c: t[0], s: -t[1], y, h: 3, r: w / 2 + .3 }; game.cols.push(this.c); this.base = y - .1;
  }
  update(dt, snd) {
    const p = this.g.pos, dx = p.x - this.at[0], dz = p.z - this.at[2], d = dx * this.n[0] + dz * this.n[1], al = Math.abs(dx * this.t[0] + dz * this.t[1]);
    if (!this.go && al < 2.6 && Math.abs(d) < 2.2) { if (d > 0) { this.go = 1; const i = this.g.cols.indexOf(this.c); if (i >= 0) this.g.cols.splice(i, 1); this.g.grid(); snd.play('chain0' in snd.buf ? 'chain' : 'sack', { g: .9, r: .7 }); this.g.ui.caption({ n: 'The bolt slides back', d: 'So this is where you came in.' }, 4); } else if (!this.told) { this.told = 1; this.g.ui.caption({ n: 'Bolted from the other side', d: 'There has to be a way around.' }, 4); } }
    if (this.go && this.k < 1) { this.k = Math.min(1, this.k + dt * .55); const q = this.k * this.k * (3 - 2 * this.k); this.m.position.y = this.base - q * 3.6; }
  }
}
