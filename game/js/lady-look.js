// lady-look.js: how Our Lady of the Fallen Window looks, and what her light does to the place: her glass, her reflection in the rain, the light and the
// warnings on the floor, the pillars and how they break, and everything small that flies. The rules of the fight are in lady.js
import * as THREE from 'three';
import { U } from './style.js';
import { FRAG, depthOf, veil } from './hero.js';

export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = x => { x = clamp(x); return x * x * (3 - 2 * x); }, R = Math.random, TAU = Math.PI * 2;
export const PANES = [0x2f5fe0, 0xc01f2c, 0x1c7a4c, 0x2f5fe0, 0xc01f2c, 0xc98a34], GOLD = [0xffd27a, 0xffa53c, 0xfff0c0], STONE = [0x4c4840, 0x6b655a, 0x35322d, 0x8a8272], WET = [0x9fb3aa, 0x7f918a];
const VOICE = { ladycrack: 4, ladyshat: 3, ladyturn: 2, ladyrush: 2, ladywind: 2, ladyopen: 1, ladyblaze: 1, ladytear: 3, ladygrind: 2, ladystone: 2, ladydrag: 3, ladyfall: 1, ladyshed: 2, ladyout: 1, ladystep: 4, ladyglint: 2, ladyglance: 2, ladytick: 4, ladychunk: 4, ladywaltz: 1, ladyleak: 1, ladypour: 1 };

