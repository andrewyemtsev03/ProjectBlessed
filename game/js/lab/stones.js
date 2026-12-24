// stones.js: hundreds of blank headstones that fall like dominoes. They never block: whoever runs into one starts the row.
import * as THREE from 'three';
const H = 1.34, W = .80, D = .20, CELL = 2;

export class Stones {
  constructor(scene, U, list, hgt) {
    this.U = U; this.S = list.map(([x, z, r, s]) => ({ x, z, y: hgt(x, z), r, s, n: [Math.sin(r), Math.cos(r)], a: 0, w: 0, d: 0, end: 1.5, state: 0 })); this.box = new Map(); this.S.forEach((s, i) => { const k = Math.floor(s.x / CELL) + ',' + Math.floor(s.z / CELL); (this.box.get(k) || this.box.set(k, []).get(k)).push(i); }); this.go = new Set(); this.sound = 0;
    // a slab with a worn round head, foot at zero
    const sh = new THREE.Shape(), w = W / 2, t = H - .2; sh.moveTo(-w, 0); sh.lineTo(w, 0); sh.lineTo(w * .97, t); sh.quadraticCurveTo(w * .8, H, 0, H); sh.quadraticCurveTo(-w * .8, H, -w * .97, t); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: D, bevelEnabled: false, curveSegments: 5 }).translate(0, 0, -D / 2), n = this.S.length;
    const vs = `out vec3 N,P,L,Q,M;out float z,id;void main(){mat4 m=instanceMatrix;vec4 w=m*vec4(position,1.);N=normalize(mat3(m)*normal);M=normal;Q=position;P=w.xyz;id=fract(m[3].x*.731+m[3].z*.417);L=position+vec3(m[3].x*3.1,0.,m[3].z*2.3);vec4 e=viewMatrix*w;z=-e.z*.01;gl_Position=projectionMatrix*e;}`;
    const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { uMoon: U.uMoon, uDL: U.uDL, uDC: U.uDC, uLM: U.uLM, uLMo: U.uLMo, uHero: U.uHero, uKey: U.uKey }, vertexShader: vs, fragmentShader: `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;uniform vec3 uMoon,uHero;uniform float uKey;uniform sampler2D uLM;uniform vec4 uLMo;uniform vec4 uDL[4];uniform vec3 uDC[4];in vec3 N,P,L,Q,M;in float z,id;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){vec3 q=normalize(N);float w=${(W / 2).toFixed(3)},t=${(H - .2).toFixed(3)},fr=step(.5,abs(M.z));
        // sawn pale stone: a cut frame around a blank face, streaked by rain, worn and darker at the foot
        float d=Q.y<t?w-abs(Q.x):(1.-length(vec2(Q.x/w,(Q.y-t)/.2)))*.16;d+=(n(L.xy*9.)-.5)*.018;
        float a=n(L.xy*3.1+L.z*5.),sp=n(L.xy*26.+L.z*31.),st=n(vec2(L.x*17.+id*9.,L.y*1.3)),ch=smoothstep(.70,.78,n(L.xy*7.+id*30.));
        vec3 base=mix(vec3(.50,.47,.42),vec3(.72,.68,.60),a)*mix(.86,1.08,id);base*=1.-.30*smoothstep(.55,.85,st)*fr-.22*step(.72,sp);base*=mix(.55,1.,smoothstep(0.,.42,Q.y+(a-.5)*.3));base=mix(base,base*vec3(.62,.70,.50),smoothstep(.55,.8,n(L.xy*2.3+9.))*.5);
        float ln=smoothstep(.022,.010,abs(d-.085)),in_=step(.085,d);base*=mix(1.,mix(1.,.90,in_),fr);base*=1.-.70*ln*fr;base*=1.-.42*ch*fr*in_;base*=1.-.65*smoothstep(.016,.004,d)*fr;base+=vec3(.20,.21,.22)*smoothstep(.030,.018,d)*smoothstep(.012,.020,d)*fr*step(.3,Q.y);
        float l=dot(q,uMoon);vec3 c=base*(vec3(.17,.20,.25)+vec3(.74,.80,.88)*(smoothstep(.0,.30,l)*.30+max(l,0.)*.42));c*=q.y>.6?1.25:1.;
        {vec4 lm=texture(uLM,(P.xz-uLMo.xy)*uLMo.zw);if(lm.r>.003){vec3 e=normalize(vec3(lm.g/lm.r,lm.a/lm.r-P.y,lm.b/lm.r));c+=base*vec3(1.35,.72,.30)*lm.r/(1.+lm.r*.5)*(.16+.95*max(0.,dot(q,e)));}}
        {vec3 e=uHero+vec3(0.,1.,0.)-P;float k=max(0.,1.-length(e)/7.);c+=base*vec3(1.,.76,.46)*uKey*k*k*(.25+.9*max(0.,dot(q,normalize(e))));}
        for(int i=0;i<4;i++){if(uDL[i].w<=0.)continue;vec3 e=uDL[i].xyz-P;float k=max(0.,1.-length(e)/uDL[i].w);c+=base*uDC[i]*k*k*max(.15,dot(q,normalize(e)))*1.5;}oC=vec4(c,1.);oG=vec4((mat3(viewMatrix)*q).xy*.5+.5,z,.31);}` });
    this.m = new THREE.InstancedMesh(g, m, n); this.m.frustumCulled = false; this.m.renderOrder = 3; this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(this.m);
    const base = new THREE.InstancedBufferAttribute(new Float32Array(this.S.map(s => s.y)), 1); g.setAttribute('aY', base);
    this.sh = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, uniforms: { uMoon: U.uMoon }, vertexShader: `in float aY;uniform vec3 uMoon;void main(){vec3 p=(instanceMatrix*vec4(position,1.)).xyz;p-=uMoon*(max(0.,p.y-aY)/uMoon.y);p.y=aY+.02;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;void main(){oC=vec4(.44,.45,.50,1.);oG=vec4(1.);}` }), n); this.sh.instanceMatrix = this.m.instanceMatrix; this.sh.frustumCulled = false; this.sh.renderOrder = -3; scene.add(this.sh);
    this.o = new THREE.Object3D(); this.o.rotation.order = 'YXZ'; this.S.forEach((_, i) => this.put(i)); this.m.instanceMatrix.needsUpdate = true;
  }
  put(i) { const s = this.S[i], o = this.o, k = s.d * D / 2 * s.s; o.position.set(s.x, s.y, s.z); o.rotation.set(s.a * s.d, s.r, 0); o.scale.setScalar(s.s); o.updateMatrix(); // it turns over its front or back foot
    const e = o.matrix.elements, c = Math.cos(s.a), n = Math.sin(s.a); e[12] += s.n[0] * k * (1 - c); e[14] += s.n[1] * k * (1 - c); e[13] += Math.abs(k) * n; this.m.setMatrixAt(i, o.matrix); }
  near(x, z, r, f) { for (let i = Math.floor((x - r) / CELL); i <= (x + r) / CELL; i++) for (let j = Math.floor((z - r) / CELL); j <= (z + r) / CELL; j++) for (const k of this.box.get(i + ',' + j) || []) f(this.S[k], k); }
  tip(s, k, dx, dz, w) { if (s.state) return false; s.state = 1; s.d = Math.sign(dx * s.n[0] + dz * s.n[1]) || 1; s.a = .03; s.w = w; s.end = 1.54; this.go.add(k); return true; }
  strike(game) { const p = game.pos, fx = Math.sin(game.face), fz = Math.cos(game.face); let n = 0; this.near(p.x, p.z, 2.8, (s, k) => { const dx = s.x - p.x, dz = s.z - p.z, l = Math.hypot(dx, dz) || 1; if (l < 2.7 && (dx * fx + dz * fz) / l > -.1 && Math.abs(s.y - p.y) < 1.5 && this.tip(s, k, dx, dz, 3.4)) n++; }); return n; }
  update(dt, game, snd) {
    const who = [[game.pos.x, game.pos.z, game.pos.y, game.vel[0], game.vel[1], .62]]; for (const f of game.foes) if (!f.dead && f.state !== 'sleep' && f.state !== 'coffin' && Math.hypot(f.x - game.pos.x, f.z - game.pos.z) < 24) { const o = f.tomb ||= { x: f.x, z: f.z }; who.push([f.x, f.z, f.y, (f.x - o.x) / (dt || .016), (f.z - o.z) / (dt || .016), .8]); o.x = f.x; o.z = f.z; }
    for (const [x, z, y, vx, vz, r] of who) { const v = Math.hypot(vx, vz); if (v < .6) continue; this.near(x, z, r + .3, (s, k) => { const dx = s.x - x, dz = s.z - z; if (Math.hypot(dx, dz) < r && Math.abs(s.y - y) < 1.2) this.tip(s, k, dx * .5 + vx * .4, dz * .5 + vz * .4, .8 + Math.min(4, v * .3)); }); }
    this.sound -= dt; for (const k of [...this.go]) {
      const s = this.S[k], h = H * s.s, a0 = s.a; s.w += 13.5 * Math.sin(s.a + .05) * dt; s.a += s.w * dt; const nx = s.n[0] * s.d, nz = s.n[1] * s.d, reach = h * Math.sin(Math.min(s.a, 1.57)) + .1;
      this.near(s.x + nx * h * .6, s.z + nz * h * .6, h, (q, j) => { if (j === k) return; const dx = q.x - s.x, dz = q.z - s.z, al = dx * nx + dz * nz, la = Math.abs(dx * nz - dz * nx); if (al < .08 || la > (W + .04) * s.s || Math.abs(q.y - s.y) > .7) return; if (!q.state) { if (al < reach) { this.tip(q, j, nx, nz, s.w * .62 + .5); s.w *= .72; this.clack(snd, q, s.w * .12); } } else if (al < h * .98) s.end = Math.min(s.end, 1.33 + .1 * al); });
      if (s.a >= s.end) { s.a = s.end; if (s.w > 1.1) { this.clack(snd, s, s.w * .15); if (Math.hypot(s.x - game.pos.x, s.z - game.pos.z) < 14) game.scatter(s.x + nx * h * .7, s.y, s.z + nz * h * .7, 2, [0xa89f8e, 0x746d60], { v: 1.1, h: .04, up: .9, l: .35, s: R => [.04 + R() * .04, .02, .04 + R() * .04] }); s.w *= -.16; s.a -= .001; } else { s.state = 2; s.w = 0; this.go.delete(k); } }
      if (s.a !== a0) { this.put(k); this.dirty = true; }
    }
    if (this.dirty) { this.m.instanceMatrix.needsUpdate = true; this.dirty = false; }
  }
  clack(snd, s, g) { if (this.sound > 0) return; this.sound = .028; snd.play('stone', { at: [s.x, s.z], g: Math.min(1.5, .5 + g * 1.6), r: .52 + Math.random() * .16, w: .05, far: 15, vary: .1 }); }
}
