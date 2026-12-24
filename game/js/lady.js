// lady.js: Our Lady of the Fallen Window, the boss of the Drowned Choir. When the great window fell, its glass stood up and put on armour. She carries
// her own head, and the head still remembers the sun. When its eyes open, everything it sees burns: only the shadow of a pillar is safe.
// The pillars are also the one thing that stops her. Bait her charge into one and she reels, but then there is one shadow less.
// Three verses: she weeps, charges and turns; then her panes come loose and fly; then she lets go of the head, and it hangs over the window and turns
// like a lighthouse while the body hunts on without it. Body: tools/lady/bake.py. Sounds: tools/lady/sounds.py. Try her alone at ?fight=lady
import * as THREE from 'three';
import { U } from './style.js';
import { FRAG, depthOf, veil } from './hero.js';
import { Kit, S, L } from './kit.js';

// metres, seconds, health. The hero walks 6.1 a second, rolls through anything for .42 and has 100 health
export const LADY = { hp: 3600, at: [-45.6, 80.4], R: 11, home: [-45.6, 71.6, 0], wake: 9.5, lose: 21, r: 1.65, glide: 2.5,
  regard: { raise: 1.55, blaze: 3.6, half: 1.2, near: 4.4, burn: 5, every: .25, spent: 2.7 }, weep: { n: 5, gap: .34, fall: .95, r: 1.35, dmg: 15, pool: 3.4 }, turn: { wind: .82, T: .62, r: 3.7, dmg: 22, after: .95 },
  rush: { wind: .8, v: 17, w: 1.5, dmg: 24, after: .85, crash: 3.3 }, shed: { wind: .75, n: 9, v: 9.5, dmg: 12, far: 13 }, lamp: { half: .36, w: .52, h: 4.4 }, soft: { stagger: 1.5, spent: 1.25 }, pillar: { n: 3, at: 5.3, r: .82, h: 3.1, wear: 6.2 } };
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = x => { x = clamp(x); return x * x * (3 - 2 * x); }, turn = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), R = Math.random, TAU = Math.PI * 2, UP = V3(0, 1, 0), AX = V3(1, 0, 0);
const [ROOT, BODY, CHEST, ARML, FOREL, ARMR, FORER, HEAD, HALO] = Array(9).keys(), PANES = [0x2f5fe0, 0xc01f2c, 0x1c7a4c, 0x2f5fe0, 0xc01f2c, 0xd8d2bd], GOLD = [0xffd27a, 0xffa53c, 0xfff0c0], STONE = [0x4c4840, 0x6b655a, 0x35322d, 0x8a8272], WET = [0x9fb3aa, 0x7f918a];
const VOICE = { ladycrack: 4, ladyshat: 3, ladyturn: 2, ladyrush: 2, ladywind: 2, ladyopen: 1, ladyblaze: 1, ladytear: 3, ladygrind: 2, ladystone: 2, ladydrag: 3, ladyfall: 1, ladyshed: 2, ladyout: 1 };

