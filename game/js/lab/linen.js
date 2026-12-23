// linen.js: hanging cloth that is alive. One picture holds all pieces; every sheet is one instance of the same small grid.
// It blows in the wind, opens for whoever runs through it, falls when it is cut, throws a moon shadow, and shows a dark figure where something stands behind it.
import * as THREE from 'three';

const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}`;
const HANG = `in vec3 aA,aB;in vec4 aU,aP,aS;uniform float uT;uniform vec4 uM[4],uV[4];out vec2 v;out float z,lit;out vec3 W;out vec4 clip;${NOISE}
  float gust(vec2 p){return smoothstep(.38,.86,vn(p*vec2(.075,.12)+vec2(-uT*.52,uT*.2)))*(.55+.75*vn(p*.7+vec2(-uT*2.1,uT*.7)));}
  vec3 hang(){ // aP: length, seed, looseness; aS: swing, cut time, fall side
    float u=position.x,d=position.y,L=aP.x;vec3 T=normalize(aB-aA),N=normalize(vec3(T.z,0.,-T.x)),top=mix(aA,aB,u);vec2 wd=normalize(vec2(.86,-.5));float g=gust(top.xz),face=dot(N.xz,wd);
    float s=(.07+g*.95)*face*(.5+.5*d)*aP.z+sin(u*5.+aP.y*9.-uT*(3.2+g*2.))*.05*(.4+g*1.3)+aS.x*(.45+.55*d);vec3 side=vec3(0.);
    for(int i=0;i<4;i++){if(uM[i].w<=0.)continue;vec2 q=uM[i].xz-top.xz;float al=dot(q,T.xz),ac=dot(q,N.xz),k=exp(-al*al*2.6/(uM[i].w*uM[i].w))*exp(-ac*ac*.85),sp=dot(uV[i].xz,N.xz);s+=k*clamp(sp*.17,-1.15,1.15)*(.35+.65*d);side-=T*sign(al)*k*.38*d*min(1.,abs(sp)*.3);}
    s=clamp(s,-1.35,1.35);float l=d*L;lit=s;vec3 p=top+N*sin(s)*l-vec3(0.,cos(s*.92)*l,0.)+side;
    if(aS.y>0.){float t=max(0.,uT-aS.y),k=smoothstep(0.,.55+.2*d,t);vec3 lie=vec3(top.x,0.,top.z)+N*aS.z*(.25+d*L*.8)+T*(vn(vec2(d*3.,aP.y*7.))-.5)*.5;lie.y=aA.w0+.03+.07*vn(vec2(u*5.+aP.y,d*6.));p=mix(p-vec3(0.,min(t*t*3.,p.y-lie.y),0.),lie,k*k);lit=mix(s,.25*sin(u*9.+d*5.),k);}
    return p;}`;

export class Linen {
  constructor(scene, U, pic, atlas, lines, yaw, hgt) {
    this.U = U; this.sheets = []; const S = this.sheets, P = [], R = []; let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (const l of lines) { // {p:[[x,z]..], h, kinds, gap, sag, len, big, lean, bare}
      const pts = l.p.map(q => { const y = hgt(q[0], q[1]); return new THREE.Vector3(q[0], y, q[1]); }), tops = pts.map(p => new THREE.Vector3(p.x, p.y + l.h * (.94 + rnd() * .12), p.z));
      pts.forEach((p, i) => P.push({ p, h: tops[i].y - p.y + (l.big ? .9 : .16), k: l.big ? 'pole' + (5 + (i & 1)) : 'pole' + (rnd() * 5 | 0) }));
      for (let i = 0; i + 1 < tops.length; i++) {
        const a = tops[i], b = tops[i + 1], D = Math.hypot(b.x - a.x, b.z - a.z), sag = (l.sag ?? .045) * D, on = t => new THREE.Vector3().lerpVectors(a, b, t).setY(a.y + (b.y - a.y) * t - sag * 4 * t * (1 - t)); R.push({ on, D, r: l.big ? .055 : .03 }); if (l.bare) continue;
        let t = (l.big ? .3 : .35 + rnd() * .4) / D; while (t < 1) { const k = l.kinds[rnd() * l.kinds.length | 0], uv = atlas[k], w = l.big ? D - .7 : (l.len || 2) * uv[4] * (.92 + rnd() * .16), e = t + w / D; if (e > 1 - .22 / D) break;
          if (l.big || rnd() > (l.gap ?? .12)) S.push({ a: on(t), b: on(e), uv, L: w / uv[4], seed: rnd(), loose: l.big ? .55 : 1, y: (pts[i].y + pts[i + 1].y) / 2, s: 0, v: 0, cut: 0, side: 1, big: !!l.big, side0: 0 }); t = e + (l.big ? 9 : (.05 + rnd() * rnd() * (l.air ?? .7)) / D); }
      }
    }
    for (const s of S) { s.x = (s.a.x + s.b.x) / 2; s.z = (s.a.z + s.b.z) / 2; const tx = s.b.x - s.a.x, tz = s.b.z - s.a.z; s.w = Math.hypot(tx, tz); s.t = [tx / s.w, tz / s.w]; s.n = [s.t[1], -s.t[0]]; }
    const n = S.length, geo = new THREE.InstancedBufferGeometry(), g0 = new THREE.PlaneGeometry(1, 1, 9, 9).translate(.5, -.5, 0); { const q = g0.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, -q.getY(i)); } geo.index = g0.index; geo.setAttribute('position', g0.attributes.position); geo.instanceCount = n;
    const at = (k, sz, f) => { const A = new Float32Array(n * sz); S.forEach((s, i) => A.set(f(s), i * sz)); const b = new THREE.InstancedBufferAttribute(A, sz); geo.setAttribute(k, b); return b; };
    at('aA', 4, s => [s.a.x, s.a.y, s.a.z, s.y]); at('aB', 3, s => [s.b.x, s.b.y, s.b.z]); at('aU', 4, s => s.uv.slice(0, 4)); at('aP', 4, s => [s.L, s.seed, s.loose, s.w]); this.dyn = at('aS', 4, () => [0, 0, 1, 0]); this.dyn.setUsage(THREE.DynamicDrawUsage);
    const u = this.u = { uT: U.uT, pic: { value: pic }, uM: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uV: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uHe: { value: new THREE.Vector4() }, uFo: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uAs: { value: 1 }, uMoon: U.uMoon };
    const vs = HANG.replace('in vec3 aA,aB;', 'in vec4 aA;in vec3 aB;').replaceAll('aA-', 'aA.xyz-').replace('aB-aA', 'aB-aA.xyz').replace('mix(aA,aB,u)', 'mix(aA.xyz,aB,u)').replace('aA.w0', 'aA.w');
    const cloth = new THREE.Mesh(geo, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: u, vertexShader: `${vs} void main(){W=hang();v=aU.xy+vec2(position.x,position.y)*aU.zw;v.y=1.-v.y;vec4 e=viewMatrix*vec4(W,1.);z=-e.z*.01;gl_Position=clip=projectionMatrix*e;}`,
      fragmentShader: `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;uniform sampler2D pic;uniform vec4 uHe,uFo[4];uniform float uAs;in vec2 v;in float z,lit;in vec3 W;in vec4 clip;
        void main(){vec4 c=texture(pic,v);if(c.a<.5)discard;vec2 n=clip.xy;
          // the hero shows through in strokes when a sheet hangs in front of him
          if(uHe.w>0.&&z<uHe.z-.0012){vec2 q=(n-uHe.xy)*vec2(uAs,1.)/uHe.w;float r=length(q*vec2(1.5,1.));if(r<1.&&fract((gl_FragCoord.x+gl_FragCoord.y)/9.)<mix(.72,.0,smoothstep(.55,1.,r)))discard;}
          vec3 k=c.rgb*(.80+.34*clamp(.5+lit*.7,0.,1.));
          // whatever stands behind it darkens the cloth in its own shape
          for(int i=0;i<4;i++){if(uFo[i].w<=0.)continue;float dz=uFo[i].z-z;if(dz<.0015||dz>.05)continue;vec2 q=(n-uFo[i].xy)*vec2(uAs,1.)/uFo[i].w;float b=length(vec2(q.x*2.3,max(abs(q.y+.12)-.42,0.)*1.9+abs(q.y+.12)*.35)),h=length((q-vec2(0.,.62))*vec2(3.1,3.));float m=max(smoothstep(.52,.30,b),smoothstep(.86,.55,h));k*=1.-m*.62*smoothstep(.05,.012,dz);}
          oC=vec4(k*.92,1.);oG=vec4(.5,.5,z,1.);}` })); cloth.frustumCulled = false; cloth.renderOrder = 3; scene.add(cloth);
    // the same cloth laid flat along the moonlight
    const shade = new THREE.Mesh(geo, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendEquation: THREE.AddEquation, vertexShader: `uniform vec3 uMoon;${vs} void main(){vec3 p=hang();float h=max(0.,p.y-aA.w);p-=uMoon*(h/uMoon.y);p.y=aA.w+.02;v=aU.xy+vec2(position.x,position.y)*aU.zw;v.y=1.-v.y;z=0.;W=p;gl_Position=clip=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;uniform sampler2D pic;in vec2 v;in float z,lit;in vec3 W;in vec4 clip;void main(){if(texture(pic,v).a<.5)discard;oC=vec4(.40,.42,.47,1.);oG=vec4(1.);}` })); shade.frustumCulled = false; shade.renderOrder = -3; scene.add(shade);
    this.posts(scene, P, R, atlas, u, yaw); this.near = [];
  }
  posts(scene, P, R, atlas, u, yaw) {
    const V = [], T = [], I = [], sV = [], sI = [], cx = Math.cos(yaw), sx = -Math.sin(yaw), M = this.U.uMoon.value; const quad = (A, B, C, D, uv) => { const k = V.length / 3; for (const q of [A, B, C, D]) V.push(...q); T.push(uv[0], 1 - uv[1] - uv[3], uv[0] + uv[2], 1 - uv[1] - uv[3], uv[0] + uv[2], 1 - uv[1], uv[0], 1 - uv[1]); I.push(k, k + 1, k + 2, k, k + 2, k + 3); };
    for (const { p, h, k } of P) { const uv = atlas[k], w = h * uv[4] / 2; quad([p.x - cx * w, p.y - .05, p.z - sx * w], [p.x + cx * w, p.y - .05, p.z + sx * w], [p.x + cx * w, p.y + h, p.z + sx * w], [p.x - cx * w, p.y + h, p.z - sx * w], uv);
      const q = sV.length / 3, r = Math.min(.16, h * .022), lx = -M.x / M.y * h, lz = -M.z / M.y * h, l = Math.hypot(lx, lz), nx = -lz / l * r, nz = lx / l * r; sV.push(p.x - nx, p.y + .02, p.z - nz, p.x + nx, p.y + .02, p.z + nz, p.x + lx + nx * .7, p.y + .02, p.z + lz + nz * .7, p.x + lx - nx * .7, p.y + .02, p.z + lz - nz * .7); sI.push(q, q + 1, q + 2, q, q + 2, q + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I);
    const pole = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: u, vertexShader: `out vec2 v;out float z;void main(){v=uv;vec4 e=viewMatrix*vec4(position,1.);z=-e.z*.01;gl_Position=projectionMatrix*e;}`, fragmentShader: `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;uniform sampler2D pic;in vec2 v;in float z;void main(){vec4 c=texture(pic,v);if(c.a<.5)discard;oC=vec4(c.rgb*.9,1.);oG=vec4(.5,.5,z,1.);}` })); pole.frustumCulled = false; pole.renderOrder = 3; scene.add(pole);
    const rv = [], ri = []; for (const { on, r } of R) for (let i = 0; i < 9; i++) { const a = on(i / 9), b = on((i + 1) / 9), k = rv.length / 3; rv.push(a.x, a.y - r, a.z, b.x, b.y - r, b.z, b.x, b.y + r, b.z, a.x, a.y + r, a.z); ri.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(rv, 3)); rg.setIndex(ri); const rope = new THREE.Mesh(rg, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: `out float z;void main(){vec4 e=viewMatrix*vec4(position,1.);z=-e.z*.01;gl_Position=projectionMatrix*e;}`, fragmentShader: `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in float z;void main(){oC=vec4(.33,.28,.20,1.);oG=vec4(.5,.5,z,1.);}` })); rope.frustumCulled = false; rope.renderOrder = 3; scene.add(rope);
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sV, 3)); sg.setIndex(sI); const sh = new THREE.Mesh(sg, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, vertexShader: `void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`, fragmentShader: `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;void main(){oC=vec4(.42,.44,.49,1.);oG=vec4(1.);}` })); sh.frustumCulled = false; sh.renderOrder = -3; scene.add(sh);
  }
  // cut down what the sword reaches
  strike(game, reach = 2.7, arc = -.1) { const p = game.pos, fx = Math.sin(game.face), fz = Math.cos(game.face); let n = 0; for (const s of this.sheets) { if (s.cut || s.big) continue; const dx = s.x - p.x, dz = s.z - p.z, l = Math.hypot(dx, dz); if (l < reach && (dx * fx + dz * fz) / (l || 1) > arc) { s.cut = this.U.uT.value + n * .05; s.side = Math.sign(fx * s.n[0] + fz * s.n[1]) || 1; n++; } } return n; }
  update(dt, game, cam, asp, sound) {
    const p = game.pos, who = [{ x: p.x, y: p.y, z: p.z, vx: game.vel[0], vz: game.vel[1], r: .95 }], near = game.foes.filter(f => !f.dead && Math.hypot(f.x - p.x, f.z - p.z) < 26).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)).slice(0, 4);
    for (const f of near) { const o = f.lab ||= { x: f.x, z: f.z, vx: 0, vz: 0 }; o.vx += ((f.x - o.x) / (dt || .016) - o.vx) * Math.min(1, dt * 12); o.vz += ((f.z - o.z) / (dt || .016) - o.vz) * Math.min(1, dt * 12); o.x = f.x; o.z = f.z; if (who.length < 4) who.push({ x: f.x, y: f.y, z: f.z, vx: o.vx, vz: o.vz, r: 1.15 }); }
    for (let i = 0; i < 4; i++) { const w = who[i]; if (w) { this.u.uM.value[i].set(w.x, w.y, w.z, w.r); this.u.uV.value[i].set(w.vx, 0, w.vz, 0); } else this.u.uM.value[i].w = 0; }
    const v = this.tmp ||= new THREE.Vector3(), sc = (x, y, z, h, o) => { v.set(x, y + h * .5, z).applyMatrix4(cam.matrixWorldInverse); const d = -v.z * .01; v.applyMatrix4(cam.projectionMatrix); o.set(v.x, v.y, d, h * .5 * .73 * cam.projectionMatrix.elements[5]); };
    sc(p.x, p.y, p.z, 2.5, this.u.uHe.value); this.u.uAs.value = asp; for (let i = 0; i < 4; i++) { const f = near[i]; if (f && f.state !== 'coffin' && f.state !== 'sleep0') sc(f.x, f.y, f.z, f.hound ? 1.5 : 2.6, this.u.uFo.value[i]); else this.u.uFo.value[i].w = 0; }
    // each sheet is a small spring; running through one kicks it
    let kick = 0; const A = this.dyn.array; this.sheets.forEach((s, i) => { let f = -26 * s.s - 3.1 * s.v; for (const w of who) { const dx = w.x - s.x, dz = w.z - s.z; if (Math.abs(dx) > s.w + 2 || Math.abs(dz) > s.w + 2) continue; const al = dx * s.t[0] + dz * s.t[1], ac = dx * s.n[0] + dz * s.n[1], sp = w.vx * s.n[0] + w.vz * s.n[1]; if (Math.abs(al) < s.w / 2 + .5 && Math.abs(ac) < .8) { f += sp * (s.big ? 2.2 : 6.5); if (w === who[0] && !s.cut) { const q = Math.sign(ac); if (s.side0 && q !== s.side0 && Math.abs(sp) > 1.2) kick = Math.max(kick, Math.abs(sp)); s.side0 = q; } } else if (w === who[0]) s.side0 = 0; }
      s.v += f * dt; s.v = Math.max(-9, Math.min(9, s.v)); s.s += s.v * dt; s.s = Math.max(-1.2, Math.min(1.2, s.s)); A[i * 4] = s.s; A[i * 4 + 1] = s.cut; A[i * 4 + 2] = s.side; }); this.dyn.needsUpdate = true; if (kick) sound?.(kick);
  }
}
