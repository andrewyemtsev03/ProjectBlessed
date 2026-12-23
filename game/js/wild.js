// wild.js: everything that is really three-dimensional. The land outside the west gate, and the end of Lantern Row, which has to turn
// from a painting into a street while the camera comes down. The street is the painting itself, thrown back onto the shapes it was painted
// from; only the sides the painter never saw are filled in with stone and wood cut out of the same picture.
import * as THREE from 'three';
import { U, MIST, NOISE, depthMat, shadowTarget } from './style.js';
import { bakeLight, heightAt } from './town.js';
import { land, road, beyond, field, GX, GZ, GW, GH, THINGS, GRAVES, TREES, ROCKS, EDGE } from './land.js';

const raw = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const pic = async (n, rep = true) => { const t = new THREE.Texture(await createImageBitmap(await (await fetch(`wild/${n}.webp`)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); t.flipY = false; t.premultiplyAlpha = false; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; };

// one light for all of it, the same recipe the people are lit with, so a man and a wall never look like two pictures
const LIT = `precision highp float;
#ifndef LK
#define LK 1.
#endif
#ifndef MK
#define MK 1.
#endif
precision highp sampler2DShadow;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;
uniform sampler2D uLMw;uniform vec4 uLMwo;uniform sampler2DShadow wSh,uSh2;uniform mat4 wShM,uShM2;uniform vec4 uDL[4];uniform vec3 uDC[4],uMoon,uMoonCol,uAmb,uH;uniform float uT,uFlash;
${MIST}${NOISE}
vec3 bump(vec3 P,vec3 N,float h){vec3 a=dFdx(P),b=dFdy(P),r=cross(b,N),q=cross(N,a);float d=dot(a,r);vec3 g=sign(d)*(dFdx(h)*r+dFdy(h)*q);return normalize(abs(d)*N-g);}
float moonsh(vec3 W,vec3 G){vec3 p=(wShM*vec4(W+G*.14,1.)).xyz*.5+.5;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.||p.z>1.)return 1.;const float e=.0006;p.z-=.0006;return(texture(wSh,p+vec3(-e,-e,0.))
  #ifdef FAR
  )*4.*.25;
  #else
  +texture(wSh,p+vec3(e,-e,0.))+texture(wSh,p+vec3(-e,e,0.))+texture(wSh,p+vec3(e,e,0.)))*.25;
  #endif
  }
float bodysh(vec3 W){
  #ifdef FAR
  return 1.;
  #endif
  if(length(W-uH)>9.)return 1.;vec3 s=(uShM2*vec4(W+vec3(0.,.02,0.),1.)).xyz*.5+.5;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)return 1.;float r=0.;for(int i=0;i<4;i++)r+=texture(uSh2,vec3(s.xy+vec2(i&1,i>>1)*.0016-.0008,s.z-.0012));return r*.25;}
vec3 lit(vec3 al,vec3 W,vec3 G,vec3 N,vec3 V,float gl,float wet,float ao){
  float sh=min(moonsh(W,G),bodysh(W)),nl=max(dot(N,uMoon),0.)*sh*MK;vec3 cool=uMoonCol*(nl*.60+smoothstep(.05,.45,nl)*.16)*(1.+uFlash*3.);vec3 sp=uMoonCol*pow(max(dot(N,normalize(uMoon+V)),0.),gl)*sh*wet*(1.+uFlash*2.);
  vec4 lm=texture(uLMw,(W.xz+G.xz*.5-uLMwo.xy)*uLMwo.zw);vec3 wc=vec3(0.);
  if(lm.r>.003){vec3 q=vec3(lm.g/lm.r,lm.a/lm.r-W.y,lm.b/lm.r);vec3 L=normalize(q);float I=lm.r*smoothstep(7.5,.8,abs(q.y));I=I/(1.+I*.32)*(1.+.05*sin(uT*11.+W.x*.3)+.04*sin(uT*17.3+W.z*.4));float x=I*LK*(clamp(dot(N,L)*.85+.15,0.,1.));wc=mix(vec3(1.,.42,.15),vec3(1.,.66,.34),smoothstep(.05,.75,x))*(x*1.5+smoothstep(.1,.6,x)*.35);sp+=vec3(1.,.62,.28)*pow(max(dot(N,normalize(L+V)),0.),gl)*I*wet;}
  for(int i=0;i<4;i++){if(uDL[i].w<=0.)continue;vec3 q=uDL[i].xyz-W;float e=max(0.,1.-length(q)/uDL[i].w);if(e>0.){e*=e;vec3 L=normalize(q);wc+=uDC[i]*e*(max(dot(N,L),0.)*(i==0?.8:1.5)+.08);}}
  vec3 c=al*(uAmb*(.62+.38*N.y)*1.15*ao*(1.+uFlash*1.6)+cool*mix(.45,1.,ao)+wc*mix(.6,1.,ao))*1.35;
  float l=dot(c+sp*.6,vec3(.3,.55,.15)),h=dot(al,vec3(.33)),st=(floor(l*9.+(h-.3)*1.2+.35))/9.;c*=mix(1.,st/max(l,.02),.30);c*=mix(.5,1.,smoothstep(.010,.075,l));return c+min(sp,vec3(.5));}`;
// bell waves, chalk marks, footing: the same signs the painted street shows
const SIGNS = `uniform vec4 uWv[6],uWk[6],uTl[3],uFo[4],uLa[3],uLb[3],uEr[2];uniform float uTp[3];
vec3 ring(vec3 c,vec3 W){vec3 sound=vec3(0.);for(int i=0;i<6;i++){if(uWv[i].w<=0.)continue;vec3 L=W-uWv[i].xyz;L.y*=.7;float r=length(L),e=r-uWv[i].w,k=uWk[i].x;if(e>1.2||e<-2.6)continue;float an=atan(L.z,L.x),bg=uWk[i].z;vec3 s0=sound;
  for(int j=0;j<3;j++){float fj=float(j),q=an*(5.+fj*2.)+fj*9.+float(i)*3.,gp=vn(vec2(q,fj*4.+1.)),wd=(.075-.018*fj)*(.55+.9*vn(vec2(an*17.+fj*5.,2.)))*mix(.75,1.,bg);float x=e+fj*.34+(vn(vec2(an*11.,fj*3.+uT*.5))-.5)*.07;sound+=mix(vec3(1.,.58,.17),vec3(1.,.93,.70),smoothstep(wd*.55,0.,abs(x))*(1.-fj*.3))*smoothstep(wd,wd*.55,abs(x))*step(.20+fj*.13,gp)*k*(1.-fj*.26);}
  sound+=vec3(.30,.16,.05)*exp(-abs(e)*3.4)*k*(e<0.?1.:.4)*(1.-uWk[i].w*.75);if(uWk[i].w>.5)sound=mix(s0,vec3(dot(sound-s0,vec3(.34)))*vec3(.62,.95,1.12)+s0,1.);}return c+sound;}
vec3 signs(vec3 c,vec3 W){
  for(int i=0;i<3;i++){if(uTl[i].w<=0.||abs(W.y-uTl[i].y)>.9)continue;vec2 L=W.xz-uTl[i].xz;float r=length(L),R=uTl[i].w,p=uTp[i];if(r>R+.3)continue;float an=atan(L.y,L.x),seg=smoothstep(.12,.2,abs(fract(an*R*.42)-.5)+.02),n=vn(W.xz*9.);float rim=smoothstep(.075,.035,abs(r-R)+(n-.5)*.03)*seg;float rays=step(r,R)*smoothstep(R*.80,R,r)*step(.5,fract(an*R*1.9))*.16;float ar=smoothstep(R*p,R*p-.05,r),front=smoothstep(.10,.0,abs(r-R*p));vec2 hc=vec2(W.x+W.z,W.x-W.z)*2.3,hf=fract(hc)-.5;float hr=.10+.30*p*smoothstep(R*p-2.2,R*p,r)+.10*p,hx=smoothstep(hr,hr-.10,length(hf))*ar;c=c*(1.-.20*ar)+vec3(1.,.55,.16)*(rim*(.42+.5*p)+rays*(.5+p)+hx*(.05+.15*p*p)+front*.20*(.4+p));}
  for(int i=0;i<3;i++){if(uLa[i].w<=0.||abs(W.y-uLa[i].y)>.9)continue;vec2 L=W.xz-uLa[i].xz,D=uLb[i].xy;float al=dot(L,D),ac=abs(L.x*D.y-L.y*D.x),w=uLb[i].z,p=uLb[i].w,Ln=uLa[i].w;if(al<.5||al>Ln+.2||ac>w+.2)continue;float n=vn(W.xz*9.),tip=w*smoothstep(Ln,Ln-w*1.3,al),ed=smoothstep(.07,.03,abs(ac-tip)+(n-.5)*.03)*smoothstep(.10,.2,abs(fract(al*.9)-.5)+.02);float ins=step(ac,tip),fr=ins*smoothstep(Ln*p+.02,Ln*p-.1,al),ch=smoothstep(.34,.20,abs(fract((al-ac*.9)*1.1)-.5))*fr;c=c*(1.-.22*fr)+vec3(1.,.50,.14)*(ed*(.45+.5*p)+ch*(.10+.20*p)+ins*smoothstep(.12,0.,abs(al-Ln*p))*.35);}
  for(int i=0;i<2;i++){if(uEr[i].w<=.01||abs(W.y-uEr[i].y)>.9)continue;vec2 L=W.xz-uEr[i].xz;float r=length(L);if(r>1.1)continue;float an=atan(L.y,L.x)+uT*.5,n=vn(W.xz*11.)-.5,sg=smoothstep(.06,.14,abs(fract(an*1.2732)-.5)),q=fract(uT*.8),a=smoothstep(.055,.02,abs(r-.50+n*.03))*sg,b=smoothstep(.05,.01,abs(r-.50-q*.42+n*.03))*(1.-q)*.55,d2=smoothstep(.09,.05,r)*.8;c=mix(c,c*.55,smoothstep(.54,.4,r)*.40*uEr[i].w);c+=vec3(.50,.86,1.05)*(a*.62+b*.8+d2*.45)*uEr[i].w;}
  for(int i=0;i<4;i++){if(uFo[i].w<=0.||abs(W.y-uFo[i].y)>.6)continue;c*=mix(1.,smoothstep(.12,1.,length(W.xz-uFo[i].xz)),.62*uFo[i].w);}
  for(int i=0;i<2;i++){vec2 p=W.xz*(1.7+float(i)*.9)+float(i)*5.,id=floor(p);float h=h21(id),tt=fract(uT*(.9+h*.6)+h*9.);float dd=length(fract(p)-.3-.4*vec2(h21(id+3.),h21(id+7.)));c+=smoothstep(.045,.0,abs(dd-tt*.2))*(1.-tt)*(1.-tt)*(.04+c*.5);}
  return c;}`;
const OUTG = `oG=vec4(normalize(mat3(viewMatrix)*N).xy*.5+.5,z,0.);`;
// night over the wood: slow torn cloud, and one moon behind it, low over the road
const SKYF = `vec3 heaven(vec3 d,float fine){float y=d.y;vec2 q=d.xz/(max(y,.0)+.22);float w=fbm(q*.55+vec2(uT*.010,uT*.004)),w2=fine>.5?fbm(q*1.9+w*2.2-vec2(uT*.016,0.)):.5;float c=w*.66+w2*.34,lt=smoothstep(.36,.70,c);float md=max(dot(d,uMd),0.);
  vec3 s=mix(vec3(.030,.044,.046),vec3(.120,.162,.156),lt);s*=.62+.55*smoothstep(.0,.35,y);float halo=pow(md,10.)*.40+pow(md,70.)*.45;s+=vec3(.27,.36,.33)*halo*(.25+.85*lt);
  if(fine>.5){float a=acos(min(md,1.)),disc=smoothstep(.0425,.040,a);vec3 X=normalize(cross(uMd,vec3(0.,1.,0.))),Y=cross(X,uMd);vec2 m=vec2(dot(d,X),dot(d,Y))*23.;float mar=fbm(m*2.4+4.);s=mix(s,vec3(.80,.86,.74)*(.45+.75*mar),disc*(1.-smoothstep(.50,.74,c)*.72));s+=vec3(.50,.60,.53)*exp(-max(a-.040,0.)*24.)*.26;}
  s*=1.+uFlash*(1.2+lt);return mix(s,haze(d),smoothstep(.20,-.015,y)*.96);}`;

const inst = (g, n, extra) => { const o = new THREE.InstancedBufferGeometry(); o.index = g.index; for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); if (extra) for (const k in extra) o.setAttribute(k, extra[k]); o.instanceCount = n; return o; };

// how each carving is finished: which piece of the painting is laid over it, how strongly, tint, wetness, moss
const LOOK = {
  treeA: { d: 'timber', k: .75, us: [.5, .22], tint: [.62, .64, .66], wet: .22, moss: .55 }, treeB: { d: 'timber', k: .75, us: [.5, .22], tint: [.60, .63, .66], wet: .22, moss: .45 },
  saint: { d: 'plaster', k: .55, us: [.10, .07], tint: [.86, .92, .92], wet: .3, moss: .5 }, gibbet: { d: 'timber', k: .6, us: [.5, .3], tint: [.62, .60, .58], wet: .6, moss: .1 }, rocks: { d: 'plaster', k: .5, us: [.45, .3], tint: [.86, .92, .92], wet: .45, moss: .9 },
  wagon: { d: 'timber', k: .5, us: [.5, .5], tint: [.78, .74, .70], wet: .35, moss: .3, red: 1 }, mourner: { d: 'plaster', k: .45, us: [.75, .45], tint: [.86, .90, .90], wet: .4, moss: .6 }, grave: { d: 'plaster', k: .5, us: [1.3, .8], tint: [.88, .92, .92], wet: .4, moss: .8 },
  bell: { d: 'plaster', k: .32, us: [.42, .30], tint: [.92, .92, .86], wet: 1.1, moss: .5 }, ruin: { d: 'stone', k: .75, us: [.217, .5], tint: [.92, .96, .95], wet: .35, moss: .6 }, shrine: { d: 'plaster', k: .4, us: [.8, .5], tint: [.95, .97, .95], wet: .45, moss: .4 }, lamp: { d: 'timber', k: .3, us: [.6, .5], tint: [.80, .80, .80], wet: .7, moss: .2 }, gate: { d: 'stone', k: .4, us: [.2, .4], tint: [.74, .78, .80], wet: .6, moss: .2 },
};

export class Wild {
  constructor(scene, r, base, T, snd) { this.scene = scene; this.r = r; this.base = base; this.T = T; this.g = new THREE.Group(); this.g.visible = false; this.town = new THREE.Group(); this.g.add(this.town); scene.add(this.g); this.ready = false; this.fires = []; this.sets = []; this.eye = V3(); this.ahead = V3(0, 0, -1); this.tick = 0; void snd; }
  // the pictures and shapes arrive after the town is already playable
  load() { return this.p || (this.p = this.build()); }
  async build() {
    const names = ['stone', 'slate', 'plaster', 'timber', 'brick', 'grass', 'dirt', 'cobble'], kinds = Object.keys(LOOK); const [E, P, ...tx] = await Promise.all([fetch('wild/edge.json').then(q => q.json()), fetch('wild/props.json').then(q => q.json()), ...names.map(n => pic(n)), ...kinds.map(n => pic(n))]);
    const t = this.tx = Object.fromEntries([...names, ...kinds].map((n, i) => [n, tx[i]])), rest = () => new Promise(q => setTimeout(q, 0)); await rest();
    /* light: every lamp outside, and the last lanterns of the town */
    const L = this.L = []; for (const [n, x, z, ry, s] of THINGS) if (n === 'lamp') { const y = land(x, z), a = [.62 * s, 3.05 * s, 0]; const p = [x + Math.cos(ry) * a[0], y + a[1], z - Math.sin(ry) * a[0]]; L.push({ x: p[0], y: p[1], z: p[2], r: 9.5, i: 1.5 }); this.fires.push([...p, .34, 1, Math.random(), 1.1, 0], [...p, 2.3, 0, Math.random(), .30, 0]); }
    { const [, x, z] = THINGS.find(q => q[0] === 'shrine'), y = land(x, z); L.push({ x: x + .6, y: y + 2.2, z: z - 1.3, r: 8.5, i: 1.25 }); this.fires.push([x + .5, y + 1.9, z - 1.1, 2.4, 0, .3, .22, 0]); }
    for (const z of [-3.6, 10.6]) { L.push({ x: -47.2, y: 2.1, z, r: 9, i: 1.35 }); this.fires.push([-47.2, 1.62, z, .46, 1, Math.random(), 1.1, 0], [-47.1, 1.55, z + .1, .32, 1, Math.random(), 1, 0], [-47.2, 1.9, z, 2.6, 0, Math.random(), .28, 0]); }
    const lm = bakeLight({ cols: this.T.cols, lights: [...L, ...this.T.lights.filter(l => l.x < -26 && l.z > -20 && l.z < 24)] }, 512, -172, -62, 136); this.lm = lm; await rest();
    /* the moon's shadows never move: drawn once */
    this.wSh = { value: null }; this.wShM = { value: new THREE.Matrix4() };
    const S = this.S = { ...U, ...this.base, uLMw: { value: lm.tex }, uLMwo: { value: new THREE.Vector4(...lm.o) }, wSh: this.wSh, wShM: this.wShM, uPj: { value: 1 }, uOut: { value: 0 } };
    /* carvings */
    const geo = {}; for (const n of kinds) { const j = P[n], mk = ix => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(new Int16Array(raw(j.p)), 4, true)); b.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(raw(j.nm)), 4, true)); b.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(raw(j.uv)), 2, true)); b.setIndex(new THREE.BufferAttribute(j.n < 65536 ? new Uint16Array(raw(ix)) : new Uint32Array(raw(ix)), 1)); return b; }; geo[n] = { near: mk(j.i), far: j.f ? mk(j.f) : null, s: j.s }; }
    const put = {}; const add = (n, x, z, ry, s, sink, tx2 = 0, tz2 = 0) => { const m = new THREE.Matrix4().compose(V3(x, land(x, z) - sink, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(tx2, ry, tz2, 'YXZ')), V3(1, 1, 1).multiplyScalar(s * geo[n].s)); (put[n] ||= []).push({ m, x, z, s, t: Math.random() }); };
    for (const [n, x, z, ry, s, sink, , rx = 0, rz = 0] of THINGS) add(n, x, z, ry, s, sink, rx, rz); for (const [x, z, ry, s, rx, rz] of GRAVES) add('grave', x, z, ry, s, .08, rx, rz); for (const [kd, x, z, ry, s, rx, rz] of TREES) add(kd ? 'treeB' : 'treeA', x, z, ry, s, .15, rx, rz); for (const [x, z, ry, s] of ROCKS) add('rocks', x, z, ry, s, .35);
    const mats = {}; for (const n of kinds) { const o = LOOK[n], mk = far => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, defines: far ? { FAR: 1 } : {}, uniforms: { ...S, tC: { value: t[n] }, tD: { value: t[o.d] }, uK: { value: new THREE.Vector4(o.k, o.wet, o.moss, o.red || 0) }, uUs: { value: new THREE.Vector2(...o.us) }, uPl: { value: o.d === 'plaster' ? .78 : 1 }, uTi: { value: new THREE.Vector3(...o.tint) } },
      vertexShader: `out vec3 vW,vN;out vec2 vU;out float z;flat out float vR;void main(){vec4 w=instanceMatrix*vec4(position.xyz,1.);vW=w.xyz;vN=mat3(instanceMatrix)*normal;vU=uv;vR=fract(instanceMatrix[3].x*.377+instanceMatrix[3].z*.713);vec4 e=viewMatrix*w;z=-e.z*.01;gl_Position=projectionMatrix*e;}`,
      fragmentShader: LIT + SIGNS + `in vec3 vW,vN;in vec2 vU;in float z;flat in float vR;uniform sampler2D tC,tD;uniform vec4 uK;uniform float uPl;uniform vec2 uUs;uniform vec3 uTi;void main(){vec3 W=vW,G=normalize(vN);if(!gl_FrontFacing)G=-G;vec3 V=normalize(cameraPosition-W);float far=length(cameraPosition-W);vec3 t=texture(tC,vU).rgb;
        // the same brush over every carving: a strip of the town's own stone or timber, laid on from three sides
        vec3 b=abs(G);b=pow(b,vec3(4.));b/=b.x+b.y+b.z;vec3 q=W+vR*7.;
        #ifdef FAR
        vec3 d=texture(tD,(b.x>b.z?q.zy:q.xy)*uUs).rgb;
        #else
        vec3 d=texture(tD,q.zy*uUs).rgb*b.x+texture(tD,q.xz*uUs).rgb*b.y+texture(tD,q.xy*uUs).rgb*b.z;
        #endif
        float dl=dot(d,vec3(.33));dl*=uPl;float fd=1.-smoothstep(12.,40.,far);
        float red=smoothstep(.06,.25,t.r-max(t.g,t.b))*uK.w;t=mix(t,vec3(dot(t,vec3(.4,.4,.2)))*vec3(1.05,.66,.52),red*.8);
        float warm=smoothstep(.16,.42,t.r-t.b)*smoothstep(.45,.80,t.r);vec3 al=t*uTi*mix(1.,.30+dl*2.35,uK.x);al=mix(al,al*vec3(.92,1.,1.),.5);
        float f2=vn(q.xz*1.6+q.y*1.3)*.6+vn(q.xz*4.7-q.y*3.1)*.4,ms=smoothstep(.52,.76,f2+G.y*.16)*smoothstep(-.3,.5,G.y)*uK.z;al=mix(al,vec3(.10,.125,.055)*(.5+dl*2.2),ms*.75);
        
        #ifdef FAR
        vec3 N=G;
        #else
        vec3 N=bump(W,G,(dl*.9+dot(t,vec3(.33))*.6)*.055*fd);
        #endif
        float ao=mix(.55,1.,smoothstep(0.,1.1,W.y-vW.y+1.1));vec3 c=lit(al,W,G,N,V,mix(14.,40.,uK.y),uK.y*(.35+.65*max(G.y,0.))*(1.-ms),ao);
        float rim=pow(1.-max(dot(N,V),0.),3.)*smoothstep(-.2,.7,N.y);c+=vec3(.13,.18,.175)*rim*(.35+uK.y*.5)*max(dot(-V,uMd)*.7+.4,.1);c+=t*warm*vec3(1.2,.95,.6)*.5*(1.-uK.w);
        c=ring(c,W);c=mist(c,W);oC=vec4(c,1.);${OUTG}}` }); mats[n] = [mk(0), mk(1)]; }
    for (const n in put) { const G = geo[n], list = put[n], mk = (g, k) => { if (!g) return null; const m = new THREE.InstancedMesh(g, mats[n][k], list.length); m.frustumCulled = false; m.renderOrder = k ? -11 : -12; m.count = 0; m.userData.far = k; this.g.add(m); return m; }; this.sets.push({ n, list, a: mk(G.near, 0), b: mk(G.far, 1), R: { saint: 400, gate: 400, ruin: 150, bell: 130 }[n] || (n[0] === 't' ? 96 : 70), near: G.far ? (n === 'saint' ? 60 : n[0] === 't' ? 19 : 12) : 0 }); } await rest();
    this.ground(t, S); await rest(); this.street(E, t, S); await rest(); this.grass(S); this.sky(S); this.mistCards(S); this.shade(geo, put); await rest();
    // paint and pictures are handed to the graphics card now, a little at a time, so the first step outside does not stutter
    try { await this.r.compileAsync(this.g, this.scene.userData.cam, this.scene); } catch { /* it will build them when it needs them */ } for (const k in t) { this.r.initTexture(t[k]); await rest(); } this.ready = true; return this;
  }
  shade(geo, put) { // one drawing of everything that stands, seen from the moon
    const s = new THREE.Scene(), o = new THREE.Object3D(); void o; for (const n in put) { const G = geo[n], near = put[n].filter(q => !G.far || beyond(q.x, q.z) < 10), far = put[n].filter(q => !near.includes(q)); for (const [g, l] of [[G.near, near], [G.far, far]]) if (l.length) { const m = new THREE.InstancedMesh(g, depthMat, l.length); l.forEach((q, i) => m.setMatrixAt(i, q.m)); m.frustumCulled = false; s.add(m); } }
    const st = new THREE.Mesh(this.edgeGeo, depthMat); st.frustumCulled = false; s.add(st); const N = 2048, rt = shadowTarget(N), c = new THREE.OrthographicCamera(-60, 60, 52, -52, 1, 400), m = U.uMoon.value; c.position.set(-92, 0, 0).addScaledVector(m, 180); c.lookAt(-92, 0, 0); c.updateMatrixWorld(true); const old = this.r.getRenderTarget(); this.r.setRenderTarget(rt); this.r.clear(); this.r.render(s, c); this.r.setRenderTarget(old); this.wSh.value = rt.depthTexture; this.wShM.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
  }
  ground(t, S) {
    // what the ground knows about itself: metres to the road, metres past the clearing, how much stands over it
    const N = GW * GH, d = new Uint8Array(N * 4); for (let i = 0; i < N; i++) { d[i * 4] = Math.min(255, field.RD[i] * 10); d[i * 4 + 1] = Math.max(0, Math.min(255, (field.OUT[i] + 14) * 5)); d[i * 4 + 3] = 255; } const sp = new THREE.DataTexture(d, GW, GH); sp.minFilter = sp.magFilter = THREE.LinearFilter; sp.needsUpdate = true;
    const AW = GW * 4, AH = GH * 4, ao = new Uint8Array(AW * AH).fill(255), dot = (x, z, r, k) => { const i0 = Math.max(0, (x - r - GX) * 4 | 0), i1 = Math.min(AW - 1, (x + r - GX) * 4 | 0), j0 = Math.max(0, (z - r - GZ) * 4 | 0), j1 = Math.min(AH - 1, (z + r - GZ) * 4 | 0); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = Math.hypot(GX + i / 4 - x, GZ + j / 4 - z) / r; if (q < 1) { const e = 1 - k * (1 - ss(.25, 1, q)), o = j * AW + i; ao[o] = Math.min(ao[o], 255 * e); } } };
    for (const [n, x, z, , s] of THINGS) dot(x, z, { lamp: .8, wagon: 2.6, mourner: 1.7, gibbet: .9, shrine: 1.9, bell: 5.4, ruin: 0, gate: 0, saint: 8 }[n] * s || .01, .7); for (const [x, z] of GRAVES) dot(x, z, 1.0, .6); for (const [, x, z, , s] of TREES) dot(x, z, 2.3 * s, .62); for (const [x, z, , s] of ROCKS) dot(x, z, 2.2 * s, .6); for (let x = -108; x < -98.5; x += .8) dot(x, -25, 2.2, .7); for (let z = -56; z < 60; z += 1) if (Math.abs(z - 3.5) > 2.6) dot(-45.4, z, 2.6, .72);
    const at = new THREE.DataTexture(ao, AW, AH, THREE.RedFormat); at.minFilter = THREE.LinearMipmapLinearFilter; at.magFilter = THREE.LinearFilter; at.generateMipmaps = true; at.needsUpdate = true;
    const sheet = (x0, z0, nx, nz, st, h) => { const p = new Float32Array(nx * nz * 3), n = new Float32Array(nx * nz * 3), ix = []; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * st, z = z0 + j * st, o = (j * nx + i) * 3; p[o] = x; p[o + 1] = h(x, z); p[o + 2] = z; const a = h(x - .7, z) - h(x + .7, z), b = h(x, z - .7) - h(x, z + .7), l = Math.hypot(a, 1.4, b); n[o] = a / l; n[o + 1] = 1.4 / l; n[o + 2] = b / l; if (i < nx - 1 && j < nz - 1) { const q = j * nx + i; ix.push(q, q + nx, q + 1, q + 1, q + nx, q + nx + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setIndex(ix); return g; };
    const mat = town => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, defines: town ? { TOWN: 1, LK: 'mix(1.,.34,smoothstep(-45.5,-41.,W.x))', MK: 'mix(1.,.3,smoothstep(-45.5,-43.,W.x))' } : {}, uniforms: { ...S, tG: { value: t.grass }, tE: { value: t.dirt }, tB: { value: t.cobble }, tS: { value: sp }, tA: { value: at }, uGr: { value: new THREE.Vector4(GX, GZ, GW, GH) } }, vertexShader: `out vec3 vW,vN;out float z;void main(){vW=position;vN=normal;vec4 e=viewMatrix*vec4(position,1.);z=-e.z*.01;gl_Position=projectionMatrix*e;}`,
      fragmentShader: LIT + SIGNS + SKYF + PAINTED + `in vec3 vW,vN;in float z;uniform sampler2D tG,tE,tB,tS,tA;uniform vec4 uGr;
      vec3 two(sampler2D s,vec2 p,float k){vec3 a=texture(s,p*k).rgb,b=texture(s,vec2(p.y*.83+p.x*.55,-p.x*.83+p.y*.55)*k*.77+.37).rgb;return mix(a,b,smoothstep(.35,.65,vn(p*.27)));}
      void main(){vec3 W=vW,G=normalize(vN),V=normalize(cameraPosition-W);float far=length(cameraPosition-W);vec2 sv=(W.xz-uGr.xy+.5)/uGr.zw;vec4 s=texture(tS,sv);float rd=s.r*25.5,ou=s.g*51.-14.,ao=mix(.32,1.,texture(tA,(W.xz-uGr.xy)/uGr.zw+.0008).r);
        float n1=vn(W.xz*.55),n2=vn(W.xz*2.1+5.),n3=vn(W.xz*.13+3.);vec3 gr=two(tG,W.xz,.44),di=two(tE,W.xz,.40),co=texture(tB,W.xz*.33).rgb;{float nr=1.-smoothstep(2.,9.,far);if(nr>0.){vec3 g2=texture(tG,W.zx*vec2(1.13,-1.13)).rgb,d2=texture(tE,W.zx*vec2(-.97,.97)).rgb;gr=mix(gr,(gr*.45+.17)*g2*2.35,nr*.72);di=mix(di,(di*.45+.17)*d2*2.35,nr*.72);}}float hc=dot(co,vec3(.33)),hg=dot(gr,vec3(.33)),hd=dot(di,vec3(.33));
        float rm=smoothstep(3.1,1.9,rd+(n1-.5)*2.2+(n2-.5)*.7),cb=smoothstep(-66.,-51.,W.x+(n1-.5)*12.+(hc-.3)*14.);
        #ifdef TOWN
        rm=1.;cb=1.;ao=1.;
        #endif
        float leaf=smoothstep(-2.5,3.,ou+(n1-.5)*5.)*.85;vec3 mud=di*vec3(.80,.80,.80);vec3 al=mix(mix(vec3(hg),gr,.50)*mix(vec3(.72,.76,.66),vec3(.92,.86,.66),smoothstep(.35,.75,n3)),di*vec3(.72,.78,.78),clamp(leaf+smoothstep(.55,.75,n3)*.5,0.,1.));float h=mix(hg,hd,leaf);
        float rut=smoothstep(.34,.12,abs(abs(rd-.05)-.92)+(n2-.5)*.14);al=mix(al,mix(mud*(1.-rut*.35),co*vec3(.74,.75,.75),cb),rm);h=mix(h,mix(hd-rut*.12,hc,cb),rm);
        float pd=smoothstep(.50,.60,vn(W.xz*.42+11.)*.7+vn(W.xz*1.3)*.3+rut*.13*(1.-cb)-(h-.3)*.20)*mix(.35,1.,rm)*smoothstep(.985,.998,G.y);
        vec3 N=bump(W,G,h*mix(.035,.075,max(cb*rm*.35,smoothstep(4.,9.,far)))*(1.-smoothstep(8.,26.,far)));N=normalize(mix(N,G,pd*.96));vec3 c=lit(al,W,G,N,V,mix(18.,60.,pd),mix(.30+.25*rm,.9,pd),ao);
        float fr=.05+.95*pow(1.-max(dot(G,V),0.),5.);vec3 R=reflect(-V,normalize(N+vec3(vn(W.xz*5.+uT*.7)-.5,0.,vn(W.xz*5.+9.-uT*.6)-.5)*.05*pd));R.y=abs(R.y);vec3 sk=heaven(normalize(R),0.);c=mix(c,c*.42+sk*(1.3*fr+.12)*ao,pd);c+=sk*fr*(1.-pd)*(.16+.30*rm)*ao;
        #ifdef TOWN
        c*=mix(1.,.62,smoothstep(-45.5,-41.5,W.x));
        #endif
        #ifdef TOWN
        vec3 pc;float pk=painted(W,G,pc);c=mix(c,relight(pc,W,G),pk);
        #else
        if(uPj>0.){vec3 pc;vec2 u=(uF*vec4(W,1.)).xy*.5+.5;pc=texture(t,u).rgb;c=mix(c,pc,uPj*step(0.,min(min(u.x,u.y),min(1.-u.x,1.-u.y))));}
        #endif
        c=signs(c,W);c=ring(c,W);c=mist(c,W);oC=vec4(c,1.);N=G;${OUTG}}` });
    const wg = new THREE.Mesh(sheet(GX, GZ, 124, GH, 1, land), mat(0)); wg.renderOrder = -9; wg.frustumCulled = false; this.g.add(wg); const tg = new THREE.Mesh(sheet(-45, -44, 60, 84, 1, (x, z) => heightAt(Math.max(-45, x), z)), mat(1)); tg.renderOrder = -9; tg.frustumCulled = false; this.town.add(tg); this.gm = [wg.material, tg.material];
  }
  street(E, t, S) {
    const p = new THREE.BufferAttribute(new Int16Array(raw(E.p)), 4), g = this.edgeGeo = new THREE.BufferGeometry(), q = new Float32Array(p.count * 3), l = new Float32Array(p.count); for (let i = 0; i < p.count; i++) { for (let a = 0; a < 3; a++) q[i * 3 + a] = p.array[i * 4 + a] / 32767 * E.s; l[i] = p.array[i * 4 + 3]; } g.setAttribute('position', new THREE.BufferAttribute(q, 3)); g.setAttribute('aL', new THREE.BufferAttribute(l, 1)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(raw(E.i)), 1));
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, defines: { LK: '.42', MK: '.6' }, uniforms: { ...S, t0: { value: t.plaster }, t1: { value: t.stone }, t2: { value: t.timber }, t3: { value: t.slate }, t4: { value: t.brick } }, vertexShader: `in float aL;out vec3 vW;flat out float vL;out float z;void main(){vW=position;vL=aL;vec4 e=viewMatrix*vec4(position,1.);z=-e.z*.01;gl_Position=projectionMatrix*e;}`,
      fragmentShader: LIT + SIGNS + PAINTED + `in vec3 vW;flat in float vL;in float z;uniform sampler2D t0,t1,t2,t3,t4;void main(){vec3 W=vW,G=normalize(cross(dFdx(W),dFdy(W))),V=normalize(cameraPosition-W);if(dot(G,V)<0.)G=-G;float far=length(cameraPosition-W);int L=int(vL+.5);
        vec2 q=abs(G.y)>.75?W.xz:vec2(dot(W.xz,normalize(vec2(-G.z,G.x)+1e-5)),W.y/max(.35,sqrt(1.-G.y*G.y)));vec3 a;float n=vn(q*.6+G.xz*3.),w=.3;
        if(L==0){a=texture(t0,q*vec2(.62,.31)).rgb;float pl=dot(a,vec3(.33)),pn=vn(q*1.7)*.6+vn(q*5.1)*.4;a=vec3(.34,.325,.29)*(.55+.75*pn)*(.82+.40*pl);}else if(L==1){a=texture(t1,q*vec2(.217,.5)).rgb*1.05;w=.4;}else if(L==2)a=texture(t2,q.yx*vec2(.4,.9)).rgb*.95;else if(L==3){a=texture(t3,q*vec2(.27,.33)).rgb;w=.55;}else if(L==4)a=texture(t4,q*vec2(.55,.28)).rgb*vec3(.8,.85,.9);else if(L==6)a=W.y<2.4?vec3(.085,.078,.07)*(.6+.8*vn(q*9.)):vec3(.20,.060,.045)*(.6+.8*vn(q*vec2(9.,1.2)));else a=vec3(.05,.065,.07);
        a*=mix(.62,1.12,smoothstep(.25,.7,n));a*=1.-.35*(1.-abs(G.y))*smoothstep(.5,.85,vn(vec2(q.x*3.,q.y*.22)))*step(0.,W.y);float h=dot(a,vec3(.33));float ms=smoothstep(.55,.78,vn(W.xz*1.4+W.y*1.1)*.6+vn(W.xz*4.+W.y*2.7)*.4+exp(-max(W.y,0.)*.8)*.16)*float(L==1||L==3);a=mix(a,vec3(.09,.115,.05)*(.5+h*2.),ms*.6);
        vec3 N=bump(W,G,h*.028*smoothstep(1.,3.5,far)*(1.-smoothstep(10.,34.,far)));vec3 c;if(L==5){vec2 k=abs(fract(q*vec2(3.2,2.4))-.5);float b=smoothstep(.44,.40,max(k.x,k.y));c=vec3(1.05,.60,.22)*(.35+.8*vn(q*2.3+9.))*mix(.12,1.,b)*(1.+.05*sin(uT*6.+q.x));}else{float ao=mix(.42,1.,smoothstep(-.1,1.6,W.y))*mix(.75,1.,smoothstep(-.6,.2,G.y));c=lit(a,W,G,N,V,24.,w*(.4+.6*max(G.y,0.)),ao)*mix(.95,.70,smoothstep(-44.6,-43.,W.x));if(L==7)c+=vec3(.02,.03,.03)+haze(reflect(-V,G))*.16;}
        gL=vL;vec3 pc;float pk=painted(W,G,pc);c=mix(c,relight(pc,W,G),pk);c=ring(c,W);c=mist(c,W);oC=vec4(c,1.);${OUTG}}` })); m.renderOrder = -10; m.frustumCulled = false; this.town.add(m); this.em = m.material;
  }
  grass(S) {
    // tufts, thicker away from the feet of pilgrims; only the ones near you are drawn
    const B = 9, p = [], ix = []; for (let b = 0; b < B; b++) { const a = b * 2.4, s = p.length / 4; for (let k = 0; k < 3; k++) for (const e of k < 2 ? [-1, 1] : [0]) p.push(a, k / 2, e, b / B); ix.push(s, s + 1, s + 2, s + 1, s + 3, s + 2, s + 2, s + 3, s + 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('aB', new THREE.Float32BufferAttribute(p, 4)); g.setIndex(ix); const cells = new Map(), C = 9; let s = 5; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, n2 = (x, z) => Math.sin(x * .31 + z * .17) * Math.sin(z * .27 - x * .11) * .5 + .5; let n = 0;
    for (let x = -139; x < -46.4; x += .5) for (let z = -38; z < 38; z += .5) { const X = x + R() * .5, Z = z + R() * .5, o = beyond(X, Z), rd = road(X, Z); if (o > 9 || rd < 1.9) continue; const th = n2(X, Z), k = ss(1.9, 3.6, rd) * (o > -1 ? .5 : 1) * (.22 + .78 * ss(.3, .75, th)); if (R() > k * 1.15) continue; let bad = false; for (const q of THINGS) if (q[6] > 1 && Math.hypot(q[1] - X, q[2] - Z) < q[6] * .8) bad = true; if (bad) continue; const key = Math.floor(X / C) + ',' + Math.floor(Z / C); if (!cells.has(key)) cells.set(key, []); cells.get(key).push(X, land(X, Z) - .03, Z, (.20 + R() * .30) * (.65 + .6 * th) * (rd < 3 ? .7 : 1)); n++; }
    const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: S, vertexShader: `in vec4 aI,aB;out vec3 vC,vW;out float z;uniform sampler2D uLMw;uniform vec4 uLMwo,uDL[4];uniform vec3 uDC[4],uAmb,uMoonCol,uH;uniform float uT,uFlash;${NOISE}
      void main(){vec3 c=aI.xyz;float s=aI.w,h=h21(c.xz),a=aB.x+h*6.28,k=aB.y;float far=length(cameraPosition-c);s*=smoothstep(34.,22.,far);vec2 d=vec2(cos(a),sin(a));float ln=.55+.9*fract(h*7.+aB.w*3.);vec3 p=c+vec3(d.x,0.,d.y)*(.05+.15*fract(aB.w*5.+h))*(.5+s);
        float wd=vn(c.xz*.22+vec2(uT*.9,uT*.3));vec2 push=c.xz-uH.xz;float pl=length(push);vec2 bend=d*(.30+.35*h)+vec2(.7,.2)*(wd-.35)*1.1+push/max(pl,.1)*smoothstep(1.1,.2,pl)*1.6;p.xz+=bend*k*k*s*ln;p.y+=k*s*ln*(1.-.25*dot(bend,bend)*k*.5);vec3 sd=normalize(cross(cameraPosition-p,vec3(0.,1.,0.)));p+=sd*aB.z*(.0062+.004*h+far*.00045)*(1.-k*.9);
        vec4 lm=texture(uLMw,(c.xz-uLMwo.xy)*uLMwo.zw);vec3 wc=vec3(1.,.55,.24)*lm.r*1.15;for(int i=0;i<4;i++)if(uDL[i].w>0.){float e=max(0.,1.-length(uDL[i].xyz-p)/uDL[i].w);wc+=uDC[i]*e*e*(i==0?.6:1.2);}
        vec3 al=mix(vec3(.24,.29,.23),vec3(.50,.47,.32),smoothstep(.45,.85,vn(c.xz*.4)*.7+h*.4));vC=al*mix(.30,1.5,k)*(uAmb*1.25+uMoonCol*.30*(1.+uFlash*3.)+wc);vW=p;vec4 e=viewMatrix*vec4(p,1.);z=-e.z*.01;gl_Position=projectionMatrix*e;}`,
      fragmentShader: `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec3 vC,vW;in float z;uniform float uT;${MIST}void main(){oC=vec4(mist(vC,vW),1.);oG=vec4(.5,.5,0.*z,0.);}` });
    this.cells = [...cells.entries()].map(([k, v]) => { const [i, j] = k.split(',').map(Number), q = new THREE.Mesh(inst(g, v.length / 4, { aI: new THREE.InstancedBufferAttribute(new Float32Array(v), 4) }), m); q.frustumCulled = false; q.visible = false; q.renderOrder = -4; q.userData = { x: (i + .5) * C, z: (j + .5) * C }; this.g.add(q); return q; }); this.tufts = n;
  }
  sky(S) { const m = this.dome = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.BackSide, depthWrite: false, uniforms: S, vertexShader: `out vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`, fragmentShader: `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec3 vD;uniform float uT,uFlash;${MIST}${NOISE}${SKYF}void main(){oC=vec4(heaven(normalize(vD),1.),1.);oG=vec4(.5,.5,4.,0.);}` })); m.renderOrder = -8; m.frustumCulled = false; this.g.add(m); }
  mistCards(S) { // torn sheets of ground mist, drifting across the road
    const a = [], R = Math.random; for (let i = 0; i < 46; i++) { let x, z; do { x = -138 + R() * 88; z = -36 + R() * 72; } while (beyond(x, z) > 7); a.push(x, land(x, z) + .5 + R() * .7, z, R()); } const g = inst(new THREE.PlaneGeometry(2, 2, 6, 5), 46, { aI: new THREE.InstancedBufferAttribute(new Float32Array(a), 4) });
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: S, vertexShader: `in vec4 aI;out vec2 v;out float vF,vS;uniform float uT;void main(){v=position.xy;vS=aI.w*31.;vec3 c=aI.xyz;c.x+=sin(uT*.05+vS)*3.;c.z+=cos(uT*.04+vS*2.)*2.;vec4 e=viewMatrix*vec4(c,1.);float L=-e.z;vF=smoothstep(3.,9.,L)*smoothstep(60.,30.,L);vec2 o=position.xy*vec2(6.5+aI.w*4.,1.5+aI.w);vF*=smoothstep(.05,1.1,(transpose(mat3(viewMatrix))*vec3(o,0.)).y+.95);e.xy+=o;gl_Position=projectionMatrix*e;}`, fragmentShader: `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec2 v;in float vF,vS;uniform float uT;${MIST}${NOISE}void main(){float n=fbm(v*vec2(2.2,1.1)+vS+vec2(uT*.07,0.));float a=smoothstep(.32,.8,n)*smoothstep(1.,.25,length(v))*smoothstep(-1.,-.2,v.y)*.34*vF*uFg.x;if(a<.004)discard;oC=vec4(uFm*.85*a,a);oG=vec4(0.);}` })); m.frustumCulled = false; m.renderOrder = 6; this.g.add(m); }
  // which copies to draw, worked out a few times a second from where you stand and look
  sort(eye, dir, wide) {
    this.eye.copy(eye); for (const s of this.sets) { let a = 0, b = 0; for (const q of s.list) q.d = Math.hypot(q.x - eye.x, q.z - eye.z); if (s.list.length > 2) s.list.sort((a, b) => a.d - b.d); for (const q of s.list) { const dx = q.x - eye.x, dz = q.z - eye.z, d = q.d; if (d > s.R) continue; if (d > 12 && (dx * dir.x + dz * dir.z) / d < wide) continue; const m = s.b && d > s.near ? s.b : s.a; m.setMatrixAt(m === s.a ? a++ : b++, q.m); } s.a.count = a; s.a.visible = a > 0; s.a.instanceMatrix.needsUpdate = true; if (s.b) { s.b.count = b; s.b.visible = b > 0; s.b.instanceMatrix.needsUpdate = true; } }
    for (const c of this.cells) { const dx = c.userData.x - eye.x, dz = c.userData.z - eye.z, d = Math.hypot(dx, dz); c.visible = d < 40 && (d < 13 || (dx * dir.x + dz * dir.z) / d > wide); }
  }
}
// the painting, thrown back onto the thing it was painted from. painted() answers how far to trust it at this spot
const PAINTED = `float gL=0.;uniform sampler2D t,m;uniform mat4 uF;uniform float uPj;
float ph(vec2 u){vec3 a=floor(texelFetch(m,clamp(ivec2(u*vec2(textureSize(m,0))),ivec2(0),textureSize(m,0)-1),0).rgb*255.+.5);return (a.r*256.+a.g)/64.-4.;}
float painted(vec3 W,vec3 G,out vec3 c){c=vec3(0.);if(W.x<-40.6&&uPj<=0.)return 0.;vec2 u=(uF*vec4(W,1.)).xy*.5+.5;vec2 e=min(u,1.-u)*vec2(4608.,2944.);float in0=step(0.,min(e.x,e.y)),rim=smoothstep(6.,70.,min(e.x,e.y));c=texture(t,u).rgb;const vec3 S=vec3(.5128,.6889,.5128);
  float face=smoothstep(.02,.16,dot(G,S)),hit=0.;for(int i=0;i<8;i++){float a0=float(i)*2.4,r=sqrt(float(i)+.2)*7.;hit+=1.-smoothstep(.16,.42,abs(ph(u+vec2(cos(a0),sin(a0))*r/vec2(4608.,2944.))-W.y));}hit=smoothstep(.35,.95,hit*.125);float k=face*hit*rim*smoothstep(-40.6,-39.2,W.x);
  // a wall turned away from the painter borrows the front of the houses across the street
  if(k<.99&&gL!=5.&&gL!=7.&&G.z<-.7&&W.y<8.&&W.x>-40.&&W.x<-22.){vec3 M=vec3(W.x,W.y,-1.3);vec2 q=(uF*vec4(M,1.)).xy*.5+.5;float mk=(1.-smoothstep(.3,.8,abs(ph(q)-M.y)))*smoothstep(8.,7.,W.y)*smoothstep(-40.,-38.5,W.x)*smoothstep(-22.,-23.,W.x);if(mk>k){c=texture(t,q).rgb;k=mk;}}
  return max(k,uPj*in0);}
vec3 relight(vec3 c,vec3 W,vec3 G){for(int i=0;i<4;i++){if(uDL[i].w<=0.)continue;vec3 L=uDL[i].xyz-W;float k=max(0.,1.-length(L)/uDL[i].w);if(k>0.)c+=(c*1.6+.02)*uDC[i]*k*k*(i==0?.55:1.6)*(.4+.6*max(dot(G,normalize(L)),0.));}
  float s=bodysh(W);c*=mix(1.,s,.55*step(.5,G.y));return c*(1.+uFlash*.45*vec3(.85,1.,1.));}`;
