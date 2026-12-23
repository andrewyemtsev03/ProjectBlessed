// glass.js: render the skill graph in batches, with separate layers for routes and node states.
import { MODE, board, marks, emblems } from './tree-art.js';
import { WORLDS } from './tree-worlds.js';
import * as THREE from 'three';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const HEAD = `precision highp float;uniform vec4 uV;uniform float uS,uZ;`; // uV: centre, clip units per world unit; uS: pixels per world unit; uZ: 0 far, 1 near
const VS = b => `${HEAD}${b}`, POS = 'vec4((p-uV.xy)*vec2(uV.z,-uV.w),0.,1.)';
const FS = b => `${HEAD}out vec4 o;${b}`;

export class Glass {
  constructor(canvas, T) {
    this.T = T; const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' }); r.autoClear = true; r.setClearColor(0x070505, 1); r.sortObjects = true; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.debug.checkShaderErrors = !!window.__test;
    this.scene = new THREE.Scene(); this.cam = new THREE.Camera(); this.u = { uModes: { value: new THREE.Vector3() }, uThird: { value: T.extent / 3 }, uV: { value: new THREE.Vector4() }, uS: { value: 1 }, uZ: { value: 0 } }; this.n = 0;
  }
  mat(vs, fs, u = {}, o = {}) { return new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS(vs), fragmentShader: FS(fs), uniforms: { ...this.u, ...u }, depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, ...o }); }
  add(g, m) { if (!g.index) g.setIndex(Array.from({ length: g.attributes.p.count }, (_, i) => i)); const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = this.n++; this.scene.add(q); return q; }
  quad() { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('q', new THREE.BufferAttribute(new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; }
  tex(c) { const t = new THREE.CanvasTexture(c); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; return t; }
  // round-ended strokes, smooth at any zoom. L: [ax, ay, bx, by, distance so far]
  segs(L, dyn) { const g = this.quad(), n = dyn || L.length; g.setAttribute('s', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); g.setAttribute('d', new THREE.InstancedBufferAttribute(new Float32Array(n), 1)); this.put(g, L); return g; }
  put(g, L) { const s = g.attributes.s, d = g.attributes.d; L.forEach((q, i) => { s.setXYZW(i, q[0], q[1], q[2], q[3]); d.setX(i, q[4] || 0); }); s.needsUpdate = d.needsUpdate = true; g.instanceCount = L.length; }
  stroke(g, color, w, min, o = {}) { return this.add(g, this.mat(`in vec2 q;in vec4 s;in float d;uniform float w,mn;out vec2 v;flat out vec2 l;out vec2 linePos;out float dd;void main(){vec2 e=s.zw-s.xy;float L=max(length(e),.001);vec2 t=e/L;float h=max(w*uS,max(mn,1.))*.5/uS${o.soft ? '' : '+1./uS'};float x=q.x<0.?-h:L+h;v=vec2(x,q.y*h);l=vec2(L,h);dd=d;vec2 p=s.xy+t*x+vec2(-t.y,t.x)*q.y*h;linePos=p;gl_Position=${POS};}`, `in vec2 v;flat in vec2 l;in float dd;in vec2 linePos;uniform vec3 uModes;uniform float uThird;uniform vec4 c;uniform float w,mn;void main(){float x=v.x-clamp(v.x,0.,l.x),r=length(vec2(x,v.y))*uS,px=max(w*uS,mn),h=max(px,1.)*.5;${o.soft ? 'float a=1.-clamp(r/h,0.,1.);a*=a;' : 'float a=clamp(h-r+.5,0.,1.)*min(1.,px);'}${o.dash ? 'float pr=max(36.*uS,10.);if(fract((dd+clamp(v.x,0.,l.x))*uS/pr)>.58)discard;' : ''}a*=c.a;if(a<.004)discard;vec3 color=c.rgb;
      ${o.road ? `float mode=uModes[min(2,int(length(linePos)/uThird))];
        color=mode==1.?vec3(.24,.52,.63):mode==2.?vec3(.62,.41,.43):vec3(.60,.47,.31);
      ` : ''}
      ${o.cluster ? `color=mix(color,mode==1.?vec3(.42,.92,1.):mode==2.?vec3(1.,.53,.48):vec3(.98,.75,.38),.78*smoothstep(.19,.58,uS));` : ''}
      o=vec4(color*a,a);}`, { w: { value: w }, mn: { value: min }, c: { value: new THREE.Vector4(...color) } }, o.soft ? { blendDst: THREE.OneMinusSrcColorFactor } : {})); }
  curve(e, off = 0) {
    // Every bend follows the same polyline for the base, preview and bought route.
    if (e[3]?.length) {
      const a = this.T.n[e[0]], b = this.T.n[e[1]], lines = [];
      let x = a.x, y = a.y;
      for (const [u, v] of [...e[3], [b.x, b.y]]) {
        lines.push([x, y, u, v, off]);
        off += Math.hypot(u - x, v - y); x = u; y = v;
      }
      lines.len = off; return lines;
    }
    const N = this.T.n, a = N[e[0]], b = N[e[1]], dx = b.x - a.x, dy = b.y - a.y, cx = (a.x + b.x) / 2 + dy * e[2], cy = (a.y + b.y) / 2 - dx * e[2]; let ax = a.x, ay = a.y; if (a.t === 4) { const l = Math.hypot(dx, dy); ax += dx / l * 205; ay += dy / l * 205; } const n = e[2] ? clamp(Math.ceil(Math.hypot(dx, dy) * (.4 + Math.abs(e[2]) * 5) / 26), 2, 12) : 1, o = []; let px = ax, py = ay; for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t, x = n === 1 ? b.x : u * u * ax + 2 * u * t * cx + t * t * b.x, y = n === 1 ? b.y : u * u * ay + 2 * u * t * cy + t * t * b.y; o.push([px, py, x, y, off]); off += Math.hypot(x - px, y - py); px = x; py = y; } o.len = off; return o; }

  recolor() {
    const { n, order } = this.T;
    this.u.uModes.value.set(...order.map(id => MODE[id]));
    this.center.material.uniforms.t.value = this.art[order[0]].heart;
    for (const m of this.names) m.material.uniforms.t.value = this.art[order[2]].names;
    this.ids.forEach((id, i) => {
      const node = n[id], color = WORLDS[node.world].color;
      this.positions.setXY(i, node.x, node.y);
      this.beads.setXYZW(i, color[0]/255, color[1]/255, color[2]/255, node.i ?? -1);
    });
    this.beads.needsUpdate = this.positions.needsUpdate = true;
    const roads = [], contours = [];
    for (const e of this.T.e) {
      const [a,b] = e;
      (n[a].motif && n[a].p === n[b].p ? contours : roads).push(...this.curve(e));
    }
    this.put(this.baseRoads, roads);
    this.put(this.contours, contours);
  }
  build(icons, heart, names, HUE) {
    const T = this.T, { TOP } = T.d.R, D = Math.PI / 180;
    const world = this.quad(); world.instanceCount = 1;
    this.add(world, this.mat(`in vec2 q;out vec2 w;void main(){vec2 p=q*3060.;w=p;gl_Position=${POS};}`, board));
    this.at = { value: this.tex(icons) }; this.at.value.anisotropy = 8; const ATLAS = `uniform sampler2D uA;float ico(float i,vec2 v){if(abs(v.x)>1.||abs(v.y)>1.)return 0.;vec2 c=vec2(mod(i,18.),floor(i/18.));return texture(uA,(c+v*.5+.5)*88./vec2(1584.,1320.)).a;}`;
    // Roads stay quieter than the nodes. Allocated paths get a bright core.
    // Reserve the longest variant of each outline so swaps reuse the same GPU buffers.
    const simple = T.e.reduce((total, e) => total + (e[3] ? 0 : this.curve(e).length), 0);
    let outlines = 0;
    for (const plan of Object.values(T.plans)) if (plan.forms) {
      outlines += Math.max(...Object.values(plan.forms).map(f => f.via.reduce((m, p) => m + p.length + 1, 0)));
    }
    this.baseRoads = this.segs([], simple + outlines);
    this.contours = this.segs([], outlines);
    this.stroke(this.baseRoads, [1, 1, 1, 1], 4.5, 1.05, { road: true });
    this.stroke(this.contours, [1, 1, 1, 1], 3.6, 1.1, { road: true, cluster: true });
    this.on = this.segs([], simple + outlines); this.stroke(this.on, [.23, .13, .04, 1], 46, 9, { soft: 1 }); this.stroke(this.on, [1, .685, .22, 1], 10, 2.7); this.stroke(this.on, [1, .94, .77, 1], 3.6, .9); this.plan = this.segs([], 600); this.planM = this.stroke(this.plan, [1, .886, .627, 1], 8, 2, { dash: 1 });
    // pictures: the hero, and the names around the rim
    const pic = (t, box, cut = [0, 1]) => { const g = this.quad(); g.setAttribute('a', new THREE.InstancedBufferAttribute(new Float32Array([0]), 1)); g.instanceCount = 1; return this.add(g, this.mat(`in vec2 q;in float a;uniform vec4 b;uniform vec3 r;uniform vec2 ct;out vec2 v;void main(){v=vec2(q.x*.5+.5,ct.x+(q.y*.5+.5)*ct.y);vec2 e=q*b.zw*r.z;vec2 p=b.xy+vec2(e.x*r.x-e.y*r.y,e.x*r.y+e.y*r.x)+a;gl_Position=${POS};}`, `in vec2 v;uniform sampler2D t;uniform float k;void main(){vec4 c=texture(t,v);o=vec4(c.rgb*c.a,c.a)*k;}`, { t: { value: t }, b: { value: new THREE.Vector4(...box) }, r: { value: new THREE.Vector3(1, 0, 1) }, ct: { value: new THREE.Vector2(...cut) }, k: { value: 1 } })); };
    const nt = this.tex(names); this.art = { dark: { heart: this.tex(heart), names: nt } };
    for (const id of ['retro','ink']) {
      const art = emblems(id, WORLDS[id].schools.map(s => s[0]));
      this.art[id] = { heart: this.tex(art.heart), names: this.tex(art.names) };
    }
    this.center = pic(this.art.dark.heart, [0, 0, 335, 335]); this.names = HUE.map((_, r) => { const b = r * 60 * D, R = TOP + 715, m = pic(nt, [Math.sin(b) * R, -Math.cos(b) * R, 512, 128], [r / 6, 1 / 6]), f = r > 1 && r < 5 ? b + Math.PI : b; m.material.uniforms.r.value.set(Math.cos(f), Math.sin(f), 1); return m; });
    // every bead is one square; its shape is worked out per pixel
    { const g = this.quad(), N = T.n.filter(n => n.t < 4), SIZE = [11, 14, 25, 46]; this.ids = N.map(n => n.id); g.setAttribute('a', new THREE.InstancedBufferAttribute(new Float32Array(N.flatMap(n => [n.x, n.y, n.local ? 32 : n.motif ? SIZE[n.t] * .82 : SIZE[n.t], n.local ? 2.4 : n.t])), 4)); g.setAttribute('h', new THREE.InstancedBufferAttribute(new Float32Array(N.length * 4), 4)); this.beads = g.attributes.h; this.positions = g.attributes.a; this.recolor(); this.st = new THREE.InstancedBufferAttribute(new Float32Array(N.length * 3), 3); this.st.setUsage(THREE.DynamicDrawUsage); g.setAttribute('s', this.st); g.instanceCount = N.length;
      // s.x: how much it is lit (0 to 1). s.y: ring: 1 planned, 2 too dear, 3 would be lost, +4 under the pointer. s.z: found by the search
      this.add(g, this.mat(`in vec2 q;in vec4 a,h;uniform vec3 uModes;uniform float uThird;in vec3 s;out vec2 v;flat out vec4 A,H;flat out vec3 S;void main(){float far=1.-uZ,R=a.z*(a.w<1.5?1.+.14*far:1.),b=s.x>0.&&s.x<1.?1.:0.;float e=max(R*(a.w>2.2?1.65:1.)+(a.w>1.5?20.:14.),s.z>0.?max(R+20.,9./uS):0.);e=max(e,b*R*5.8)+3./uS;v=q*e;A=vec4(R,a.w,1./uS,uModes[min(2,int(length(a.xy)/uThird+.000001))]);H=h;S=s;vec2 p=a.xy+v;gl_Position=${POS};}`, `in vec2 v;flat in vec4 A,H;flat in vec3 S;${ATLAS}vec4 O;void lay(vec3 c,float a){O=vec4(mix(O.rgb,c,a),a+O.a*(1.-a));}
        // premultiplied by hand at the end
        void main(){O=vec4(0.);float R=A.x,t=A.y,px=A.z,d=length(v),own=step(.001,S.x),b=S.x,far=1.-uZ;vec3 h=H.rgb;
        #define DISC(r) clamp(((r)-d)/px+.5,0.,1.)
        #define RING(r,w,m) clamp((max(w,(m)*px)*.5-abs(d-(r)))/px+.5,0.,1.)*min(1.,max(w,(m)*px)/px)
        ${marks} if(t>2.5){
          float an=mod(atan(v.x,-v.y)+.392699,.785398)-.392699,u=abs(an);
          vec2 P=vec2(cos(u),sin(u))*d,a0=vec2(1.46*R,0.),a1=vec2(cos(.392699),sin(.392699))*1.04*R,e=a1-a0;
          float sd=dot(P-a0,normalize(vec2(e.y,-e.x))),w=max(4.,1.2*px);
          lay(vec3(1.,.82,.44),clamp(.5-(sd-w*.5)/px,0.,1.));
          lay(mix(vec3(.20,.115,.04),h*.75,far),clamp(.5-(sd+w*.5)/px,0.,1.));
          lay(own>.5?vec3(1.,.89,.58):vec3(.075,.055,.04),DISC(R));
          lay(vec3(1.,.84,.5),RING(R,5.,1.));
          lay(own>.5?vec3(.08,.04,.02):vec3(1.,.89,.63),ico(H.a,v/(R*.75)));
        }else if(t>2.2){
          float edge=(abs(v.x)+abs(v.y))*.7071-R*1.12;
          vec3 gold=vec3(1.,.86,.53);
          lay(vec3(.04,.025,.024),clamp(.5-(edge-6.)/px,0.,1.));
          lay(own>.5?gold:h,clamp(.5-edge/px,0.,1.));
          lay(own>.5?gold:mix(h*.18,h,far),DISC(R*.9));
          lay(vec3(.05,.027,.02),RING(R*.94,5.,.9));
          lay(own>.5?vec3(.08,.04,.02):vec3(1.,.94,.82),ico(H.a,v/(R*.77))*uZ);
        }else{
          vec3 pale=vec3(1.,.84,.52);
          float size=R*(own>.5?1.+.35*sin(min(1.,b)*3.14159):1.);
          vec3 face=t>1.5?mix(vec3(.10,.06,.035),h*.6,far):mix(vec3(.12,.08,.04),h*.38,far);
          lay(vec3(.04,.03,.02),DISC(size+max(2.,.7*px)));
          lay(own>.5?pale:face,DISC(size));
          lay(own>.5?vec3(1.):mix(h,pale,.5*far),RING(size,t>1.5?4.5:3.,t>1.5?1.2:.85));
          if(t>1.5)lay(h*.75,uZ*RING(size+7.,2.5,.7));
          if(t>.5)lay(own>.5?vec3(.08,.04,.02):vec3(1.,.91,.72),ico(H.a,v/(R*.76))*smoothstep(4.,9.,R*uS));
        }
        if(own>.5) {
          float rim=R*(t>2.2?1.53:1.)+max(5.,1.4*px);
          lay(vec3(1.,.78,.28),RING(rim,3.5,1.2));
        }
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