export let D = null;
export async function loadLady(base = 'lady/') {
  if (D) return; const grab = async f => { const r = await fetch(base + f); if (!r.ok) throw Error(f); return r; };
  const pic = async f => { const t = new THREE.Texture(await createImageBitmap(await (await grab(f)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); t.flipY = false; t.premultiplyAlpha = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
  const [J, bin, c, nm, PJ, pb] = await Promise.all([grab('lady.json').then(r => r.json()), grab('lady.bin').then(r => r.arrayBuffer()), pic('c.webp'), pic('n.webp'), grab('pillar.json').then(r => r.json()), grab('pillar.bin').then(r => r.arrayBuffer())]), T = { '<f4': Float32Array, '<u2': Uint16Array, '|u1': Uint8Array, '|i1': Int8Array };
  const geo = (parts, b) => { const g = new THREE.BufferGeometry(); for (const [k, v] of Object.entries(parts)) { if (k === 'at') continue; const [o, n, z, t] = v, a = new THREE.BufferAttribute(new T[t](b, o, n), z, t === '|i1' || k === 'aS'); k === 'index' ? g.setIndex(a) : g.setAttribute(k, a); } return g; };
  const stones = PJ.parts.map(p => { const g = geo(p, pb), P = g.attributes.position, q = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { q[i * 3] = P.getX(i) + p.at[0]; q[i * 3 + 1] = P.getY(i) + p.at[1]; q[i * 3 + 2] = P.getZ(i) + p.at[2]; } g.setAttribute('aQ', new THREE.BufferAttribute(q, 3)); return { g, at: p.at }; });
  D = { g: geo(J.parts, bin), c, nm, bones: J.bones, stones, seeds: PJ.seeds.map(q => V3(...q)), ph: PJ.h };
}
// her sounds live beside her, not in snd/list.json, which every branch rewrites
export async function voice(snd) {
  const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!O) return; await snd.ready; if (!snd.list) return; const dec = new O(1, 1, 44100);
  await Promise.all(Object.entries(VOICE).flatMap(([n, c]) => Array.from({ length: c }, async (_, i) => { try { snd.buf[n + i] = await dec.decodeAudioData(await (await fetch(`lady/snd/${n}${i}.wav`)).arrayBuffer()); } catch { /* that one stays silent */ } }))); Object.assign(snd.list, VOICE);
}

/* ---- her body ---- */
// she wears the hero's brushwork with a few lines swapped. If a line it looks for has changed in hero.js, say so loudly: a silent miss once left her invisible
const swap = (s, ...L) => { for (const [a, b] of L) { if (!(a instanceof RegExp ? a.test(s) : s.includes(a))) console.error('lady-look.js: hero.js no longer has', String(a)); s = s.replace(a, () => b); } return s; };
const NOISE = `float bh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float bv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+1.),f.x),f.y);}
  // panes: x which one, y how far from the lead, z a second number of its own. They close on themselves after twenty
  vec3 vor(vec2 c){vec2 i=floor(c),f=fract(c);float a=9.,b=9.;vec2 w=vec2(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),k=i+g;k.x=mod(k.x,20.);vec2 r=g+vec2(bh(k+.5),bh(k+7.3))*.8+.1-f;float d=dot(r,r);if(d<a){b=a;a=d;w=k;}else if(d<b)b=d;}return vec3(bh(w+3.),sqrt(b)-sqrt(a),bh(w+11.));}`;
// the skirt is a bell of glass: it opens when she turns, lags behind, swings when she stops, and its panes knock against each other. uSk: open, lag, tremble, lift
const VERT = `
#include <skinning_pars_vertex>
in vec2 aCl;uniform float uT;uniform vec4 uSk;uniform vec3 uSw;uniform float uTe;out vec3 vW,vN,vV,vO;out vec2 vU;out float vG,vHd,vHl;
#ifdef MIRROR
uniform float uY;out float vH;
#endif
void main(){
  vec3 p=position,n=normal;float l=aCl.x;vec2 c=vec2(.10,-.02),q=p.xz-c;float az=atan(q.x,q.y),pn=floor(az*2.55)*1.7;
  float k=1.+l*(uSk.x*.62+uSk.z*.035*sin(uT*31.+pn*3.)+.012*sin(uT*1.3+pn)),a=-uSk.y*l*.55;q=mat2(cos(a),-sin(a),sin(a),cos(a))*q*k;n.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*n.xz;p.xz=q+c+uSw.xy*l*l*(1.+.10*sin(uT*7.+pn));{float kx=position.x-.30;p.z+=uSw.z*exp(-kx*kx*7.)*smoothstep(.1,.8,position.z)*max(0.,2.78-position.y)*step(.001,l);}p.y+=l*l*uSk.x*.85+l*uSk.w+l*l*dot(uSw.xy,uSw.xy)*.22;
  mat4 m=getBoneMatrix(skinIndex.x)*skinWeight.x+getBoneMatrix(skinIndex.y)*skinWeight.y+getBoneMatrix(skinIndex.z)*skinWeight.z+getBoneMatrix(skinIndex.w)*skinWeight.w;
  vec4 w=vec4((m*vec4(p,1.)).xyz,1.);vO=position;vHd=step(.75,aCl.y);vG=0.;if(aCl.y>.25&&aCl.y<.75&&uTe<.8)w.xyz=vec3(0.,-99.,0.);vHl=skinIndex.x>7.5&&skinIndex.x<8.5?skinWeight.x:0.;
  #ifdef MIRROR
  vH=w.y-uY;w.y=2.*uY-w.y;w.xz+=vec2(sin(w.y*9.+uT*5.),cos(w.y*7.-uT*4.))*.018*min(vH,1.6);
  #endif
  vW=w.xyz;vN=mat3(m)*n;vU=uv;vec4 v=viewMatrix*w;vV=v.xyz;gl_Position=projectionMatrix*v;
}`;
const GONE = `float gone=0.,gk=vHd>.5?uGnh:uGone;if(gk>0.){float q=bv(vO.xy*4.+vO.z*3.)*.6+bv(vO.yz*15.+vO.x*7.)*.4,e=q-gk*1.1;if(e<0.)discard;gone=smoothstep(.08,0.,e);}`, SKIRT = `vec3 pn=vor(vec2(atan(vO.x-.27,vO.z+.05)*3.18310,vO.y*1.75));if(pn.x<uBrk&&gls>.35)discard;`;
// what burns: panes lit from inside (uLit), the head (uHot), its eyes (uEye) and what runs out of them, the empty collar (uNk). uBrk: how much glass is gone, uCrk: how much is cracked
const FR = swap(FRAG, [/,uMet;/, ';'], ['void main(){', `
  in vec3 vO;in float vHd,vHl;uniform float uGone,uGnh,uLit,uHot,uEye,uBrk,uCrk,uNk,uTe,uY;float uMet;
  ${NOISE}
  float lid(vec2 e){vec2 q=(vO.xy-e)/vec2(.098,.012+.042*uEye);return smoothstep(1.15,.55,dot(q,q))*smoothstep(1.2,1.32,vO.z);}
  float tear(float x0,float x1,float s){float y=clamp((3.39-vO.y)/.42,0.,1.),x=mix(x0,x1,y)+.012*sin(vO.y*31.+s);return smoothstep(.019,.006,abs(vO.x-x))*step(vO.y,3.42)*smoothstep(2.86,2.98,vO.y)*smoothstep(.95,1.1,vO.z)*(.55+.45*smoothstep(.35,.6,fract(vO.y*1.4+uT*.55+s)));}
  void main(){if(vW.y<uY-.05)discard;${GONE}`],
  ['float ro=nt.b;', `float ro=nt.b,gls=t.a*(1.-vHd);uMet=.95-.5*gls-.5*vHd;${SKIRT}`],
  // the light of the face falls on her own breast and hands
  ['vec3 amb=uAmb', `{vec3 hl=vec3(.55,3.35,1.25)-vO;float hd=dot(hl,hl);wc+=vec3(1.,.50,.17)*uTe*min(uHot,1.5)*(1.-vHd)*exp(-hd*.75)*.85*(.35+.65*smoothstep(-.4,.5,normalize(hl).z));}vec3 amb=uAmb`],
  ['oC=vec4(col,1.);', `{float br=.72+.28*bv(vO.xy*2.3+vec2(uT*.7,uT*.4));vec3 gc=t.rgb*(.35+1.3*t.rgb);col+=gc*gls*uLit*br*(gl_FrontFacing?1.:.5);
    float cr=smoothstep(.075,.012,pn.y+(bv(vO.xy*21.)-.5)*.05)*step(pn.z,uCrk)*gls;col=mix(col,vec3(1.75,1.05,.36)*(.55+.45*sin(uT*5.+pn.x*40.))+vec3(.12,.08,.04),cr*.85);
    float low=smoothstep(3.75,2.85,vO.y);float fc=max(dot(N,V),0.),cv=dot(t.rgb,vec3(.33));fc=.06+.94*fc*fc;col=mix(col,mix(col*vec3(.70,.68,.66)*smoothstep(-.05,.42,cv),min(col*.62,vec3(.62,.50,.33)),smoothstep(.45,1.3,uHot)),vHd);col+=vHd*t.rgb*mix(vec3(1.,.38,.08),vec3(1.,.66,.27),low)*min(uHot,1.5)*(.10+.62*low)*(.45+1.1*cv)*br*fc;
    float ey=lid(vec2(.509,3.457))+lid(vec2(.894,3.47)),te=tear(.489,.536,0.)+tear(.949,1.004,.4);col=mix(col,vec3(3.6,2.5,1.05),vHd*clamp(ey*uEye*1.4,0.,1.));col=mix(col,vec3(1.9,1.15,.34),vHd*clamp(te,0.,1.)*(.35+.65*min(uHot,1.)));
    float ht=smoothstep(.2,.42,t.r-max(t.g,t.b))*smoothstep(.30,.10,length(vec2(vO.x-.30,(vO.y-4.62)*1.1)))*step(0.,vO.z)*(1.-vHd);col+=vec3(1.1,.06,.05)*ht*(.55+.45*pow(.5+.5*sin(uT*2.6),6.));
    float nk=exp(-dot((vO-vec3(.25,5.0,-.05))*vec3(3.6,3.,3.6),(vO-vec3(.25,5.0,-.05))*vec3(3.6,3.,3.6)))*(1.-vHd);col+=vec3(1.5,.74,.22)*nk*uNk*(.7+.3*sin(uT*9.+vO.y*20.));col+=vHl*vec3(1.25,.74,.24)*(1.-uTe)*.85+vHl*vec3(1.,.55,.16)*max(0.,uHot-.6)*.35;}
  col=mix(col,vec3(1.6,.95,.35),gone);oC=vec4(col,1.);`]);
// her likeness on the wet stone: upside down, dark, broken by the rain, and only where the floor still holds water
const MIRF = `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec3 vW,vN,vV,vO;in vec2 vU;in float vG,vHd,vHl,vH;uniform sampler2D tC;uniform float uT,uY,uGone,uGnh,uLit,uHot,uEye,uBrk;uniform vec3 uC;${NOISE}
  void main(){${GONE}vec4 t=texture(tC,vU);float gls=t.a*(1.-vHd);${SKIRT}vec3 V=normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]));vec2 f=(vW+V*((uY-vW.y)/V.y)).xz;
  float wet=smoothstep(.30,.62,bv(f*.62+3.)*.65+bv(f*2.3)*.35),drop=0.;{vec2 q=f*1.7,i=floor(q);float h=bh(i),k=fract(uT*(.7+h*.6)+h*7.);vec2 c=vec2(bh(i+3.),bh(i+8.))*.5+.25;drop=smoothstep(.05,0.,abs(length(fract(q)-c)-k*.3))*(1.-k);}
  float k=(.35+.65*wet)*smoothstep(5.8,.4,vH)*smoothstep(12.2,11.2,length(f-uC.xy))*(1.-.5*drop);if(k<.01)discard;
  vec3 c=t.rgb*(.16+gls*(.25+uLit*1.1)*(.4+1.2*t.rgb))+vHd*t.rgb*vec3(1.,.62,.24)*min(uHot,1.6)*.6+vHd*vec3(1.,.6,.2)*uEye*.35+vec3(1.,.6,.25)*gone;oC=vec4(c*k*.62,1.-k*.62);oG=vec4(0.,0.,0.,1.);}`;

/* ---- the floor ---- */
// her light, the shadows cut out of it, the colours her skirt throws, where things will land and what they leave. It adds light and also multiplies what is
// already painted there, so the window's own glass answers. uA: light x z, yaw, half width. uB: strength, warning, near circle, window. uW: rings that run out
const mk = `vec3 pal(float h){return h<.30?vec3(.10,.26,.98):h<.58?vec3(.92,.07,.10):h<.76?vec3(.05,.55,.26):h<.90?vec3(1.,.58,.14):vec3(.70,.74,.66);}
  float ln(float d,float w){return smoothstep(w+.028,w*.35,abs(d));}
  // a rose window lying on the ground, R metres across its half. x: lead, y: which pane, z: how far out
  vec3 rose(vec2 q,float R){float r=length(q)/R,a=atan(q.y,q.x),s=.523599,k=floor(a/s),f=(fract(a/s)-.5)*s;vec2 p=vec2(cos(f),sin(f))*r;float l=ln((r-.985)*R,.055),c=length(p-vec2(.795,0.)),u=(p.x-.18)/.42,w=.125*sin(clamp(u,0.,1.)*3.1416)*(1.-.25*u);
    l=max(l,ln((c-.158)*R,.026));l=max(l,ln((c-.055)*R,.02));l=max(l,ln((r-.62)*R,.032));l=max(l,ln((r-.17)*R,.03));l=max(l,ln((abs(p.y)-w)*R,.024)*step(0.,u)*step(u,1.));l=max(l,ln((abs(f)-s*.5)*r*R,.018)*step(.62,r)*step(r,.98));
    float id=r<.17?0.:r<.62?(abs(p.y)<w?1.+k:21.+k+step(0.,f)*13.):c<.055?90.:c<.158?41.+k:61.+k+step(0.,f)*13.;return vec3(l,bh(vec2(id*.37,3.)),r);}
  // a lancet lying on the ground: al along it, ac across, L long, W half as wide
  vec3 lancet(float al,float ac,float L,float W){float h=W*2.1,t=clamp((al-(L-h))/h,0.,1.),w=W*sqrt(max(0.,1.-t*t)),in1=step(.5,al)*step(al,L)*step(abs(ac),w);float l=ln((abs(ac)-w)*(1.-.45*t),.055)*step(.5,al)*step(al,L+.03);
    vec2 g=vec2(al*1.05+ac*1.25,al*1.05-ac*1.25);vec2 e=abs(fract(g)-.5);l=max(l,in1*max(smoothstep(.455,.49,e.x),smoothstep(.455,.49,e.y))*.55);l=max(l,in1*ln(fract(al/2.2)*2.2-1.1,.03)*.8);return vec3(l,bh(floor(g)+5.),in1);}`;
export const FLOOR = c => `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec3 v;uniform vec4 uA,uB,uP[3],uD[14],uQ,uK,uH,uG,uW[4];uniform vec3 uC;uniform int uN;uniform float uDk,uT,uFan;${NOISE}${mk}
  void main(){vec2 P=v.xz;float n=bv(P*7.)-.5;vec3 add=vec3(0.);float mul=1.;
    // the colours of the skirt, on the wet stone under it, and her weight
    if(uG.w>.004){vec2 q=P-uG.xy;float r=length(q);if(r<5.2){float a=atan(q.x,q.y)-uG.z;vec3 c=vor(vec2(a*3.18310,(r-1.)*1.05+.4));float s=smoothstep(5.,1.9,r)*smoothstep(.9,1.9,r),w=.45+.55*smoothstep(.35,.7,bv(P*2.1));add+=pal(c.x)*s*uG.w*smoothstep(.03,.20,c.y)*w*(.75+.25*sin(uT*2.+c.z*30.));mul*=1.-.62*smoothstep(2.5,1.0,r+n*.2)*min(1.,uG.w*9.+.35);}}
    // the beam
    if(uB.x+uB.y>.004){vec2 L=P-uA.xy;float d=length(L);vec2 D=L/max(d,1e-3);float an=atan(L.x,L.y)-uA.z;an=atan(sin(an),cos(an));float cone=smoothstep(uA.w+.05,uA.w-.07,abs(an)+n*.03),rim=smoothstep(uB.z+.35,uB.z-.35,length(P-uQ.xy));
      float sh=1.,ed=0.;for(int i=0;i<3;i++){if(uP[i].w<=.02)continue;vec2 q=uP[i].xy-uA.xy;float al=dot(q,D),pr=abs(q.x*D.y-q.y*D.x),b=step(0.,al)*smoothstep(al-.5,al+.3,d),w=.05+.012*(d-al);sh=min(sh,1.-b*smoothstep(uP[i].z+w,uP[i].z-w,pr)*uP[i].w);ed=max(ed,b*uP[i].w*smoothstep(.09,.02,abs(pr-uP[i].z)*d/max(al,.5)+n*.05));}
      float hs=1.;if(uH.w>.01){vec2 q=uH.xy-uA.xy;float al=dot(q,D),pr=abs(q.x*D.y-q.y*D.x),w=.04+.02*max(0.,d-al);hs=1.-step(0.,al)*smoothstep(al-.1,al+.2,d)*smoothstep(uH.z+w,uH.z-w,pr)*uH.w*smoothstep(7.5,1.5,d-al)*.85;}
      float fall=1./(1.+d*d*.0035),ray=.62+.5*bv(vec2(an*26.,uT*.35))+.35*bv(vec2(an*71.,3.-uT*.6)),wet=smoothstep(.45,.85,bv(vec2(an*60.,d*1.1)))*.8+smoothstep(.5,.9,bv(P*vec2(3.1,3.7)))*.6,in0=max(cone,rim),lit=in0*sh*hs;
      float ha=smoothstep(uA.w-.30,uA.w,abs(an))*cone;vec3 tint=mix(vec3(1.,.56,.14),an>0.?vec3(1.,.30,.08):vec3(.72,.66,.34),ha*.6);
      add+=tint*lit*uB.x*fall*(.15+.21*ray+.30*wet*ray);mul+=lit*uB.x*fall*(.55*ray);mul*=mix(1.,.26,(1.-sh*hs)*in0*min(1.,uB.x+uB.y*.55));add+=vec3(.03,.045,.06)*(1.-sh)*in0*uB.x;
      add+=vec3(1.,.62,.22)*ed*cone*uB.x*.30*fall;
      float edge=smoothstep(.09,.02,abs(abs(an)-uA.w)*d+n*.05)*smoothstep(.10,.2,abs(fract(d*.7)-.5));
      add+=uB.y*(vec3(1.,.50,.14)*(edge*.65+cone*sh*.045*(1.+smoothstep(.34,.2,abs(fract(d*.9-uT*.9)-.5))))+vec3(.62,.78,.74)*ed*cone*.42*smoothstep(16.,9.,d));
      // the glance: which way it will sweep
      if(uFan!=0.){float fr=(an*sign(uFan)+uA.w)/(2.*uA.w),m=fract(uT*1.7),b=smoothstep(.10,0.,abs(fr-m))*cone*sh;add+=uB.y*vec3(1.,.55,.16)*b*.55*smoothstep(13.,9.,d);}}
    // where tears will land, and what they leave
    for(int i=0;i<uN;i++){vec4 t=uD[i];vec2 q=P-t.xy;float r=length(q),a=atan(q.y,q.x);if(t.w<1.5){float RR=${c.r.toFixed(2)};if(r>RR+.2)continue;float lo=RR*(.90+.10*abs(sin(a*3.+t.x))),g=ln(r-lo,.035),f=ln(r-lo*(1.-t.z),.045),sp=ln((abs(fract(a*.95493+t.x*.31830)-.5)-.5)*r*1.05,.02)*step(lo*(1.-t.z),r)*step(r,lo);add+=vec3(1.,.55,.16)*(g*(.35+.65*t.z)+f*.8*t.z+sp*.45+step(r,lo)*step(lo*(1.-t.z),r)*(.05+.14*t.z)*(.6+.4*bv(q*6.)));mul*=1.-.45*step(r,lo);}
      else{if(r>1.5)continue;float RR=(.86+.30*bv(vec2(a*1.3+t.x,t.y))+.10*n)*smoothstep(-.02,.10,t.z)*(1.-.55*smoothstep(.62,1.,t.z)),k=1.-smoothstep(.72,1.,t.z),b=smoothstep(RR,RR-.10,r),fl=bv(q*3.1+vec2(uT*.35,t.x))*.6+bv(q*7.-vec2(t.y,uT*.6))*.4,ve=smoothstep(.10,.02,abs(fl-.5));mul*=1.-.88*b*k;add+=(mix(vec3(.34,.10,.01),vec3(1.25,.66,.15),smoothstep(.36,.70,fl))*(.55+.45*smoothstep(RR,0.,r))+vec3(1.,.72,.3)*ve*.35)*b*k+vec3(1.1,.52,.12)*ln(r-RR+.06,.03)*k*.8+vec3(1.,.5,.12)*exp(-max(0.,r-RR)*5.)*(1.-b)*k*.22;}}
    // where a charge will go, or how far a turn will reach: a window opens in the floor and fills with fire. uQ: x z, way, how soon. uK: length or radius, half width, on, turned
    if(uK.z>.01){vec2 q=P-uQ.xy;float p=uQ.w;if(uK.y>0.){vec2 w=vec2(sin(uQ.z),cos(uQ.z));float al=dot(q,w),ac=q.x*w.y-q.y*w.x;if(al>-.2&&al<uK.x+.3&&abs(ac)<uK.y+.3){vec3 g=lancet(al,ac,uK.x,uK.y);float fr=smoothstep(uK.x*p+.06,uK.x*p-.10,al)*g.z,fl=.55+.45*bv(vec2(al*2.-uT*5.,ac*3.));mul*=1.-.62*g.z*uK.z;add+=uK.z*(vec3(1.,.42,.10)*g.x*(.50+.75*p)+mix(vec3(.62,.05,.03),vec3(1.,.36,.06),g.y)*fr*fl*(.16+.34*p)+vec3(1.,.72,.34)*ln(al-uK.x*p,.07)*g.z*.9+vec3(.30,.03,.02)*g.z*(.12+.10*g.y));}}
      else{float r=length(q);if(r<uK.x+.25){float c=cos(uK.w),s=sin(uK.w);vec3 g=rose(mat2(c,-s,s,c)*q,uK.x);float in1=step(g.z,1.),fr=in1*smoothstep(p+.02,p-.03,g.z),fl=.55+.45*bv(q*2.2+vec2(uT*2.,-uT));mul*=1.-.62*in1*uK.z;add+=uK.z*(vec3(1.,.42,.10)*g.x*(.50+.75*p)*step(g.z,1.03)+mix(vec3(.62,.05,.03),vec3(1.,.36,.06),g.y)*fr*fl*(.16+.34*p)+vec3(1.,.72,.34)*ln((g.z-p)*uK.x,.06)*in1*.8+vec3(.30,.03,.02)*in1*(.12+.10*g.y));}}}
    // rings that run out from a blow
    for(int i=0;i<4;i++){if(uW[i].w<=.01)continue;vec2 q=P-uW[i].xy;float r=length(q),d=r-uW[i].z,a=atan(q.y,q.x);if(abs(d)>1.6)continue;float b=bv(vec2(a*9.+uW[i].x,uW[i].z*.7)),f=pow(smoothstep(.34+.3*b,0.,abs(d)),2.);add+=mix(vec3(.42,.52,.50),vec3(1.,.66,.28),min(1.,uW[i].w*.6))*f*uW[i].w*(.30+.6*b);mul*=1.-.40*smoothstep(.8,.1,abs(d+.55))*min(1.,uW[i].w);}
    // while she stands, the light of the window is hers
    float wr=length(P-uC.xy);mul*=1.-uDk*.50*smoothstep(12.3,11.7,wr);
    // the last thing it does: the whole window remembers the sun
    if(uB.w>0.){float f=uC.z*15.,w=smoothstep(12.2,11.6,wr)*uB.w*smoothstep(0.,1.,f-wr);mul+=w*(.75+.55*bv(P*1.5+uT*.3)+.5*pow(.5+.5*sin(wr*1.6-uT*1.4),8.));add+=vec3(.050,.030,.006)*w+vec3(1.,.7,.3)*(smoothstep(.9,0.,abs(wr-f))*.75+smoothstep(3.5,0.,f-wr)*step(wr,f)*.22)*uB.w*step(wr,12.2)*step(uC.z,.999);}
    if(max(max(add.r,max(add.g,add.b)),abs(mul-1.))<.004)discard;oC=vec4(add,mul);oG=vec4(0.,0.,0.,1.);}`;
export const mrt = (fs, u, vs, o = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uT: U.uT, ...u }, vertexShader: vs, fragmentShader: fs, ...o });
const MULT = { blendDst: THREE.SrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }, EYE = 'vec3 cx=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),cy=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),cz=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);', OUT = 'precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;';

