// scene.js: the painted town. Sixteen pictures joined on one grid are the world; everything that moves is 3D, drawn through the
// exact camera they were painted from. A second map (art/plan.png) knows how high every painted pixel stands, so the picture can
// hide, light and shade what walks through it.
import * as THREE from 'three';
import { U, fxMaterial, rainMaterial, shadowTarget, depthMat, DEEP } from './style.js';
import { loadSurfaces } from './textures.js';
import { bakeLight, heightAt } from './town.js';
import { loadLand, Squares, SHEET, LAND } from './world.js';
import { Town } from './parts.js';
import { Kit } from './kit.js';
import { loadHero } from './hero.js';
import { loadBell, Bellwraith } from './bell.js';
import { loadHound, Hound } from './hound.js';
import { Game } from './game.js';
import { Input } from './input.js';
import { Tree } from './tree.js';
import { cabinet } from './items/cabinet.js';
import { bareKeys } from './items/worn.js';
import { chooser } from './models.js';
import { crowIn } from './crow-fight.js';
import { Equipment } from './items/equipment.js';
import { Sound } from './audio.js';
import { UI } from './ui.js';
import { WorldMap } from './map.js';
import { wake } from './lab/wake.js';
import { Herd } from './lab/herd.js';
import { Fires } from './lab/fires.js';
import { ladyIn } from './lady.js';

