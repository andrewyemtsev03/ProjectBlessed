// hand.js: the Bottled Hand. A giant's severed hand that runs on its fingers, with an eye in a bottle where the arm should be. It hunts by
// sight. Five nails tap one after the other while the eye follows you; then the pupil snaps shut and it leaps at the last place it saw you.
// Whoever is still there is held and thrown. If nobody is, the nails are stuck in the paving and the bottle tips over within your reach.
// Body: tools/hand/bake.py. Sounds: tools/hand/sounds.py. Bottle, fluid and eye are built here. Try it alone at ?fight=hand
import * as THREE from 'three';
import { U } from './style.js';
import { depthOf, veil } from './hero.js';
import { finish, finishOf, FIN_IN, FIN_OUT, LIGHT } from './finish.js';

// metres, seconds. warn: five taps. shut + fly: from the closed eye to the landing, your time to leave. grab: how close to the landing it still catches you
export const HAND = { hp: 520, bite: 10, crush: 16, see: 9.5, lose: 20, leash: 17, run: 6.6, warn: .9, shut: .14, fly: .34, reach: 6.8, grab: 1.0, hold: .62, stuck: 1.1, soft: 1.5, cool: .8, scale: 1.12 };
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = x => { x = clamp(x); return x * x * (3 - 2 * x); }, turn = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), R = Math.random, TAU = Math.PI * 2, UP = V3(0, 1, 0);
const MUD = [0x9fb3aa, 0x7f918a, 0x4a3f34], GLASS = [0xcfe8b0, 0x9fc46a, 0xe9f5dc, 0x5f7a3a], ACID = [0xa8d020, 0x7fa818, 0xd8f060], REST = .475;

/* ---- the bottle: an upside-down pear, its neck in the brass. Radius over height, in the sculpt's own measure ---- */
const PEAR = [[-.05, .212], [.08, .208], [.19, .212], [.30, .24], [.42, .305], [.54, .385], [.66, .445], [.78, .474], [.90, .468], [1.01, .43], [1.11, .365], [1.19, .28], [1.245, .19], [1.27, .10], [1.28, .002]], TALL = 1.28;
const rad = (() => { const c = new THREE.CatmullRomCurve3(PEAR.map(([y, r]) => V3(r, y, 0))), T = new Float32Array(257), P = c.getPoints(900); let k = 0; for (let i = 0; i <= 256; i++) { const y = -.05 + i / 256 * (TALL + .05); while (k < P.length - 2 && P[k + 1].y < y) k++; const a = P[k], b = P[k + 1]; T[i] = Math.max(0, a.x + (b.x - a.x) * clamp((y - a.y) / Math.max(1e-6, b.y - a.y))); } return y => { const q = (y + .05) / (TALL + .05) * 256; if (q < 0 || q > 256) return 0; const i = Math.min(255, q | 0); return T[i] + (T[i + 1] - T[i]) * (q - i); }; })();
const EYE = { y: .72, r: .225 };