/* ---- what hangs in the air ---- */
// rays: ribbons from the eyes to the floor that always face you. The one quad at the end is the glare round the face
const RAYV = `in vec4 aR;uniform vec3 uE;uniform float uS;out vec2 v;out float k;void main(){${EYE}v=uv;k=aR.w;vec3 p;if(aR.w<0.)p=uE+(cx*position.x+cy*position.y)*uS+cz*.9;else{vec3 d=aR.xyz-uE,s=normalize(cross(d,cz));p=mix(uE,aR.xyz,uv.y)+s*(uv.x-.5)*mix(.06,.95*aR.w,uv.y);}gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const RAYF = `${OUT}in vec2 v;in float k;uniform float uI,uT,uG;void main(){vec3 c;if(k<0.){vec2 q=v*2.-1.;float r=length(q),a=atan(q.y,q.x);float s=exp(-r*r*7.)*.30+exp(-r*3.0)*.42*(.7+.3*sin(a*9.+uT*.8)*sin(a*5.-uT*.5));c=vec3(1.,.62,.22)*s*smoothstep(1.,.6,r)*uG;}else{float s=smoothstep(.5,.0,abs(v.x-.5));c=vec3(1.,.68,.27)*s*s*pow(1.-v.y,1.15)*(.18+.10*sin(uT*1.7+k*40.))*uI;}if(c.r<.003)discard;oC=vec4(c,0.);oG=vec4(0.);}`;
// rain and dust, which you only see where her light goes through them. The shadow of a pillar cuts them out, so you can see how high it reaches
const MOTEV = `in vec4 aM;uniform vec4 uA,uB,uP[3];uniform vec3 uC,uE;uniform float uT,uY;out vec2 v;out float k;void main(){${EYE}v=uv;float du=step(.70,aM.w);vec2 at=(aM.xz*2.-1.)*12.4+uC.xy;float y=du>.5?mod(aM.y*6.2+uT*(.12+.2*aM.x),6.2):6.2-mod(aM.y*6.2+uT*(9.+3.*aM.x),6.2);at+=du*vec2(sin(uT*.5+aM.y*40.),cos(uT*.4+aM.x*40.))*.5;
  vec2 L=at-uA.xy;float d=length(L);vec2 D=L/max(d,.01);float an=atan(L.x,L.y)-uA.z;an=atan(sin(an),cos(an));float e=uE.y-uY,l=smoothstep(uA.w,uA.w-.14,abs(an))*smoothstep(e+1.0,e-.6,y)*smoothstep(.5,2.,d);
  for(int i=0;i<3;i++){if(uP[i].w<=.02)continue;vec2 q=uP[i].xy-uA.xy;float al=dot(q,D),pr=abs(q.x*D.y-q.y*D.x);if(al>0.&&d>al&&pr<uP[i].z&&y<3.05-(e-3.05)*(d-al)/max(al,.5))l=0.;}
  k=l*uB.x*(du>.5?.9*(.5+.5*sin(uT*3.+aM.x*90.)):.42)/(1.+d*d*.006);vec3 p=vec3(at.x,uY+y,at.y);if(k<.01)p.y=-999.;p+=du>.5?(cx*position.x+cy*position.y)*.035:cx*position.x*.012+vec3(.03,1.,-.02)*position.y*.26;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const MOTEF = `${OUT}in vec2 v;in float k;void main(){vec2 q=v*2.-1.;float s=smoothstep(1.,.1,abs(q.x))*smoothstep(1.,.2,abs(q.y));oC=vec4(vec3(1.,.72,.34)*s*k,0.);oG=vec4(0.);}`;
// sparks, splashes and dust, all in one draw. aP: place and size. aD: which way and how long, w over .5 is a streak. aC: colour, and how solid. aK: number, age
const AIRV = `in vec4 aP,aD,aC;in vec2 aK;out vec2 v,k;out vec4 c;out float st;void main(){${EYE}v=uv;c=aC;k=aK;st=aD.w;vec3 p;if(aD.w>.5){vec3 s=cross(aD.xyz,cz);p=aP.xyz-aD.xyz*uv.y+s/max(length(s),1e-4)*(uv.x-.5)*aP.w;}else{float r=aK.x*6.28+aK.y*.7;p=aP.xyz+(cx*(position.x*cos(r)-position.y*sin(r))+cy*(position.x*sin(r)+position.y*cos(r)))*aP.w+cz*.4;}gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const AIRF = `${OUT}in vec2 v,k;in vec4 c;in float st;${NOISE}void main(){if(st>.5){float s=smoothstep(.5,.05,abs(v.x-.5))*(1.-v.y)*(1.-v.y);oC=vec4(c.rgb*s,c.a*s);}else{vec2 q=v*2.-1.;float r=length(q),n=bv(q*1.6+k.x*37.)*.6+bv(q*4.3-k.x*19.+k.y)*.4,a=smoothstep(1.,.25,r+(n-.5)*.9)*c.a*smoothstep(k.y*1.15-.35,k.y*1.15+.12,n);if(a<.01)discard;oC=vec4(c.rgb*(.45+.8*n+.55*smoothstep(-.7,.9,q.y+(n-.5)*1.6))*a,a);}oG=vec4(0.);}`;
// the light her face leaves behind it when it is carried fast
const TRAILV = `in vec3 aT;out vec2 v;void main(){${EYE}v=uv;vec3 s=cross(aT,cz);gl_Position=projectionMatrix*viewMatrix*vec4(position+cz*3.4+s/max(length(s),1e-4)*(uv.x-.5)*mix(1.05,.22,uv.y),1.);}`;
const TRAILF = `${OUT}in vec2 v;uniform float uI,uT;${NOISE}void main(){float x=abs(v.x-.5)*2.,n=bv(vec2(v.x*9.,v.y*7.-uT*4.)),f=1.-v.y,c=exp(-x*x*11.)*.8+smoothstep(1.,.15,x)*smoothstep(.35,.8,n)*.7;vec3 l=mix(vec3(1.,.26,.05),vec3(1.,.72,.32),f)*c*f*smoothstep(0.,.08,v.y)*uI*1.35;if(l.r<.004)discard;oC=vec4(l,0.);oG=vec4(0.);}`;
// a loose pane: coloured glass with a rim of lead. Lit ones glow from inside
const PANEV = `in float aE;out vec3 vN,vV,c,vL;out float e;void main(){vec4 w=instanceMatrix*vec4(position,1.);vN=mat3(instanceMatrix)*normal;c=instanceColor;e=aE;vL=position;vec4 q=viewMatrix*w;vV=q.xyz;gl_Position=projectionMatrix*q;}`;
const PANEF = `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec3 vN,vV,c,vL;in float e;uniform float uT;${NOISE}void main(){vec3 N=normalize(mat3(viewMatrix)*vN);float nz=abs(N.z),lit=max(0.,max(c.r,max(c.g,c.b))-1.),b=bv(vL.xy*3.+c.rg*9.);vec3 g=c*c*(.35+.8*b)*(.45+.75*nz)+c*.14+c*lit*1.2*smoothstep(0.,.8,e);g+=vec3(.95,.82,.6)*smoothstep(.95,1.,nz)*.55*b;float ld=smoothstep(.17,.10,e);g=mix(g,vec3(.030,.027,.026)+vec3(.35,.30,.22)*pow(nz,12.)*.5+c*lit*.5,ld);oC=vec4(g,1.);oG=e>=0.&&lit>.55?vec4(N.xy*.5+.5,-vV.z*.01,.77):vec4(.5,.5,0.,0.);}`;
const CLOTHV = `out vec3 vW,vN,vV;out vec2 vU;out float vG;void main(){vG=0.;vU=uv;vW=position;vN=normal;vec4 v=viewMatrix*vec4(position,1.);vV=v.xyz;gl_Position=projectionMatrix*v;}`;
const CLOTHF = swap(FRAG, ['void main(){', `uniform float uGone;${NOISE}\n  void main(){float tt=bv(vec2(vU.x*9.,vU.y*3.))*.6+bv(vU*vec2(31.,13.))*.4,hm=vU.y+tt*.42;if(hm>1.04||(vU.y>.45&&bv(vU*vec2(15.,5.)+4.)>.90-.14*vU.y)||tt<uGone*1.2-.1)discard;`],
  ['vec4 t=texture(tC,vU);vec3 nt=texture(tN,vU).rgb;', `float gt=max(smoothstep(.030,.020,min(vU.x,1.-vU.x))*step(.25,bv(vU*vec2(9.,40.))),smoothstep(.975,.99,hm)*step(.5,bv(vU*vec2(40.,9.)))*.8);vec4 t=vec4(mix(vec3(.078,.060,.070)*(.6+.8*bv(vU*vec2(60.,18.))),vec3(.50,.33,.12)*(.6+.6*tt),gt),1.);vec3 nt=vec3(.5,.5,mix(.82,.4,gt));`]);

/* ---- the stone ---- */
// carved by tools/lady/pillar.py, together with the pieces it breaks into. The cracks are drawn along the same walls, so where it glows is where it will part
const STV = `in vec4 aS;in vec3 aQ;out vec3 vW,vN,vV,vQ,vK;out vec2 vU;out float vG;out vec4 vS;void main(){vG=0.;vK=normal;vU=vec2(0.);vS=aS;vQ=aQ;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;vec4 v=viewMatrix*w;vV=v.xyz;gl_Position=projectionMatrix*v;}`;
const STF = swap(FRAG, ['precision highp sampler2DShadow;', 'precision highp sampler2DShadow;precision highp sampler2DArray;'], ['void main(){', `in vec3 vQ,vK;in vec4 vS;uniform sampler2DArray uTex;uniform vec4 uL,uLw;uniform vec3 uSd[17];uniform vec2 uCr;${NOISE}
  float crk(vec3 p){vec3 q=vec3(p.x+.060*sin(p.y*5.1+p.z*3.3)+.030*sin(p.z*13.+p.y*7.),p.y+.070*sin(p.x*6.3+p.z*4.1)+.030*sin(p.x*15.-p.z*9.),p.z+.060*sin(p.y*4.7-p.x*3.9)+.030*sin(p.x*12.+p.y*8.));float a=99.,b=99.;vec3 A=vec3(0.),B=A;for(int i=0;i<17;i++){vec3 d=uSd[i]-q;float l=dot(d,d);if(l<a){b=a;B=A;a=l;A=uSd[i];}else if(l<b){b=l;B=uSd[i];}}return (b-a)/max(.05,2.*distance(A,B));}
  void main(){if(vW.y<uLw.w-.02)discard; // a pillar between you and the hero goes thin, in the same hatching that shows him behind a roof
    {vec3 hv=(viewMatrix*vec4(uHero+vec3(0.,1.05,0.),1.)).xyz;float r=length((vV.xy-hv.xy)*vec2(1.,.72));if(vV.z>hv.z+.5&&r<1.15+.3*bv(gl_FragCoord.xy*.03)&&fract((gl_FragCoord.x+gl_FragCoord.y)*.14)>.42)discard;}`],
  ['vec4 t=texture(tC,vU);vec3 nt=texture(tN,vU).rgb;', `vec3 bw=pow(abs(normalize(vK)),vec3(4.));bw/=bw.x+bw.y+bw.z;vec3 cq=vQ*.40;vec4 cv=texture(uTex,vec3(cq.zy,13.))*bw.x+texture(uTex,vec3(cq.xz,13.))*bw.y+texture(uTex,vec3(cq.xy,13.))*bw.z;float dn=bv(vQ.xy*1.7+vQ.z*2.1)*.6+bv(vQ.zy*5.3+vQ.x*3.7)*.4,cl=dot(cv.rgb,vec3(.33));
   float st=smoothstep(.45,.8,bv(vec2(vQ.x*4.+vQ.z*5.,vQ.y*.5))),gd=vS.g*smoothstep(.16,.42,dn);vec3 sc=mix(vec3(.235,.225,.205),vec3(.355,.325,.275),dn)*(.62+.75*cl);sc*=mix(.50,1.,smoothstep(-.1,1.2,vQ.y+dn*.6))*(1.-.38*st*(1.-bw.y));sc=mix(sc,vec3(.060,.072,.040),smoothstep(.60,.80,dn+.25*(1.-smoothstep(0.,.9,vQ.y)))*.55);sc=mix(sc,mix(vec3(.50,.45,.36)*(.7+.5*dn),vec3(.56,.38,.15)*(.75+.4*cl),gd*.55),vS.g);sc=mix(sc,vec3(.44,.41,.36)*(.7+.5*dn),vS.a);{float ao=max(vS.r,vS.a*(.62+.3*dn));sc*=mix(.16,1.,ao*ao);}vec4 t=vec4(sc,1.);vec3 nt=vec3(.5,.5,mix(.66,.36,gd));`],
  ['*k*.9);', `*k*.9);{float hh=dot(cv,vec4(.2,.2,.2,.6))*.016+dn*.020;vec3 r1=cross(b,G),r2=cross(G,a);float dt=dot(a,r1);N=normalize(abs(dt)*G-sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2)+G*1e-9);}`],
  ['vec3 amb=uAmb', `float fac=0.;if(uL.w>.01){vec3 q=uL.xyz-W;float d=length(q);vec3 L=q/d;float an=atan(-q.x,-q.z)-uLw.x;an=atan(sin(an),cos(an));float c=smoothstep(uLw.y+.12,uLw.y-.04,abs(an));fac=max(dot(N,L),0.)*c*uL.w;wc+=vec3(2.1,1.12,.36)*(fac+.03*c*uL.w)/(1.+d*d*.004);}vec3 amb=uAmb`],
  ['oC=vec4(col,1.);', `if(uCr.x>0.&&vS.a<.5&&vS.b<.92){float cd=crk(vQ),on=smoothstep(.0,.22,uCr.x*1.30-bv(vQ.xz*1.3+vQ.y*.9)),w=.004+.020*uCr.x*uCr.x;col*=1.-.75*smoothstep(w+.035,w,cd)*on;col+=on*(vec3(2.3,1.05,.26)*smoothstep(w+.010,w*.3,cd)*(.25+uCr.y)*(.8+.2*sin(uT*17.+vQ.y*5.))+vec3(1.,.38,.07)*exp(-cd*16.)*uCr.x*(.10+.5*uCr.y));}
  col+=vS.a*vec3(1.6,.62,.13)*uLw.z*smoothstep(.2,.8,dn+.15);oC=vec4(col,1.);`]);

/* ---- the parts, put together ---- */
export class Look {
  constructor(scene, hgt, at, o) {
    this.scene = scene; this.hgt = hgt; this.at = at; const flat = (geo, mat, n) => { const q = new THREE.Mesh(geo, mat); q.frustumCulled = false; q.renderOrder = n; q.visible = false; scene.add(q); return q; }; this.flat = flat;
    this.u = { uHit: { value: 0 }, uGone: { value: 0 }, uGnh: { value: 0 }, uLit: { value: .3 }, uHot: { value: .3 }, uEye: { value: 0 }, uBrk: { value: 0 }, uCrk: { value: 0 }, uNk: { value: 0 }, uTe: { value: 1 }, uSk: { value: new THREE.Vector4() }, uSw: { value: V3() }, uKey: { value: .2 }, uY: { value: 0 } }; this.uY = this.u.uY;
    this.f = { uA: { value: new THREE.Vector4() }, uB: { value: new THREE.Vector4() }, uC: { value: V3(at[0], at[1], 0) }, uP: { value: Array.from({ length: 3 }, () => new THREE.Vector4()) }, uD: { value: Array.from({ length: 14 }, () => new THREE.Vector4()) }, uN: { value: 0 }, uQ: { value: new THREE.Vector4() }, uK: { value: new THREE.Vector4() }, uH: { value: new THREE.Vector4() }, uG: { value: new THREE.Vector4() }, uW: { value: Array.from({ length: 4 }, () => new THREE.Vector4()) }, uDk: { value: 0 }, uFan: { value: 0 } };
    const fg = new THREE.PlaneGeometry(44, 44, 44, 44).rotateX(-Math.PI / 2), P = fg.attributes.position; for (let i = 0; i < P.count; i++) { const X = P.getX(i) + at[0], Z = P.getZ(i) + at[1]; P.setXYZ(i, X, hgt(X, Z) + .035, Z); }
    this.floor = flat(fg, mrt(FLOOR(o), this.f, 'out vec3 v;void main(){v=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', MULT), 2);
    const n = this.nR = 46, q = [], uvs = [], ar = new Float32Array((n + 1) * 16), I = []; for (let i = 0; i <= n; i++) for (const [a, c] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { q.push(a * 2 - 1, c * 2 - 1, 0); uvs.push(a, c); } for (let i = 0; i <= n; i++) I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); for (let i = 0; i < 4; i++) ar[(n * 4 + i) * 4 + 3] = -1; const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); rg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); rg.setAttribute('aR', new THREE.BufferAttribute(ar, 4)); rg.setIndex(I);
    this.ry = { uE: { value: V3() }, uS: { value: 1 }, uI: { value: 0 }, uG: { value: 0 } }; this.rays = flat(rg, mrt(RAYF, this.ry, RAYV), 10); this.jit = Array.from({ length: n }, () => [R(), R(), R()]);
    const quad = (N, at) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); for (const [k, z] of Object.entries(at)) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(N * z), z)); g.instanceCount = N; return g; };
    const mg = quad(460, { aM: 4 }), M = mg.attributes.aM.array; for (let i = 0; i < M.length; i++) M[i] = R(); this.motes = flat(mg, mrt(MOTEF, { uA: this.f.uA, uB: this.f.uB, uP: this.f.uP, uC: this.f.uC, uE: this.ry.uE, uY: this.uY }, MOTEV), 9);
    this.nA = 340; this.ag = quad(this.nA, { aP: 4, aD: 4, aC: 4, aK: 2 }); this.ag.instanceCount = 0; this.air = flat(this.ag, mrt(AIRF, {}, AIRV), 8); this.bits = Array.from({ length: this.nA }, () => ({ l: 0 })); this.bi = 0;
    const tn = this.nT = 32, tg = new THREE.PlaneGeometry(1, 1, 1, tn - 1); for (let i = 0; i < tn; i++) { tg.attributes.uv.setXY(i * 2, 0, i / (tn - 1)); tg.attributes.uv.setXY(i * 2 + 1, 1, i / (tn - 1)); } tg.setAttribute('aT', new THREE.BufferAttribute(new Float32Array(tn * 6), 3)); this.tu = { uI: { value: 0 } }; this.trail = flat(tg, mrt(TRAILF, this.tu, TRAILV), 9); this.path = Array.from({ length: tn }, () => V3());
    // loose panes
    const pg = new THREE.BufferGeometry(), t = .035, a = [[-1, .1], [-.2, -.62], [.75, -.38], [1, .28], [.1, .6]], pv = [], pe = []; for (const s of [t, -t]) for (let i = 0; i < 5; i++) { const [A, B] = [a[i], a[(i + 1) % 5]], w = [[.13, .0, s, 1], [...A, s, 0], [...B, s, 0]]; for (const k of s > 0 ? w : w.reverse()) { pv.push(k[0], k[1], k[2]); pe.push(k[3]); } } for (let i = 0; i < 5; i++) { const [X, Y] = a[i], [X2, Y2] = a[(i + 1) % 5]; pv.push(X, Y, t, X, Y, -t, X2, Y2, -t, X, Y, t, X2, Y2, -t, X2, Y2, t); pe.push(0, 0, 0, 0, 0, 0); } pg.setAttribute('position', new THREE.Float32BufferAttribute(pv, 3)); pg.setAttribute('aE', new THREE.Float32BufferAttribute(pe, 1)); pg.computeVertexNormals();
    this.nP = 230; this.panes = new THREE.InstancedMesh(pg, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: { uT: U.uT }, vertexShader: PANEV, fragmentShader: PANEF }), this.nP); this.panes.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.nP * 3), 3); this.panes.frustumCulled = false; this.panes.visible = false; scene.add(this.panes); this.fly = Array.from({ length: this.nP - 24 }, () => ({ l: 0 })); this.fi = 0; this.o3 = new THREE.Object3D();
    this.waves = Array.from({ length: 4 }, () => ({ k: 0 })); this.wi = 0; this.rubble = []; this.su = { ...U, uSd: { value: D.seeds }, uL: { value: new THREE.Vector4() }, uLw: { value: new THREE.Vector4() }, uHit: { value: 0 }, uId: { value: .61 }, uMet: { value: .10 }, uKey: { value: .2 } };
  }
  body(skel) {
    const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: VERT, fragmentShader: FR, uniforms: { ...U, ...this.u, uId: { value: .47 }, tC: { value: D.c }, tN: { value: D.nm } } }), b = new THREE.SkinnedMesh(D.g, m); b.bindMode = 'detached'; b.bind(skel, new THREE.Matrix4()); b.frustumCulled = false; b.layers.enable(2); b.userData = { a: m, b: depthOf(m) }; this.scene.add(b); this.veil = veil(this.scene, [b], skel, [.95, .72, .30], 1.8);
    // the likeness is drawn twice: first only how deep it is, then its colours, or you would see through her
    const mu = { ...this.u, uT: U.uT, tC: { value: D.c }, uY: this.uY, uC: this.f.uC }, mir = o => { const w = mrt(MIRF, mu, VERT, { ...MULT, ...o, defines: { MIRROR: 1 } }), q = new THREE.SkinnedMesh(D.g, w); q.bindMode = 'detached'; q.bind(skel, new THREE.Matrix4()); q.frustumCulled = false; q.visible = false; this.scene.add(q); return q; }; this.mir = matchMedia('(hover:none) and (pointer:coarse)').matches ? [] : [mir({ colorWrite: false, depthWrite: true }), mir({})]; this.mir.forEach((m, i) => { m.renderOrder = .4 + i * .1; }); return b;
  }
  cloth(W, H) { const g = new THREE.PlaneGeometry(1, 1, W - 1, H - 1), P = g.attributes.uv; for (let i = 0; i < P.count; i++) P.setY(i, 1 - P.getY(i)); const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: CLOTHV, fragmentShader: CLOTHF, uniforms: { ...U, uHit: { value: 0 }, uGone: this.u.uGone, uId: { value: .53 }, uMet: { value: .08 }, tC: { value: D.c }, tN: { value: D.nm } } }), q = new THREE.Mesh(g, m); q.frustumCulled = false; q.layers.enable(1); this.scene.add(q); return q; }

  /* ---- things that fly ---- */
  // o: v speed out, up, d direction added, g pull, l life, w width, s length per speed (0: a puff that grows by `grow`), c colour, a solid, k bright
  bit(x, y, z, o) { const b = this.bits[this.bi]; this.bi = (this.bi + 1) % this.nA; const a = R() * TAU, s = (o.v || 0) * (.35 + .8 * R()); b.x = x; b.y = y; b.z = z; b.vx = Math.sin(a) * s + (o.d ? o.d[0] : 0); b.vy = (o.up || 0) * (.5 + .7 * R()) + (o.d ? o.d[1] : 0); b.vz = Math.cos(a) * s + (o.d ? o.d[2] : 0); b.g = o.g ?? 9; b.dr = o.drag || 0; b.L = b.l = (o.l || .6) * (.6 + .6 * R()); b.s = o.s ?? .06; b.w = (o.w || .03) * (.7 + .6 * R()) * (b.s ? 1.7 : 1); b.grow = o.grow || 0; const c = o.c || [1, .62, .22], k = (o.k || 1) * (b.s ? 1.6 : 1); b.r = c[0] * k; b.gg = c[1] * k; b.b = c[2] * k; b.a = o.a || 0; b.q = R(); b.age = 0; return b; }
  sparks(x, y, z, n, o = {}) { for (let i = 0; i < n; i++) this.bit(x, y, z, { v: 3, up: 3, l: .5, w: .035, s: .055, k: 1.5, ...o }); }
  dust(x, y, z, n, o = {}) { const r = o.r || .5; for (let i = 0; i < n; i++) { const a = R() * TAU, q = r * Math.sqrt(R()); this.bit(x + Math.sin(a) * q, y + R() * (o.h || .3), z + Math.cos(a) * q, { v: 1.2, up: .8, g: -.25, drag: 2.2, l: 1.5, w: .55, s: 0, grow: 1.1, c: [.27, .26, .23], a: .55, ...o }); } }
  spray(x, y, z, n, o = {}) { for (let i = 0; i < n; i++) this.bit(x, y, z, { v: 1.6, up: 3.4, g: 12, l: .5, w: .035, s: .05, c: [.42, .52, .50], k: 1, a: .12, ...o }); }
  wave(x, z, o = {}) { const w = this.waves[this.wi]; this.wi = (this.wi + 1) % 4; w.x = x; w.z = z; w.r = o.r || .5; w.v = o.v || 13; w.k = w.k0 = o.k || 1; w.R = o.R || 7; w.r0 = w.r; }
  shatter(x, y, z, n, c, v = 2.5, o = {}) { let q; for (let i = 0; i < n; i++) { q = this.fly[this.fi]; this.fi = (this.fi + 1) % this.fly.length; const a = R() * TAU, s = v * (.3 + R()); q.p = [x, y, z]; q.v = [Math.sin(a) * s, 1 + R() * 4 * (o.up ?? 1), Math.cos(a) * s]; q.r = [R() * 6, R() * 6, R() * 6]; q.w = [(R() - .5) * 18, (R() - .5) * 18, (R() - .5) * 18]; q.s = (.07 + R() * .13) * (o.s || 1); q.l = (o.l || 4) + R() * 4; q.c = c ?? PANES[R() * 6 | 0]; q.k = o.k || .85; q.down = 0; q.f = o.float || 0; q.lx = .8 + R() * R() * 1.8; } return q; }
  flying(dt, y0, extra) {
    const o = this.o3, M = this.panes, C = M.instanceColor; let i = 0; const put = (x, y, z, rx, ry, rz, a, b, c, col, k = 1) => { if (i >= this.nP) return; o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(a, b, c); o.updateMatrix(); M.setMatrixAt(i, o.matrix); C.setXYZ(i++, (col >> 16 & 255) / 255 * k, (col >> 8 & 255) / 255 * k, (col & 255) / 255 * k); }; extra(put, o);
    for (const q of this.fly) { if (q.l <= 0) continue; q.l -= dt; if (q.f > 0) { q.f -= dt; const e = Math.exp(-dt * 5); q.v[0] *= e; q.v[1] = q.v[1] * e + .25 * dt; q.v[2] *= e; if (q.f <= 0) q.v[1] = -1; } else if (q.down < 2) q.v[1] -= 13 * dt; for (let a = 0; a < 3; a++) { q.p[a] += q.v[a] * dt; q.r[a] += q.w[a] * dt * (q.f > 0 ? .25 : 1); }
      if (q.p[1] < y0 + .05) { q.p[1] = y0 + .05; if (!q.down && q.s > .15 && this.clink) this.clink(q); q.down = Math.abs(q.v[1]) < 1.6 ? 2 : 1; q.v[1] = q.down > 1 ? 0 : q.v[1] * -.28; q.v[0] *= .55; q.v[2] *= .55; q.r[0] = Math.PI / 2 + (R() - .5) * .16; q.r[1] = 0; q.w = [0, 0, q.w[2] * .3]; if (q.down > 1) q.v = [0, 0, 0], q.w = [0, 0, 0]; } const k = Math.min(1, q.l * 1.4); if (q.down > 1) q.k += (.62 - q.k) * Math.min(1, dt * 2); put(...q.p, ...q.r, q.s * k * q.lx, q.s * k, .6, q.c, q.k + (this.sun || 0) * (q.f > 0 ? .5 : .75) + (q.f > 0 ? .45 : 0)); } M.count = i; M.instanceMatrix.needsUpdate = C.needsUpdate = true;
  }
  // everything small, one moment on
  small(dt, y0) {
    const g = this.ag.attributes, P = g.aP.array, V = g.aD.array, C = g.aC.array, K = g.aK.array; let n = 0; for (const b of this.bits) { if (b.l <= 0) continue; b.l -= dt; if (b.l <= 0) continue; b.age += dt; b.vy -= b.g * dt; if (b.dr) { const e = Math.exp(-b.dr * dt); b.vx *= e; b.vy *= e; b.vz *= e; } b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < y0 + .03) { if (b.s) { if (b.vy < -3 && b.a === 0) { b.vy *= -.3; b.vx *= .6; b.vz *= .6; b.y = y0 + .03; } else { b.l = 0; continue; } } else b.y = y0 + .03; }
      const q = b.l / b.L, i4 = n * 4, f = b.s ? Math.min(1, q * 1.6) : Math.min(1, b.age * 7) * q; P[i4] = b.x; P[i4 + 1] = b.y; P[i4 + 2] = b.z; P[i4 + 3] = b.w * (b.s ? 1 : 1 + b.grow * b.age); const s = b.s; V[i4] = b.vx * s; V[i4 + 1] = b.vy * s; V[i4 + 2] = b.vz * s; V[i4 + 3] = s ? 1 : 0; C[i4] = b.r * (s ? f : 1); C[i4 + 1] = b.gg * (s ? f : 1); C[i4 + 2] = b.b * (s ? f : 1); C[i4 + 3] = b.a * f; K[n * 2] = b.q; K[n * 2 + 1] = 1 - q; n++; } this.ag.instanceCount = n; this.air.visible = (n > 0 || this.warmN > 0) && this.on; if (n) for (const a of [g.aP, g.aD, g.aC, g.aK]) a.needsUpdate = true;
    this.waves.forEach((w, i) => { if (w.k > 0) { w.r += w.v * dt; w.k = w.k0 * (1 - (w.r - w.r0) / (w.R - w.r0)); } this.f.uW.value[i].set(w.x || 0, w.z || 0, w.r || 0, Math.max(0, w.k)); });
  }
  // where the head has been
  follow(h, k, dt) { const L = this.path; if (this.pt === undefined || L[0].distanceTo(h) > 4) for (const p of L) p.copy(h); this.pt = (this.pt || 0) + dt; L[0].copy(h); if (this.pt > .014) { this.pt = 0; for (let i = L.length - 1; i > 0; i--) L[i].copy(L[i - 1]); } this.tu.uI.value += (k - this.tu.uI.value) * Math.min(1, dt * 10); const v = (this.tu.uI.value > .02 || this.warmN > 0) && this.on; this.trail.visible = v; if (!v) return; const P = this.trail.geometry.attributes.position, T = this.trail.geometry.attributes.aT; for (let i = 0; i < L.length; i++) { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], x = b.x - a.x, y = b.y - a.y, z = b.z - a.z; for (let j = 0; j < 2; j++) { P.setXYZ(i * 2 + j, L[i].x, L[i].y, L[i].z); T.setXYZ(i * 2 + j, x, y, z); } } P.needsUpdate = T.needsUpdate = true; }

  /* ---- pillars ---- */
  stone(i, u) { const s = D.stones[i], m = new THREE.Mesh(s.g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: STV, fragmentShader: STF, uniforms: { ...this.su, ...u } })); m.layers.enable(1); m.frustumCulled = false; this.scene.add(m); return m; }
  pillar(x, y, z, a) { const u = { uCr: { value: new THREE.Vector2() } }, m = this.stone(0, u); m.position.set(x, y, z); m.rotation.y = a; m.userData.u = u; return m; }
  // it comes apart along its cracks. sx sz: where the blow came from, k: how hard
  crumble(p, sx, sz, k) {
    const m = p.m, c = Math.cos(m.rotation.y), s = Math.sin(m.rotation.y), uLw = { value: new THREE.Vector4(0, 0, 1, 0) }; uLw.value.copy(this.su.uLw.value); uLw.value.z = 1; const set = { t: 0, L: [], uLw }; for (let i = 1; i < D.stones.length; i++) { const [ax, ay, az] = D.stones[i].at, X = ax * c + az * s, Z = az * c - ax * s, q = this.stone(i, { uCr: { value: new THREE.Vector2() }, uLw }); q.position.set(m.position.x + X, m.position.y + ay, m.position.z + Z); q.rotation.y = m.rotation.y; const h = ay / D.ph, r = Math.hypot(X, Z) || 1, f = k * (.35 + .9 * h) * (.6 + .7 * R()); set.L.push({ m: q, v: V3(sx * f * 1.0 + X / r * (.6 + 1.3 * R()) * k * .4, .6 + R() * 1.8 * k * .35 * (.4 + h), sz * f + Z / r * (.6 + 1.3 * R()) * k * .4), w: V3((R() - .5) * 5 + sz * f * .8, (R() - .5) * 4, (R() - .5) * 5 - sx * f * .8), r: .13 + .12 * R(), y: m.position.y, n: 0 }); } this.rubble.push(set); this.scene.remove(m);
  }
  tumble(dt, thud) {
    const q = this.q ||= new THREE.Quaternion(), ax = this.ax ||= V3(); for (const S of [...this.rubble]) { S.t += dt; S.uLw.value.copy(this.su.uLw.value); S.uLw.value.z = Math.exp(-S.t * 1.7); const out = S.t - 5.5; if (out > 1.6) { for (const b of S.L) { this.scene.remove(b.m); b.m.material.dispose(); } this.rubble.splice(this.rubble.indexOf(S), 1); continue; }
      for (const b of S.L) { const p = b.m.position; if (out > 0) { p.y -= dt * .45; continue; } if (b.n > 5) continue; b.v.y -= 14 * dt; p.addScaledVector(b.v, dt); const l = b.w.length(); if (l > .01) b.m.quaternion.premultiply(q.setFromAxisAngle(ax.copy(b.w).divideScalar(l), l * dt)); const f = b.y + b.r; if (p.y < f) { p.y = f; const hit = -b.v.y; if (hit > 2 && !b.n) thud(b, hit); b.n++; b.v.y = hit > 1 ? hit * .22 : 0; b.v.x *= .52; b.v.z *= .52; b.w.multiplyScalar(.45); } } }
  }
  // everything is drawn once, far under the ground, the first time she is near: a shader built in the middle of the fight is a hitch
  warm() { if (this.warmN === undefined) { this.warmN = 4; this.dummy = this.stone(1, { uCr: { value: new THREE.Vector2(.5, 1) } }); this.dummy.position.y = -90; } if (this.warmN > 0 && --this.warmN === 0) { this.scene.remove(this.dummy); this.dummy = null; } return this.warmN > 0; }
  keyOf() { return U.uKey.value * .42; }
  show(on, v) { this.on = on; for (const m of [this.floor, this.panes, this.motes, this.air, this.trail]) m.visible = on; this.rays.visible = v; for (const m of this.mir) m.visible = v; }
  clear() { for (const S of this.rubble) for (const b of S.L) { this.scene.remove(b.m); b.m.material.dispose(); } this.rubble.length = 0; for (const b of this.bits) b.l = 0; for (const q of this.fly) q.l = 0; for (const w of this.waves) w.k = 0; this.ag.instanceCount = 0; this.pt = undefined; this.tu.uI.value = 0; this.f.uB.value.set(0, 0, 0, 0); this.f.uDk.value = this.f.uK.value.z = this.f.uH.value.w = this.f.uG.value.w = this.f.uN.value = this.f.uFan.value = 0; }
}