const HOUNDS = [[-2, -5.6, -.7], [0, 22.4, 3.0], [-34, 73.5, 1.6], [-57.5, 84.5, 1.8]]; // the last two sleep in the Drowned Choir
const $ = i => document.getElementById(i), canvas = $('c'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, TEST = window.__test;
const { PW, PH, X0, Y0 } = SHEET, YAW = Math.PI / 4, PITCH = .76, DIST = 120, PXU = 1024 / 15.5, VIEW = PH / PXU; // straight-on grid: 1024 px = 15.5 m. The first picture's corner is (1024, 0) in that grid; the whole world's sheet starts X0 left of and Y0 above its zero
const AT = (() => { const c = Math.SQRT1_2, sp = Math.sin(PITCH), cp = Math.cos(PITCH), a = (PW / 2 - X0 - 1792) / PXU, b = (512 - PH / 2 + Y0) / PXU; return [10.7 + c * a - c * sp * b, 2.3 + cp * b, -6.9 - c * a - c * sp * b]; })();
// a pixel of the first painting, on the joined picture
const P1 = (x, y) => { const m = [[1.10275343, 0.10935604, -78.91475943], [-2e-08, 1.17565739, -52.60976228], [-0.0, 0.00014239, 1.0]], w = m[2][0] * x + m[2][1] * y + m[2][2]; return [(m[0][0] * x + m[0][1] * y + m[0][2]) / w + 1024, (m[1][0] * x + m[1][1] * y + m[1][2]) / w]; };
const say = t => { $('go').textContent = t; }, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const image = async (url, o = {}) => { const b = await (await fetch(url)).blob(), t = new THREE.Texture(await createImageBitmap(b, { ...(o.max && o.max < PW ? { resizeWidth: o.max, resizeHeight: Math.round(o.max * PH / PW), resizeQuality: o.q || 'high' } : {}), premultiplyAlpha: 'none', colorSpaceConversion: 'none', imageOrientation: 'flipY' })); t.flipY = false; t.premultiplyAlpha = false; t.minFilter = o.mip ? THREE.LinearMipmapLinearFilter : o.q ? THREE.NearestFilter : THREE.LinearFilter; if (o.q) t.magFilter = THREE.NearestFilter; t.generateMipmaps = !!o.mip; t.anisotropy = 4; t.needsUpdate = true; return t; };
const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}`;

async function boot(saved) {
  let r; try { r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); } catch { $('oops').hidden = false; return; }
  r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; r.setPixelRatio(1);
  const [[a, n], art, land, has, town, barrel, sack, , straw] = await Promise.all([loadSurfaces(p => say(`Loading ${Math.round(p * 90)}%`), 512, ['cloth', 'metal', 'carve', 'wood', 'straw']), image(LAND + 'far.webp', { mip: 1 }), loadLand(), fetch(LAND + 'squares.json').then(q => q.json()), fetch('art/town.json').then(q => q.json()), image('art/barrel.png', { mip: 1 }), image('art/sack.png', { mip: 1 }), loadHero(), image('art/dummy.png', { mip: 1 }), loadBell(), loadHound()]); U.uTex.value = a; U.uNrm.value = n;
  const hw = PW / PXU / 2, whole = new THREE.OrthographicCamera(-hw, hw, VIEW / 2, -VIEW / 2, 40, 260), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 40, 260), BACK = [Math.sin(YAW) * Math.cos(PITCH), Math.sin(PITCH), Math.cos(YAW) * Math.cos(PITCH)]; for (const c of [whole, cam]) { c.position.set(...AT.map((v, i) => v + BACK[i] * DIST)); c.lookAt(...AT); c.updateMatrixWorld(true); c.updateProjectionMatrix(); }
  // the whole sheet has one fixed camera, which says where every pixel is. What is drawn is a window on it: a second camera that slides along with the hero
  const FULL = new THREE.Matrix4().multiplyMatrices(whole.projectionMatrix, whole.matrixWorldInverse), LIVE = new THREE.Matrix4(), INV = FULL.clone().invert(), v = V3();
  const toPx = (x, y, z) => { v.set(x, y, z).applyMatrix4(FULL); return [(v.x * .5 + .5) * PW - X0, (.5 - v.y * .5) * PH - Y0]; };
  const toWorld = (qx, qy) => { const nx = (qx + X0) / PW * 2 - 1, ny = 1 - (qy + Y0) / PH * 2, o = V3(nx, ny, -1).applyMatrix4(INV), d = V3(nx, ny, 1).applyMatrix4(INV).sub(o); let y = 8, x, z; const go = () => { const t = (y - o.y) / d.y; x = o.x + d.x * t; z = o.z + d.z * t; return heightAt(x, z); }; for (; y > 1.4 - (DEEP.v) && go() < y - .026; y -= y > 3.05 ? .1 : .05); return [x, Math.max(go(), y), z]; }; // first walkable ground under a pixel, terrace before square

  /* ---- what the picture contains, as rules: walls, lights, places ---- */
  const T = new Town(), k = new Kit(1, 0), box = (x, z, w, d, h, o) => T.box(k, x, z, w, d, h, o); T.cols.push(...town.cols);
  box(14, -8.6, 4.2, 3.1, 3);
  const BR = town.braziers; const world1 = (x, y) => toWorld(...P1(x, y)), at = (fn, px, py, ...q) => { const [x, y, z] = world1(px, py); return fn(x, y, z, ...q); }; at((x, y, z) => T.disc(k, x, z, .5), 767, 672); at((x, y, z) => T.disc(k, x, z, .55), 820, 676);
  { const p = world1(862, 728), q = world1(972, 788); box((p[0] + q[0]) / 2, (p[2] + q[2]) / 2, Math.hypot(q[0] - p[0], q[2] - p[2]) + .3, 1, 1, { ry: Math.atan2(-(q[2] - p[2]), q[0] - p[0]) }); }
  const cp = world1(400, 985), cq = world1(560, 965), ce = world1(330, 1000); box((cp[0] + cq[0]) / 2 - .1, (cp[2] + cq[2]) / 2 - .35, Math.hypot(cq[0] - cp[0], cq[2] - cp[2]) + 1.2, 1.7, 1.2, { ry: Math.atan2(-(cq[2] - cp[2]), cq[0] - cp[0]) }); T.disc(k, ce[0], ce[2], .45); at((x, y, z) => T.disc(k, x, z, .3), 625, 975); at((x, y, z) => T.disc(k, x, z, .3), 625, 945); at((x, y, z) => T.disc(k, x, z, .5), 584, 478);
  const light = (px, py, h, rad, i) => { const [x, y, z] = world1(px, py); T.lights.push({ x, y: y + h, z, r: rad, i }); };
  T.lights.push(...town.lights);
  light(925, 712, 1.5, 9, 1.5); light(870, 790, 1.6, 5, .55); light(584, 492, .8, 6, .8); light(570, 560, 1, 4, .4); light(56, 108, .8, 6, .8); light(210, 140, 1, 4, .35); light(730, 700, 1.2, 4, .4); light(820, 900, 1.4, 4, .4);
  const top = []; for (const [x, y, z, s] of BR) { T.lights.push({ x, y: y + 1.9, z, r: 7.5, i: .95 }); top.push([x, y + 1.3 * s, z, .34 * s, 1, Math.random(), 1.15, 0], [x + .12, y + 1.2 * s, z + .05, .2 * s, 1, Math.random(), 1, 0], [x, y + 1.5 * s, z, 2.2, 0, Math.random(), .26, 0]); } T.lights.push({ x: 0, y: 2.4, z: 3, r: 5.5, i: .5 }); for (const [x, y, z, s] of town.glows) top.push([x, y, z, s, 0, Math.random(), .2, 0]); T.fx.push([0, 1.9, 3, 2.6, 0, .3, .12, 0]);
  T.fx.push([14.05, 1.3, -7.35, .42, 1, .1, 1.05, 0], [13.65, 1.3, -7.4, .34, 1, .4, 1.1, 0], [14.5, 1.3, -7.3, .36, 1, .7, 1, 0], [14.05, 1.7, -7, 3, 0, .2, .32, 0]);
  T.crowSpots = [[700 - X0, 600], [560 - X0, 480], [1150, 330], [1172, 318], [1000, 850], [1640, 610], [560, 250], [585, 262], [420, 700], [330, 860], [1980, -420], [2010, -400], [1700, -260], [2900, 60], [2940, 90], [3120, 330], [2350, 1010], [180, -150], [-420, -420]].map(([x, y]) => toWorld(x, y)).concat(town.perches, land.D.lab?.crows || [], land.D.lab?.crows ? [] : [[-60, 5], [-59.2, 5.6], [-66, 6], [-80, -14], [-73, -25], [-71.4, -24.4], [-109, -17], [-113, -13], [-119, 9], [-84, -9.4], [-135, -8], [-155, -1], [-56, -76], [-54.6, -77], [24, -84], [25, -83], [18, -92], [10, -128], [21, -130], [66, -80], [67.2, -79], [71, -82], [64, -76], [92, -19], [108, -19], [128, -13], [148, -26], [149.4, -25], [153, -33], [74, 52], [75.5, 53], [61, 60], [70, 61], [48, 66], [26, 70], [29.6, 80], [-4, 62], [-37, 105], [6, 107], [-29, 124], [-27.6, 125], [-11, 150], [-9.6, 151], [-66, 45], [-97, 21]].map(([x, z]) => [x, heightAt(x, z), z]));
  const cv = (x, z) => toPx(x, 0, z), Z = (n, d, t) => ({ n, d, t }); T.zones = [Z('Bell Square', 'Every soul wakes here. Every soul comes back.', (x, z) => Math.abs(x) < 15 && z > -8.6 && z < 14), Z('The Black Canal', 'It took the bell-ringer’s boy. It gives back only his shoes.', (x, z) => z > 12.6 && z < 17.4 && x < -5), Z('The Saint’s Oven', 'His finger lights the fire. The bread costs nothing. Everything else does.', (x, z) => x > 8 && x < 16.6 && z > -7.5 && z < -3), Z('Straw Yard', 'They never hit back. Practise while that is true.', (x, z) => x > 17.4 && x < 32 && z > -16 && z < -1.6), Z('Lantern Row', 'Doors shut early on this side of town.', (x, z) => x < -17 && z > -2 && z < 8), Z('Physic Street', 'Tinctures, tonics, last requests.', (x, z) => x > 17 && z > -1.4 && z < 8), Z('Cathedral Steps', 'The halo has hung there since before the spire did.', (x, z) => z < -17.4 && z > -27 && x > -13 && x < 11.5), Z('The Last Door', 'Sealed. It wants keys from the edges of the world.', (x, z) => z < -24.6 && Math.abs(x) < 3), Z('Saint’s Acre', 'Room for one more. There always is.', (x, z) => x > 12.6 && x < 30 && z < -18), Z('The Drowned Bridge', 'Cross quickly. The water listens.', (x, z) => Math.abs(x) < 4 && z > 17.5 && z < 24.5), ...land.D.zones.map(([n, d, x0, z0, r]) => Z(n, d, (x, z) => Math.hypot(x - x0, z - z0) < r))]; void cv;
  for (const [x, y, z, q, i] of land.D.lights) T.lights.push({ x, y, z, r: q, i }); T.cols.push(...land.cols.filter(c => !c.disc && c.h > 3.5).map(c => ({ ...c, tall: true, far: true }))); const lg = land.D.grid, lm = bakeLight(T, 1536, lg.x, lg.z, land.size); T.cols = T.cols.filter(c => !c.far); T.fx.push(...land.D.fx); U.uLM.value = lm.tex; U.uLMo.value.set(...lm.o); U.uAmb.value.setRGB(.26, .28, .26); U.uMoonCol.value.setRGB(.80, .92, .86); U.uFog.value.set(9e3, 1e4, 0); U.uCut.value.set(0, 0, 0, 0);

  const scene = new THREE.Scene(), hero = U.uHero, base = { uV: { value: new THREE.Vector4(0, 0, 1, 1) }, uLv: { value: LIVE }, uSharp: { value: 1 }, uF: { value: FULL }, uI: { value: INV }, uE: { value: cam.position }, uT: U.uT, uFlash: U.uFlash, uKey: U.uKey, uSh2: U.uSh2, uShM2: U.uShM2, uDL: U.uDL, uDC: U.uDC, uH: hero, uLM: U.uLM, uLMo: U.uLMo, uWv: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) }, uWk: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) }, uTl: { value: Array.from({ length: 3 }, () => new THREE.Vector4()) }, uTp: { value: [0, 0, 0] }, uLa: { value: Array.from({ length: 3 }, () => new THREE.Vector4()) }, uLb: { value: Array.from({ length: 3 }, () => new THREE.Vector4()) }, uEr: { value: Array.from({ length: 2 }, () => new THREE.Vector4()) }, uFo: { value: Array.from({ length: 4 }, () => new THREE.Vector4()) } };
  const HEAD = `precision highp float;precision highp sampler2DShadow;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;uniform sampler2D t,m,uLM;uniform sampler2DShadow uSh2;uniform mat4 uF,uI,uLv,uShM2;uniform vec4 uDL[4],uLMo,uO,uA;uniform vec3 uDC[4],uE,uH;uniform float uT,uFlash,uSharp,uKey;const vec2 PX=vec2(${PW}.,${PH}.);${NOISE}
    // a place on the sheet, looked up in the square that holds it
    vec2 cu(vec2 u){vec2 p=(vec2(u.x,1.-u.y)*PX-uO.xy+uA.xy)/uA.zw;return vec2(p.x,1.-p.y);}
    // the painting, enlarged with a cubic filter so brush strokes stay crisp up close
    vec3 pic(vec2 w0v){vec2 u=cu(w0v);if(uSharp<.5)return texture(t,u).rgb;vec2 S=vec2(textureSize(t,0)),p=u*S,c=floor(p-.5)+.5,f=p-c;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,o=w2/w;vec2 a=(c-1.)/S,b=(c+o)/S,d=(c+2.)/S;
      vec4 s=vec4(texture(t,vec2(b.x,a.y)).rgb,1.)*(w.x*w0.y)+vec4(texture(t,vec2(a.x,b.y)).rgb,1.)*(w0.x*w.y)+vec4(texture(t,b).rgb,1.)*(w.x*w.y)+vec4(texture(t,vec2(d.x,b.y)).rgb,1.)*(w3.x*w.y)+vec4(texture(t,vec2(b.x,d.y)).rgb,1.)*(w.x*w3.y);return max(s.rgb/s.a,0.);}
    // the picture, breathing: embers, candles and windows flicker
    vec3 paint(vec2 u){vec3 c=pic(u);float w=smoothstep(.10,.42,c.r-c.b)*smoothstep(.28,.75,c.r);vec2 q=u*PX;float s=floor(q.x/70.)*7.+floor(q.y/60.)*3.;float fl=sin(uT*7.3+s)*.5+sin(uT*12.7+s*1.7)*.3+vn(vec2(uT*3.,s))*.9-.45;c*=1.+w*fl*.13;return c*(1.+uFlash*.45*vec3(.85,1.,1.));}`;
  // the backdrop knows its own shape: it writes real depth, so walls, roofs, fences and posts hide whoever walks behind them,
  // and it catches the hero's shadow and any light he makes
  const ground = new Squares(r, scene, base, `out vec2 v;uniform vec4 uV,uO;void main(){vec2 p=uO.xy+vec2(uv.x,1.-uv.y)*uO.zw;v=vec2(p.x/${PW}.,1.-p.y/${PH}.);gl_Position=vec4((p.x-uV.x)/uV.z*2.-1.,1.-(p.y-uV.y)/uV.w*2.,1.,1.);}`, HEAD + `in vec2 v;uniform vec4 uWv[6],uWk[6],uTl[3],uFo[4],uLa[3],uLb[3],uEr[2];uniform float uTp[3];
    vec2 pl(ivec2 p){vec3 a=floor(texelFetch(m,clamp(p,ivec2(0),textureSize(m,0)-1),0).rgb*255.+.5);return vec2((a.r*256.+a.g)/64.-${(land.D.deep || 4).toFixed(1)},a.b/255.);}
    void main(){vec2 q=v*PX;vec3 o0=(uI*vec4(v*2.-1.,-1.,1.)).xyz,d=(uI*vec4(v*2.-1.,1.,1.)).xyz-o0;
      // four neighbours vote on what stands here, which keeps outlines smooth however close the camera is
      vec2 e=cu(v)*vec2(textureSize(m,0))-.5,f=fract(e);ivec2 b=ivec2(floor(e));vec4 wt=vec4((1.-f.x)*(1.-f.y),f.x*(1.-f.y),(1.-f.x)*f.y,f.x*f.y);vec2 s0=pl(b),s1=pl(b+ivec2(1,0)),s2=pl(b+ivec2(0,1)),s3=pl(b+ivec2(1,1));
      vec4 H=vec4(s0.x,s1.x,s2.x,s3.x),A=vec4(s0.y,s1.y,s2.y,s3.y),S=step(.1,A),ws=wt*S;float so=dot(ws,vec4(1.));bool on=so>.5;if(!on)ws=wt*(1.-S);
      vec4 T=(H-o0.y)/d.y;float lo=1e9,hi=-1e9;for(int i=0;i<4;i++)if(ws[i]>0.){lo=min(lo,T[i]);hi=max(hi,T[i]);}vec4 nr=ws*step(T,vec4((lo+hi)*.5));float nw=dot(nr,vec4(1.)),aw=dot(ws,vec4(1.));if((hi-lo)*length(d)>.5)ws=nw>aw*.5?nr:ws-nr;
      float sw=dot(ws,vec4(1.)),tt0=dot(ws,T)/sw,up=clamp((dot(ws,A)/sw-.35)/.65,0.,1.);vec3 W=o0+d*tt0;float g=on?0.:1.;
      if(on){vec4 cp=uLv*vec4(W+normalize(d)*.12,1.);gl_FragDepth=cp.z*.5+.5;}else gl_FragDepth=1.;
      vec3 raw=texture(t,cu(v)).rgb;float shine=max(smoothstep(.12,.5,raw.r-raw.b),smoothstep(.10,.34,raw.b-raw.r)*.8)*g;vec2 u=v+(vec2(vn(q*.09+vec2(uT*1.3,0.))-.5,vn(q*.09+vec2(9.,-uT*1.1))-.5)*shine*vec2(5.7,1.6))/PX;
      // a toll crossing the town: it bends the picture where it passes, and is inked over it in broken gold strokes. True distance, so it climbs walls
      vec3 sound=vec3(0.);for(int i=0;i<6;i++){if(uWv[i].w<=0.)continue;vec3 L=W-uWv[i].xyz;L.y*=.7;float r=length(L),e=r-uWv[i].w,k=uWk[i].x;if(e>1.2||e<-2.6)continue;float an=atan(L.z,L.x),bg=uWk[i].z;
        vec3 s0=sound;u+=normalize((uF*vec4(L,0.)).xy*PX+1e-4)*exp(-e*e*13.)*k*13.*bg/PX;
        for(int j=0;j<3;j++){float fj=float(j),q=an*(5.+fj*2.)+fj*9.+float(i)*3.,gp=vn(vec2(q,fj*4.+1.)),wd=(.075-.018*fj)*(.55+.9*vn(vec2(an*17.+fj*5.,2.)))*mix(.75,1.,bg);float x=e+fj*.34+(vn(vec2(an*11.,fj*3.+uT*.5))-.5)*.07;sound+=mix(vec3(1.,.58,.17),vec3(1.,.93,.70),smoothstep(wd*.55,0.,abs(x))*(1.-fj*.3))*smoothstep(wd,wd*.55,abs(x))*step(.20+fj*.13,gp)*k*(1.-fj*.26);}
        sound+=vec3(.30,.16,.05)*exp(-abs(e)*3.4)*k*(e<0.?1.:.4)*(1.-uWk[i].w*.75);if(uWk[i].w>.5)sound=mix(s0,vec3(dot(sound-s0,vec3(.34)))*vec3(.62,.95,1.12)+s0,1.);}
      vec3 c=paint(u);
      // where it will reach, chalked on the ground while he raises the mallet
      if(!on)for(int i=0;i<3;i++){if(uTl[i].w<=0.||abs(W.y-uTl[i].y)>.9)continue;vec2 L=W.xz-uTl[i].xz;float r=length(L),R=uTl[i].w,p=uTp[i];if(r>R+.3)continue;float an=atan(L.y,L.x),seg=smoothstep(.12,.2,abs(fract(an*R*.42)-.5)+.02),n=vn(W.xz*9.);float rim=smoothstep(.075,.035,abs(r-R)+(n-.5)*.03)*seg;float rays=step(r,R)*smoothstep(R*.80,R,r)*step(.5,fract(an*R*1.9))*.16;float ar=smoothstep(R*p,R*p-.05,r),front=smoothstep(.10,.0,abs(r-R*p));vec2 hc=vec2(W.x+W.z,W.x-W.z)*2.3,hf=fract(hc)-.5;float hr=.10+.30*p*smoothstep(R*p-2.2,R*p,r)+.10*p,hx=smoothstep(hr,hr-.10,length(hf))*ar;
        c=c*(1.-.20*ar)+vec3(1.,.55,.16)*(rim*(.42+.5*p)+rays*(.5+p)+hx*(.05+.15*p*p)+front*.20*(.4+p));}
      // the way it will come, or throw: two chalked edges, and the space between filling toward the end
      if(!on)for(int i=0;i<3;i++){if(uLa[i].w<=0.||abs(W.y-uLa[i].y)>.9)continue;vec2 L=W.xz-uLa[i].xz,D=uLb[i].xy;float al=dot(L,D),ac=abs(L.x*D.y-L.y*D.x),w=uLb[i].z,p=uLb[i].w,Ln=uLa[i].w;if(al<.5||al>Ln+.2||ac>w+.2)continue;float n=vn(W.xz*9.),tip=w*smoothstep(Ln,Ln-w*1.3,al),ed=smoothstep(.07,.03,abs(ac-tip)+(n-.5)*.03)*smoothstep(.10,.2,abs(fract(al*.9)-.5)+.02);float ins=step(ac,tip),fr=ins*smoothstep(Ln*p+.02,Ln*p-.1,al),ch=smoothstep(.34,.20,abs(fract((al-ac*.9)*1.1)-.5))*fr;
        c=c*(1.-.22*fr)+vec3(1.,.50,.14)*(ed*(.45+.5*p)+ch*(.10+.20*p)+ins*smoothstep(.12,0.,abs(al-Ln*p))*.35);}
      // where the blind thing thinks you are: a pale ring that turns slowly, with a ripple running out of it
      if(!on)for(int i=0;i<2;i++){if(uEr[i].w<=.01||abs(W.y-uEr[i].y)>.9)continue;vec2 L=W.xz-uEr[i].xz;float r=length(L);if(r>1.1)continue;float an=atan(L.y,L.x)+uT*.5,n=vn(W.xz*11.)-.5,sg=smoothstep(.06,.14,abs(fract(an*1.2732)-.5)),q=fract(uT*.8),a=smoothstep(.055,.02,abs(r-.50+n*.03))*sg,b=smoothstep(.05,.01,abs(r-.50-q*.42+n*.03))*(1.-q)*.55,d2=smoothstep(.09,.05,r)*.8;c=mix(c,c*.55,smoothstep(.54,.4,r)*.40*uEr[i].w);c+=vec3(.50,.86,1.05)*(a*.62+b*.8+d2*.45)*uEr[i].w;}
      // something heavy stands here
      if(!on)for(int i=0;i<4;i++){if(uFo[i].w<=0.||abs(W.y-uFo[i].y)>.5)continue;c*=mix(1.,smoothstep(.12,.95,length(W.xz-uFo[i].xz)),.62*uFo[i].w);}
      // drops striking wet stone
      if(!on)for(int i=0;i<2;i++){vec2 p=W.xz*(1.7+float(i)*.9)+float(i)*5.,id=floor(p);float h=h21(id),tt=fract(uT*(.9+h*.6)+h*9.);float dd=length(fract(p)-.3-.4*vec2(h21(id+3.),h21(id+7.)));c+=smoothstep(.045,.0,abs(dd-tt*.2))*(1.-tt)*(1.-tt)*(.05+c*.55);}
      float ct=length(W-uH);
      if(ct<12.){vec3 s=(uShM2*vec4(W+vec3(0.,.02,0.),1.)).xyz*.5+.5;float sh=0.;for(int i=0;i<12;i++){float an=float(i)*2.4,rr=sqrt(float(i)+.5)*.0022;sh+=texture(uSh2,vec3(s.xy+vec2(cos(an),sin(an))*rr,s.z-(on?.0016:.0008)));}sh/=12.;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)sh=1.;
        float ao=on?1.:mix(.42,1.,smoothstep(.12,.75,length(W.xz-uH.xz)))*step(abs(W.y-uH.y),.6)+step(.6,abs(W.y-uH.y));c*=mix(on?.6:.40,1.,sh)*ao;}
      // the lantern at his belt: a soft pool that goes with him
      {vec3 L=(uH+vec3(0.,1.,0.)-W)*vec3(1.,.8,1.);float k=max(0.,1.-length(L)/7.);k*=k*(3.-2.*k);if(on)k*=mix(.35,1.,up);k*=1.-smoothstep(.10,.42,dot(raw,vec3(.33)))*.93;c*=1.+vec3(1.,.80,.56)*k*uKey*1.5;c+=vec3(.030,.022,.013)*k*uKey;}
      for(int i=0;i<4;i++){if(uDL[i].w<=0.)continue;vec3 L=uDL[i].xyz-W;float k=max(0.,1.-length(L)/uDL[i].w);if(k<=0.)continue;if(on)k*=mix(smoothstep(-.1,.7,L.y),1.,up);c+=(c*1.6+.02)*uDC[i]*k*k*(i==0?.55:1.6);}
      c+=sound;oC=vec4(c,1.);oG=vec4(.5,.5,2.6,0.);}`, art, matchMedia('(hover:none) and (pointer:coarse)').matches); ground.has = new Set(has); ground.whole = true;
  // fire and glow
  const quad = new THREE.PlaneGeometry(2, 2); const cf = (px, py, s) => { const [x, y, z] = world1(px, py); return [x, y + .25, z, s, 0, Math.random(), .16, 0]; }; const fire = (F, order) => { const fg = new THREE.InstancedBufferGeometry(); fg.index = quad.index; fg.setAttribute('position', quad.attributes.position); fg.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(F.flatMap(f => f.slice(0, 4))), 4)); fg.setAttribute('aK', new THREE.InstancedBufferAttribute(new Float32Array(F.flatMap(f => f.slice(4))), 4)); fg.instanceCount = F.length; const fx = new THREE.Mesh(fg, fxMaterial()); fx.frustumCulled = false; fx.renderOrder = order; scene.add(fx); }; fire([...T.fx, cf(584, 470, 1.6), cf(56, 92, 1.6)], 5); fire(top, 5);
  const RN = 2500, rg = new THREE.InstancedBufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); rg.setIndex([0, 1, 2, 0, 2, 3]); rg.setAttribute('aR', new THREE.InstancedBufferAttribute(new Float32Array(RN * 4).map(() => Math.random()), 4)); rg.instanceCount = RN; const rm = rainMaterial(); rm.side = THREE.DoubleSide; rm.uniforms.uBox.value.set(46, 38, 46); rm.uniforms.uW.value = .000115; const rain = new THREE.Mesh(rg, rm); rain.frustumCulled = false; rain.renderOrder = 12; scene.add(rain);

  const snd = new Sound(), ui = new UI(cam), game = new Game(scene, T, ui, snd), input = new Input(canvas); game.land = land;
  const s0 = land.D.lab?.start && !TEST ? land.D.lab.start : toWorld(...(TEST?.at || [1010, 830])); game.pos.set(...s0); game.face = .8;
  // barrels and sacks lifted from the painting, standing free so they can be smashed
  const U1 = 1 / PXU, prop = (kind, tex, px, py, W3) => { const w = tex.image.width / 2 * U1, h = tex.image.height / 2 * U1 / Math.cos(PITCH), [x, y, z] = W3 || toWorld(px, py), g = new THREE.PlaneGeometry(w, h).translate(0, h / 2 - (kind === 'barrel' ? .32 : .26), 0), m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, uniforms: { s: { value: tex }, uHit: { value: 0 } }, vertexShader: `out vec2 v;out float z;void main(){v=uv;vec4 e=modelViewMatrix*vec4(position,1.);z=-e.z*.01;gl_Position=projectionMatrix*e;}`, fragmentShader: `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;uniform sampler2D s;uniform float uHit;in vec2 v;in float z;void main(){vec4 c=texture(s,v);if(c.a<.35)discard;oC=vec4(mix(c.rgb*.92,vec3(1.,.9,.74),uHit*.62),c.a);oG=vec4(.5,.5,z,c.a);}` })); m.position.set(x, y, z); m.rotation.y = YAW; m.renderOrder = 3; scene.add(m);
    const sm = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, .95, 12).translate(0, .47, 0), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); sm.layers.set(1); m.add(sm); const c = { x, z, r: .42, h: 1, y, disc: true }; game.cols.push(c); game.breaks.push({ t: kind === 'barrel' ? 'barrel' : 'pot', x, y, z, s: 1, r: .42, c, m }); };
  for (const [q, x, y] of [[0, 690, 850], [1, 652, 838], [0, 498, 520], [0, 462, 560], [1, 505, 566], [1, 420, 250]].map(([q, x, y]) => [q, ...P1(x, y)]).concat([[0, 330, 250], [1, 372, 238], [0, 292, 262], [0, 120, 700], [1, 160, 716], [0, 640, 150], [0, 590 - X0, 428], [1, 632 - X0, 408], [0, 1072 - X0, 520]])) prop(q ? 'sack' : 'barrel', q ? sack : barrel, x, y);
  for (const [q, ...p] of town.breaks) prop(q ? 'sack' : 'barrel', q ? sack : barrel, 0, 0, p);
  // straw penitents to practise on: painted, bolted to the ground, bending where they are struck
  for (const [x, y, z] of [toWorld(1160, 850), ...town.dummies]) { const W2 = 1.62, H2 = W2 * straw.image.height / straw.image.width / Math.cos(PITCH), g = new THREE.PlaneGeometry(W2, H2, 1, 14).translate(0, H2 / 2 - H2 * .165, 0), u = { s: { value: straw }, uHit: { value: 0 }, uB: { value: new THREE.Vector2() } };
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, uniforms: u, vertexShader: `out vec2 v;out float z;uniform vec2 uB;void main(){v=uv;vec3 p=position;float k=max(0.,p.y-.25)/2.2;k*=k*.55+.45;p.x+=uB.x*k;p.y-=dot(uB,uB)*k*.22+uB.y*k*.55;vec4 e=modelViewMatrix*vec4(p,1.);z=-e.z*.01;gl_Position=projectionMatrix*e;}`, fragmentShader: `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;uniform sampler2D s;uniform float uHit;in vec2 v;in float z;void main(){vec4 c=texture(s,v);if(c.a<.35)discard;oC=vec4(mix(c.rgb*vec3(.74,.74,.76),vec3(1.,.9,.74),uHit*.6),c.a);oG=vec4(.5,.5,z,c.a);}` })); m.position.set(x, y, z); m.rotation.y = YAW; m.renderOrder = 3; scene.add(m);
    const sm = new THREE.Mesh(new THREE.CylinderGeometry(.3, .24, 1.9, 10).translate(0, .95, 0), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })), arm = new THREE.Mesh(new THREE.BoxGeometry(1.5, .2, .2).translate(0, 1.5, 0), sm.material); for (const q of [sm, arm]) { q.layers.set(1); m.add(q); }
    const c = { x, z, r: .4, h: 2, y, disc: true }; game.cols.push(c); game.dummies.push({ x, z, c, m, hp: 320, max: 320, tx: 0, tz: 0, vx: 0, vz: 0, dead: 0, hit: 0, r: .4, bar: 0, bend: (a, b) => u.uB.value.set(a * Math.SQRT1_2 - b * Math.SQRT1_2, a * Math.SQRT1_2 + b * Math.SQRT1_2).multiplyScalar(1.5) }); }
  game.grid();
  const alive = window.__alive = await wake({ game, land, U, scene, cam, yaw: YAW, hgt: heightAt, size: () => W / H, image, snd });
  // the ringers: one waits at the top of the steps, two among the graves, one on Lantern Row
  for (const [x, z, f] of TEST?.foes || land.D.lab?.foes || (land.D.lab?.herd ? Array(7).fill([0, 9, 0]) : [[-4.6, -21.2, .5], [17.6, -22.6, -.9], [20.6, -29.2, -.5], [-24.5, 1.2, 1.4], [-46, 80.7, 1.6], [-52.5, 74.5, 1.4], [-43.5, 90, 2.4], [-44.6, 56.6, 1.1], [-38.6, 59.6, .9]])) { const b = new Bellwraith(scene, x, z, f, heightAt); b.veil.uF.value = FULL; game.foes.push(b); }
  // coffins nobody buried. They are not empty
  for (const [x, z, f] of TEST?.hounds || land.D.lab?.hounds || (land.D.lab?.herd ? Array(7).fill([0, 9, 0]) : HOUNDS)) { const b = new Hound(scene, x, z, f, heightAt); b.veil.uF.value = FULL; game.foes.push(b); }
  const solo = TEST?.fight || window.__fight || new URLSearchParams(location.search).get('fight'); // a boss alone: nobody else walks about
  if (land.D.lab?.herd && !TEST?.foes && !solo) { const all = game.foes.splice(0); new Herd(game, land.D.lab.herd, [all.filter(f => !f.hound), all.filter(f => f.hound)]); }
  game.start = s0; game.oven = [13.2, -5.2]; game.wells = [game.oven, ...(land.D.lab?.wells || [[-98.5, 9.6, 3.6]])]; game.onRise = () => { const [x, y] = toPx(...(game.start || s0)); eye[0] = x; eye[1] = y; };
  if (land.D.lab?.fires2) { new Fires(game, land.D.lab.fires2, snd, heightAt, !TEST || TEST.save, land.D.lab.open).onGo = () => { const [x, y] = toPx(game.pos.x, game.pos.y, game.pos.z); eye[0] = x; eye[1] = y; lean[0] = lean[1] = 0; }; }

  await crowIn(scene, game, FULL, heightAt, s0); await ladyIn(scene, game, FULL, heightAt, s0); // the boss of the Drowned Choir. Alone at ?fight=lady
  /* ---- frame ---- */
  const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }, main = new THREE.WebGLRenderTarget(4, 4, { ...o, count: 2, samples: TEST ? 0 : 4 }), glow = [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, { ...o, depthBuffer: false })); main.textures[1].minFilter = main.textures[1].magFilter = THREE.NearestFilter;
  const sh = shadowTarget(1024), sun = new THREE.OrthographicCamera(-8, 8, 8, -8, 1, 260); sun.layers.set(1); U.uSh.value = sh.depthTexture; const big = shadowTarget(8);
  const ps = new THREE.Scene(), oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), tri = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); ps.add(tri); const pass = (fs, u) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'out vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'precision highp float;in vec2 v;out vec4 o;' + fs });
  const blur = pass(`uniform sampler2D t;uniform vec2 d;uniform float th;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-6;i<=6;i++){float k=exp(-float(i*i)/14.);vec3 s=min(texture(t,v+d*float(i)).rgb,vec3(1.6));c+=k*s*smoothstep(th,th+.45,max(s.r,s.g));w+=k;}o=vec4(c/w,1.);}`, { t: { value: null }, d: { value: new THREE.Vector2() }, th: { value: .75 } });
  const fin = pass(`uniform sampler2D t,g,b;uniform vec2 px,res;uniform float uT,frame,dim,k,daze;${NOISE}
    vec3 nv(vec4 a){vec2 p=a.xy*2.-1.;return vec3(p,sqrt(max(0.,1.-dot(p,p))));}
    void main(){vec3 c=texture(t,v).rgb;if(daze>0.){float e=daze*daze;vec2 s=vec2(cos(uT*13.),sin(uT*9.)*.6)*.011*e;c=mix(c,vec3(texture(t,v+s*1.25).r,texture(t,v+s).g*.5+texture(t,v-s).g*.5,texture(t,v-s*1.25).b),min(1.,e*2.4));float m=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(m)*vec3(1.08,.96,.84),e*.55);}vec4 a=texture(g,v);float z=a.z*100.,ln=0.,cr=0.;
      for(int i=0;i<8;i++){float an=float(i)*.7854;vec2 d=vec2(cos(an),sin(an))*px*k;vec4 q=texture(g,v+d);ln=max(ln,smoothstep(.5,2.,z-q.z*100.)*step(200.,z)*step(.02,q.z));if(z<200.&&z>.1&&q.z<2.&&q.z>.001)cr=max(cr,smoothstep(.02,.05,abs(q.w-a.w))*.6+smoothstep(.55,1.1,1.-dot(nv(a),nv(q)))*.2);}
      c*=1.-ln*.93;c*=1.-cr*.7;c+=texture(b,v).rgb*.42;
      vec2 p=v*res*(1080./res.y);float gr=h21(floor(p)+.5);float L=dot(c,vec3(.3,.59,.11));c*=1.+(gr-.5)*.13;
      vec2 u=v*2.-1.;c*=1.-smoothstep(.65,1.9,dot(u,u))*.3;c*=1.-dim;o=vec4(c,1.);}`, { t: { value: null }, g: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() }, res: { value: new THREE.Vector2() }, uT: U.uT, frame: { value: 0 }, dim: { value: 0 }, k: { value: 1 }, daze: { value: 0 } });
  const run = (m, to) => { tri.material = m; r.setRenderTarget(to); r.render(ps, oc); };
  let hush = 0, W = 1, H = 1, scale = TEST?.scale ?? 1, started = false, zoom = 1.25, zs = 1.25, live = 0, flash = 0, next = 12, acc = 0, fr = 0; const eye = [1250, 330], lean = [0, 0];
  const size = () => { W = innerWidth; H = innerHeight; const q = Math.min(devicePixelRatio || 1, 1.5) * scale, w = Math.round(W * q), h = Math.round(H * q); r.setSize(w, h, false); main.setSize(w, h); glow.forEach(g => g.setSize(w >> 2, h >> 2)); fin.uniforms.px.value.set(1 / w, 1 / h); fin.uniforms.res.value.set(w, h); U.uRes.value.set(w, h); }; addEventListener('resize', size); size();
  const basis = { f: [-Math.sin(YAW), -Math.cos(YAW)], r: [Math.cos(YAW), -Math.sin(YAW)] };
  // point the live camera at a window of the sheet. It stands DIST in front of the ground there, so depth means the same everywhere
  const VW = [0, 0, 1, 1], look = (x, y, w, h) => { VW[0] = x; VW[1] = y; VW[2] = w; VW[3] = h; base.uV.value.set(x, y, w, h); const a = (x + w / 2 - PW / 2) / PXU, b = (PH / 2 - y - h / 2) / PXU, c = Math.SQRT1_2, sp = Math.sin(PITCH), cp = Math.cos(PITCH), p = [AT[0] + c * a - c * sp * b, AT[1] + cp * b, AT[2] - c * a - c * sp * b], t = (game.pos.y - p[1]) / BACK[1] + DIST; cam.position.set(p[0] + BACK[0] * t, p[1] + BACK[1] * t, p[2] + BACK[2] * t); cam.left = -w / 2 / PXU; cam.right = -cam.left; cam.top = h / 2 / PXU; cam.bottom = -cam.top; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); LIVE.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); };
  const VISTA = [[-46, 80.7, 17, 0, 0, 1.3], [-41.9, 57.7, 8, 0, -60, 1.2], [-138, -12, 13, 60, -330, 1.45], [8, -136, 15, 0, -170, 1.3], [131, -15, 12, 0, -120, 1.2], [-12, 152, 11, -60, -90, 1.25]], VIEWS = land.D.lab?.views || VISTA; let vis = [0, 0, 1];
  const view = dt => { zoom = Math.max(.62, Math.min(1.9, zoom + input.wheel * .07)); input.wheel = 0; zs += (zoom - zs) * Math.min(1, dt * 7); const asp = W / H, fit = Math.min(PH, PW / asp), wide = Math.min(fit, 1450), e = started ? 1 - Math.exp(-live * 1.6) : 0; { let a = 0, b = 0, z = 1; if (started) for (const [X, Z, R, dx, dy, q] of VIEWS) { const k = 1 - Math.min(1, Math.max(0, (Math.hypot(game.pos.x - X, game.pos.z - Z) - R * .45) / (R * .75))), s = k * k * (3 - 2 * k); a += dx * s; b += dy * s; z = land.D.lab ? Math.max(z, 1 + (q - 1) * s) : z + (q - 1) * s; } if (game.frame) { a = b = 0; z = game.frame.k; } const f = Math.min(1, dt * 1.6); vis[0] += (a - vis[0]) * f; vis[1] += (b - vis[1]) * f; vis[2] += (z - vis[2]) * f; } let h = Math.min(fit, (wide + (610 - wide) * e) * (started ? zs * vis[2] * (1 + .15 * (game.stride || 0)) : 1)); if (started) h = Math.min(h, 1240, 1960 / asp); let w = h * asp; const [hx, hy] = (([a, b]) => [a + (alive.feel?.lead[0] || 0), b + (alive.feel?.lead[1] || 0)])(toPx(game.pos.x, game.pos.y + .9, game.pos.z)), tx = started ? hx + vis[0] : 1250 + Math.sin(U.uT.value * .07) * 260, ty = started ? hy + vis[1] : 330 - Math.sin(U.uT.value * .05) * 120, f = Math.min(1, dt * 5); let ox = 0, oy = 0; if (started && !game.fallen) { let b = 10; for (const q of game.foes) if (q.on && !q.dead && q.state !== 'sleep' && q.state !== 'home') { const d = Math.hypot(q.x - game.pos.x, q.z - game.pos.z) / (q.sight || 1); if (d < b) { b = d; const [fx, fy] = toPx(q.x, q.y + (q.eyes || 1), q.z); ox = (fx - hx) * .34; oy = (fy - hy) * .34; } } if (game.frame) { ox = game.frame.x; oy = game.frame.y; } } lean[0] += (ox - lean[0]) * Math.min(1, dt * 2.2); lean[1] += (oy - lean[1]) * Math.min(1, dt * 2.2); eye[0] += (tx + lean[0] - eye[0]) * f; eye[1] += (ty + lean[1] - eye[1]) * f; let x = Math.max(-X0, Math.min(PW - X0 - w, eye[0] - w / 2)), y = Math.max(-Y0, Math.min(PH - Y0 - h, eye[1] - h / 2)); if (!calm) { const [kx, kz] = game.kick, z = 1 - game.punch * .022; x += (w - w * z) / 2; y += (h - h * z) / 2; w *= z; h *= z; x += (kx * basis.r[0] + kz * basis.r[1]) * h / 610; y -= (kx * basis.f[0] + kz * basis.f[1]) * .69 * h / 610; x = Math.max(-X0, Math.min(PW - X0 - w, x)); y = Math.max(-Y0, Math.min(PH - Y0 - h, y)); } y += Y0; look(x + X0, y, w, h); base.uSharp.value = main.height > h * 1.05 ? 1 : 0; fin.uniforms.k.value = Math.max(.7, main.height / h * .95); };
  const ray = new THREE.Raycaster(), nd = new THREE.Vector2(), aim = () => { nd.set(input.mx / W * 2 - 1, 1 - input.my / H * 2); const w = toWorld(VW[0] + (nd.x * .5 + .5) * VW[2] - X0, VW[1] + (.5 - nd.y * .5) * VW[3] - Y0); game.aim.set(...w); }; void ray;
  game.hero.veil.uF.value = FULL; const none = ground.far.material.uniforms.m.value, hide = (v, p, tall) => { const [x, y] = toPx(p.x, p.y + .7, p.z), [, y2] = toPx(p.x, p.y + tall, p.z), a = ground.plan(x + X0, y + Y0), b = ground.plan(x + X0, y2 + Y0); v.m.value = a?.on ? a.b : none; v.m2.value = b?.on ? b.b : none; v.uO.value.set((a || 0).i || 0, (a || 0).j || 0, (b || 0).i || 0, (b || 0).j || 0); };
  const step = dt => { U.uT.value += dt; if (started) { live += dt; if (!input.stick[0] && !input.stick[1]) aim(); } if (game.paused) game.spells.shine(dt); else { game.update(dt, input, basis); alive.update?.(dt); game.herd?.update(dt); game.fires?.update(dt); } hush += ((game.paused ? .5 : game.rite && game.rite < .95 ? .55 : 0) - hush) * Math.min(1, dt * 6); hero.value.copy(game.pos); game.hero.veil.uAt.value.copy(game.pos); hide(game.hero.veil, game.pos, 1.95); view(dt); { const [vx, vz] = game.vel, l = Math.hypot(vx, vz) > 1 ? 1 / Math.hypot(vx, vz) : 0; ground.update(VW, (vx - vz) * .7071 * l, (vx + vz) * .7071 * l); } fin.uniforms.dim.value = Math.max(game.dim, hush); fin.uniforms.daze.value = calm ? 0 : game.daze;
    { const L = game.foes.filter(f => f.on && f.markK > .01); for (let i = 0; i < 2; i++) { const f = L[i]; if (f) base.uEr.value[i].set(f.mark.x, f.mark.y, f.mark.z, f.markK); else base.uEr.value[i].w = 0; } }
    { const L = game.foes.filter(f => f.on && f.line); for (let i = 0; i < 3; i++) { const l = L[i]?.line; if (l) { base.uLa.value[i].set(l.x, l.y, l.z, l.L); base.uLb.value[i].set(l.dx, l.dz, l.w, l.p); } else base.uLa.value[i].w = 0; } }
    for (let i = 0; i < 6; i++) { const w = game.waves[i], e = w || game.echoes[game.echoes.length - 1 - i + game.waves.length]; if (w) { base.uWv.value[i].set(w.x, w.y, w.z, w.r); base.uWk.value[i].set(w.k, w.R, Math.min(1.25, w.big), 0); } else if (e) { base.uWv.value[i].set(e.x, e.y, e.z, e.r); base.uWk.value[i].set(e.k, e.R, e.probe ? .7 : .3, 1); } else base.uWv.value[i].w = 0; }
    { const seen = game.foes.filter(f => f.on), tl = seen.filter(f => f.tell), lit = seen.slice().sort((a, b) => b.glow - a.glow); for (let i = 0; i < 3; i++) { const t = tl[i]?.tell; if (t) { base.uTl.value[i].set(t.x, t.y, t.z, t.R); base.uTp.value[i] = t.p; } else base.uTl.value[i].w = 0; } for (let i = 0; i < 4; i++) { const f = seen[i]; if (f && !f.dead) base.uFo.value[i].set(f.x, f.y, f.z, 1); else base.uFo.value[i].w = 0; } for (let i = 0; i < 2; i++) { const f = lit[i], a = f && f.glow > .02 ? f.glow : 0; U.uDL.value[2 + i].set(0, 0, 0, 0); if (a) { U.uDL.value[2 + i].set(f.lampAt.x, f.lampAt.y - .15, f.lampAt.z, 3.4 + Math.min(1.6, a) * 2.4); U.uDC.value[2 + i].set(.62, .34, .11).multiplyScalar(Math.min(1.7, a)); } } for (const f of seen) { f.veil.uAt.value.set(f.x, f.y, f.z); hide(f.veil, f, f.hound ? 1.6 : 2.9); } } { const c = toWorld(eye[0], eye[1]); rm.uniforms.uC.value.set(c[0], 12, c[2]); } const p = game.pos; const lp = game.hero.lamp; { const m = game.spells.lamp, q = m.k, h = game.spells.hand, f = .92 + .08 * Math.sin(U.uT.value * 31); U.uDL.value[0].set(lp.x + (h.x - lp.x) * q, lp.y + (h.y - lp.y) * q, lp.z + (h.z - lp.z) * q, 3.6 + 2.8 * q); U.uDC.value[0].set(.7 + (m.c[0] * f - .7) * q, .40 + (m.c[1] * f - .40) * q, .17 + (m.c[2] * f - .17) * q); } const fl = game.flash; U.uDL.value[1].set(fl.x, fl.y, fl.z, 4.5); U.uDC.value[1].set(...(fl.v ? [.42, .12, .78] : fl.p ? [.50, .47, .74] : [.55, .36, .2])).multiplyScalar(fl.k > .02 ? fl.k : 0); next -= dt; if (next < 0) { next = 45 + Math.random() * 50; if (!calm) flash = 1; snd.thunder(.6 + Math.random()); } flash = Math.max(0, flash - dt * 1.9); U.uFlash.value = (flash > .72 || (flash < .5 && flash > .34) ? flash : flash * .3) * .7; if (started) { map.walk(game.pos); ui.update(dt, game); snd.listen(p.x, p.z, basis.r); } };
  const draw = () => { const p = game.pos; sun.position.copy(p).addScaledVector(U.uMoon.value, 130); sun.lookAt(p); sun.updateMatrixWorld(true); scene.overrideMaterial = depthMat; r.setRenderTarget(sh); r.clear(); r.render(scene, sun); scene.overrideMaterial = null; const near = game.foes.filter(f => f.on); game.hero.shadow(1); near.forEach(f => f.shadow(1)); sun.layers.set(2); r.render(scene, sun); sun.layers.set(1); game.hero.shadow(0); near.forEach(f => f.shadow(0)); U.uShM2.value.multiplyMatrices(sun.projectionMatrix, sun.matrixWorldInverse); U.uSh2.value = sh.depthTexture; U.uShM.value.copy(U.uShM2.value); U.uSh.value = big.depthTexture; r.setRenderTarget(main); r.clear(); r.render(scene, cam); const [c, g] = main.textures; blur.uniforms.t.value = c; blur.uniforms.th.value = .8; blur.uniforms.d.value.set(5 / main.width, 0); run(blur, glow[0]); blur.uniforms.t.value = glow[0].texture; blur.uniforms.th.value = -.5; blur.uniforms.d.value.set(0, 5 / main.height); run(blur, glow[1]); fin.uniforms.t.value = c; fin.uniforms.g.value = g; fin.uniforms.b.value = glow[1].texture; run(fin, null); };
  r.setRenderTarget(big); r.clear();
  const setMode = c => { game.clickMove = c; $('m-click').setAttribute('aria-pressed', c); $('m-keys').setAttribute('aria-pressed', !c); }, setSnd = () => { const q = snd.toggle(); $('b-snd').textContent = q ? 'Sound on' : 'Sound off'; $('b-snd').setAttribute('aria-pressed', q); }; $('m-keys').onclick = e => { setMode(false); e.currentTarget.blur(); }; $('m-click').onclick = e => { setMode(true); e.currentTarget.blur(); }; $('b-snd').onclick = e => { setSnd(); e.currentTarget.blur(); }; $('b-rain').onclick = e => { const q = snd.toggleRain(); e.currentTarget.setAttribute('aria-pressed', q); e.currentTarget.textContent = q ? 'On' : 'Off'; e.currentTarget.blur(); }; $('b-rain').setAttribute('aria-pressed', snd.rain); $('b-rain').textContent = snd.rain ? 'On' : 'Off'; for (const b of document.querySelectorAll('#side button,#panel button')) b.addEventListener('click', () => snd.book()); input.onKey = c => { if (c === 'KeyM') setSnd(); if (c === 'KeyP') openTree(); if (c === 'KeyI') openItems(); if (c === 'Tab') openMap(); };
  const map = new WorldMap(game, toPx, snd, land.D.zones, TEST && !TEST.save), openMap = () => { if (!started || game.paused || game.fallen || game.rite || map.open) return; input.live = false; input.drop(); $('panel').hidden = true; map.show(); }; map.onFind = z => { if (game.level > 1) { game.gain(40); } }; map.onClose = () => { input.live = true; canvas.focus({ preventScroll: true }); }; $('b-map').onclick = e => { openMap(); e.currentTarget.blur(); };
  // the tree: opened with P, spent anywhere, and kept in this browser together with your level
  const tree = new Tree(game, snd, ui), KEY = 'blessed.save.1', keep = () => { if (TEST && !TEST.save) return; try { localStorage.setItem(KEY, JSON.stringify({ level: game.level, xp: Math.round(game.xp), gear: game.gear.save(), bonus: tree.bonus, has: tree.n ? [...tree.has].slice(1) : tree.want })); } catch { /* private window: it lasts until the page closes */ } }, badge = () => { const n = tree.n ? tree.points : 3 * (game.level - 1); $('b-tree').textContent = n > 0 ? `Tree  ${n}` : 'Tree'; $('b-tree').classList.toggle('new', n > 0); };
  const openItems = cabinet(game, input, () => { input.live = true; canvas.focus({ preventScroll: true }); }, keep);
  $('b-items').onclick = openItems; bareKeys(game, input);
  const pause = $('pause'), panel = $('panel'), choices = $('choices');
  function openMenu() {
    if (!started || !input.live || game.paused || game.fallen || game.rite) return;
    input.live = false; input.drop(); game.paused = true;
    pause.showModal();
  }
  function controls(show) {
    choices.hidden = show; panel.hidden = !show;
    $(show ? 'controls-back' : 'b-controls').focus();
  }
  const heroes = $('heroes'), who = chooser(game, keep, () => draw());
  function people(show) { choices.hidden = show; heroes.hidden = !show; if (show) { who.mark(); who.focus(); } else $('b-heroes').focus(); }
  $('b-heroes').onclick = () => people(true);
  $('heroes-back').onclick = () => people(false);
  $('b-help').onclick = openMenu;
  $('continue').onclick = () => pause.close();
  $('b-controls').onclick = () => controls(true);
  $('controls-back').onclick = () => controls(false);
  for (const id of ['armoury','bestiary']) {
    const box = $(id), frame = box.querySelector('iframe');
    $('b-'+id).onclick = () => {
      if (!frame.hasAttribute('src')) frame.src = frame.dataset.src;
      box.showModal();
      frame.focus();
    };
  }
  addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    if (e.repeat) { e.preventDefault(); return; }
    if (input.live) { e.preventDefault(); openMenu(); }
  });
  pause.oncancel = e => {
    if (!panel.hidden) { e.preventDefault(); controls(false); }
    if (!heroes.hidden) { e.preventDefault(); people(false); }
  };
  pause.onclose = () => {
    game.paused = false; input.drop(); input.live = true;
    canvas.focus({ preventScroll: true });
  };
  const openTree = () => { if (!started || game.paused || game.fallen || game.rite || tree.open) return; input.live = false; input.drop(); $('panel').hidden = true; tree.show(); };
  // The run order only changes on respawn. Keep the main save's allocation IDs and gear format intact.
  game.tree = tree;
  const resetCamera = game.onRise;
  game.onRise = () => { tree.startRun(); resetCamera(); };
  if (!TEST || TEST.save) {
    const runKey = KEY + '.rings';
    try {
      const current = JSON.parse(localStorage.getItem(KEY));
      if (current) tree.savedRun = JSON.parse(localStorage.getItem(runKey));
      if (current?.level === 1) {
        tree.bonus = +current.bonus || 0;
        tree.want = Array.isArray(current.has) ? current.has : [];
      }
    } catch { /* storage unavailable or old save */ }
    tree.onRun = run => { try { localStorage.setItem(runKey, JSON.stringify(run)); } catch { /* private window */ } };
  }
  tree.bind(() => { input.live = true; canvas.focus({ preventScroll: true }); }); tree.onChange = () => { badge(); keep(); }; $('b-tree').onclick = e => { openTree(); e.currentTarget.blur(); };
  game.onPoints = n => { badge(); keep(); if (n && !game.told.points) { game.told.points = 1; ui.caption({ n: 'You have points to spend', d: document.body.classList.contains('touch') ? 'Open the tree with the button at the top.' : 'Press P to open the tree.' }, 4.5); } };
  let old = null; if (!TEST || TEST.save) try { old = JSON.parse(localStorage.getItem(KEY)); } catch { /* nothing kept */ } if (old?.level > 1) { game.level = Math.min(400, old.level | 0); game.xp = +old.xp || 0; tree.bonus = +old.bonus || 0; tree.want = Array.isArray(old.has) ? old.has : []; }
  if (old?.gear) { game.gear = new Equipment(old.gear); game.equip(game.gear.primary); }
  const grown = tree.load().then(() => { game.hp = game.maxHp; game.mana = game.maxMana; game.P.ward = game.P.max; for (const f of game.foes) if (f.state === 'sleep' && f.hp === f.max) game.wakeUp(f); badge(); }).catch(() => {}); badge();
  $('b-new').onclick = e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Sure? Everything is lost'; setTimeout(() => { delete b.dataset.sure; b.textContent = 'Start again from level 1'; }, 2600); return; } try { localStorage.removeItem(KEY); } catch { /* nothing kept */ } location.reload(); };
  input.bindTouch($('stick'), document.querySelectorAll('.sk')); if (matchMedia('(hover:none) and (pointer:coarse)').matches) { document.body.classList.add('touch'); $('stick').hidden = false; $('keys').innerHTML = '<li><b>Left thumb</b> walk</li><li><b>Right thumb</b> strike, roll</li>'; }
  const enter = () => { if (started) return; started = true; try { snd.start(); snd.ready.then(() => snd.town()).catch(() => {}); } catch (e) { console.warn('no sound', e); } $('title').style.opacity = 0; setTimeout(() => { $('title').hidden = true; }, 520); setTimeout(() => { document.body.classList.add('play'); input.live = true; canvas.focus({ preventScroll: true }); }, TEST ? 0 : 500); }; $('go').onclick = enter; const open = () => { $('go').disabled = false; say('Enter the town'); if (saved?.on) enter(); }; window.claude?.hot?.snapshot?.(() => ({ on: started })); if (TEST) open(); else { say('Tuning the bells'); Promise.race([snd.ready, new Promise(r => setTimeout(r, 4000))]).then(open, open); }
  view(.001); await ground.first(TEST ? [VW[0], VW[1], VW[2], VW[3]] : [1250 + X0 - 1500, 330 + Y0 - 850, 3000, 1700]); step(.001); game.spells.warm(true); draw(); game.spells.warm(false);
  if (TEST) { window.G = { alive, map, openMap, land, ground, VW, look, tree, grown, snd, base, fin, hgt: heightAt, cam, game, step, draw, enter, input, toWorld, toPx, U, live: v => { live = v; } }; step(.016); draw(); window.READY = true; return; }
  let t0 = performance.now(); const loop = now => { requestAnimationFrame(loop); const ms = Math.max(0, now - t0); t0 = now; if (pause.open || (tree.open && tree.pane)) return; step(Math.min(.05, ms / 1000)); draw(); if (ms < 200) { acc += ms; if (++fr >= 50) { const m = acc / fr; acc = fr = 0; if (m > 21 && scale > .6) { scale = Math.max(.6, scale * .86); size(); } else if (m < 11.5 && scale < 1) { scale = Math.min(1, scale * 1.08); size(); } } } }; requestAnimationFrame(loop);
}
if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data ?? {});