let D = null;
export async function loadHand(base = 'hand/') {
  const bin = await fetch(base + 'hand.glb').then(r => { if (!r.ok) throw Error('hand.glb'); return r.arrayBuffer(); }), n = new DataView(bin).getUint32(12, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(bin, 20, n))), o = 28 + n;
  const get = i => { const a = J.accessors[i], v = J.bufferViews[a.bufferView], z = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[a.type]; return new THREE.BufferAttribute(new { 5121: Uint8Array, 5123: Uint16Array, 5126: Float32Array }[a.componentType](bin, o + v.byteOffset, a.count * z), z); };
  const P = J.meshes[0].primitives[0], g = new THREE.BufferGeometry(); for (const [k, q] of [['position', 'POSITION'], ['normal', 'NORMAL'], ['uv', 'TEXCOORD_0'], ['skinIndex', 'JOINTS_0'], ['skinWeight', 'WEIGHTS_0']]) g.setAttribute(k, get(P.attributes[q])); g.setIndex(get(P.indices)); await finishOf(base, g);
  const pic = async f => { const t = new THREE.Texture(await createImageBitmap(await (await fetch(base + f)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); t.flipY = false; t.premultiplyAlpha = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; }, [c, nm] = await Promise.all(['c.webp', 'n.webp'].map(pic));
  const C = J.nodes.slice(0, 17).map(q => V3(...q.translation)), X = J.nodes[0].extras, ax = V3(...X.axis).normalize(), top = V3(...X.top);
  // each finger, as it was sculpted: where it leaves the palm, its three lengths and directions, which way it points, how the nail leans
  const F = X.tips.map((t, i) => { const [a, b, d] = [C[2 + i * 3], C[3 + i * 3], C[4 + i * 3]], tip = V3(...t), h = V3(tip.x - a.x, 0, tip.z - a.z).normalize(), side = V3().crossVectors(h, UP), s = [b.clone().sub(a), d.clone().sub(b), tip.clone().sub(d)]; return { a, tip, h, L: s.map(q => q.length()), fr: s.map(q => frame(q, side).transpose()), lean: Math.atan2(s[2].y, s[2].dot(h)) }; });
  D = { g, c, nm, C, F, ax, inv: get(J.skins[0].inverseBindMatrices).array, sit: new THREE.Matrix4().compose(top, new THREE.Quaternion().setFromUnitVectors(UP, ax), V3(1, 1, 1)), pear: new THREE.LatheGeometry(Array.from({ length: 45 }, (_, i) => { const y = -.05 + (1 - (1 - i / 44) ** 1.6) * (TALL + .05); return new THREE.Vector2(i === 44 ? 0 : rad(y), y); }), 48), ball: new THREE.SphereGeometry(1, 40, 28) };
}
const frame = (d, s) => { const X = d.clone().normalize(), Y = s.clone(); Y.addScaledVector(X, -Y.dot(X)).normalize(); return new THREE.Matrix4().makeBasis(X, Y, V3().crossVectors(X, Y)); };

/* ---- paint ---- */
const NOISE = `float bh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float bv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+1.),f.x),f.y);}`;
const VERT = `
#include <skinning_pars_vertex>
${FIN_IN}out vec3 vW,vN,vV,vO;out vec2 vU;
void main(){${FIN_OUT}mat4 m=getBoneMatrix(skinIndex.x)*skinWeight.x+getBoneMatrix(skinIndex.y)*skinWeight.y+getBoneMatrix(skinIndex.z)*skinWeight.z+getBoneMatrix(skinIndex.w)*skinWeight.w;vec4 w=vec4((m*vec4(position,1.)).xyz,1.);vO=position;vW=w.xyz;vN=mat3(m)*normal;vU=uv;vec4 v=viewMatrix*w;vV=v.xyz;gl_Position=projectionMatrix*v;}`;
// wet nails, brass that answers the lanterns, and the green of the bottle running down over the wrist and the knuckles
const FR = finish({ decl: 'uniform float uLit;uniform vec3 uBot;', ash: 'vec3(.10,.13,.05)',
  stuff: `float nail=vF.w;vec3 rel=vO-vec3(.011,.366,-.584);float up=dot(rel,vec3(.172,.901,-.399)),out1=length(rel-up*vec3(.172,.901,-.399)),dist=length(rel);
  al*=mix(vec3(.80,.78,.70),vec3(1.05,.86,.62),K.x)*mix(1.,.50+.85*smoothstep(.10,.60,dot(t.rgb,vec3(.33))),K.y);{float g=dot(al,vec3(.35,.5,.15));al=mix(al,vec3(g)*vec3(.98,1.0,.90),.34*K.y);al*=1.-.35*K.y*smoothstep(.55,.8,p5);}
  ro=mix(ro,.10,nail);al*=1.-nail*.35;al*=1.-.88*smoothstep(-.05,-.015,up)*smoothstep(.235,.20,out1);
  // what is in the bottle has run into the veins, and down over the wrist
  float vn=1.-smoothstep(.0,.055,abs(n3(vO*vec3(8.,4.5,8.)+n3(vO*17.)*.5)-.5));vn*=K.y*(1.-nail)*smoothstep(1.35,.45,dist)*smoothstep(-.4,.2,G.y);float spill=K.y*smoothstep(.62,.22,dist+(n3(vec3(atan(rel.x,rel.z)*5.,vO.y*3.,2.))-.5)*.55);al=mix(al,al*vec3(.62,.80,.20),spill*.8);ro=mix(ro,.16,spill*.7);al=mix(al,al*vec3(.55,.75,.30),vn*.6);`,
  glow: `lit+=vec3(.46,.78,.06)*vn*uLit*(.10+.55*pow(.5+.5*sin(dist*8.5-uT*3.6),6.));{vec3 q=uBot-W;float e=max(0.,1.-length(q)/1.55);lit+=vec3(.50,.80,.10)*uLit*e*e*(max(dot(N,normalize(q)),0.)*1.4+.10)*(al*1.6+.05);}` });
const SOLID = 'out vec3 vW,vN,vO;out vec2 vU;out float vZ;void main(){vec4 w=modelMatrix*vec4(position,1.);vO=position;vU=uv;vW=w.xyz;vN=mat3(modelMatrix)*normal;vec4 v=viewMatrix*w;vZ=-v.z*.01;gl_Position=projectionMatrix*v;}';
// the eye. uP: how open the pupil is; at nothing the iris has closed over it. uSub: how deep in the fluid it hangs
const EYEF = `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec3 vW,vN,vO;in vec2 vU;in float vZ;uniform vec3 uMoon,uMoonCol,uAmb;uniform float uP,uSub,uHit,uLit,uGone,uT;${NOISE}
void main(){vec3 o=normalize(vO),N=normalize(vN),V=normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]));float a=acos(clamp(o.z,-1.,1.)),an=atan(o.y,o.x),n=bv(vec2(an*9.,a*7.));if(uGone>0.&&bv(vO.xy*6.+vO.z*3.)<uGone*1.1)discard;
  // veins crawl in from the back and stop short of the iris
  float w=an*5.+sin(a*9.+an*3.)*.55+(n-.5)*1.1,ve=smoothstep(.13,.02,abs(fract(w)-.5))*smoothstep(.72,1.5,a)*(.35+.65*n);float w2=an*11.+sin(a*15.)*.7+(n-.5)*2.;ve+=smoothstep(.10,.02,abs(fract(w2)-.5))*smoothstep(1.0,2.,a)*.5;
  vec3 c=mix(vec3(.90,.88,.70),vec3(.62,.22,.12),min(ve,1.)*.85);c=mix(c,vec3(.72,.44,.28),smoothstep(1.5,2.8,a)*.55);
  float I=.60,pu=mix(.012,.40,uP),fib=bv(vec2(an*22.,a*4.))*.6+bv(vec2(an*47.,a*3.+7.))*.4;vec3 ir=mix(vec3(.13,.17,.03),vec3(.78,.82,.16),smoothstep(.22,.8,fib));ir=mix(ir,vec3(.95,.62,.12),smoothstep(pu+.16,pu,a)*.7);ir*=smoothstep(I+.01,I-.13,a)*.8+.2;
  c=mix(ir,c,smoothstep(I-.015,I+.03,a));c*=1.-.75*smoothstep(.055,.0,abs(a-I));c=mix(vec3(.004),c,smoothstep(pu-.02,pu+.03,a));
  float l=max(dot(N,uMoon),0.)*.55+.42+.25*N.y;vec3 col=c*(uAmb*.9+uMoonCol*l*.60+.26+uLit*.36);float st=floor(dot(col,vec3(.33))*9.+.4)/9.;col*=mix(1.,st/max(dot(col,vec3(.33)),.02),.35);
  col*=mix(vec3(1.),vec3(.92,.95,.52),uSub);vec3 h=normalize(uMoon+V*1.2);col+=vec3(.95,1.,.85)*smoothstep(.985,.993,dot(N,h))*.9;col*=.35+.65*smoothstep(.0,.42,dot(N,V));
  col=mix(col,vec3(.95,.5,.35),uHit*.5);oC=vec4(col,1.);oG=vec4(normalize(mat3(viewMatrix)*N).xy*.5+.5,vZ,.71);}`;
// glass and what is in it. One pass for the wall behind the eye, one for the wall in front. uPl: the surface of the fluid, as a plane
const GLASSF = `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec3 vW,vN,vO;in vec2 vU;in float vZ;uniform vec3 uMoon,uMoonCol;uniform vec4 uPl;uniform float uT,uHit,uLit,uCrack,uBack,uFlash;${NOISE}
vec2 cell(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),q=g+vec2(bh(i+g),bh(i+g+7.3))-f;float d=dot(q,q);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(vec2(a,b));}
void main(){vec3 N=normalize(vN),V=normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]));vec3 E=normalize(mat3(viewMatrix)*N);if(dot(N,V)<0.)E=-E;float nv=abs(dot(N,V)),fr=pow(1.-nv,2.2),s=dot(uPl.xyz,vW)-uPl.w,wet=smoothstep(.008,-.008,s),n=bv(vec2(vU.x*18.,vO.y*7.-uT*.13)),n2=bv(vec2(vU.x*31.+3.,vO.y*13.+uT*.21));
  vec3 g=vec3(0.);float k=0.;
  // the fluid: thick where you look through much of it, lit from inside
  vec3 deep=vec3(.035,.062,.006),lit=vec3(.40,.52,.03);float depth=smoothstep(-.9,.05,s);
  if(uBack>.5){float A=wet*.86+(1.-wet)*.16;vec3 c=mix(deep,lit,(.20+.42*nv+.30*(n-.5))*(.55+.45*depth)*(.5+.7*uLit));g=mix(vec3(.05,.07,.06),c,wet)*A;k=A;
    vec2 q=vec2(vU.x*13.,vO.y*9.-uT*(.35+.3*bh(vec2(floor(vU.x*13.),3.))));vec2 ic=floor(q);float r=length((fract(q)-.5+vec2(bh(ic)-.5,bh(ic+4.)-.5)*.5)*vec2(1.6,1.)),ro=.10+.14*bh(ic+9.);if(bh(ic+2.)>.72)g+=vec3(.75,.95,.25)*wet*smoothstep(.05,.0,abs(r-ro))*.55;}
  else{float neck=smoothstep(.36,.08,vO.y);float A=wet*(.10+.62*fr+.45*neck)+(1.-wet)*(.05+.40*fr);vec3 c=mix(vec3(.42,.54,.42)*fr*1.3,mix(lit*.8,deep*1.6,smoothstep(.15,.8,fr))*(.55+.55*uLit)*(.8+.4*n2),wet);g=c*A;k=A;
    // where the fluid touches the glass it climbs a little, and shines
    g+=vec3(.80,1.,.28)*smoothstep(.020,.004,abs(s))*(.35+.35*nv);
    // window light: long bent strokes on the shoulder, laid on with a dry brush
    float dry=smoothstep(.25,.6,bv(vec2(vU.x*70.,vO.y*9.)));float b=smoothstep(.10,.03,abs(E.x+.52-.10*E.y))*smoothstep(-.55,-.1,E.y)*smoothstep(.80,.55,E.y);b+=smoothstep(.045,.01,abs(E.x+.31-.08*E.y))*smoothstep(-.1,.15,E.y)*smoothstep(.72,.5,E.y)*.7;g+=vec3(.82,.95,.86)*b*(.40+.5*dry)*(.8+uFlash);
    g+=vec3(1.,.97,.85)*pow(max(dot(N,normalize(uMoon+V)),0.),90.)*.8;g+=vec3(1.,.55,.18)*smoothstep(.62,.93,E.x)*smoothstep(.99,.93,E.x)*(.35+.4*dry)*.8;
    // ink round the outline
    float ink=smoothstep(.30,.12,nv);g*=1.-ink*.85;k=max(k,ink*.85);
    // the blows it has taken
    if(uCrack>.02){vec2 p=vec2(vU.x*6.,vO.y*4.6)+bv(vec2(vU.x*22.,vO.y*16.))*.25;vec2 q=cell(p);float hold=bv(vec2(vU.x*4.+1.7,vO.y*3.));float on=smoothstep(hold-.05,hold+.05,uCrack*.95);g+=vec3(.85,1.,.72)*smoothstep(.055,.0,q.y-q.x)*on*.75;}}
  g=mix(g,vec3(1.,.85,.6)*max(k,.35),uHit*.45);oC=vec4(g,k);oG=vec4(0.);}`;
const TOPF = `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec2 v;uniform float uT,uLit;${NOISE}void main(){float r=length(v),n=bv(v*7.+vec2(uT*.4,-uT*.3)),ring=smoothstep(.06,.0,abs(fract(r*3.-uT*.5+n*.5)-.5)-.0);vec3 c=mix(vec3(.13,.19,.012),vec3(.50,.66,.07),smoothstep(.45,1.,r)*.75+n*.25)*(.55+.5*uLit)+vec3(.5,.7,.2)*ring*.10;float A=.50+.35*smoothstep(.7,1.,r);oC=vec4(c*A,A);oG=vec4(0.);}`;
// what it writes on the ground: an iris round the place it sees you. Five claw marks, one for each tap. When the eye shuts the iris closes, the ring burns, and it no longer moves
const SPOTF = `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec2 v;uniform vec4 uA;uniform vec2 uB;uniform float uT;${NOISE}void main(){float r=length(v),an=atan(v.x,v.y)-uB.y,n=bv(v*9.)-.5,E=uB.x,tap=uA.x,lk=uA.y,p=uA.z,a=uA.w;if(a<.004)discard;
  vec3 seen=vec3(.72,1.,.14),hot=vec3(1.,.50,.14),c=mix(seen,hot,lk);float fib=bv(vec2(an*14.,r*3.))*.6+bv(vec2(an*31.,r*2.+5.))*.4,pu=E*mix(.62,.05,p),ed=smoothstep(.055,.02,abs(r-E)+n*.03);
  float ir=smoothstep(pu-.02,pu+.05,r+n*.05)*smoothstep(E,E-.08,r)*smoothstep(.45,.75,fib);float pr=smoothstep(.05,.015,abs(r-pu)+n*.02);vec3 g=c*(ed*(.95+.05*lk)+ir*(.26+.17*lk)+pr*(.75-.25*lk));float k=smoothstep(E+.10,E-.02,r)*(.46+.02*lk);
  for(int i=0;i<5;i++){float f=float(i),q=mod(an-(f-2.)*1.2566+3.14159,6.28318)-3.14159,on=clamp(tap-f,0.,1.),x=(r-E*mix(1.38,1.12,lk))/(E*.24),cl=smoothstep(.075*(1.-abs(x)),.0,abs(q)*r)*step(abs(x),1.);g+=c*cl*on*1.5;k=max(k,smoothstep(.13*(1.-abs(x)*.8),.02,abs(q)*r)*step(abs(x),1.15)*on*.6);}
  oC=vec4(g*a,k*a);oG=vec4(0.);}`;
const POOLF = `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec2 v;uniform vec4 uA;uniform float uT;${NOISE}void main(){float r=length(v),an=atan(v.y,v.x),e=uA.x*(.62+.5*bv(vec2(cos(an),sin(an))*1.7+uA.zw)+.16*bv(vec2(cos(an),sin(an))*5.+uA.wz)),s=smoothstep(e,e-.07,r);if(s*uA.y<.004)discard;float rim=smoothstep(.14,.0,abs(e-r-.05)),n=bv(v*5.+uT*.12);oC=vec4((mix(vec3(.10,.16,.015),vec3(.34,.46,.05),n)*(.6+.4*r/e)+vec3(.66,.88,.18)*rim*.55)*s*uA.y,s*uA.y*.72);oG=vec4(0.);}`;
// the bottle's own light on the stones: bright lines that cross and part, as under water
const CAUST = `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec2 v;uniform float uLit,uK;uniform float uT;${NOISE}void main(){float r=length(v)/1.7;if(r>1.)discard;vec2 p=v*2.6;float a=bv(p+vec2(uT*.35,-uT*.2)),b=bv(p*1.7-vec2(uT*.3,uT*.42)+a*1.4),c=smoothstep(.16,.0,abs(a-b));float f=(1.-r)*(1.-r);oC=vec4(vec3(.40,.66,.07)*(f*.30+f*c*.75)*uLit*uK,0.);oG=vec4(0.);}`;
const thin = (vs, fs, u, side = THREE.DoubleSide) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...U, ...u }, vertexShader: vs, fragmentShader: fs }), FLAT = 'in vec2 aV;out vec2 v;void main(){v=aV;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}';
const NR = 6, NA = 40, disc = q => { const g = new THREE.BufferGeometry(), I = [], a = new Float32Array((NR + 1) * (NA + 1) * 2); for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) { const k = i * (NA + 1) + j, t = j / NA * TAU, r = i / NR * q; a[k * 2] = Math.sin(t) * r; a[k * 2 + 1] = Math.cos(t) * r; if (i < NR && j < NA) I.push(k, k + 1, k + NA + 1, k + 1, k + NA + 2, k + NA + 1); } g.setAttribute('aV', new THREE.BufferAttribute(a, 2)); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(a.length / 2 * 3), 3)); g.setIndex(I); return g; };
const NF = 36, fan = () => { const g = new THREE.BufferGeometry(), a = new Float32Array((NF + 1) * 2), I = []; for (let i = 0; i < NF; i++) { a[i * 2 + 2] = Math.cos(i / NF * TAU); a[i * 2 + 3] = Math.sin(i / NF * TAU); I.push(0, i + 1, (i + 1) % NF + 1); } g.setAttribute('aV', new THREE.BufferAttribute(a, 2)); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((NF + 1) * 3), 3)); g.setIndex(I); return g; };

