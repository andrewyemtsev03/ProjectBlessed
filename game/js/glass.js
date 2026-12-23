// glass.js: draws the rose window on the graphics card. The shapes are sent once; after that a frame is a dozen draw calls.
import { MODE, landscape, marks, emblems } from './tree-art.js';
import { WORLDS } from './tree-worlds.js';
import * as THREE from 'three';
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const HEAD = `precision highp float;uniform vec4 uV;uniform float uS,uZ;`; // uV: centre, clip units per world unit; uS: pixels per world unit; uZ: 0 far, 1 near
const VS = b => `${HEAD}${b}`, POS = 'vec4((p-uV.xy)*vec2(uV.z,-uV.w),0.,1.)';
const FS = b => `${HEAD}out vec4 o;${b}`;
const GRAIN = `uniform sampler2D uG;vec3 age(vec3 c,vec2 w){float g=texture(uG,w/435.).r;c*=1.+(g-.5)*1.25;return c*mix(1.,.71,clamp((length(w)-500.)/2700.,0.,1.));}`;

export class Glass {
  constructor(canvas, T) {
    this.T = T; const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' }); r.autoClear = true; r.setClearColor(0x070505, 1); r.sortObjects = true; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.debug.checkShaderErrors = !!window.__test;
    this.scene = new THREE.Scene(); this.cam = new THREE.Camera(); this.u = { uModes: { value: new THREE.Vector3() }, uThird: { value: T.extent / 3 }, uV: { value: new THREE.Vector4() }, uS: { value: 1 }, uZ: { value: 0 } }; this.n = 0;
  }
  mat(vs, fs, u = {}, o = {}) { return new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS(vs), fragmentShader: FS(fs), uniforms: { ...this.u, ...u }, depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, ...o }); }
  add(g, m) { if (!g.index) g.setIndex(Array.from({ length: g.attributes.p.count }, (_, i) => i)); const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = this.n++; this.scene.add(q); return q; }
  quad() { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('q', new THREE.BufferAttribute(new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; }
  tex(c, rep) { const t = new THREE.CanvasTexture(c); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
  // round-ended strokes, smooth at any zoom. L: [ax, ay, bx, by, distance so far]
  segs(L, dyn) { const g = this.quad(), n = dyn || L.length; g.setAttribute('s', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); g.setAttribute('d', new THREE.InstancedBufferAttribute(new Float32Array(n), 1)); this.put(g, L); return g; }
  put(g, L) { const s = g.attributes.s, d = g.attributes.d; L.forEach((q, i) => { s.setXYZW(i, q[0], q[1], q[2], q[3]); d.setX(i, q[4] || 0); }); s.needsUpdate = d.needsUpdate = true; g.instanceCount = L.length; }
  stroke(g, color, w, min, o = {}) { return this.add(g, this.mat(`in vec2 q;in vec4 s;in float d;uniform float w,mn;out vec2 v;flat out vec2 l;out vec2 linePos;out float dd;void main(){vec2 e=s.zw-s.xy;float L=max(length(e),.001);vec2 t=e/L;float h=max(w*uS,max(mn,1.))*.5/uS${o.soft ? '' : '+1./uS'};float x=q.x<0.?-h:L+h;v=vec2(x,q.y*h);l=vec2(L,h);dd=d;vec2 p=s.xy+t*x+vec2(-t.y,t.x)*q.y*h;linePos=p;gl_Position=${POS};}`, `in vec2 v;flat in vec2 l;in float dd;in vec2 linePos;uniform vec3 uModes;uniform float uThird;uniform vec4 c;uniform float w,mn;void main(){float x=v.x-clamp(v.x,0.,l.x),r=length(vec2(x,v.y))*uS,px=max(w*uS,mn),h=max(px,1.)*.5;${o.soft ? 'float a=1.-clamp(r/h,0.,1.);a*=a;' : 'float a=clamp(h-r+.5,0.,1.)*min(1.,px);'}${o.dash ? 'float pr=max(36.*uS,10.);if(fract((dd+clamp(v.x,0.,l.x))*uS/pr)>.58)discard;' : ''}a*=c.a;if(a<.004)discard;vec3 color=c.rgb;
      ${o.road ? `float mode=uModes[min(2,int(length(linePos)/uThird))];
        if(mode==1.)color=${o.road===1?'vec3(.01,.015,.12)':'vec3(.27,.86,1.)'};
        if(mode==2.){color=${o.road===1?'vec3(1.,.917,.764)':'vec3(.105,.075,.09)'};a*=${o.road===1?'.77':'.9+.1*sin(linePos.y*.55+linePos.x*.45)'};}
      ` : ''}
      o=vec4(color*a,a);}`, { w: { value: w }, mn: { value: min }, c: { value: new THREE.Vector4(...color) } }, o.soft ? { blendDst: THREE.OneMinusSrcColorFactor } : {})); }
  curve(e, off = 0) { const N = this.T.n, a = N[e[0]], b = N[e[1]], dx = b.x - a.x, dy = b.y - a.y, cx = (a.x + b.x) / 2 + dy * e[2], cy = (a.y + b.y) / 2 - dx * e[2]; let ax = a.x, ay = a.y; if (a.t === 4) { const l = Math.hypot(dx, dy); ax += dx / l * 205; ay += dy / l * 205; } const n = e[2] ? clamp(Math.ceil(Math.hypot(dx, dy) * (.4 + Math.abs(e[2]) * 5) / 26), 2, 12) : 1, o = []; let px = ax, py = ay; for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t, x = n === 1 ? b.x : u * u * ax + 2 * u * t * cx + t * t * b.x, y = n === 1 ? b.y : u * u * ay + 2 * u * t * cy + t * t * b.y; o.push([px, py, x, y, off]); off += Math.hypot(x - px, y - py); px = x; py = y; } o.len = off; return o; }

  recolor() {
    const { n, order } = this.T;
    this.u.uModes.value.set(...order.map(id => MODE[id]));
    this.center.material.uniforms.t.value = this.art[order[0]].heart;
    for (const m of this.names) m.material.uniforms.t.value = this.art[order[2]].names;
    order.forEach((id, i) => this.palette.value[i].set(...WORLDS[id].color.map(c => c / 255)));
    this.ids.forEach((id, i) => {
      const node = n[id], color = this.palette.value[node.band];
      this.beads.setXYZW(i, color.x, color.y, color.z, node.i ?? -1);
    });
    this.beads.needsUpdate = true;
  }
  build(icons, heart, names, grain, HUE, paintings) {
    const T = this.T, P = T.d.p, { TOP } = T.d.R, D = Math.PI / 180; let z = 7; const rnd = () => { z = (z * 16807) % 2147483647; return z / 2147483647; }, hue = r => HUE[r].map(v => v / 255), G = { uG: { value: this.tex(grain, true) } };
    // dark stone behind everything
    const flat = (V, col) => { const g = new THREE.BufferGeometry(); g.setAttribute('p', new THREE.BufferAttribute(new Float32Array(V), 2)); return this.add(g, this.mat(`in vec2 p;out vec2 w;void main(){w=p;gl_Position=${POS};}`, `in vec2 w;uniform vec3 c;${GRAIN}void main(){o=vec4(age(c,w),1.);}`, { ...G, c: { value: new THREE.Vector3(...col) } }, { transparent: true })); }, disc = (V, x, y, R, n = 96) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU; V.push(x, y, x + Math.sin(a) * R, y + Math.cos(a) * R, x + Math.sin(b) * R, y + Math.cos(b) * R); } }, ringL = (L, x, y, R, n = 72) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU; L.push([x + Math.sin(a) * R, y + Math.cos(a) * R, x + Math.sin(b) * R, y + Math.cos(b) * R]); } };
    const back = [], rim = []; disc(back, 0, 0, TOP + 70, 200); for (const p of P) if (p.o) { disc(back, p.x, p.y, p.rr + 46); ringL(rim, p.x, p.y, p.rr + 46); } ringL(rim, 0, 0, TOP + 70, 200); this.stroke(this.segs(rim), [.33, .26, .18, 1], 12, 1); flat(back, [.165, .13, .102]);
    // the panes: every shard knows its light, its colour and how bright its own glass is
    const pos = [], col = [], own = [], came = [], seen = new Set(), arch = [], stone = [], at0 = []; const line = (a, b) => { const k = [a, b].map(q => q.map(v => v.toFixed(1)).join()).sort().join(';'); if (seen.has(k)) return; seen.add(k); came.push([...a, ...b]); };
    P.forEach((p, n) => {
      const at = p.o ? (u, v) => { const a = u * TAU, r = p.rr * v; return [p.x + Math.sin(a) * r, p.y - Math.cos(a) * r]; } : (u, v) => { const a = (p.a0 + (p.a1 - p.a0) * u) * D, r = p.r0 + (p.r1 - p.r0) * v; return [Math.sin(a) * r, -Math.cos(a) * r]; };
      const nu = p.o ? (p.o > 1 ? 16 : 10) : 4, nv = p.o ? (p.o > 1 ? 5 : 3) : 4, Q = [], h = hue(p.r); for (let v = 0; v <= nv; v++) { Q.push([]); for (let u = 0; u <= nu; u++) { const eu = u === 0 || u === nu ? 0 : 1, ev = v === 0 || v === nv ? 0 : 1; Q[v].push(p.o && u === nu ? Q[v][0] : at((u + (rnd() - .5) * (p.o ? (v ? .5 : 0) : .62 * eu)) / nu, (v + (rnd() - .5) * .62 * ev) / nv)); } }
      const tri = (a, b, c) => { const q = rnd() * 6 | 0; for (const t of [a, b, c]) { pos.push(...t); col.push(...h); own.push(n, q, (t[0] - p.x) / 230, (t[1] - p.y) / 230); } line(a, b); line(b, c); line(c, a); };
      for (let v = 0; v < nv; v++) for (let u = 0; u < nu; u++) { const a = Q[v][u], b = Q[v][u + 1], c = Q[v + 1][u + 1], d = Q[v + 1][u]; if (rnd() < .5) { tri(a, b, c); tri(a, c, d); } else { tri(a, b, d); tri(b, c, d); } }
      if (p.o) { ringL(arch, p.x, p.y, p.rr); return; }
      const m = .055, A = [], bz = (q, n) => { for (let i = 1; i <= n; i++) { const t = i / n, k = 1 - t; A.push(q.length === 4 ? at(k ** 3 * q[0][0] + 3 * k * k * t * q[1][0] + 3 * k * t * t * q[2][0] + t ** 3 * q[3][0], k ** 3 * q[0][1] + 3 * k * k * t * q[1][1] + 3 * k * t * t * q[2][1] + t ** 3 * q[3][1]) : at(k * k * q[0][0] + 2 * k * t * q[1][0] + t * t * q[2][0], k * k * q[0][1] + 2 * k * t * q[1][1] + t * t * q[2][1])); } };
      for (let i = 0; i <= 6; i++) A.push(at(m + (1 - 2 * m) * i / 6, .06)); A.push(at(1 - m, .70)); if (p.k % 2) { bz([[1 - m, .70], [1 - m, .86], [.76, .945], [.5, .945]], 9); bz([[.5, .945], [.24, .945], [m, .86], [m, .70]], 9); } else { bz([[1 - m, .70], [1 - m, .86], [.5, .965]], 8); bz([[.5, .965], [m, .86], [m, .70]], 8); }
      const O = []; for (let i = 0; i <= 8; i++) O.push(at(i / 8, 0)); for (let i = 8; i >= 0; i--) O.push(at(i / 8, 1)); const V = q => q.map(t => new THREE.Vector2(...t)), all = [...O, ...A]; for (const f of THREE.ShapeUtils.triangulateShape(V(O), [V(A).reverse()].map(h => h))) for (const i of f) { const q = i < O.length ? O[i] : A[A.length - 1 - (i - O.length)]; stone.push(...q); } void all; A.forEach((q, i) => { const b = A[(i + 1) % A.length]; if (Math.hypot(q[0] - b[0], q[1] - b[1]) > .01) arch.push([...q, ...b]); }); });
    this.palette = { value: Array.from({length: 3}, () => new THREE.Vector3()) };
    this.lit = new Float32Array(P.length); this.litT = new THREE.DataTexture(this.lit, P.length, 1, THREE.RedFormat, THREE.FloatType); this.litT.minFilter = this.litT.magFilter = THREE.NearestFilter; const LT = { uL: { value: this.litT } };
    { const g = new THREE.BufferGeometry(); g.setAttribute('p', new THREE.BufferAttribute(new Float32Array(pos), 2)); g.setAttribute('h', new THREE.BufferAttribute(new Float32Array(col), 3)); g.setAttribute('k', new THREE.BufferAttribute(new Float32Array(own), 4)); this.add(g, this.mat(`in vec2 p;in vec3 h;in vec4 k;uniform sampler2D uL;out vec2 w,g;flat out vec3 c;flat out vec2 b;void main(){w=p;g=k.zw;c=h;float q=k.y;b=vec2(texelFetch(uL,ivec2(int(k.x+.5),0),0).r,q);gl_Position=${POS};}`, `in vec2 w,g;flat in vec3 c;flat in vec2 b;
      ${GRAIN}void main(){vec3 ink=vec3(.965,.655,.255);float q=b.y,l=b.x,dim=(.15+.052*q+.0036*q*q)*(1.-.42*uZ),lit=(.44+.098*q+.004*q*q)*(.22+.78*l)*(1.-.22*uZ);vec3 tint=mix(ink,c,.12);vec3 k=tint*mix(dim,max(dim,lit),smoothstep(0.,.05,l));k+=tint*(.40-.22*uZ)*l*max(0.,1.-length(g))*step(.3,l);o=vec4(age(k,w),1.);}`, { ...G, ...LT })); }
    this.stroke(this.segs(came), [.04, .027, .024, .85], 3.4, .35);
    // a faint figure in every light
    this.at = { value: this.tex(icons) }; this.at.value.anisotropy = 8; const ATLAS = `uniform sampler2D uA;float ico(float i,vec2 v){if(abs(v.x)>1.||abs(v.y)>1.)return 0.;vec2 c=vec2(mod(i,18.),floor(i/18.));return texture(uA,(c+v*.5+.5)*88./vec2(1584.,1320.)).a;}`;
    { const g = this.quad(), F = P.map((p, i) => [p.x, p.y, p.o > 1 ? 165 : 84, p.i, i, p.key]).filter(q => !q[5]); g.setAttribute('a', new THREE.InstancedBufferAttribute(new Float32Array(F.flatMap(q => q.slice(0, 4))), 4)); g.setAttribute('n', new THREE.InstancedBufferAttribute(new Float32Array(F.map(q => q[4])), 1)); g.instanceCount = F.length; this.add(g, this.mat(`in vec2 q;in vec4 a;in float n;uniform sampler2D uL;out vec2 v;flat out float i,l;void main(){v=q;i=a.w;l=texelFetch(uL,ivec2(int(n+.5),0),0).r;vec2 p=a.xy+q*a.z;gl_Position=${POS};}`, `in vec2 v;flat in float i,l;${ATLAS}void main(){float a=ico(i,v)*(.10+.10*l);o=vec4((l>.45?vec3(.08,.05,.03):vec3(.89,.81,.64))*a,a);}`, { ...LT, uA: this.at })); }
    flat(stone, [.173, .137, .106]); const ar = this.segs(arch); this.stroke(ar, [.024, .016, .016, 1], 11, .8); this.stroke(ar, [.478, .38, .259, 1], 3, .6);
    // Composite a continuous landscape over the cathedral only in its own bands.
    const world = this.quad(); world.instanceCount = 1;
    this.add(world, this.mat(`in vec2 q;out vec2 w;void main(){vec2 p=q*3060.;w=p;gl_Position=${POS};}`, landscape,
      { uRetro: { value: this.tex(paintings.retro) }, uInk: { value: this.tex(paintings.ink) } }));
    // lead, light, and the road under the pointer
    const all = this.segs(T.e.flatMap(e => this.curve(e))); this.stroke(all, [.02, .012, .012, 1], 13, 1.6, { road: 1 }); this.stroke(all, [.647, .541, .369, 1], 3.6, .7, { road: 2 });
    this.on = this.segs([], T.e.length * 6); this.stroke(this.on, [.23, .13, .04, 1], 46, 9, { soft: 1 }); this.stroke(this.on, [1, .714, .282, 1], 9, 2.2); this.stroke(this.on, [1, .94, .77, 1], 3.6, .9); this.plan = this.segs([], 600); this.planM = this.stroke(this.plan, [1, .886, .627, 1], 8, 2, { dash: 1 });
    // pictures: the hero, and the names around the rim
    const pic = (t, box, cut = [0, 1]) => { const g = this.quad(); g.setAttribute('a', new THREE.InstancedBufferAttribute(new Float32Array([0]), 1)); g.instanceCount = 1; return this.add(g, this.mat(`in vec2 q;in float a;uniform vec4 b;uniform vec3 r;uniform vec2 ct;out vec2 v;void main(){v=vec2(q.x*.5+.5,ct.x+(q.y*.5+.5)*ct.y);vec2 e=q*b.zw*r.z;vec2 p=b.xy+vec2(e.x*r.x-e.y*r.y,e.x*r.y+e.y*r.x)+a;gl_Position=${POS};}`, `in vec2 v;uniform sampler2D t;uniform float k;void main(){vec4 c=texture(t,v);o=vec4(c.rgb*c.a,c.a)*k;}`, { t: { value: t }, b: { value: new THREE.Vector4(...box) }, r: { value: new THREE.Vector3(1, 0, 1) }, ct: { value: new THREE.Vector2(...cut) }, k: { value: 1 } })); };
    const nt = this.tex(names); this.art = { dark: { heart: this.tex(heart), names: nt } };
    for (const id of ['retro','ink']) {
      const art = emblems(id, WORLDS[id].schools.map(s => s[0]));
      this.art[id] = { heart: this.tex(art.heart), names: this.tex(art.names) };
    }
    this.center = pic(this.art.dark.heart, [0, 0, 335, 335]); this.names = HUE.map((_, r) => { const b = r * 60 * D, R = TOP + 715, m = pic(nt, [Math.sin(b) * R, -Math.cos(b) * R, 512, 128], [r / 6, 1 / 6]), f = r > 1 && r < 5 ? b + Math.PI : b; m.material.uniforms.r.value.set(Math.cos(f), Math.sin(f), 1); return m; });
    // every bead is one square; its shape is worked out per pixel
    { const g = this.quad(), N = T.n.filter(n => n.t < 4), SIZE = [11, 14, 25, 46]; this.ids = N.map(n => n.id); g.setAttribute('a', new THREE.InstancedBufferAttribute(new Float32Array(N.flatMap(n => [n.x, n.y, n.local ? 36 : SIZE[n.t], n.local ? 2.4 : n.t])), 4)); g.setAttribute('h', new THREE.InstancedBufferAttribute(new Float32Array(N.flatMap(n => [...hue(n.r), n.i ?? -1])), 4)); this.beads = g.attributes.h; this.recolor(); this.st = new THREE.InstancedBufferAttribute(new Float32Array(N.length * 3), 3); this.st.setUsage(THREE.DynamicDrawUsage); g.setAttribute('s', this.st); g.instanceCount = N.length;
      // s.x: how much it is lit (0 to 1). s.y: ring: 1 planned, 2 too dear, 3 would be lost, +4 under the pointer. s.z: found by the search
      this.add(g, this.mat(`in vec2 q;in vec4 a,h;uniform vec3 uModes;uniform float uThird;in vec3 s;out vec2 v;flat out vec4 A,H;flat out vec3 S;void main(){float far=1.-uZ,R=a.z*(a.w<2.5?1.+.12*far:1.),b=s.x>0.&&s.x<1.?1.:0.;float e=max(R*(a.w>2.2?1.65:1.)+(a.w>1.5?20.:14.),s.z>0.?max(R+20.,9./uS):0.);e=max(e,b*R*5.8)+3./uS;v=q*e;A=vec4(R,a.w,1./uS,uModes[min(2,int(length(a.xy)/uThird+.000001))]);H=h;S=s;vec2 p=a.xy+v;gl_Position=${POS};}`, `in vec2 v;flat in vec4 A,H;flat in vec3 S;${ATLAS}vec4 O;void lay(vec3 c,float a){O=vec4(mix(O.rgb,c,a),a+O.a*(1.-a));}
        // premultiplied by hand at the end
        void main(){O=vec4(0.);float R=A.x,t=A.y,px=A.z,d=length(v),own=step(.001,S.x),b=S.x,far=1.-uZ;vec3 h=H.rgb;
        #define DISC(r) clamp(((r)-d)/px+.5,0.,1.)
        #define RING(r,w,m) clamp((max(w,(m)*px)*.5-abs(d-(r)))/px+.5,0.,1.)*min(1.,max(w,(m)*px)/px)
        ${marks} if(t>2.5){float an=mod(atan(v.x,-v.y)+.392699,.785398)-.392699,u=abs(an);vec2 P=vec2(cos(u),sin(u))*d,a0=vec2(1.46*R,0.),a1=vec2(cos(.392699),sin(.392699))*1.04*R,e=a1-a0;float sd=dot(P-a0,normalize(vec2(e.y,-e.x)));float w=max(4.,.8*px);lay(own>.5?vec3(1.,.94,.77):h*.8,clamp(.5-(sd-w*.5)/px,0.,1.));lay(own>.5?vec3(1.,.71,.28):vec3(.165,.125,.094),clamp(.5-(sd+w*.5)/px,0.,1.));lay(own>.5?min(h*1.2,1.):vec3(.05,.035,.031),DISC(R));lay(own>.5?vec3(1.,.94,.77):vec3(.79,.66,.41),RING(R,5.,.9));lay(own>.5?vec3(.08,.047,.027):vec3(.886,.812,.643),ico(H.a,v/(R*.71)));}
        else if(t>2.2){
          float diamond=(abs(v.x)+abs(v.y))*.7071;
          float edge=diamond-R*1.12;
          vec3 gold=vec3(1.,.86,.53);
          lay(vec3(.04,.025,.024),clamp(.5-(edge-6.)/px,0.,1.));
          lay(own>.5?gold:h,clamp(.5-edge/px,0.,1.));
          lay(own>.5?gold:mix(h*.18,h,far),DISC(R*.9));
          lay(vec3(.05,.027,.02),RING(R*.94,5.,.9));
          lay(own>.5?vec3(.08,.04,.02):vec3(1.,.94,.82),ico(H.a,v/(R*.77))*uZ);
        }
        else if(own>.5){float q=R*(1.+.5*sin(min(1.,b)*3.14159));vec3 c=S.y>2.5&&S.y<3.5||S.y>6.5?vec3(.78,.34,.235):t>.5?min(h*1.25,1.):vec3(1.,.81,.455);lay(c,DISC(q));lay(vec3(1.,.95,.81),RING(q,t>1.5?4.6:3.,.7));if(t>1.5)lay(vec3(1.,.71,.28),RING(q+8.,3.,.6));if(t>.5)lay(vec3(.08,.047,.027),ico(H.a,v/(R*.75))*(t>1.5?smoothstep(.10,.18,1./px*.5):smoothstep(.2,.4,1./px*.5)));}
        else{vec3 pale=h*.6+.34;if(t<.5){lay(mix(vec3(.17,.137,.106),vec3(.70,.604,.424),far),DISC(R));lay(mix(vec3(.643,.549,.384),vec3(.02),far),RING(R,2.6,.5));}else if(t<1.5){lay(mix(vec3(.07,.05,.043),pale,far),DISC(R));lay(mix(h*.72,vec3(.02),far),RING(R,2.8,.5));lay(vec3(.886,.812,.643),.82*uZ*ico(H.a,v/(R*.75)));}else{lay(vec3(.055,.04,.031),DISC(R));lay(h*.42,uZ*RING(R+7.,2.,.5));lay(mix(h,pale,far*.7),RING(R,4.6,1.3));lay(vec3(.886,.812,.643),.95*ico(H.a,v/(R*.75))*smoothstep(.10,.2,1./px*.5));}}
        if(S.y>.5){float m=mod(S.y,4.),hv=step(3.5,S.y);vec3 c=m>2.5?vec3(1.,.60,.48):m>1.5?vec3(.88,.478,.345):vec3(1.,.94,.75);lay(c,RING(R*(t>2.2?1.46:1.)+(t>1.5?11.:6.),mix(3.,5.,hv),mix(1.2,2.,hv)));}
        if(S.z>.5)lay(vec3(.56,.94,1.),RING(max(R*(t>2.2?1.4:1.)+13.,6.*px),6.,2.2));
        vec4 f=vec4(O.rgb*O.a,O.a);if(b>0.&&b<1.){float k=1.-b,r=R+(1.-k*k*k)*R*4.5;f+=vec4(vec3(1.,.84,.51)*k*.9*RING(r,9.*k+1.,1.),0.);}if(f.a+f.r<.004)discard;o=f;}`, { uA: this.at })); }
    this.dirty = true;
  }
  size(w, h, d) { this.r.setPixelRatio(d); this.r.setSize(w, h, false); this.W = w; this.H = h; this.d = d; }
  // what changed since the last picture: only that is sent again
  roads(L, plan, dear) { this.put(this.on, L); this.put(this.plan, plan); this.planM.material.uniforms.c.value.set(...(dear ? [.82, .416, .29, 1] : [1, .886, .627, 1])); }
  draw(x, y, s) { const u = this.u; u.uV.value.set(x, y, 2 * s / this.W, 2 * s / this.H); u.uS.value = s * this.d; u.uZ.value = clamp((s - .17) / .16, 0, 1); const q = clamp(.16 / s, .5, 1.15) * .95; for (const m of this.names) { m.visible = s < .55; m.material.uniforms.r.value.z = q; } this.r.render(this.scene, this.cam); }
}