let D = null;
export async function loadLady(base = 'lady/') {
  if (D) return; const grab = async f => { const r = await fetch(base + f); if (!r.ok) throw Error(f); return r; };
  const pic = async f => { const t = new THREE.Texture(await createImageBitmap(await (await grab(f)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); t.flipY = false; t.premultiplyAlpha = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
  const [J, bin, c, nm] = await Promise.all([grab('lady.json').then(r => r.json()), grab('lady.bin').then(r => r.arrayBuffer()), pic('c.webp'), pic('n.webp')]), g = new THREE.BufferGeometry(), T = { '<f4': Float32Array, '<u2': Uint16Array, '|u1': Uint8Array };
  for (const [k, [o, n, z, t]] of Object.entries(J.parts)) { const a = new THREE.BufferAttribute(new T[t](bin, o, n), z); k === 'index' ? g.setIndex(a) : g.setAttribute(k, a); } D = { g, c, nm, bones: J.bones };
}
// her sounds live beside her, not in snd/list.json, which every branch rewrites
export async function voice(snd) {
  const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!O) return; await snd.ready; if (!snd.list) return; const dec = new O(1, 1, 44100);
  await Promise.all(Object.entries(VOICE).flatMap(([n, c]) => Array.from({ length: c }, async (_, i) => { try { snd.buf[n + i] = await dec.decodeAudioData(await (await fetch(`lady/snd/${n}${i}.wav`)).arrayBuffer()); } catch { /* that one stays silent */ } }))); Object.assign(snd.list, VOICE);
}

/* ---- how she looks ---- */
// her body wears the hero's brushwork with a few lines swapped. If a line it looks for has changed in hero.js, say so loudly: a silent miss once left her invisible
const swap = (s, ...L) => { for (const [a, b] of L) { if (!(a instanceof RegExp ? a.test(s) : s.includes(a))) console.error('lady.js: hero.js no longer has', String(a)); s = s.replace(a, b); } return s; };
const NOISE = `float bh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float bv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+1.),f.x),f.y);}`;
// the skirt is a bell of glass: it opens when she turns, lags behind the turn, and its panes knock against each other. uSk: open, lag, tremble, lift
const VERT = `
#include <skinning_pars_vertex>
in vec2 aCl;uniform float uT;uniform vec4 uSk;out vec3 vW,vN,vV,vO;out vec2 vU;out float vG,vHd;
void main(){
  vec3 p=position,n=normal;float l=aCl.x;vec2 c=vec2(.10,-.02),q=p.xz-c;float az=atan(q.x,q.y),pn=floor(az*2.55)*1.7;
  float k=1.+l*(uSk.x*.62+uSk.z*.035*sin(uT*31.+pn*3.)+.012*sin(uT*1.3+pn)),a=-uSk.y*l*.55;q=mat2(cos(a),-sin(a),sin(a),cos(a))*q*k;n.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*n.xz;p.xz=q+c;p.y+=l*l*uSk.x*.85+l*uSk.w;
  mat4 m=getBoneMatrix(skinIndex.x)*skinWeight.x+getBoneMatrix(skinIndex.y)*skinWeight.y+getBoneMatrix(skinIndex.z)*skinWeight.z+getBoneMatrix(skinIndex.w)*skinWeight.w;
  vec4 w=vec4((m*vec4(p,1.)).xyz,1.);vO=position;vHd=aCl.y;vG=0.;vW=w.xyz;vN=mat3(m)*n;vU=uv;vec4 v=viewMatrix*w;vV=v.xyz;gl_Position=projectionMatrix*v;
}`;
// the hero's brushwork, plus what burns: panes lit from inside (uLit), the head (uHot), its eyes (uEye) and what runs out of them. uBrk: how much glass is gone
const FR = swap(FRAG, [/,uMet;/, ';'], ['void main(){', `
  in vec3 vO;in float vHd;uniform float uGone,uLit,uHot,uEye,uBrk;float uMet;
  ${NOISE}
  float lid(vec2 e){vec2 q=(vO.xy-e)/vec2(.098,.012+.042*uEye);return smoothstep(1.15,.55,dot(q,q))*smoothstep(1.2,1.32,vO.z);}
  float tear(float x0,float x1,float s){float y=clamp((3.39-vO.y)/.42,0.,1.),x=mix(x0,x1,y)+.012*sin(vO.y*31.+s);return smoothstep(.019,.006,abs(vO.x-x))*step(vO.y,3.42)*smoothstep(2.86,2.98,vO.y)*smoothstep(.95,1.1,vO.z)*(.55+.45*smoothstep(.35,.6,fract(vO.y*1.4+uT*.55+s)));}
  void main(){float gone=0.;if(uGone>0.){float q=bv(vO.xy*4.+vO.z*3.)*.6+bv(vO.yz*15.+vO.x*7.)*.4,e=q-uGone*1.1;if(e<0.)discard;gone=smoothstep(.08,0.,e);}`],
  ['float ro=nt.b;', `float ro=nt.b,gls=t.a*(1.-vHd);uMet=.95-.5*gls-.5*vHd;
  if(uBrk>0.&&gls>.35){float az=atan(vO.x-.27,vO.z+.05);vec2 c=vec2(az*4.2+vO.y*.35,vO.y*1.9+az*.7);float h=bh(floor(c)+3.);if(h<uBrk)discard;}`],
  ['oC=vec4(col,1.);', `{float br=.72+.28*bv(vO.xy*2.3+vec2(uT*.7,uT*.4));vec3 gc=t.rgb*(.35+1.3*t.rgb);col+=gc*gls*uLit*br*(gl_FrontFacing?1.:.5);
    float low=smoothstep(3.55,2.75,vO.y);float fc=max(dot(N,V),0.);fc=.10+.90*fc*fc;col=mix(col,col*.72,vHd);col+=vHd*t.rgb*vec3(1.0,.62,.24)*min(uHot,1.25)*(.20+.70*low)*br*fc;
    float ey=lid(vec2(.509,3.457))+lid(vec2(.894,3.47)),te=tear(.489,.536,0.)+tear(.949,1.004,.4);col=mix(col,vec3(3.6,2.5,1.05),vHd*clamp(ey*uEye*1.4,0.,1.));col=mix(col,vec3(1.9,1.15,.34),vHd*clamp(te,0.,1.)*(.35+.65*min(uHot,1.)));
    float ht=smoothstep(.2,.42,t.r-max(t.g,t.b))*smoothstep(.30,.10,length(vec2(vO.x-.30,(vO.y-4.62)*1.1)))*step(0.,vO.z)*(1.-vHd);col+=vec3(1.1,.06,.05)*ht*(.55+.45*pow(.5+.5*sin(uT*2.6),6.));}
  col=mix(col,vec3(1.6,.95,.35),gone);oC=vec4(col,1.);`]);
// what lies on the floor: her light, the shadows the pillars cut out of it, where tears will land and what they leave. It adds light and also
// multiplies what is already painted there, so the window's own glass answers. uA: light x z, yaw, half width. uB: strength, warning, near circle, window
const FLOOR = `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec3 v;uniform vec4 uA,uB,uP[3],uD[14],uQ,uK;uniform vec3 uC;uniform float uDk;uniform float uT;${NOISE}
  void main(){vec2 L=v.xz-uA.xy;float d=length(L),n=bv(v.xz*7.)-.5;vec3 add=vec3(0.);float mul=1.;vec2 D=L/max(d,1e-3);
    float an=atan(L.x,L.y)-uA.z;an=atan(sin(an),cos(an));float cone=smoothstep(uA.w+.05,uA.w-.07,abs(an)+n*.03),rim=smoothstep(uB.z+.35,uB.z-.35,length(v.xz-uQ.xy));
    float sh=1.,ed=0.;for(int i=0;i<3;i++){if(uP[i].w<=.02)continue;vec2 q=uP[i].xy-uA.xy;float al=dot(q,D),pr=abs(q.x*D.y-q.y*D.x),b=step(0.,al)*smoothstep(al-.5,al+.3,d),w=.05+.012*(d-al);sh=min(sh,1.-b*smoothstep(uP[i].z+w,uP[i].z-w,pr)*uP[i].w);ed=max(ed,b*uP[i].w*smoothstep(.10,.03,abs(pr-uP[i].z)+n*.04));}
    float fall=1./(1.+d*d*.0035),ray=.62+.5*bv(vec2(an*26.,uT*.35))+.35*bv(vec2(an*71.,3.-uT*.6)),wet=smoothstep(.45,.85,bv(vec2(an*60.,d*1.1)))*.8+smoothstep(.5,.9,bv(v.xz*vec2(3.1,3.7)))*.6,in0=max(cone,rim),lit=in0*sh;
    add+=vec3(1.,.56,.14)*lit*uB.x*fall*(.15+.21*ray+.30*wet*ray);mul+=lit*uB.x*fall*(.55*ray);mul*=mix(1.,.30,(1.-sh)*in0*min(1.,uB.x+uB.y*.55));
    float edge=smoothstep(.09,.02,abs(abs(an)-uA.w)*d+n*.05)*smoothstep(.10,.2,abs(fract(d*.7)-.5));
    add+=uB.y*(vec3(1.,.56,.17)*(edge*.6+lit*.045*(1.+smoothstep(.34,.2,abs(fract(d*.9-uT*.9)-.5))))+vec3(.55,.86,.95)*ed*cone*.55);
    for(int i=0;i<14;i++){vec4 t=uD[i];if(t.w<.5)continue;vec2 q=v.xz-t.xy;float r=length(q),a=atan(q.y,q.x);if(t.w<1.5){float RR=${LADY.weep.r.toFixed(2)};if(r>RR+.2)continue;float g=smoothstep(.07,.03,abs(r-RR)+n*.03)*smoothstep(.1,.2,abs(fract(a*2.55)-.5)),f=smoothstep(.09,0.,abs(r-RR*(1.-t.z)*1.0));add+=vec3(1.,.6,.2)*(g*(.4+.5*t.z)+f*.4*t.z);mul*=1.-.25*smoothstep(RR*t.z,RR*t.z-.3,r);}
      else{float RR=.85+.35*bv(vec2(a*1.3+t.x,t.y)),k=1.-t.z,b=smoothstep(RR,RR-.22,r+n*.25);add+=(vec3(1.15,.62,.16)*(.35+.65*bv(q*4.+vec2(uT*.5,t.x)))+vec3(.8,.5,.2)*smoothstep(.12,.02,abs(r+n*.25-RR+.12)))*b*k;}}
    // where a charge will go, or how far a turn will reach. The glass under it goes dark, so it reads on any colour. uQ: x z, way, how soon. uK: length or radius, half width, on
    if(uK.z>.5){vec2 q=v.xz-uQ.xy;float p=uQ.w,n2=n*.05;if(uK.y>0.){vec2 w=vec2(sin(uQ.z),cos(uQ.z));float al=dot(q,w),ac=abs(q.x*w.y-q.y*w.x),tip=uK.y*smoothstep(uK.x,uK.x-uK.y*1.2,al),in1=step(.6,al)*step(al,uK.x)*smoothstep(tip+.02,tip-.05,ac),fr=in1*smoothstep(uK.x*p+.05,uK.x*p-.1,al),ed=step(.6,al)*step(al,uK.x)*smoothstep(.11,.04,abs(ac-tip)+n2),ch=smoothstep(.30,.20,abs(fract((al+ac*.9)*1.15-p*2.)-.5));mul*=1.-.60*in1;add+=vec3(1.,.40,.10)*(ed*(.6+.6*p)+fr*ch*(.12+.20*p)+in1*.04+fr*smoothstep(.16,0.,abs(al-uK.x*p))*.5);}
      else{float r=length(q),in1=smoothstep(uK.x+.02,uK.x-.05,r),fr=smoothstep(uK.x*p+.05,uK.x*p-.1,r),a=atan(q.y,q.x),ed=smoothstep(.12,.04,abs(r-uK.x)+n2),ch=smoothstep(.30,.20,abs(fract(a*7.64+r*.75)-.5));mul*=1.-.60*in1;add+=vec3(1.,.40,.10)*(ed*(.6+.6*p)+fr*ch*(.10+.18*p)+in1*.04+fr*smoothstep(.16,0.,abs(r-uK.x*p))*.5);}}
    // while she stands, the light of the window is hers
    mul*=1.-uDk*.50*smoothstep(12.3,11.7,length(v.xz-uC.xy));
    // the last thing it does: the whole window remembers the sun
    if(uB.w>0.){float r=length(v.xz-uC.xy),w=smoothstep(12.2,11.6,r)*uB.w*smoothstep(0.,1.,uC.z*15.-r);mul+=w*(.55+.45*bv(v.xz*1.5+uT*.3));add+=vec3(.050,.030,.006)*w+vec3(1.,.7,.3)*smoothstep(.7,0.,abs(r-uC.z*15.))*uB.w*.5*step(r,12.2);}
    if(max(max(add.r,add.g),abs(mul-1.))<.004)discard;oC=vec4(add,mul);oG=vec4(0.,0.,0.,1.);}`;
const mrt = (fs, u, vs, o = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uT: U.uT, ...u }, vertexShader: vs, fragmentShader: fs, ...o });
// rays: ribbons from the eyes to the floor that always face you. The one quad at the end is the glare round the face
const RAYV = `in vec4 aR;uniform vec3 uE;uniform float uS;out vec2 v;out float k;void main(){vec3 cx=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),cy=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),cz=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);v=uv;k=aR.w;vec3 p;if(aR.w<0.)p=uE+(cx*position.x+cy*position.y)*uS+cz*.9;else{vec3 d=aR.xyz-uE,s=normalize(cross(d,cz));p=mix(uE,aR.xyz,uv.y)+s*(uv.x-.5)*mix(.06,.95*aR.w,uv.y);}gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const RAYF = `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec2 v;in float k;uniform float uI,uT,uG;void main(){vec3 c;if(k<0.){vec2 q=v*2.-1.;float r=length(q),a=atan(q.y,q.x);float s=exp(-r*r*7.)*.8+exp(-r*3.2)*.35*(.7+.3*sin(a*9.+uT*.8)*sin(a*5.-uT*.5));c=vec3(1.,.62,.22)*s*smoothstep(1.,.6,r)*uG;}else{float s=smoothstep(.5,.0,abs(v.x-.5));c=vec3(1.,.68,.27)*s*s*pow(1.-v.y,1.15)*(.18+.10*sin(uT*1.7+k*40.))*uI;}if(c.r<.003)discard;oC=vec4(c,0.);oG=vec4(0.);}`;
const PANEV = `out vec3 vN,vV;out vec3 c;out float vl;void main(){vec4 w=instanceMatrix*vec4(position,1.);vN=mat3(instanceMatrix)*normal;c=instanceColor;vl=position.x*.5+.5;vec4 e=viewMatrix*w;vV=e.xyz;gl_Position=projectionMatrix*e;}`;
const PANEF = `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec3 vN,vV,c;in float vl;uniform float uT;void main(){vec3 N=normalize(mat3(viewMatrix)*vN);float f=pow(abs(N.z),2.),g=pow(1.-abs(N.z),2.);oC=vec4(c*c*(.55+1.1*f)+c*.18+vec3(.9,.75,.5)*smoothstep(.965,1.,abs(N.z))*.35,1.);oG=vec4(N.xy*.5+.5,-vV.z*.01,.77);}`;
const CLOTHV = `out vec3 vW,vN,vV;out vec2 vU;out float vG;void main(){vG=0.;vU=uv;vW=position;vN=normal;vec4 v=viewMatrix*vec4(position,1.);vV=v.xyz;gl_Position=projectionMatrix*v;}`;
const CLOTHF = swap(FRAG, ['void main(){', `uniform float uGone;${NOISE}\n  void main(){float tt=bv(vec2(vU.x*9.,vU.y*3.))*.6+bv(vU*vec2(31.,13.))*.4,hm=vU.y+tt*.42;if(hm>1.04||(vU.y>.45&&bv(vU*vec2(15.,5.)+4.)>.90-.14*vU.y)||tt<uGone*1.2-.1)discard;`],
  ['vec4 t=texture(tC,vU);vec3 nt=texture(tN,vU).rgb;', `float gt=max(smoothstep(.030,.020,min(vU.x,1.-vU.x))*step(.25,bv(vU*vec2(9.,40.))),smoothstep(.975,.99,hm)*step(.5,bv(vU*vec2(40.,9.)))*.8);vec4 t=vec4(mix(vec3(.078,.060,.070)*(.6+.8*bv(vU*vec2(60.,18.))),vec3(.50,.33,.12)*(.6+.6*tt),gt),1.);vec3 nt=vec3(.5,.5,mix(.82,.4,gt));`]);

/* ---- the pillars ---- */
// cut from the same stone as the choir, with a lily on every head
let PG = null; const lily = (k, y, s) => { const g = S(0xffd48a, L.metal, { v: .05, e: .10 }), petal = (a, l, w) => k.slab([[-.03, 0], [w, l * .45], [w * .7, l * .75], [0, l], [-w * .7, l * .75], [-w, l * .45], [-.0301, .001]].reverse(), .05, g, 0, y, 0, { ry: a, rx: -Math.PI / 2 }); k.push(0, 0, 0, 0, 0, 0, s); y /= s; for (let i = 0; i < 6; i++) petal(i * TAU / 6 + .2, i % 2 ? .62 : .74, .17); k.pop(); };
const pillarGeo = () => { if (PG) return PG; const k = new Kit(41, .015), st = S(0xa39a8a, L.carve, { us: 1.3 }), d = S(0x7a7265, L.carve, { us: 1.6 }), bl = S(0x2a2620, L.carve), h = LADY.pillar.h; k.box(2.1, .24, 2.1, d, 0, 0, 0); k.box(1.8, .20, 1.8, st, 0, .24, 0, { tx: .95, tz: .95 }); k.rings([[0, .84], [.14, .76], [.22, .64]], 8, d, 0, .44, 0, { half: 1 }); k.cyl(.62, .58, h - 1.35, 8, st, 0, .62, 0, { half: 1 });
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, w = .15, H = h - 1.75; k.push(Math.sin(a) * .555, .78, Math.cos(a) * .555, a); k.slab([[-w, 0], [w, 0], [w, H * .74], [0, H], [-w, H * .74]], .03, bl, 0, 0, 0); k.frame([[-w - .05, 0], [-w - .05, H * .76], [0, H + .09], [w + .05, H * .76], [w + .05, 0]].reverse(), [[-w, 0], [-w, H * .74], [0, H], [w, H * .74], [w, 0]].reverse(), .07, d); k.pop(); k.push(0, 0, 0, a + TAU / 16); k.cyl(.075, .065, h - 1.3, 6, d, 0, .6, .635); k.pop(); }
  k.rings([[0, .62], [.10, .74], [.26, .92], [.34, .98]], 8, d, 0, h - .72, 0, { half: 1 }); k.cyl(1.0, .97, .26, 8, st, 0, h - .38, 0, { half: 1 }); k.torus(.80, .022, 24, 4, S(0xb88a45, L.metal), 0, h - .115, 0, { rx: Math.PI / 2 }); lily(k, h - .13, .98); return PG = k.geometry(); };

export class Lady {
  constructor(scene, x, z, face, hgt) {
    // `door`: she answers to the rules of the heavy ones, so nothing about her rings or howls like the smaller enemies
    this.door = this.lady = true; this.name = 'Our Lady of the Fallen Window'; this.scene = scene; this.hgt = hgt; this.home = [x, z, face]; this.A = LADY.at;
    this.N = D.bones.map(() => new THREE.Bone()); D.bones.forEach(([, p, bx, by, bz], i) => { const q = p >= 0 ? D.bones[p] : [0, 0, 0, 0, 0]; this.N[i].position.set(bx - q[2], by - q[3], bz - q[4]); if (p >= 0) this.N[p].add(this.N[i]); }); this.root = this.N[ROOT]; this.root.matrixAutoUpdate = false; scene.add(this.root);
    this.rest = this.N.map(b => b.position.clone()); this.skel = new THREE.Skeleton(this.N, D.bones.map(b => new THREE.Matrix4().makeTranslation(-b[2], -b[3], -b[4]))); this.u = { uHit: { value: 0 }, uGone: { value: 0 }, uLit: { value: .3 }, uHot: { value: .3 }, uEye: { value: 0 }, uBrk: { value: 0 }, uSk: { value: new THREE.Vector4() } };
    const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: VERT, fragmentShader: FR, uniforms: { ...U, ...this.u, uId: { value: .47 }, tC: { value: D.c }, tN: { value: D.nm } } }), b = this.body = new THREE.SkinnedMesh(D.g, m); b.bindMode = 'detached'; b.bind(this.skel, new THREE.Matrix4()); b.frustumCulled = false; b.layers.enable(2); b.userData = { a: m, b: depthOf(m) }; scene.add(b); this.veil = veil(scene, [b], this.skel, [.95, .72, .30], 1.8);
    this.buildCape(); const flat = (geo, mat, o) => { const q = new THREE.Mesh(geo, mat); q.frustumCulled = false; q.renderOrder = o; q.visible = false; scene.add(q); return q; };
    this.f = { uA: { value: new THREE.Vector4() }, uB: { value: new THREE.Vector4() }, uC: { value: V3(this.A[0], this.A[1], 0) }, uP: { value: Array.from({ length: 3 }, () => new THREE.Vector4()) }, uD: { value: Array.from({ length: 14 }, () => new THREE.Vector4()) }, uQ: { value: new THREE.Vector4() }, uK: { value: new THREE.Vector4() }, uDk: { value: 0 } };
    const fg = new THREE.PlaneGeometry(44, 44, 44, 44).rotateX(-Math.PI / 2), P = fg.attributes.position; for (let i = 0; i < P.count; i++) { const X = P.getX(i) + this.A[0], Z = P.getZ(i) + this.A[1]; P.setXYZ(i, X, hgt(X, Z) + .035, Z); }
    this.floor = flat(fg, mrt(FLOOR, this.f, 'out vec3 v;void main(){v=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', { blendDst: THREE.SrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }), 2);
    const n = this.nR = 46, q = [], uvs = [], ar = new Float32Array((n + 1) * 16), I = []; for (let i = 0; i <= n; i++) for (const [a, c] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { q.push(a * 2 - 1, c * 2 - 1, 0); uvs.push(a, c); } for (let i = 0; i <= n; i++) I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); for (let i = 0; i < 4; i++) ar[(n * 4 + i) * 4 + 3] = -1; const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); rg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); rg.setAttribute('aR', new THREE.BufferAttribute(ar, 4)); rg.setIndex(I);
    this.y0 = { uE: { value: V3() }, uS: { value: 1 }, uI: { value: 0 }, uG: { value: 0 } }; this.rays = flat(rg, mrt(RAYF, this.y0, RAYV), 10); this.jit = Array.from({ length: n }, () => [R(), R(), R()]);
    // loose panes and falling tears
    const pg = new THREE.BufferGeometry(), t = .035, a = [[-1, .1], [-.2, -.62], [.75, -.38], [1, .28], [.1, .6]], pv = [], add = (...w) => w.forEach(k => pv.push(...k)); for (const s of [t, -t]) for (let i = 1; i < 4; i++) { const w = [a[0], a[i], a[i + 1]].map(([X, Y]) => [X, Y, s]); add(...(s > 0 ? w : w.reverse())); } for (let i = 0; i < 5; i++) { const [X, Y] = a[i], [X2, Y2] = a[(i + 1) % 5]; add([X, Y, t], [X, Y, -t], [X2, Y2, -t], [X, Y, t], [X2, Y2, -t], [X2, Y2, t]); } pg.setAttribute('position', new THREE.Float32BufferAttribute(pv, 3)); pg.computeVertexNormals();
    this.nP = 90; this.panes = new THREE.InstancedMesh(pg, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: { uT: U.uT }, vertexShader: PANEV, fragmentShader: PANEF }), this.nP); this.panes.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.nP * 3), 3); this.panes.frustumCulled = false; this.panes.visible = false; scene.add(this.panes); this.fly = Array.from({ length: this.nP }, () => ({ l: 0 })); this.fi = 0; this.o3 = new THREE.Object3D();
    this.pillars = []; this.lampAt = V3(); this.eye = V3(); this.headAt = V3(); this.v = V3(); this.w = V3(); this.p = V3(); this.q = new THREE.Quaternion(); this.q2 = new THREE.Quaternion(); this.M = new THREE.Matrix4(); this.reset(); this.show(false);
  }
  reset() {
    this.clearStage(); this.left = this.corpse = false; this.flight = null; [this.x, this.z, this.face] = this.home; this.y = this.hgt(this.x, this.z); this.hp = this.max = LADY.hp; this.dead = false; this.line = this.tell = this.mk = null; this.sight = 2.2; this.eyes = 3.2; this.r = LADY.r; this.top = 5.6; this.mid = 2; this.verse = 1; this.count = 0; this.last = ''; this.t = R() * 8; this.tears = []; this.shards = []; this.u.uGone.value = 0;
    for (const k of ['bar', 'poise', 'hit', 'glow', 'gone', 'spin', 'spinV', 'lag', 'lagV', 'blessed', 'grace', 'doom', 'snag', 'blind', 'crack', 'thv', 'phv', 'shiver', 'lean', 'leanV', 'bend', 'bendV', 'open', 'tremble', 'raise', 'eyeK', 'lit', 'warn', 'beamYaw', 'free', 'burnT', 'brk', 'sunK', 'sunT', 'sink', 'away', 'chain', 'rushV', 'claw', 'dir', 'drop', 'lonely', 'said']) this[k] = 0; this.dir = 1; this.hot = .3; this.pane = .3; this.go('sleep'); for (const t of this.f.uD.value) t.w = 0; for (const q of this.fly) q.l = 0; this.f.uB.value.set(0, 0, 0, 0); this.f.uDk.value = 0; this.f.uK.value.z = 0; this.pose(0); this.hang(); this.bossBar(null); if (this.on !== undefined) this.show(this.on, true);
  }
  shadow(on) { this.body.material = on ? this.body.userData.b : this.body.userData.a; }
  show(on, force) { if (on === this.on && !force) return; if (!on && this.on && !this.dead && this.state !== 'sleep') this.left = true; this.on = on; const v = !!on && this.gone < 1; for (const m of [this.body, this.cape, ...this.veil.on]) m.visible = v; this.floor.visible = !!on; this.rays.visible = v; this.panes.visible = !!on; if (!on) { this.bossBar(null); this.hush(); } }
  go(s) { this.state = s; this.st = 0; this.stage = 0; }
  near(g) { return clamp(1 - Math.hypot(g.pos.x - this.x, g.pos.z - this.z) / 22) ** 1.2; }
  snd(g, n, o) { return g.snd.play('lady' + n, { at: [this.x, this.z], w: .16, far: 15, ...o }); }
  level(p) { return Math.abs((p.y ?? this.y) - this.y) < 1.4; }
  hush() { const s = this.roar; this.roar = null; if (s) try { s.vol.setTargetAtTime(0, s.context.currentTime, .12); s.stop(s.context.currentTime + .8); } catch { /* already over */ } }

  /* ---- being hit ---- */
  hurt(dmg, sx, sz, g, quiet) {
    if (this.dead) return; if (this.state === 'sleep') { this.wake(g); return; } if (this.state === 'wake' || this.state === 'break' || this.state === 'release') { this.hit = .25; if (!quiet) this.snd(g, 'crack', { g: .5 }); return; }
    this.hp -= dmg * (LADY.soft[this.state] || 1); this.hit = quiet ? Math.max(this.hit, .22) : .8; const s = Math.sin(this.face + this.spin), c = Math.cos(this.face + this.spin), k = quiet ? .15 : 1; this.leanV += (sx * s + sz * c) * .7 * k; this.bendV += (sx * c - sz * s) * .7 * k; this.tremble = Math.min(1.6, this.tremble + .7 * k);
    if (!quiet) { this.snd(g, 'crack', { far: 16, g: .9 }); this.chip(5, sx * 3, sz * 3, 1.3); }
    // each verse ends where its health ends: no blow skips one
    const floor = this.verse < 3 ? this.max * (1 - this.verse / 3) : 0; if (this.hp <= floor) { if (this.verse < 3) { this.hp = floor; this.mk = null; this.dim(g); this.go('break'); this.snd(g, 'wind', { r: .8 }); } else this.die(g); }
  }
  heard() { if (!this.dead) this.tremble = Math.max(this.tremble, .8); }
  quiet(g) { return !g.foes.some(f => f !== this && !f.dead && f.home && Math.hypot(f.home[0] - this.A[0], f.home[1] - this.A[1]) < 17); }
  wake(g) { this.go('wake'); this.snd(g, 'grind', { g: 1.1, pick: 0 }); this.raisePillars(g, .5 + R()); this.bossBar(g); g.ui.caption({ n: this.name, d: 'She carries her own head. When its eyes open, stand in the shadow of a pillar.' }, 6.5); }
  die(g) {
    // the light goes out of the head, it falls, and for a moment the window under her is whole
    this.dead = true; this.hp = 0; this.bar = 0; this.mk = null; this.dim(g); this.go('die'); this.snd(g, 'fall', { g: 1.3, far: 24 }); this.snd(g, 'out', { g: 1.1, far: 24 }); this.corpse = true; g.slain(this); if (g.level > 1) g.gain(900); this.chip(26, 0, 0, 2.2, 5); for (const p of this.pillars) p.go = 1; this.headV = V3((this.A[0] - this.headAt.x) * .1, 1.5, (this.A[1] - this.headAt.z) * .1); this.headAt0 = this.headAt.clone(); this.tears.length = this.shards.length = 0; this.free = 1; this.bossBar(g);
  }
  dim(g) { this.warn = 0; this.lit = Math.min(this.lit, .6); this.hush(); void g; }

  /* ---- one moment ---- */
  update(dt, g) {
    if (this.left) { this.left = false; this.reset(); g.P.toughen(this); this.show(true, true); return; } // you left while she was up: she is whole again when you come back
    this.t += dt; const slow = this.snag > 0 ? .72 : 1; if (this.snag > 0) this.snag -= dt; this.st += dt * slow; const W = LADY, S = this.state, V = this.verse, px = g.pos.x, pz = g.pos.z, dx = px - this.x, dz = pz - this.z, d = Math.hypot(dx, dz), to = Math.atan2(dx, dz), low = g.fallen || !this.level(g.pos) || Math.hypot(px - this.A[0], pz - this.A[1]) > W.lose; this.bx = this.x; this.bz = this.z; if (this.hold) { this.x = this.hold[0]; this.z = this.hold[1]; }
    this.mk = null; let raise = 0, eye = 0, lit = 0, warn = 0, claw = 0, open = 0, hot = .34, pane = .30, lean = 0, sway = 1; const face = (a, r) => { this.face += clamp(turn(a, this.face), -r * dt, r * dt); }, glide = (tx, tz, v) => { const X = tx - this.x, Z = tz - this.z, l = Math.hypot(X, Z), m = Math.min(l, v * dt * slow); if (l > .01) { this.step(g, X / l * m, Z / l * m); this.scrape(g, m); } return l; };
    if (S === 'sleep') { hot = .16 + .05 * Math.sin(this.t * 1.3); pane = .13; sway = .4; if (!low && d < W.wake && this.quiet(g)) this.wake(g); else if (!low && d < 7 && !this.said && !this.quiet(g)) { this.said = 1; g.ui.caption({ n: 'A saint of glass', d: 'She does not look up while the bells still walk here.' }, 4.5); } }
    else if (S === 'wake') { const q = this.st / 2.7; raise = .35 * ease(q * 1.6 - .3) * (1 - ease((q - .8) / .2)); hot = .16 + .7 * ease(q); pane = .13 + .7 * ease(q); this.tremble = Math.max(this.tremble, 1 - q); g.jolt(R() - .5, R() - .5, 3.2 * this.near(g)); if (q >= 1) this.go('stand'); }
    else if (S === 'stand') {
      if (low) { this.away += dt; if (this.away > 2.5 && !g.fallen) { this.reset(); g.P.toughen(this); this.show(this.on, true); return; } } else this.away = 0; face(to, 2.6); if (d > 4.4) glide(px, pz, W.glide * (V === 3 ? 1.35 : 1)); if (this.st > [0, .95, .7, .5][V] && !low) this.choose(g, d);
    }
    // the regard: to the far rim, up with the head, and then it looks
    else if (S === 'seat') { raise = .12; hot = .6; const l = glide(...this.seat, 7.5); face(Math.atan2(this.A[0] - this.x, this.A[1] - this.z), 4); if (l < .25 || this.st > 3) { this.go('raise'); this.beamYaw = to; this.snd(g, 'open', { g: 1.1, far: 22 }); if (!g.told.regard) { g.told.regard = 1; g.ui.caption({ n: 'Its eyes are opening', d: 'Get behind a pillar and stay in its shadow. The shadow moves when she does.' }, 5); } } }
    else if (S === 'raise') { const q = clamp(this.st / W.regard.raise); raise = ease(q * 1.3); eye = .3 * ease((q - .4) / .6); warn = ease(q * 2); hot = .5 + 1.1 * q; pane = .3 + .8 * q; this.beamYaw += clamp(turn(to, this.beamYaw), -1.3 * dt, 1.3 * dt); face(this.beamYaw, 3); if (q >= 1) { this.go('blaze'); this.hush(); this.roar = this.snd(g, 'blaze', { g: 1.15, far: 24, vary: 0 }); g.punch = 1; g.jolt(-dx, -dz, 9); this.burnT = .12; this.dir = R() < .5 ? -1 : 1; } }
    else if (S === 'blaze') {
      const T = W.regard.blaze + (V === 2 ? 1 : 0), q = this.st / T; raise = 1; eye = 1; lit = ease(this.st / .16) * ease((T - this.st) / .3); hot = 2; pane = 1.5; lean = -.05; this.beamYaw += clamp(turn(to, this.beamYaw), -.95 * dt, .95 * dt); face(this.beamYaw, 3);
      // she drifts along the rim, so every shadow on the floor swings
      const a = Math.atan2(this.x - this.A[0], this.z - this.A[1]) + this.dir * dt * (V === 2 ? .21 : .14); this.step(g, this.A[0] + Math.sin(a) * W.R * .87 - this.x, this.A[1] + Math.cos(a) * W.R * .87 - this.z); this.wear(g, dt); this.burn(g, dt); if (q >= 1) { this.go('spent'); this.hush(); this.snd(g, 'out', { g: .9 }); }
    }
    else if (S === 'spent') { const q = this.st / W.regard.spent; hot = .12 + .2 * q; pane = .12 + .18 * q; lean = .20 * (1 - ease((q - .75) / .25)); raise = -.10 * (1 - ease((q - .75) / .25)); sway = 2; if (q >= 1) this.go('stand'); }
    // tears: she tips the head, and they fall where you are going
    else if (S === 'weep') { const n = W.weep.n + (V - 1) * 2, gap = W.weep.gap; raise = .42; eye = .12; hot = 1; pane = .6; face(to, 1.6); const k = Math.floor((this.st - .35) / gap); if (k >= this.stage && this.stage < n) { this.stage++; this.weep(g); } if (this.st > .35 + n * gap + .5) this.go('stand'); }
    // the turn: the skirt opens and goes round
    else if (S === 'coil') { const q = clamp(this.st / (W.turn.wind * (V === 3 ? .85 : 1))); this.mk = [0, q, W.turn.r, 0]; this.spin = -.7 * ease(q); open = -.12 * q; this.tremble = Math.max(this.tremble, q); pane = .3 + .8 * q; claw = q; if (q >= 1) { this.mk = null; this.go('turn'); this.did = false; this.snd(g, 'turn', { g: 1.15 }); } }
    else if (S === 'turn') { const q = clamp(this.st / W.turn.T), a = this.spin; this.spin = -.7 + (TAU + .7) * (1 - (1 - q) ** 1.7); this.spinV = (this.spin - a) / Math.max(dt, 1e-4); open = 1; pane = 1.1; claw = 1; if (!this.did && d < W.turn.r + .1 && q < .8) this.strike(g, W.turn.dmg, dx / (d || 1) * .7 + dz / (d || 1) * .7, dz / (d || 1) * .7 - dx / (d || 1) * .7, 1.3); if (R() < dt * 40) this.chip(1, 0, 0, .8, 5); if (q >= 1) { this.spin = 0; this.go('reel'); this.T = W.turn.after; } }
    // the charge. It follows you, then it does not
    else if (S === 'aim') {
      const T = W.rush.wind * [0, 1, .85, .68][V] * (this.chain < this.chain0 ? .72 : 1), q = clamp(this.st / T); if (q < .62) { this.beamYaw = Math.atan2(px + g.vel[0] * .18 - this.x, pz + g.vel[1] * .18 - this.z); this.far = this.reach(this.beamYaw, d + 4.5); } face(this.beamYaw, 9); lean = -.13 * q; open = -.1 * q; claw = q * .6; pane = .3 + .6 * q; this.mk = [this.beamYaw, q, this.far, W.rush.w]; if (q >= 1) { this.mk = null; this.go('rush'); this.gone0 = 0; this.did = false; this.snd(g, 'rush', { g: 1.15 }); }
    }
    else if (S === 'rush') {
      const m = W.rush.v * dt * slow, sx = Math.sin(this.beamYaw), sz = Math.cos(this.beamYaw); lean = .26; open = .10; claw = 1; pane = .9; sway = 0; const n = Math.ceil(m / .3); for (let i = 0; i < n && this.state === 'rush'; i++) {
        this.x += sx * m / n; this.z += sz * m / n; this.gone0 += m / n; const p = this.pillars.find(p => p.up > .6 && !p.go && Math.hypot(p.x - this.x, p.z - this.z) < p.r + 1.05); if (p) { this.crash(g, p); break; }
        const X = px - this.x, Z = pz - this.z, l = Math.hypot(X, Z); if (!this.did && l < W.rush.w + .45) { const side = Math.sign(X * sz - Z * sx) || 1; this.strike(g, W.rush.dmg, sx * .75 + sz * side * .6, sz * .75 - sx * side * .6, 1.35); } if (this.gone0 >= this.far) { this.chain--; if (this.chain > 0 && !low) this.go('aim'); else { this.go('reel'); this.T = W.rush.after; } } }
      this.wake2 = (this.wake2 || 0) + m; if (this.wake2 > .5) { this.wake2 = 0; for (const s of [-1, 1]) g.scatter(this.x + sz * s * 1.4, this.y + .05, this.z - sx * s * 1.4, 2, WET, { v: .7, h: .05, up: 3, dx: sz * s * 3, dz: -sx * s * 3, l: .5, s: Q => [.03, .10 + Q() * .12, .03] }); }
    }
    else if (S === 'reel') { const q = this.st / this.T; sway = 2.5; lean = .10 * (1 - q); face(to, 1.2 * q); if (q >= 1) this.go('stand'); }
    else if (S === 'stagger') { const q = this.st / W.rush.crash; lean = .30 * (1 - ease((q - .82) / .18)); raise = -.16 * (1 - ease((q - .8) / .2)); hot = .14; pane = .10 + .06 * Math.sin(this.t * 23); sway = 3; claw = .5; if (q >= 1) this.go('stand'); }
    // her panes let go of the lead
    else if (S === 'loosen') { const q = clamp(this.st / W.shed.wind); face(to, 3); this.tremble = Math.max(this.tremble, 1.5 * q); open = -.08 + .25 * ease((q - .7) / .3); pane = .4 + 1.1 * q; claw = q * .8; if (q >= 1) { this.shed(g, to); this.volley = (this.volley || 0) + 1; if (this.volley < (V === 3 ? 2 : 1)) this.go('loosen'); else { this.volley = 0; this.go('reel'); this.T = .7; } } }
    // the end of a verse: glass gives way
    else if (S === 'break') {
      const q = clamp(this.st / 1.5); this.mk = q < 1 ? [0, q, 5, 0] : null; this.tremble = 2 * q; pane = .3 + 2 * q; hot = .4 + q; raise = .25 * q; g.jolt(R() - .5, R() - .5, 3 * q * this.near(g)); if (q >= 1 && !this.stage) { this.stage = 1; this.verse++; this.brk0 = this.verse === 2 ? .16 : .36; this.count = 0; this.snd(g, 'shat', { g: 1.35, far: 22 }); this.chip(34, 0, 0, 1.6, 8); g.punch = 1; this.did = false; if (d < 5) this.strike(g, 14, dx / (d || 1), dz / (d || 1), 1.6); for (const p of this.pillars) p.go = 1; }
      if (this.st > 2.3) { this.raisePillars(g, R() * TAU); if (this.verse === 3) { this.go('release'); this.snd(g, 'open', { g: 1.2, far: 22 }); g.ui.caption({ n: 'She lets go', d: 'The head turns over the window by itself. Keep a pillar between you and its eyes.' }, 5.5); } else { g.ui.caption({ n: 'Her panes come loose', d: 'What flies can be stopped by stone. So can she.' }, 4.5); this.go('stand'); } }
    }
    else if (S === 'release') { const q = clamp(this.st / 2.2); raise = .9 * (1 - ease((q - .55) / .45)); hot = 1.2; pane = 1; this.free = Math.max(this.free, ease((q - .25) / .75)); claw = ease((q - .5) / .5); if (q >= 1) { this.go('stand'); this.lampOn = true; } }
    // the head by itself: it turns over the window, one way and then the other
    if (this.verse === 3 && this.free > 0 && !this.dead) { hot = 1.05; eye = this.free; if (S !== 'release' || this.st > 1.6) { this.dirT = (this.dirT || 9) - dt; if (this.dirT < 0) { this.dirT = 8 + R() * 6; this.dir *= -1; } this.lampV = (this.lampV || 0) + (this.dir * W.lamp.w - (this.lampV || 0)) * Math.min(1, dt * 1.6); this.lampYaw = (this.lampYaw ?? 0) + this.lampV * dt; const ready = this.lampOn && !g.fallen; warn = ready ? .25 : 1; lit = ready ? .85 : 0; if (ready) { if (!this.roar || this.t > this.roarT) { this.hush(); this.roarT = this.t + 4.2; this.roar = g.snd.play('ladyblaze', { at: this.A, g: .55, far: 20, w: .1, vary: 0 }); } this.burn(g, dt); } } }
    this.missiles(dt, g); this.stones(dt, g); this.carry(dt, g, { raise, eye, lit, warn, claw, open, hot, pane, lean, sway });
  }
  // a step, but never off the window
  step(g, mx, mz) { let x = this.x + mx, z = this.z + mz; const X = x - this.A[0], Z = z - this.A[1], l = Math.hypot(X, Z), m = LADY.R - .6; if (l > m) { x = this.A[0] + X / l * m; z = this.A[1] + Z / l * m; } for (const p of this.pillars) if (p.up > .3 && !p.go) { const a = x - p.x, b = z - p.z, q = Math.hypot(a, b) || .01, k = p.r + 1.5 - q; if (k > 0) { x += a / q * k; z += b / q * k; } } this.x = x; this.z = z; }
  reach(a, want) { const X = this.x - this.A[0], Z = this.z - this.A[1], s = Math.sin(a), c = Math.cos(a), b = X * s + Z * c, m = LADY.R - .4, q = b * b - (X * X + Z * Z - m * m); return clamp(want, 2.5, Math.max(2.5, -b + Math.sqrt(Math.max(0, q)))); }
  scrape(g, m) { this.dragged = (this.dragged || 0) + m; if (this.dragged > 1.9) { this.dragged = 0; this.snd(g, 'drag', { g: .55, far: 10 }); this.tremble = Math.max(this.tremble, .35); } }

  /* ---- what she does ---- */
  choose(g, d) {
    const V = this.verse; this.chain = this.chain0 = V; if (V < 3 && ++this.count > (this.saw ? 3 : 2)) { this.count = 0; this.saw = 1; this.toSeat(g); return; }
    const L = d < 3.9 ? ['coil', 'coil', 'aim'] : d < 7 ? ['aim', 'weep', 'aim'] : ['aim', 'weep', 'weep']; if (V > 1) L.push('loosen', 'loosen'); if (V === 3) { while (L.includes('weep')) L.splice(L.indexOf('weep'), 1); } let s; for (let i = 0; i < 6; i++) { s = L[R() * L.length | 0]; if (s !== this.last || s === 'coil') break; } this.last = s; this.go(s); if (s !== 'weep') this.snd(g, 'wind', { g: .85 });
  }
  // she always takes the far side of the picture, so the shadows fall toward you
  toSeat(g) { const L = [-2.75, Math.PI, 2.85, -2.35].map(a => [this.A[0] + Math.sin(a) * LADY.R * .87, this.A[1] + Math.cos(a) * LADY.R * .87]).sort((a, b) => Math.hypot(b[0] - g.pos.x, b[1] - g.pos.z) - Math.hypot(a[0] - g.pos.x, a[1] - g.pos.z)); this.seat = L[R() * 2 | 0]; if (this.standing().length < 2) this.raisePillars(g, R() * TAU); this.go('seat'); }
  strike(g, dmg, sx, sz, big) { if ((g.state === 'dodge' && g.st < .42) || g.safe > 0 || g.fallen || !this.level(g.pos)) return; this.did = true; const l = Math.hypot(sx, sz) || 1; g.wound(sx / l, sz / l, { from: this, big, dmg }); }
  // is this spot in her light? The same sum the floor is painted with, a little kinder at the edges
  sees(x, z) {
    const lamp = this.verse === 3, [lx, , lz] = this.src(), X = x - lx, Z = z - lz, d = Math.hypot(X, Z), a = Math.abs(turn(Math.atan2(X, Z), lamp ? this.lampYaw ?? 0 : this.beamYaw)); if (!(a < (lamp ? LADY.lamp.half : LADY.regard.half) - .03 || (!lamp && Math.hypot(x - this.x, z - this.z) < LADY.regard.near)) || d > 24) return false;
    for (const p of this.pillars) { if (p.up < .55 || p.go) continue; const q = p.x - lx, r = p.z - lz, al = (q * X + r * Z) / (d || 1), pr = Math.abs(q * Z - r * X) / (d || 1); if (al > 0 && d > al && pr < p.r + .12) return p === this.shelter ? false : (this.shelter = p, false); } this.shelter = null; return true;
  }
  src() { return this.verse === 3 ? [this.headAt.x, this.headAt.y, this.headAt.z] : [this.eye.x, this.eye.y, this.eye.z]; }
  // light does not throw you. It takes a little, four times a second, for as long as it sees you
  burn(g, dt) {
    const p = g.pos, on = !g.fallen && this.level(p) && this.sees(p.x, p.z); if (on) { const [x, y, z] = this.src(), l = Math.hypot(x - p.x, z - p.z) || 1; if (g.flash.k < .9) g.flash = { x: p.x + (x - p.x) / l * .9, y: p.y + 1.6, z: p.z + (z - p.z) / l * .9, k: .9 }; void y; }
    this.burnT -= dt; if (!on || this.burnT > 0) return; this.burnT = LADY.regard.every; if (g.P.grace > 0 || g.safe > 0 || (g.state === 'dodge' && g.st < .42)) return; const n = LADY.regard.burn; if (g.hp <= n * 1.6) { g.wound((p.x - this.x) / 9, (p.z - this.z) / 9, { from: this, big: .6, dmg: n * 1.6 }); return; } const q = g.P.stand(n, this); if (q === null) return; g.hp = Math.max(1, g.hp - q); g.hero.hit.value = Math.max(g.hero.hit.value, .7); g.daze = Math.max(g.daze, .25); g.ui.hurt?.(); this.sizz = (this.sizz || 0) + 1; if (this.sizz % 2) g.snd.play('ladytear', { at: [p.x, p.z], g: .5, far: 12 }); g.scatter(p.x, p.y + 1, p.z, 2, GOLD, { v: 1, up: 2.6, l: .5, s: () => [.02, .07, .02] });
  }
  weep(g) { const T = LADY.weep, ahead = .55 + R() * .35, a = R() * TAU, r = this.stage % 3 ? R() * 1.5 : 0, x = g.pos.x + g.vel[0] * ahead + Math.sin(a) * r, z = g.pos.z + g.vel[1] * ahead + Math.cos(a) * r; this.tears.push({ x, z, t: 0, T: T.fall, f: this.headAt.clone() }); this.snd(g, 'tear', { g: .5, r: 1.3 }); }
  shed(g, to) { const T = LADY.shed, V = this.verse, all = V === 3, n = all ? 14 : T.n; this.snd(g, 'shed', { g: 1.2 }); this.open = .5; for (let i = 0; i < n; i++) { const a = all ? to + (i + (this.volley ? .5 : 0)) / n * TAU : to + (i / (n - 1) - .5) * 1.9, s = Math.sin(a), c = Math.cos(a); this.shards.push({ x: this.x + s * 1.9, z: this.z + c * 1.9, dx: s, dz: c, a, l: 0, w: R() * 6, c: PANES[i % 5] }); } }
  missiles(dt, g) {
    const p = g.pos, slip = g.state === 'dodge' && g.st < .42, D = this.f.uD.value; let n = 0;
    for (const t of [...this.tears]) { t.t += dt; if (t.t >= t.T && !t.down) { t.down = 1; this.snd(g, 'tear', { at: [t.x, t.z], g: 1.1, far: 13 }); g.scatter(t.x, this.y + .1, t.z, 9, GOLD, { v: 1.6, h: .1, up: 4, l: .6, s: () => [.03, .10, .03] }); const X = p.x - t.x, Z = p.z - t.z, l = Math.hypot(X, Z); if (l < LADY.weep.r && this.level(p) && !slip && !(g.safe > 0)) g.wound(X / (l || 1), Z / (l || 1), { from: this, big: .6, dmg: LADY.weep.dmg }); }
      else if (t.down && t.t < t.T + LADY.weep.pool && this.level(p) && !g.fallen && Math.hypot(p.x - t.x, p.z - t.z) < .95) { t.b = (t.b || 0) + dt; if (t.b > .4) { t.b = 0; if (!(g.safe > 0) && !slip && !(g.P.grace > 0) && g.hp > 6) { const q = g.P.stand(4, this); if (q) { g.hp = Math.max(1, g.hp - q); g.hero.hit.value = .6; g.ui.hurt?.(); g.snd.play('ladytear', { at: [p.x, p.z], g: .35 }); } } } } if (t.t > t.T + LADY.weep.pool) { this.tears.splice(this.tears.indexOf(t), 1); continue; } if (n < 14) D[n++].set(t.x, t.z, t.down ? (t.t - t.T) / LADY.weep.pool : t.t / t.T, t.down ? 2 : 1); } for (; n < 14; n++) D[n].w = 0;
    for (const s of [...this.shards]) { const m = LADY.shed.v * dt; s.x += s.dx * m; s.z += s.dz * m; s.l += m; const stone = this.pillars.find(q => q.up > .5 && !q.go && Math.hypot(q.x - s.x, q.z - s.z) < q.r + .15); let end = s.l > LADY.shed.far || stone || g.blocked(s.x, s.z, .05); const X = p.x - s.x, Z = p.z - s.z; if (!end && !slip && !g.fallen && this.level(p) && Math.hypot(X, Z) < .62) { if (!(g.safe > 0)) g.wound(s.dx, s.dz, { from: this, big: .7, dmg: LADY.shed.dmg }); end = true; } if (end) { this.shards.splice(this.shards.indexOf(s), 1); this.shatter(s.x, 1.1, s.z, 3, s.c); if (stone || R() < .4) this.snd(g, 'crack', { at: [s.x, s.z], g: .5, r: 1.2 }); } }
    // everything glass that is in the air: the ones that cut, the ones that only fall, and the tears
    const o = this.o3, M = this.panes, C = M.instanceColor; let i = 0; const put = (x, y, z, rx, ry, rz, a, b, c, col, k = 1) => { if (i >= this.nP) return; o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(a, b, c); o.updateMatrix(); M.setMatrixAt(i, o.matrix); C.setXYZ(i++, (col >> 16 & 255) / 255 * k, (col >> 8 & 255) / 255 * k, (col & 255) / 255 * k); };
    for (const s of this.shards) { s.w += dt * 9; o.rotation.order = 'YXZ'; put(s.x, this.y + 1.1, s.z, Math.sin(s.w) * .5, s.a - Math.PI / 2, 1.2 + s.w * .4, .60, .50, 1, s.c, 1.35); } o.rotation.order = 'XYZ';
    for (const t of this.tears) if (!t.down) { const q = t.t / t.T, y = t.f.y + (this.y - t.f.y) * q + 9 * q * (1 - q); put(t.f.x + (t.x - t.f.x) * q, y, t.f.z + (t.z - t.f.z) * q, 0, .78, Math.PI / 2, .30, .17, 4, 0xffc050, 2.4); }
    for (const q of this.fly) { if (q.l <= 0) continue; q.l -= dt; q.v[1] -= 13 * dt; for (let a = 0; a < 3; a++) { q.p[a] += q.v[a] * dt; q.r[a] += q.w[a] * dt; } if (q.p[1] < this.y + .05) { q.p[1] = this.y + .05; q.v[1] *= -.25; q.v[0] *= .5; q.v[2] *= .5; q.r[0] = Math.PI / 2; q.r[1] = 0; q.w = [0, 0, q.w[2] * .3]; } const k = Math.min(1, q.l * 2); put(...q.p, ...q.r, q.s * k, q.s * k, 1, q.c, .75); } M.count = i; M.instanceMatrix.needsUpdate = C.needsUpdate = true;
  }
  shatter(x, y, z, n, c, v = 2.5) { for (let i = 0; i < n; i++) { const q = this.fly[this.fi]; this.fi = (this.fi + 1) % this.nP; const a = R() * TAU, s = v * (.3 + R()); q.p = [x, this.y + y, z]; q.v = [Math.sin(a) * s, 1 + R() * 4, Math.cos(a) * s]; q.r = [R() * 6, R() * 6, R() * 6]; q.w = [(R() - .5) * 18, (R() - .5) * 18, (R() - .5) * 18]; q.s = .07 + R() * .13; q.l = 1.6 + R() * 2.4; q.c = c ?? PANES[R() * 6 | 0]; } }
  // splinters off the skirt, on the side the blow came from
  chip(n, dx, dz, h, v = 2.4) { for (let i = 0; i < n; i++) { const a = R() * TAU; this.shatter(this.x + Math.sin(a) * 1.4, h * (.5 + R()), this.z + Math.cos(a) * 1.4, 1, undefined, v); const q = this.fly[(this.fi + this.nP - 1) % this.nP]; q.v[0] += dx + Math.sin(a) * v * .5; q.v[2] += dz + Math.cos(a) * v * .5; } }

  /* ---- the pillars ---- */
  standing() { return this.pillars.filter(p => !p.go); }
  raisePillars(g, a0) {
    this.game = g; for (const p of this.pillars) p.go = 1; const L = LADY.pillar; for (let i = 0; i < L.n; i++) { const a = a0 + i / L.n * TAU, x = this.A[0] + Math.sin(a) * L.at, z = this.A[1] + Math.cos(a) * L.at, m = g.mesh(pillarGeo(), x, -9, z, R() * .5); m.material = m.material.clone(); m.material.uniforms = { ...g.mat.uniforms, uHit: { value: 0 } }; this.pillars.push({ x, z, r: L.r, m, up: 0, wear: 0, wait: i * .22, c: { x, z, r: L.r + .1, h: 3, y: this.hgt(x, z), disc: true } }); } this.snd(g, 'grind', { at: this.A, g: 1.1, far: 20 });
  }
  wear(g, dt) { // her light eats stone, and the one you hide behind faster. She never takes the last one with it
    for (const p of this.pillars) if (!p.go && p.up > .9) { p.wear += dt * (p === this.shelter ? 1 : .3); if (p.wear > LADY.pillar.wear && this.standing().length > 1) this.fell(g, p); }
  }
  crash(g, p) { this.x -= Math.sin(this.beamYaw) * .5; this.z -= Math.cos(this.beamYaw) * .5; this.fell(g, p); this.go('stagger'); this.snd(g, 'shat', { g: 1.2, far: 20 }); this.chip(16, Math.sin(this.beamYaw) * 2, Math.cos(this.beamYaw) * 2, 1.6, 4); g.punch = 1; g.jolt(Math.sin(this.beamYaw), Math.cos(this.beamYaw), 18); this.leanV += 3; if (!g.told.crash) { g.told.crash = 1; g.ui.caption({ n: 'She reels', d: 'Strike now. But there is one shadow less.' }, 3.5); } }
  fell(g, p) { this.drop1(g, p); p.gone = true; this.snd(g, 'stone', { at: [p.x, p.z], g: 1.25, far: 20 }); g.scatter(p.x, this.y + .5, p.z, 46, STONE, { v: 4, h: 2.4, up: 4.5, l: 2, s: Q => [.12 + Q() * .22, .12 + Q() * .26, .12 + Q() * .2] }); this.pillars.splice(this.pillars.indexOf(p), 1); g.scene.remove(p.m); }
  drop1(g, p) { const i = g.cols.indexOf(p.c); if (i >= 0) { g.cols.splice(i, 1); g.regrid = .1; } }
  stones(dt, g) {
    for (const p of [...this.pillars]) { p.wait -= dt; if (p.go) { this.drop1(g, p); p.up -= dt / 1.1; if (p.up <= 0) { g.scene.remove(p.m); this.pillars.splice(this.pillars.indexOf(p), 1); continue; } } else if (p.wait <= 0 && p.up < 1) { if (!p.up) { g.cols.push(p.c); g.regrid = .1; } p.up = Math.min(1, p.up + dt / 1.15); if (R() < dt * 30) { const a = R() * TAU; g.scatter(p.x + Math.sin(a), this.y + .05, p.z + Math.cos(a), 2, R() < .5 ? WET : STONE, { v: 1.4, h: .05, up: 2.6, l: .6, s: Q => [.05, .07 + Q() * .08, .05] }); } }
      p.m.position.y = this.hgt(p.x, p.z) - LADY.pillar.h * 1.04 * (1 - ease(p.up)); p.m.position.x = p.x + (p.up < 1 ? (R() - .5) * .04 : 0); p.m.material.uniforms.uHit.value = Math.max(0, p.wear / LADY.pillar.wear - .35) * .5 * (.7 + .3 * Math.sin(this.t * 19)) * (this.lit > .1 ? 1 : .35); }
    // in the last verse nothing else brings them back
    if (this.verse === 3 && !this.dead && this.standing().length < 2) { this.lonely += dt; if (this.lonely > 5) { this.lonely = 0; this.raisePillars(g, R() * TAU); } } else this.lonely = 0;
  }
  clearStage() { this.hold = null; this.lampOn = false; this.lampYaw = undefined; this.roarT = 0; this.hush(); const g = this.game; if (g) for (const p of this.pillars) { this.drop1(g, p); g.scene.remove(p.m); } this.pillars = []; this.volley = 0; this.shelter = null; this.saw = 0; }

  /* ---- everything that follows by itself: springs, glass, cloth, light ---- */
  carry(dt, g, o) {
    const k = r => 1 - Math.exp(-dt * r); if (this.state !== 'turn' && this.state !== 'coil') { this.spin *= Math.exp(-dt * 6); this.spinV *= Math.exp(-dt * 6); } this.raise += (o.raise - this.raise) * k(5); this.eyeK += (o.eye - this.eyeK) * k(this.eyeK < o.eye ? 14 : 6); this.lit += (o.lit - this.lit) * k(16); this.warn += (o.warn - this.warn) * k(8); this.claw += (o.claw - this.claw) * k(9); this.open += (o.open - this.open) * k(o.open > this.open ? 14 : 5); this.hot += (o.hot - this.hot) * k(7); this.pane += (o.pane - this.pane) * k(8); this.brk += ((this.brk0 || 0) * (this.verse > 1 ? 1 : 0) - this.brk) * k(12); this.tremble *= Math.exp(-dt * 3.4);
    const n = Math.max(1, Math.ceil(dt / .012)), h = dt / n; for (let i = 0; i < n; i++) { this.lagV += (clamp(this.spinV * .07, -1.2, 1.2) - this.lag) * 120 * h - this.lagV * 9 * h; this.lag += this.lagV * h; this.leanV += (o.lean - this.lean) * 90 * h - this.leanV * 11 * h; this.lean += this.leanV * h; this.bendV += -this.bend * 90 * h - this.bendV * 9 * h; this.bend += this.bendV * h; } this.lean = clamp(this.lean, -.4, .5); this.bend = clamp(this.bend, -.35, .35); this.swayK = (this.swayK || 0) + (o.sway - (this.swayK || 0)) * k(3);
    this.hold = [this.x, this.z]; this.y += (this.hgt(this.x, this.z) - this.y) * k(14); this.hit = Math.max(0, this.hit - (g.raw || dt) * 9); this.top = 5.75; this.bar = 0; this.light(dt, g); this.pose(dt); this.hang(dt); this.bossBar(g, dt);
  }
  light(dt, g) {
    const u = this.u; u.uHit.value = this.hit * .6; u.uHot.value = this.hot * (.94 + .06 * Math.sin(this.t * 13)); u.uEye.value = this.eyeK; u.uLit.value = this.pane; u.uBrk.value = this.brk; u.uSk.value.set(this.open, this.lag, Math.min(1.6, this.tremble), 0); this.glow = Math.min(.85, this.hot * .5) + this.lit * .1; this.lampAt.copy(this.verse === 3 ? this.headAt : this.eye);
    const lamp = this.verse === 3 && this.free > .02, s = this.src(), yaw = lamp ? this.lampYaw ?? 0 : this.beamYaw, half = lamp ? LADY.lamp.half : LADY.regard.half; this.f.uA.value.set(s[0], s[2], yaw, half); const B = this.f.uB.value; B.set(this.lit, this.warn, lamp ? -9 : LADY.regard.near, this.sunK); { const m = this.mk; this.f.uQ.value.set(this.x, this.z, m ? m[0] : 0, m ? m[1] : 0); this.f.uK.value.set(m ? m[2] : 0, m ? m[3] : 0, m ? 1 : 0, 0); const D = this.f.uDk, on = !this.dead && this.state !== 'sleep' ? 1 : 0; D.value += (on - D.value) * Math.min(1, dt * 1.3); } this.f.uC.value.z = this.sunT; for (let i = 0; i < 3; i++) { const p = this.standing()[i]; this.f.uP.value[i].set(p?.x || 0, p?.z || 0, p?.r || 0, p ? clamp((p.up - .25) / .5) : 0); }
    const y = this.y0; y.uE.value.set(...s); y.uI.value = this.lit * 1.5 + this.warn * .12; y.uG.value = .08 + this.hot * .16 + this.lit * .42; y.uS.value = 1.0 + this.hot * .4 + this.lit * 1.7; const a = this.rays.geometry.attributes.aR; if (this.lit > .01 || this.warn > .01) { for (let i = 0; i < this.nR; i++) { const [j, q, w] = this.jit[i], an = ((i + .5 + (j - .5) * .7) / this.nR * 2 - 1) * half * .97 + Math.sin(this.t * .7 + j * 9) * .02, S = Math.sin(yaw + an), C = Math.cos(yaw + an); let L = 5.5 + q * 11, stop = 1; for (const p of this.pillars) { if (p.up < .5 || p.go) continue; const X = p.x - s[0], Z = p.z - s[2], al = X * S + Z * C, pr = Math.abs(X * C - Z * S); if (al > 0 && pr < p.r && al - .5 < L) { stop = Math.min(stop, (al - .5) / L); } } const ex = s[0] + S * L * stop, ez = s[2] + C * L * stop, ey = s[1] + (this.y + .05 - s[1]) * stop; for (let c = 0; c < 4; c++) a.setXYZW(i * 4 + c, ex, ey, ez, (.5 + w * .7) * (half / 1.2 * .6 + .4)); } a.needsUpdate = true; } void dt; void g;
  }

  /* ---- bones ---- */
  pose(dt) {
    void dt; const N = this.N, q = this.q, t = this.t, sw = this.swayK || 0, br = Math.sin(t * 1.5) * .012 * sw, yaw = this.face + this.spin; this.root.matrix.compose(this.v.set(this.x, this.y - (this.sink || 0), this.z), q.setFromAxisAngle(UP, yaw), this.w.set(1, 1, 1)); this.root.matrixWorldNeedsUpdate = true;
    N[BODY].rotation.set(this.lean * .55 + br, 0, -this.bend * .6 + Math.sin(t * 1.1) * .008 * sw); N[CHEST].rotation.set(this.lean * .8 + Math.sin(t * 1.5 + .6) * .018 * sw, this.lag * -.10, -this.bend * .8 + Math.sin(t * .9) * .015 * sw);
    // while they hold the head, both arms turn about one line through the shoulders, and the head goes with them
    const a = -this.raise * .98 + Math.sin(t * 1.5) * .02 * sw, F = this.free, c = this.claw * F; q.setFromAxisAngle(AX, a * (1 - F)); const wave = Math.sin(t * 1.9) * .06, arm = (i, s) => { const Q = this.q2.setFromEuler(new THREE.Euler(.35 * F - .75 * c + wave * F, s * (-.25 * F), s * (.38 * F + .62 * c), 'XYZ')); N[i].quaternion.copy(q).multiply(Q); N[i + 1].quaternion.setFromEuler(new THREE.Euler(-.10 * F - .55 * c + wave * F, s * -.2 * F, s * (-.12 * F - .35 * c), 'XYZ')); }; arm(ARML, -1); arm(ARMR, 1);
    const p = this.rest[ARML], r = this.rest[HEAD]; this.v.set(0, r.y - p.y, r.z - p.z).applyQuaternion(q); N[HEAD].position.set(r.x, p.y + this.v.y, p.z + this.v.z); N[HEAD].quaternion.copy(q).multiply(this.q2.setFromAxisAngle(AX, .92 * Math.min(1, this.raise) * (1 - F))); N[HALO].quaternion.setFromEuler(new THREE.Euler(-.42 - this.lean * 1.3, Math.PI / 4 - yaw, Math.sin(t * .4) * .10 + this.lag * .3, 'YXZ')); N[HALO].position.copy(this.rest[HALO]); N[HALO].position.y += Math.sin(t * 1.2) * .03; this.root.updateMatrixWorld(true);
    // let go, it hangs over the middle of the window
    const H = N[HEAD].matrixWorld; if (F > 0) { this.v.setFromMatrixPosition(H); if (this.dead) { this.v.copy(this.headAt); this.q.setFromEuler(new THREE.Euler(this.drop * 1.5, this.lampYaw ?? this.face, this.drop * .5)); } else { this.w.set(this.A[0], this.y + LADY.lamp.h + Math.sin(t * 1.1) * .14, this.A[1]); this.v.lerp(this.w, F); this.q.setFromRotationMatrix(this.M.extractRotation(H)); this.q2.setFromEuler(new THREE.Euler(.62, this.lampYaw ?? this.face, 0, 'YXZ')); this.q.slerp(this.q2, F); } H.compose(this.v, this.q, this.w.set(1, 1, 1).multiplyScalar(this.dead ? 1 : 1 + .25 * F)); N[HEAD].matrixAutoUpdate = false; N[HEAD].matrix.copy(N[CHEST].matrixWorld).invert().multiply(H); } else N[HEAD].matrixAutoUpdate = true;
    this.headAt.setFromMatrixPosition(H); this.eye.set(.13, .32, .42).applyMatrix4(H); this.skel.update();
  }
  /* ---- the cape: a real cloth, seven by twelve ---- */
  buildCape() {
    const W = this.cw = 13, H = this.ch = 13, g = new THREE.PlaneGeometry(1, 1, W - 1, H - 1), P = g.attributes.uv; for (let i = 0; i < P.count; i++) P.setY(i, 1 - P.getY(i)); const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: CLOTHV, fragmentShader: CLOTHF, uniforms: { ...U, uHit: { value: 0 }, uGone: { value: 0 }, uId: { value: .53 }, uMet: { value: .08 }, tC: { value: D.c }, tN: { value: D.nm } } });
    this.cape = new THREE.Mesh(g, m); this.cape.frustumCulled = false; this.cape.layers.enable(1); this.scene.add(this.cape); this.cp = Array.from({ length: W * H }, () => [0, 0, 0, 0, 0, 0]); this.fresh = true;
  }
  pin(i) { const u = i / (this.cw - 1) * 2 - 1, b = 1 - u * u; return this.v.set(.02 + u * .92, .98 + .10 * b, -.10 - .26 * b).applyMatrix4(this.N[CHEST].matrixWorld); }
  hang(dt = 0) {
    const W = this.cw, H = this.ch, C = this.cp; if (!this.cape) return; const lx = .30, ly = .33, i0 = this.fresh || Math.hypot(C[0][0] - this.x, C[0][2] - this.z) > 6; if (i0) { this.fresh = false; for (let i = 0; i < W; i++) { this.pin(i); for (let j = 0; j < H; j++) { const q = C[j * W + i], s = Math.sin(this.face), c = Math.cos(this.face); q[0] = q[3] = this.v.x - s * j * .12; q[1] = q[4] = this.v.y - j * ly * .9; q[2] = q[5] = this.v.z - c * j * .12; } } }
    const n = Math.min(4, Math.ceil(dt / .016)), h = n ? dt / n : 0; for (let k = 0; k < n; k++) { const t = this.t + k * h, gust = .7 + .6 * Math.sin(t * .8) + .35 * Math.sin(t * 2.3); for (let j = 1; j < H; j++) for (let i = 0; i < W; i++) { const q = C[j * W + i], f = .982; const vx = (q[0] - q[3]) * f, vy = (q[1] - q[4]) * f, vz = (q[2] - q[5]) * f; q[3] = q[0]; q[4] = q[1]; q[5] = q[2]; const wv = Math.sin(t * 3.1 + i * .7 + j * .5) * 1.8; const far = .35 + .65 * j / H; q[0] += vx + (-3.0 * gust + wv * .5) * far * h * h; q[1] += vy + (-7.6 + wv * .9) * h * h; q[2] += vz + (1.7 * gust - wv * .5) * far * h * h; }
      for (let i = 0; i < W; i++) { this.pin(i); const q = C[i]; q[0] = q[3] = this.v.x; q[1] = q[4] = this.v.y; q[2] = q[5] = this.v.z; } const tie = (a, b, L, m) => { const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], l = Math.hypot(x, y, z) || 1e-4, e = (l - L) / l; a[0] += x * e * m; a[1] += y * e * m; a[2] += z * e * m; const w = 1 - m; b[0] -= x * e * w; b[1] -= y * e * w; b[2] -= z * e * w; };
      for (let it = 0; it < 6; it++) { for (let j = 1; j < H; j++) for (let i = 0; i < W; i++) { const q = C[j * W + i]; tie(C[(j - 1) * W + i], q, ly, j === 1 ? 0 : .5); if (i) tie(C[j * W + i - 1], q, lx * (.55 + j * .06), .5); } for (let j = 1; j < H; j++) for (let i = 0; i < W; i++) { const q = C[j * W + i], x = q[0] - this.x, z = q[2] - this.z, y = q[1] - this.y, r = (y > 3.8 ? .45 : .62 + (3.8 - Math.max(0, y)) * .37) * (1 + Math.max(0, this.open) * .4), l = Math.hypot(x, z) || .01; if (l < r) { q[0] += x / l * (r - l); q[2] += z / l * (r - l); } if (y < .06) q[1] = this.y + .06; } } }
    const P = this.cape.geometry.attributes.position; for (let i = 0; i < C.length; i++) P.setXYZ(i, C[i][0], C[i][1], C[i][2]); P.needsUpdate = true; this.cape.geometry.computeVertexNormals(); this.cape.material.uniforms.uHit.value = this.hit * .5; this.cape.material.uniforms.uGone.value = this.u.uGone.value;
  }

  /* ---- the end of her ---- */
  // called every frame while she is dead: the head falls and rolls out, the glass comes down, the window lights
  drift(g, dt) {
    this.st += dt; this.t += dt; const s = this.st, H = this.headV; this.hit = Math.max(0, this.hit - dt * 8); this.headV.y -= 12 * dt; this.headAt0.addScaledVector(H, dt); const f = this.y + .72; if (this.headAt0.y < f) { this.headAt0.y = f; if (H.y < -2.5) { this.snd(g, 'crack', { g: 1, r: .7 }); g.jolt(0, 1, 5); } H.y *= -.3; H.x *= Math.exp(-dt * 3); H.z *= Math.exp(-dt * 3); } this.headAt.copy(this.headAt0); this.drop = Math.min(1, this.drop + dt * 1.6);
    this.sink = .9 * ease((s - .5) / 1.6); this.lean += (.32 * ease((s - .2) / 1.2) - this.lean) * Math.min(1, dt * 5); this.claw *= Math.exp(-dt * 3); this.eyeK *= Math.exp(-dt * 7); this.lit *= Math.exp(-dt * 7); this.warn *= Math.exp(-dt * 7); this.hot += ((s < 3 ? .12 : 0) - this.hot) * Math.min(1, dt * 3); this.pane += ((s < 1.8 ? 1.7 : .3) - this.pane) * Math.min(1, dt * 2.2); this.brk += (.75 * ease((s - 1.4) / 1.4) - this.brk) * Math.min(1, dt * 6); this.open *= Math.exp(-dt * 4); this.tremble = Math.max(0, 1.4 - s * .4);
    if (s > 1.7 && !this.fell2) { this.fell2 = 1; this.snd(g, 'shat', { g: 1.4, far: 24 }); this.chip(40, 0, 0, 1.6, 5); g.jolt(0, 1, 12); g.knell(this); } if (s > 1.7 && s < 3 && R() < dt * 26) this.chip(1, 0, 0, 1.4, 3);
    this.sunT = clamp((s - 1.9) / 1.6); this.sunK = ease((s - 1.9) / .6) * (1 - ease((s - 7.5) / 4)); this.gone = clamp((s - 3.2) / 2.2); this.u.uGone.value = this.gone; this.sunT = Math.max(this.sunT, .001); this.missiles(dt, g); this.stones(dt, g); this.light(dt, g); this.pose(dt); this.hang(dt); this.bossBar(g, dt); if (s > 2.4 && !this.told2) { this.told2 = 1; g.ui.caption({ n: 'The window remembers the sun', d: this.alone ? 'Press R to face her again.' : 'And then it lets it go.' }, 6); }
    // the body is gone long before the light is. Stay until that has faded too
    if (this.gone >= 1) { for (const m of [this.body, this.cape, ...this.veil.on]) m.visible = false; this.glow = 0; this.rays.visible = false; if (s < 11.6) this.gone = .999; else { this.sunK = 0; this.f.uB.value.w = 0; this.floor.visible = this.panes.visible = false; this.fell2 = this.told2 = 0; this.gone = 1; this.bossBar(null); } }
  }

  /* ---- her health, across the top ---- */
  bossBar(g, dt = 0) {
    let e = this.el; const on = !!g && this.on && this.state !== 'sleep' && !(g.fallen > 1.5) && !(this.dead && this.st > 2.2); if (!on) { if (e) e.classList.remove('on'); return; }
    if (!e) { const st = document.createElement('style'); st.textContent = '#boss{position:fixed;left:50%;top:calc(clamp(14px,2.4vw,34px) + 62px);width:min(520px,62vw);transform:translate(-50%,-8px);opacity:0;transition:opacity .5s,transform .5s;pointer-events:none;text-align:center}#boss.on{opacity:1;transform:translate(-50%,0)}#boss h2{font:600 26px/1 Gotisch,serif;margin:0 0 6px;color:#ecd8a8;text-shadow:0 1px 3px #000,0 0 14px #000}#boss div{position:relative;height:13px;background:#0c0908;border:1px solid #c08d42;overflow:hidden}#boss i,#boss u{position:absolute;inset:0;transform-origin:0 50%}#boss i{background:linear-gradient(#d8a24a,#a3432a 55%,#6b1a14)}#boss u{background:#f3e2b4;transition:transform .5s .2s ease-out}#boss b{position:absolute;top:0;bottom:0;width:2px;background:#0c0908;box-shadow:0 0 0 .5px #c08d42}#boss s{position:absolute;top:0;height:100%;background:repeating-linear-gradient(110deg,#f6f2ff 0 5px,#bcb0ea 5px 8px)}body:not(.play) #boss,body.glass #boss{opacity:0}@media(max-width:900px){#boss{top:auto;bottom:calc(clamp(18px,3vh,34px) + 142px);width:min(420px,80vw)}#boss h2{font-size:21px}}body.touch #boss{top:14px;bottom:auto;width:44vw}@media(prefers-reduced-motion:reduce){#boss,#boss u{transition:none}}'; document.head.append(st); e = this.el = document.createElement('div'); e.id = 'boss'; e.innerHTML = '<h2></h2><div role="meter" aria-valuemin="0" aria-valuemax="100"><u></u><i></i><s></s><b style="left:33.33%"></b><b style="left:66.66%"></b></div>'; e.firstChild.textContent = this.name; e.lastChild.setAttribute('aria-label', this.name); document.body.append(e); }
    e.classList.add('on'); const k = clamp(this.hp / this.max), q = Math.min(k, (this.doom || 0) / this.max), key = k.toFixed(3) + q.toFixed(3); void dt; if (key === this.ek) return; this.ek = key; const [u, i, s] = e.lastChild.children; u.style.transform = i.style.transform = `scaleX(${k})`; s.style.left = (k - q) * 100 + '%'; s.style.width = q * 100 + '%'; e.lastChild.setAttribute('aria-valuenow', Math.round(k * 100));
  }
}

/* ---- her place in the world ---- */
// loading starts with the page. If it fails, the choir is simply empty
export const ladyReady = loadLady().catch(e => console.warn('no Lady', e));
// ?fight=lady: her alone, and you at the rim of the window. R starts over, nothing is saved
export async function ladyIn(scene, game, FULL, hgt, s0) {
  const T = window.__test, only = T?.fight || window.__fight || new URLSearchParams(location.search).get('fight'); if ((only && only !== 'lady') || (T?.foes && !only)) return; await ladyReady; if (!D) return; const b = new Lady(scene, ...LADY.home, hgt); b.veil.uF.value = FULL; voice(game.snd);
  if (only) { for (const f of game.foes) { f.show(false); } game.foes.length = 0; const x = LADY.at[0] + 2.5, z = LADY.at[1] + 9.5; s0.splice(0, 3, x, hgt(x, z), z); game.pos.set(...s0); game.start = s0; game.face = Math.PI; game.told.all = 1; game.gain = () => {}; b.alone = true; Object.defineProperty(game, 'onPoints', { get: () => undefined, set() {} }); addEventListener('keydown', e => { if (e.code === 'KeyR' && !e.repeat && !game.paused) game.rise(); }); const go = document.getElementById('go'); new MutationObserver(() => { if (go.textContent === 'Enter the town') go.textContent = 'Face the Lady'; }).observe(go, { childList: true }); }
  game.foes.push(b); return b;
}