export class BottledHand {
  constructor(scene, x, z, face, hgt) {
    // it answers to the rules of the heavy ones (see LastDoor): no bell in its sounds. hand: a blade meets flesh, not oak
    this.door = this.hand = true; this.name = 'Bottled Hand'; this.scene = scene; this.hgt = hgt; this.home = [x, z, face]; this.lampC = [.34, .52, .06];
    this.root = new THREE.Bone(); this.root.matrixAutoUpdate = false; this.N = [this.root]; for (let i = 1; i < 17; i++) { const b = new THREE.Bone(); b.matrixAutoUpdate = false; this.root.add(b); this.N.push(b); } scene.add(this.root); this.skel = new THREE.Skeleton(this.N, this.N.map((_, i) => new THREE.Matrix4().fromArray(D.inv, i * 16)));
    const hit = this.uHit = { value: 0 }, gone = this.uGone = { value: 0 }, lit = this.uLit = { value: .6 }; this.uBot = { value: V3() }; this.uP = { value: .6 }; this.uSub = { value: 1 }; this.uPl = { value: new THREE.Vector4(0, 1, 0, 0) }; this.uCrack = { value: 0 }; this.u = { uHit: hit };
    const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: VERT, fragmentShader: FR, uniforms: { ...U, ...LIGHT, uHit: hit, uGone: gone, uLit: lit, uBot: this.uBot, uId: { value: .47 }, tC: { value: D.c }, tN: { value: D.nm } } }), b = this.body = new THREE.SkinnedMesh(D.g, m); b.bindMode = 'detached'; b.bind(this.skel, new THREE.Matrix4()); b.frustumCulled = false; b.layers.enable(2); b.userData = { a: m, b: depthOf(m) }; scene.add(b);
    const rigid = (geo, mat, o) => { const q = new THREE.Mesh(geo, mat); q.matrixAutoUpdate = false; q.frustumCulled = false; q.renderOrder = o; scene.add(q); return q; }, gu = { uHit: hit, uLit: lit, uPl: this.uPl, uCrack: this.uCrack };
    const em = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: SOLID, fragmentShader: EYEF, uniforms: { ...U, uHit: hit, uLit: lit, uP: this.uP, uSub: this.uSub, uGone: { value: 0 } } }); this.eye = rigid(D.ball, em, 0); this.back = rigid(D.pear, thin(SOLID, GLASSF, { ...gu, uBack: { value: 1 } }, THREE.BackSide), 4); this.wall = rigid(D.pear, thin(SOLID, GLASSF, { ...gu, uBack: { value: 0 } }, THREE.FrontSide), 6); this.wall.layers.enable(2); this.wall.userData = { a: this.wall.material, b: depthOf(this.wall.material) }; this.wall.userData.b.blending = THREE.NoBlending; this.wall.userData.b.transparent = false; this.wall.userData.b.depthWrite = true;
    this.pool = new THREE.Mesh(fan(), thin(FLAT, TOPF, { uLit: lit })); this.pool.frustumCulled = false; this.pool.renderOrder = 5; scene.add(this.pool); this.veil = veil(scene, [b, this.wall], this.skel, [.66, .90, .22], 1.0);
    this.f = { uA: { value: new THREE.Vector4() }, uB: { value: new THREE.Vector2(HAND.grab, 0) } }; this.pu = { uA: { value: new THREE.Vector4(1.5, 0, 0, 0) } }; const flat = (q, mat) => { const o = new THREE.Mesh(disc(q), mat); o.frustumCulled = false; o.renderOrder = 2; scene.add(o); return o; }; this.spot = flat(1.9, thin(FLAT, SPOTF, this.f)); this.puddle = flat(2.2, thin(FLAT, POOLF, this.pu)); this.uK = { value: 1 }; this.shine = flat(1.7, thin(FLAT, CAUST, { uLit: lit, uK: this.uK }));
    this.lampAt = V3(); this.v = V3(); this.w = V3(); this.p = V3(); this.q = new THREE.Quaternion(); this.q2 = new THREE.Quaternion(); this.M = new THREE.Matrix4(); this.M2 = new THREE.Matrix4(); this.IB = new THREE.Matrix4(); this.one = V3(1, 1, 1); this.sc = V3(); this.e3 = V3(); this.look = V3(0, 0, 1); this.dir = D.ax.clone(); this.feet = D.F.map(() => ({ w: V3(), l: V3(), a: V3(), s: 1, T: .1, up: 0 })); this.eyeAt = V3(); this.eyeV = V3(); this.bAt = V3(); this.reset(); this.show(false);
  }
  reset() {
    this.corpse = false; this.fly = this.flight = this.loose = null; [this.x, this.z, this.face] = this.home; this.y = this.hgt(this.x, this.z); this.state = 'sleep'; this.st = 0; this.stage = 0; this.hp = this.max = HAND.hp; this.dead = this.fell = this.told = this.quit = this.quick = this.twice = false; this.whole = true; this.t = R() * 9; this.line = this.tell = null; this.r = .60; this.top = 2.55; this.mid = .95; this.uGone.value = this.eye.material.uniforms.uGone.value = this.uCrack.value = 0; this.uSub.value = 1; this.route = null;
    for (const k of ['bar', 'poise', 'hit', 'glow', 'gone', 'cool', 'jar', 'hug', 'blessed', 'grace', 'doom', 'snag', 'blind', 'crack', 'thv', 'phv', 'shiver', 'vx', 'vz', 'air', 'pitch', 'pitchV', 'roll', 'rollV', 'sx', 'sz', 'svx', 'svz', 'kx', 'kz', 'taps', 'lock', 'ink', 'burstT', 'restT', 'spin', 'grip', 'flat', 'tw']) this[k] = 0; this.high = .62; this.pupil = .15; this.lit = .3; this.sway = V3(); this.swayV = V3(); this.seen = [this.x, this.z]; this.goal = null; this.side = R() < .5 ? -1 : 1; this.pu.uA.value.y = this.f.uA.value.w = 0; this.dir.copy(D.ax); this.look.set(Math.sin(this.face), .1, Math.cos(this.face));
    this.frameBody(); this.feet.forEach((f, i) => { this.want(i, f.w, .86); f.s = 1; f.up = 0; f.l.copy(f.w).applyMatrix4(this.IB); }); this.eyeAt.set(0, 0, 0); this.eyeV.set(0, 0, 0); this.last = null; this.pose(0); if (this.on !== undefined) this.show(this.on, true);
  }
  shadow(on) { const k = on ? 'b' : 'a'; this.body.material = this.body.userData[k]; this.wall.material = this.wall.userData[k]; }
  show(on, force) { if (on === this.on && !force) return; this.on = on; const v = !!on && this.gone < 1; this.body.visible = this.eye.visible = this.puddle.visible = v; this.back.visible = this.wall.visible = this.pool.visible = v && this.whole; this.veil.on[0].visible = v; this.veil.on[1].visible = v && this.whole; this.spot.visible = v && !this.corpse; this.shine.visible = v && this.whole; }
  go(s) { this.state = s; this.st = 0; this.stage = 0; }
  near(g) { return clamp(1 - Math.hypot(g.pos.x - this.x, g.pos.z - this.z) / 18) ** 1.4; }
  snd(g, n, o) { return g.snd.play('hand' + n, { at: [this.x, this.z], w: .10, far: 11, ...o }); }
  level(p) { return Math.abs((p.y ?? this.y) - this.y) < 1.3; }
  get fury() { return this.hp < this.max * .5; }

  /* ---- being hit ---- */
  hurt(dmg, sx, sz, g, quiet) {
    if (this.dead) return; if (this.state === 'stuck') dmg *= HAND.soft; this.hp -= dmg; this.hit = quiet ? Math.max(this.hit, .34) : 1; this.bar = 6; const k = quiet ? .25 : 1, s = Math.sin(this.face), c = Math.cos(this.face); this.pitchV += (sx * s + sz * c) * 2.6 * k; this.rollV -= (sx * c - sz * s) * 2.6 * k; this.svx += sx * 5 * k; this.svz += sz * 5 * k; this.swayV.x += sx * 2.2 * k; this.swayV.z += sz * 2.2 * k; this.eyeV.x -= sx * 1.6 * k; this.eyeV.z -= sz * 1.6 * k; this.jar += k;
    const was = this.uCrack.value; this.uCrack.value = clamp(1 - this.hp / this.max) * .9; if (!quiet) { this.snd(g, 'hit', {}); this.snd(g, 'clink', { g: .55 + this.uCrack.value * .7 }); if (this.uCrack.value - was > .04) this.shards(g, 5, .5, sx, sz); } if (this.hp <= 0) return this.die(g); if (this.state === 'sleep') this.wake(g);
  }
  heard() { if (!this.dead) { this.jar += .5; this.svx += R() - .5; } }
  wake(g) { this.go('wake'); this.snd(g, 'slosh', { g: .9 }); if (!g.told.hand) { g.told.hand = 1; g.ui.caption({ n: 'Bottled Hand', d: 'It leaps at the last place it saw you. Five taps, then the eye shuts: move then, not before. When it misses, its nails are stuck. Break the bottle.' }, 6.5); } }
  die(g) { this.dead = true; this.hp = 0; this.bar = 1.4; this.go('die'); this.tell = null; g.slain(this); }

  /* ---- one moment ---- */
  update(dt, g) {
    this.t += dt; this.st += dt; const W = HAND, S = this.state, dx = g.pos.x - this.x, dz = g.pos.z - this.z, d = Math.hypot(dx, dz), far = Math.hypot(this.home[0] - this.x, this.home[1] - this.z), low = !this.level(g.pos) || g.fallen || this.quit, to = Math.atan2(dx, dz), slow = this.snag > 0 ? 1.45 : 1; if (this.snag > 0) this.snag -= dt; this.cool = Math.max(0, this.cool - dt);
    const o = { high: 1, pupil: .62, lit: .62, look: low ? null : g.pos, ink: 0, pitch: 0, roll: 0, mode: 'walk', spread: 1, tip: null, move: [0, 0] }, bolt = this.fury ? .84 : 1; this.hug = !low && d < 1.7 ? this.hug + dt : Math.max(0, this.hug - dt * 2);
    if (S === 'sleep') { Object.assign(o, { high: .62, pupil: .10, lit: .22, spread: .86, look: null }); if (!low && d < W.see) this.wake(g); }
    // the pupil opens first. Then it stands up
    else if (S === 'wake') { const q = this.st; o.high = q < .35 ? .62 : 1.12; o.pupil = q < .12 ? .1 : 1; o.lit = .9; if (q > .35 && !this.stage) { this.stage = 1; this.jar = .8; this.splash(g, 8); this.snd(g, 'tap', { g: 1.1 }); } this.face += turn(to, this.face) * Math.min(1, dt * 7); if (q > .75) { this.go('creep'); this.cool = .25; } }
    // it runs in bursts and stops dead between them, always a little to one side of you
    else if (S === 'creep') {
      if (d > W.lose || far > W.leash) this.quit = true; else if (this.quit && d < 6 && far < W.leash - 5) this.quit = false; if (low && far < .35) { this.reset(); this.show(true, true); return; }
      if (!low && this.cool <= 0 && d < W.reach && (d > 1.7 || this.hug > .35) && g.walkLine(this.x, this.z, g.pos.x, g.pos.z)) this.tapOut(g);
      else {
        if (this.restT > 0) { this.restT -= dt; if (this.restT <= 0) this.plan(g, low, d); } else if (!this.goal) this.plan(g, low, d);
        if (this.goal && this.restT <= 0) { const gx = this.goal[0] - this.x, gz = this.goal[1] - this.z, l = Math.hypot(gx, gz); this.burstT -= dt; if (l < .25 || this.burstT < 0) { this.goal = null; this.restT = low ? .05 : (.12 + R() * .24) * slow; if (R() < .3) this.side = -this.side; } else { const v = Math.min(W.run / slow, l * 9); o.move = [gx / l * v, gz / l * v]; } }
        this.face += turn(low ? Math.atan2(this.home[0] - this.x, this.home[1] - this.z) : to, this.face) * Math.min(1, dt * 7);
      }
    }
    // five nails, one after the other. The mark on the ground is what the eye sees; behind a wall it sees nothing, and remembers
    else if (S === 'tap') {
      const T = (this.quick ? .5 : W.warn) * bolt * slow, q = clamp(this.st / T); if (!low && g.walkLine(this.x, this.z, g.pos.x, g.pos.z)) this.seen = [g.pos.x, g.pos.z]; o.mode = 'tap'; o.high = 1 - .20 * ease(q); o.pitch = -.16 * ease(q); o.pupil = .55 + .45 * q; o.lit = .6 + .7 * q; o.ink = ease(q / .15); this.taps = q * 5.15; this.face += turn(Math.atan2(this.seen[0] - this.x, this.seen[1] - this.z), this.face) * Math.min(1, dt * 9);
      const n = Math.min(5, Math.floor(q * 5.15 + .02)); while (this.stage < n) { const i = this.stage++, f = this.feet[i]; this.snd(g, 'tap', { g: .8 + i * .14, pick: i % 5, vary: .01 }); this.chips(g, f.w, 3 + i); this.jar = .25 + i * .07; g.jolt(0, 1, (1 + i * .5) * this.near(g)); }
      if (low) { this.go('creep'); this.cool = .4; } else if (q >= 1) { this.go('shut'); this.snd(g, 'shut', { g: 1.1 }); this.aimed = this.landing(g); this.svx += (R() - .5) * 2; }
    }
    // shut. From here on it goes where you were
    else if (S === 'shut') { const q = clamp(this.st / W.shut); Object.assign(o, { mode: 'coil', high: .80 - .22 * q, pitch: -.30 * q, pupil: 0, lit: .10, ink: 1, look: 'seen' }); this.taps = 5; if (q >= 1) { this.go('leap'); this.from = [this.x, this.z]; this.y0 = this.y; this.snd(g, 'leap', { g: 1.1 }); this.splash(g, 14); g.jolt(Math.sin(this.face), Math.cos(this.face), 4 * this.near(g)); } }
    else if (S === 'leap') {
      const q = clamp(this.st / W.fly), [ax, az] = this.from, [bx, bz] = this.aimed; this.x = ax + (bx - ax) * q; this.z = az + (bz - az) * q; const L = Math.hypot(bx - ax, bz - az); this.air = (1.0 + L * .16) * 4 * q * (1 - q); Object.assign(o, { mode: 'air', q, pitch: -.55 + 1.05 * ease(q * 1.4), pupil: 0, lit: .12, ink: 1, look: 'seen' });
      if (q >= 1) { this.air = 0; this.clampDown(g, low); }
    }
    // it has you. Two squeezes, and it throws you away
    else if (S === 'grip') {
      const q = clamp(this.st / W.hold), s = Math.sin(this.face), c = Math.cos(this.face); if (g.fallen) { this.go('stuck'); this.stage = 9; } else {
        g.pos.x = this.held[0]; g.pos.z = this.held[1]; g.vel[0] = g.vel[1] = 0; g.kb = [0, 0]; if (g.state !== 'hurt') { g.state = 'hurt'; } g.st = Math.min(g.st, .2); this.x = this.held[0] - s * .72; this.z = this.held[1] - c * .72; const sq = Math.max(0, Math.sin(q * TAU * 2 - .6)) ** 3; Object.assign(o, { mode: 'cling', squeeze: sq, pitch: 1.28, pupil: .25 + .75 * ease((q - .25) / .4), lit: 1.0 + sq * .5, look: g.pos }); this.air = .50 + .05 * Math.sin(q * 20); this.jar = Math.max(this.jar, .4);
        if (q > .42 && !this.stage) { this.stage = 1; this.snd(g, 'pull', { g: 1 }); g.jolt(s, c, 5); }
        if (q >= 1) { g.safe = 0; g.wound(s, c, { from: this, big: 1.35, dmg: W.crush }); this.snd(g, 'leap', { g: 1 }); this.vx = -s * 7; this.vz = -c * 7; this.go('back'); this.cool = W.cool + .5; }
      }
    }
    else if (S === 'back') { o.mode = 'air'; o.q = .3; o.pitch = 0; this.air = Math.max(0, .50 + 1.6 * this.st * 2 - 11 * this.st * this.st); o.move = [this.vx, this.vz]; if (this.air <= 0) { this.plantAll(g); this.go('creep'); this.restT = .25; this.goal = null; } }
    // nobody there. The nails are in the paving to the quick, and the bottle hangs over to your side
    else if (S === 'stuck') {
      const q = this.st, T = W.stuck; Object.assign(o, { mode: 'fast', high: .60, pupil: q < .16 ? 0 : .35 + .5 * Math.abs(Math.sin(q * 9)) * (1 - q / T), lit: .95, tip: g.pos, tipK: ease(q / .22) * (1 - ease((q - T + .16) / .16)) }); for (const [i, a] of [T * .38, T * .74].entries()) if (this.stage === i && q > a) { this.stage++; this.jar = 1.1; this.pitchV += (i ? -3 : 2.4); this.svx += (R() - .5) * 5; this.svz += (R() - .5) * 5; this.snd(g, 'pull', { g: .75 + i * .2, pick: i }); this.snd(g, 'slosh', { g: .7 }); for (const f of this.feet) this.chips(g, f.w, 2); }
      if (q >= T * (this.snag > 0 ? 1.2 : 1)) { this.snd(g, 'tap', { g: 1.2 }); this.snd(g, 'step', { g: 1.3 }); for (const f of this.feet) { this.chips(g, f.w, 4); } this.pitchV -= 3; this.plantAll(g, true); this.go('creep'); this.cool = this.fury ? .45 : W.cool; this.twice = this.quick = false; this.goal = null; this.restT = 0; }
    }
    else if (S === 'die') { this.fling(g, -Math.sin(this.face), -Math.cos(this.face), 2.5, 4); return; }
    this.carry(dt, g, o);
  }
  // everything that follows by itself: springs, fingers, fluid, eye, light
  carry(dt, g, o) {
    const k = r => 1 - Math.exp(-dt * r), n = Math.max(1, Math.ceil(dt / .012)), h = dt / n; if (o.mode === 'walk' || this.state === 'back') { const a = k(this.state === 'back' ? 2 : 16); this.vx += (o.move[0] - this.vx) * a; this.vz += (o.move[1] - this.vz) * a; this.x += this.vx * dt; this.z += this.vz * dt; } else if (this.state !== 'grip') { this.vx *= Math.exp(-dt * 14); this.vz *= Math.exp(-dt * 14); }
    if (!this.air) { this.p.set(this.x, 0, this.z); g.push(this.p, .55); this.x = this.p.x; this.z = this.p.z; } const gy = this.hgt(this.x, this.z); this.y += (gy - this.y) * k(this.air ? 24 : 16); const s = Math.sin(this.face), c = Math.cos(this.face), fw = this.vx * s + this.vz * c, sd = this.vx * c - this.vz * s, pt = o.pitch + fw * .018, rt = o.roll - sd * .022, hard = o.mode === 'air' || o.mode === 'cling' ? 700 : 260;
    for (let i = 0; i < n; i++) { this.pitchV += (pt - this.pitch) * hard * h - this.pitchV * (hard > 500 ? 40 : 19) * h; this.pitch += this.pitchV * h; this.rollV += (rt - this.roll) * 260 * h - this.rollV * 19 * h; this.roll += this.rollV * h; } this.pitch = clamp(this.pitch, -1, 1.5); this.roll = clamp(this.roll, -.6, .6);
    this.high += (o.high - this.high) * k(o.mode === 'coil' || o.mode === 'fast' ? 30 : 11); this.jar *= Math.exp(-dt * 7); this.hit = Math.max(0, this.hit - (g.raw || dt) * 13); if (this.bar > 0) this.bar -= dt; this.pupil += (o.pupil - this.pupil) * k(o.pupil < .05 ? 60 : 14); this.lit += (o.lit - this.lit) * k(o.lit < .15 ? 45 : 8); this.ink += (o.ink - this.ink) * k(o.ink ? 30 : 13); this.lock += ((this.state === 'shut' || this.state === 'leap' || o.ink === 0 && this.lock > .5 ? 1 : 0) - this.lock) * k(this.state === 'shut' ? 50 : 20);
    const A = this.f.uA.value, tgt = this.state === 'tap' ? this.seen : this.aimed || this.seen; A.set(this.taps, this.lock, this.lock > .5 ? 1 : clamp(this.taps / 5) * .45, this.ink); if (this.ink > .004) { this.f.uB.value.y = this.face; this.lay(this.spot, tgt[0], tgt[1], .04); }
    this.frameBody(); this.step(dt, g, o); this.glow = this.lit * .55; this.top = 2.55 * (.7 + .3 * this.high) + this.air - (o.tipK || 0) * .8; this.drive(dt, o); this.pose(dt, o); this.lampAt.copy(this.bAt); this.uK.value = clamp(1 - this.air * .5); this.lay(this.shine, this.bAt.x, this.bAt.z, .03);
  }
  lay(m, x, z, up) { if (m.at && Math.abs(m.at[0] - x) + Math.abs(m.at[1] - z) < 1e-4) return; m.at = [x, z]; const P = m.geometry.attributes.position, a = m.geometry.attributes.aV.array; for (let i = 0; i < P.count; i++) { const X = x + a[i * 2], Z = z + a[i * 2 + 1]; P.setXYZ(i, X, this.hgt(X, Z) + up, Z); } P.needsUpdate = true; }

  /* ---- what it does ---- */
  clear(g, x, z, r = .55) { const h = this.hgt(x, z), p = this.p.set(x, 0, z); g.push(p, r); return Math.hypot(p.x - x, p.z - z) < .05 && Math.abs(h - this.y) < .6; }
  plan(g, low, d) {
    this.burstT = .28 + R() * .30; this.goal = null; if (low) { const r = g.walkLine(this.x, this.z, ...this.home) ? null : g.findPath(this.home[0], this.home[1], this.x, this.z); this.goal = this.along(r) || [this.home[0], this.home[1]]; this.burstT = 1.2; return; }
    if (!g.walkLine(this.x, this.z, g.pos.x, g.pos.z) || d > 8) { this.goal = this.along(g.findPath(g.pos.x, g.pos.z, this.x, this.z)); if (this.goal) return; }
    const a = Math.atan2(this.x - g.pos.x, this.z - g.pos.z); for (const [q, m] of [[.55, 4.3], [.95, 4.6], [-.6, 4.4], [.3, 5.4], [-1.1, 4], [1.6, 4.4], [0, 3.4], [2.4, 4.2]]) { const b = a + this.side * (q + (R() - .5) * .3), l = m + (R() - .5) * .8, x = g.pos.x + Math.sin(b) * l, z = g.pos.z + Math.cos(b) * l; if (this.clear(g, x, z) && g.walkLine(this.x, this.z, x, z)) { this.goal = [x, z]; return; } } this.restT = .15;
  }
  along(r) { if (!r?.length) return null; while (r.length > 1 && Math.hypot(r[0][0] - this.x, r[0][1] - this.z) < .7) r.shift(); return [r[0][0], r[0][1]]; }
  tapOut(g, quick) { this.quick = !!quick; this.go('tap'); this.taps = 0; this.lock = 0; this.goal = null; this.seen = [g.pos.x, g.pos.z]; this.plantAll(g, true); this.snd(g, 'slosh', { g: .5 }); }
  // where it will come down: what it saw, unless a wall is in the way
  landing(g) { const [x, z] = this.seen, dx = x - this.x, dz = z - this.z, l = Math.hypot(dx, dz) || 1, m = Math.min(l, HAND.reach + 1); for (let q = m; q > .4; q -= .3) { const X = this.x + dx / l * q, Z = this.z + dz / l * q; if (this.clear(g, X, Z, .4) && g.walkLine(this.x, this.z, X, Z)) return [X, Z]; } return [this.x, this.z]; }
  clampDown(g, low) {
    const d = Math.hypot(g.pos.x - this.x, g.pos.z - this.z); this.jar = 1.2; this.pitchV = -5; this.svx += (R() - .5) * 8; this.svz += (R() - .5) * 8; this.splash(g, 22); g.jolt(0, 1, 9 * this.near(g)); this.snd(g, 'clamp', { g: 1.2 }); this.snd(g, 'slosh', { g: 1 });
    for (const o of g.foes) if (o !== this && !o.dead && o.on && this.level(o) && Math.hypot(o.x - this.x, o.z - this.z) < HAND.grab + (o.r || .4) * .5) { const l = Math.hypot(o.x - this.x, o.z - this.z) || 1; g.ui.damage(o.x, o.y + (o.top || 3), o.z, 45, true); o.hurt(45, (o.x - this.x) / l * 2, (o.z - this.z) / l * 2, g); }
    for (const q of g.breaks) if (!q.burst && Math.hypot(q.x - this.x, q.z - this.z) < HAND.grab + q.r) { const l = Math.hypot(q.x - this.x, q.z - this.z) || 1; q.burst = .05; q.dir = [(q.x - this.x) / l * 4, (q.z - this.z) / l * 4]; }
    if (!low && d < HAND.grab && this.level(g.pos) && !(g.state === 'dodge' && g.st < .42)) { const hp = g.hp; g.wound(Math.sin(this.face) * .01, Math.cos(this.face) * .01, { from: this, big: 0, dmg: HAND.bite }); if (g.hp < hp && !g.fallen) { this.held = [g.pos.x, g.pos.z]; this.go('grip'); return; } }
    for (const [i, f] of this.feet.entries()) { this.want(i, f.w, .92); f.w.y -= .10; f.s = 1; this.chips(g, f.w, 5); } if (this.fury && !this.twice) { this.twice = true; this.tapOut(g, true); } else this.go('stuck');
  }

  /* ---- the fingers ---- */
  // where the palm is, and which way it lies
  frameBody() { const S = HAND.scale, F = this.fly, r = this.root.matrix; if (F) { this.q.setFromAxisAngle(this.v.set(Math.cos(F.a), 0, -Math.sin(F.a)), F.th).multiply(this.q2.setFromAxisAngle(UP, F.yaw)); r.compose(F.p, this.q, this.sc.set(S, S, S)); } else { const sh = Math.sin(this.t * 47) * .022 * this.jar; this.q.setFromAxisAngle(UP, this.face).multiply(this.q2.setFromEuler(EU.set(this.pitch + sh, 0, this.roll + sh * .7))); r.compose(this.p.set(this.x, this.y + REST * S * this.high + this.air + (this.state === 'sleep' ? .012 * Math.sin(this.t * 1.4) : 0), this.z), this.q, this.sc.set(S, S, S)); } this.IB.copy(r).invert(); }
  want(i, out, spread = 1, lead = 0) { const q = D.F[i].tip, S = HAND.scale * spread, s = Math.sin(this.face), c = Math.cos(this.face); out.set(this.x + (q.x * c + q.z * s) * S + this.vx * lead, 0, this.z + (q.z * c - q.x * s) * S + this.vz * lead); out.y = this.hgt(out.x, out.z) + .012; return out; }
  plantAll(g, soft) { this.frameBody(); for (const [i, f] of this.feet.entries()) { f.a.copy(f.w).setY(Math.max(f.w.y, this.y)); f.s = soft ? -i * .12 : 0; f.T = .10; } if (!soft) this.splash(g, 8); }
  step(dt, g, o) {
    const F = this.feet, v = Math.hypot(this.vx, this.vz), inB = (l, i, k) => { F[i].l.lerp(l, k); F[i].w.copy(F[i].l).applyMatrix4(this.root.matrix); F[i].s = 1; }, k = r => 1 - Math.exp(-dt * r);
    for (const [i, f] of F.entries()) {
      const D0 = D.F[i], l = this.w; if (o.mode === 'air') { const q = o.q, op = 1 - ease((q - .62) / .38); inB(l.set(D0.tip.x * (.82 + .22 * op), -.50 + .34 * op, D0.tip.z * (.82 + .22 * op) + .10 * op), i, k(26)); continue; }
      if (o.mode === 'cling') { const w = .40 - .07 * o.squeeze; inB(l.set(D0.h.x * w, -.74 - .04 * o.squeeze, D0.h.z * w + .02), i, k(30)); continue; }
      if (o.mode === 'walk') {
        this.want(i, l, o.spread, clamp(.55 / Math.max(v, 1), 0, .085)); const e = Math.hypot(f.w.x - l.x, f.w.z - l.z); if (f.s >= 1) { const a = F[(i + 1) % 5].s, b = F[(i + 4) % 5].s; if (e > (v > 1 ? .24 : .13) && (a >= 1 && b >= 1 || e > .85)) { f.a.copy(f.w); f.s = 0; f.T = v > 2 ? .075 : .13; } }
        if (f.s < 1) { f.s += dt / f.T; const q = clamp(f.s), z = ease(q); f.w.lerpVectors(f.a, l, z); f.w.y += Math.sin(q * Math.PI) * (.13 + Math.min(.12, v * .02)); if (f.s >= 1) { f.s = 1; f.w.copy(l); if (this.on) { this.snd(g, 'step', { g: .24 + Math.min(.4, v * .05) }); if (R() < .4) this.chips(g, f.w, 1); } } }
      } else if (f.s < 1) { this.want(i, l, 1); f.s += dt / f.T; f.w.lerpVectors(f.a, l, ease(f.s)); f.w.y += Math.sin(clamp(f.s) * Math.PI) * .12; if (f.s >= 1) f.w.copy(l); }
      // a finger rises slowly and comes down on its beat
      f.up = 0; if (o.mode === 'tap') { const q = this.taps - i; if (q > -.15 && q < 1) f.up = .42 * ease((q + .15) / .7) * (1 - ease((q - .72) / .28) ** 2); }
      l.copy(f.w); l.y += f.up; f.l.copy(l).applyMatrix4(this.IB);
    }
  }
  // the foot is given; the three bones find their way to it, knuckles up
  finger(i) {
    const Q = D.F[i], f = this.feet[i].l, N = this.N, [L1, L2, L3] = Q.L, h = this.v.set(f.x - Q.a.x, 0, f.z - Q.a.z); let r = h.length(); if (r < .10) { h.copy(Q.h); r = f.clone().sub(Q.a).dot(h); } else h.multiplyScalar(1 / r); const y = f.y - Q.a.y, side = this.e3.crossVectors(h, UP), cl = clamp(1 - r / .5) * .5, ln = Q.lean - cl; let X = r - Math.cos(ln) * L3, Y = y - Math.sin(ln) * L3, d = Math.hypot(X, Y); const m = clamp(d, Math.abs(L1 - L2) + .06, L1 + L2 - .004); if (d < 1e-4) { X = 1; Y = 0; d = 1; } X *= m / d; Y *= m / d;
    const a = Math.atan2(Y, X) + Math.acos(clamp((L1 * L1 + m * m - L2 * L2) / (2 * L1 * m), -1, 1)), px = Math.cos(a) * L1, py = Math.sin(a) * L1; let x = 0, z = 0; const S = [[px, py, L1], [X - px, Y - py, L2], [r - X, y - Y, L3]]; for (let k = 0; k < 3; k++) { const [u, w, L] = S[k], q = Math.hypot(u, w) || 1, b = N[2 + i * 3 + k], fr = frame(this.w.copy(h).multiplyScalar(u / q).addScaledVector(UP, w / q), side); b.matrix.multiplyMatrices(fr, Q.fr[k]).setPosition(Q.a.x + h.x * x, Q.a.y + z, Q.a.z + h.z * x); x += u / q * L; z += w / q * L; }
  }

  /* ---- the bottle ---- */
  drive(dt, o) {
    // how it leans on the wrist: nearly upright, swinging against every movement; stuck, it hangs over towards you
    const k = r => 1 - Math.exp(-dt * r), n = Math.max(1, Math.ceil(dt / .012)), h = dt / n, now = this.bAt, was = this.last || (this.last = { p: now.clone(), v: V3() }), v = this.w.copy(now).sub(was.p).multiplyScalar(1 / Math.max(dt, 1e-3)); if (v.length() > 30) v.setLength(30); const ax = clamp((v.x - was.v.x) / Math.max(dt, 1e-3), -90, 90), az = clamp((v.z - was.v.z) / Math.max(dt, 1e-3), -90, 90); was.p.copy(now); was.v.copy(v);
    for (let i = 0; i < n; i++) { const s = this.sway, w = this.swayV; w.x += (-ax * .55 - s.x * 170 - w.x * 11) * h; w.z += (-az * .55 - s.z * 170 - w.z * 11) * h; s.x = clamp(s.x + w.x * h, -.5, .5); s.z = clamp(s.z + w.z * h, -.5, .5); this.svx += (-ax * .8 - this.sx * 95 - this.svx * 3.2) * h; this.svz += (-az * .8 - this.sz * 95 - this.svz * 3.2) * h; this.sx = clamp(this.sx + this.svx * h, -.55, .55); this.sz = clamp(this.sz + this.svz * h, -.55, .55); const e = this.eyeAt, q = this.eyeV; q.x += (-ax * .25 - e.x * 60 - q.x * 7) * h; q.z += (-az * .25 - e.z * 60 - q.z * 7) * h; q.y += (-e.y * 40 - q.y * 6) * h; e.addScaledVector(q, h); e.clampLength(0, .13); }
    const T = this.v.set(this.sway.x, 1, this.sway.z).normalize(); if (this.state === 'grip') T.set(-Math.sin(this.face), .55, -Math.cos(this.face)).normalize(); else if (o?.tip) { const a = Math.atan2(o.tip.x - this.x, o.tip.z - this.z), t = o.tipK * 1.12; T.set(Math.sin(a) * Math.sin(t) + this.sway.x * .5, Math.cos(t), Math.cos(a) * Math.sin(t) + this.sway.z * .5).normalize(); }
    this.q.setFromRotationMatrix(this.M.extractRotation(this.root.matrix)).invert(); T.applyQuaternion(this.q); const full = D.ax.angleTo(T), lim = o?.tip ? 1.15 : .55; if (full > lim) T.lerp(D.ax, 1 - lim / full).normalize(); this.dir.lerp(T, k(o?.tip ? 16 : 22)).normalize();
    const L = this.v; if (o?.look === 'seen') L.set(this.aimed[0] - now.x, -.5, this.aimed[1] - now.z); else if (o?.look) L.set(o.look.x - now.x, 1.1 + o.look.y - now.y, o.look.z - now.z); else { const a = this.face + Math.sin(this.t * .5) * 1.1 + Math.sin(this.t * .23) * .8; L.set(Math.sin(a), -.1 + .3 * Math.sin(this.t * .37), Math.cos(a)); } L.normalize(); L.x += .24; L.z += .24; L.y += .34; /* a little towards the camera, or you would never see it look */ L.x += (Math.sin(this.t * 7.3) + Math.sin(this.t * 17.1)) * .012; this.look.lerp(L.normalize(), k(this.state === 'sleep' ? 3 : 13)).normalize();
  }
  bottle() {
    const S = HAND.scale, W = this.N[1].matrix, B = this.M; B.multiplyMatrices(this.root.matrix, W).multiply(this.M2.makeTranslation(-D.C[1].x, -D.C[1].y, -D.C[1].z)).multiply(D.sit); for (const m of [this.back, this.wall]) { m.matrix.copy(B); m.matrixWorldNeedsUpdate = true; } this.veil.on[1].matrixWorldNeedsUpdate = true; this.bAt.set(0, EYE.y, 0).applyMatrix4(B);
    // the surface stays level while the glass tilts round it
    const up = this.v.set(0, 1, 0).transformDirection(B).y, c = this.p.set(0, .78 + .25 * clamp(up), 0).applyMatrix4(B), nn = this.e3.set(-this.sx, 1, -this.sz).normalize(); this.uPl.value.set(nn.x, nn.y, nn.z, nn.dot(c)); const inv = this.M2.copy(B).invert(), P = this.pool.geometry.attributes.position, a = this.w.set(1, 0, 0).addScaledVector(nn, -nn.x).normalize(), b = this.sc.crossVectors(nn, a), q = this.p2 || (this.p2 = V3()); P.setXYZ(0, c.x, c.y, c.z);
    for (let i = 0; i < NF; i++) { const t = i / NF * TAU, x = a.x * Math.cos(t) + b.x * Math.sin(t), y = a.y * Math.cos(t) + b.y * Math.sin(t), z = a.z * Math.cos(t) + b.z * Math.sin(t); let lo = 0, hi = .95 * S; for (let j = 0; j < 9; j++) { const m = (lo + hi) / 2; q.set(c.x + x * m, c.y + y * m, c.z + z * m).applyMatrix4(inv); if (Math.hypot(q.x, q.z) < rad(q.y)) lo = m; else hi = m; } lo *= .985; P.setXYZ(i + 1, c.x + x * lo, c.y + y * lo, c.z + z * lo); } P.needsUpdate = true;
  }

  /* ---- scraps ---- */
  chips(g, p, n) { g.scatter(p.x, this.hgt(p.x, p.z) + .03, p.z, n, MUD, { v: .7, h: .03, up: 1.6, l: .4, s: Q => [.022, .05 + Q() * .07, .022] }); }
  splash(g, n) { for (let i = 0; i < n; i++) { const a = R() * TAU; g.scatter(this.x + Math.sin(a) * .6, this.y + .04, this.z + Math.cos(a) * .6, 1, i % 4 ? MUD : [0xd8e6e0], { v: .5, h: .04, up: 2, dx: Math.sin(a) * 1.9, dz: Math.cos(a) * 1.9, l: .42, s: Q => [.022, .07 + Q() * .10, .022] }); } }
  shards(g, n, v, dx = 0, dz = 0) { const b = this.bAt; for (let i = 0; i < n; i++) { const a = R() * TAU; g.scatter(b.x + Math.sin(a) * .35, b.y - .2, b.z + Math.cos(a) * .35, 1, GLASS, { v: .8, h: .6, up: 1 + v * 2.4, dx: dx * 1.5 + Math.sin(a) * v * 2.4, dz: dz * 1.5 + Math.cos(a) * v * 2.4, l: .7 + v * .6, s: Q => [.03 + Q() * .07 * (1 + v), .06 + Q() * .16 * (1 + v), .012] }); } }

  /* ---- broken ---- */
  // killed, it goes the way the blow was going and turns over. The bottle breaks under it, the eye rolls out, and the fingers draw in as a spider's do
  fling(g, x, z, speed, lift) { this.corpse = true; this.st = 0; this.bar = 0; this.tell = null; this.ink = 0; this.spot.visible = false; const a = Math.atan2(x, z), m = this.root.matrix.elements; this.fly = { p: V3(m[12], m[13], m[14]), v: V3(x * speed * .8, Math.max(lift, 3.4), z * speed * .8), a, th: this.pitch * Math.cos(this.face - a), w: 5.5 + speed * .15, yaw: this.face, land: 0, still: 0 }; this.air = 0; this.shards(g, 10, .8, x, z); }
  smash(g) {
    this.whole = false; this.show(this.on, true); this.shards(g, 46, 1.5, this.fly.v.x * .2, this.fly.v.z * .2); const b = this.bAt; g.scatter(b.x, this.y + .2, b.z, 30, ACID, { v: 2.6, up: 3.4, l: .7, s: Q => [.04, .05 + Q() * .10, .04] }); this.snd(g, 'smash', { g: 1.2, w: .15, far: 14, vary: .01 }); this.snd(g, 'slosh', { g: 1.3 }); g.jolt(this.fly.v.x, this.fly.v.z, 10 * this.near(g)); this.pu.uA.value.set(.2, 1, R() * 9, R() * 9); this.lay(this.puddle, b.x, b.z, .025); this.loose = { p: b.clone().setY(Math.max(b.y, this.y + .3)), v: V3(this.fly.v.x * .55 + (R() - .5) * 2, 3.2, this.fly.v.z * .55 + (R() - .5) * 2), q: this.eyeQ.clone() };
  }
  drift(g, dt) {
    this.st += dt; this.t += dt; const F = this.fly, k = r => 1 - Math.exp(-dt * r); this.hit = Math.max(0, this.hit - dt * 13); this.lit += (0 - this.lit) * k(this.whole ? 1 : 3); this.glow = this.lit * .5; this.jar *= Math.exp(-dt * 6); this.lampAt.copy(this.bAt);
    if (this.loose) { const E = this.loose, r = EYE.r * HAND.scale; E.v.y -= 24 * dt; E.p.addScaledVector(E.v, dt); this.p.set(E.p.x, 0, E.p.z); g.push(this.p, r); E.p.x = this.p.x; E.p.z = this.p.z; const y = this.hgt(E.p.x, E.p.z) + r; if (E.p.y < y) { E.p.y = y; E.v.y = Math.abs(E.v.y) > 1.6 ? -E.v.y * .42 : 0; E.v.x *= Math.exp(-dt * 1.5) * .995; E.v.z *= Math.exp(-dt * 1.5) * .995; } const v = Math.hypot(E.v.x, E.v.z); if (v > .02) E.q.premultiply(this.q.setFromAxisAngle(this.v.set(E.v.z / v, 0, -E.v.x / v), v * dt / r)); this.pupil += ((F.still > .4 ? 1 : .2) - this.pupil) * k(3); this.uSub.value *= Math.exp(-dt * 4); const A = this.pu.uA.value; A.x += (1.55 - A.x) * k(4); }
    if (F.still) { F.still += dt; const q = F.still; this.tw = Math.max(0, 1 - q / 1.5) * (Math.sin(q * 31) > .55 ? 1 : 0); if (q > 2.0) { this.gone = clamp((q - 2.0) / 1.4); this.uGone.value = this.eye.material.uniforms.uGone.value = this.gone; this.pu.uA.value.y = 1 - this.gone; if (this.gone >= 1) this.show(false); } }
    else { const N = Math.max(1, Math.ceil(dt * 120)), h = dt / N; for (let i = 0; i < N && !F.still; i++) {
      const p = this.p.set(F.p.x + F.v.x * h, 0, F.p.z + F.v.z * h), ax = p.x, az = p.z; g.push(p, .6); g.limitFoe?.(p); const nx = p.x - ax, nz = p.z - az, l = Math.hypot(nx, nz); if (l > 1e-4) { const into = (nx * F.v.x + nz * F.v.z) / l; if (into < 0) { F.v.x -= 1.4 * into * nx / l; F.v.z -= 1.4 * into * nz / l; } } F.p.x = p.x; F.p.z = p.z; F.v.y -= 32 * h; F.p.y += F.v.y * h; F.th = Math.min(Math.PI, F.th + F.w * h); this.x = F.p.x; this.z = F.p.z; this.y = this.hgt(this.x, this.z); const over = clamp(F.th / Math.PI), floor = this.y + HAND.scale * (this.whole ? .45 + .55 * Math.sin(over * Math.PI) : .42); if (F.p.y > floor || F.v.y > 0) continue; F.p.y = floor; const hard = -F.v.y; F.land++;
      if (F.land === 1) { g.knell(this); if (this.whole) this.smash(g); this.snd(g, 'clamp', { g: 1 }); this.splash(g, 18); } if (hard > 3.6 && F.land < 3) { F.v.y = hard * .32; F.v.x *= .6; F.v.z *= .6; } else { F.v.y = 0; F.v.x *= Math.exp(-h * 7); F.v.z *= Math.exp(-h * 7); F.w = Math.max(F.w, 7); if (F.th >= Math.PI) { F.still = .001; this.fell = true; this.snd(g, 'curl', { g: 1 }); this.jar = .8; } } } }
    this.frameBody(); const c = ease(F.still ? F.still / .9 : 0); for (const [i, f] of this.feet.entries()) { const q = D.F[i], w = 1.0 - .66 * c + this.tw * .14 * (i % 2 ? 1 : -.4) + .05 * Math.sin(this.t * 9 + i * 2) * (1 - c); this.w.set(q.tip.x * w, -.32 - .14 * c - .05 * i % .13, q.tip.z * w); f.l.lerp(this.w, k(12)); } if (this.whole) this.drive(dt, null); this.pose(dt);
  }

  /* ---- the body ---- */
  pose() {
    this.uHit.value = this.hit; this.uP.value = clamp(this.pupil + (this.pupil > .1 ? .03 * Math.sin(this.t * 5.1) : 0)); this.uLit.value = this.lit * (1 + .05 * Math.sin(this.t * 3.7)); const N = this.N; N[1].matrix.compose(D.C[1], this.q.setFromUnitVectors(D.ax, this.dir), this.one); for (let i = 0; i < 5; i++) this.finger(i); for (const b of N) b.matrixWorldNeedsUpdate = true; if (this.whole) this.bottle(); this.uBot.value.copy(this.bAt);
    const E = this.eye, r = EYE.r * HAND.scale; this.eyeQ ||= new THREE.Quaternion(); if (this.loose) E.matrix.compose(this.loose.p, this.loose.q, this.sc.set(r, r, r)); else { this.eyeQ.setFromUnitVectors(FWD, this.look); E.matrix.compose(this.v.copy(this.bAt).addScaledVector(this.eyeAt, 1), this.eyeQ, this.sc.set(r, r, r)); } E.matrixWorldNeedsUpdate = true;
  }
}
const EU = new THREE.Euler(0, 0, 0, 'YXZ'), FWD = V3(0, 0, 1);
