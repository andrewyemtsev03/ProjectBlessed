// snail.js: the Grave Snail. A mausoleum that somebody carries. This is his body and his paint, with the five moves he came with
// (tools/grave-snail on feature/enemies-grave-snail); he has no fight of his own yet. Shown in the Bestiary.
import * as THREE from 'three';
import { GLTFLoader } from '../lib/GLTFLoader.js';
import { U } from './style.js';
import { finish, finishOf, FIN_IN, FIN_OUT, LIGHT } from './finish.js';

let D = null;
export async function loadSnail(base = 'grave-snail/') { const L = await new GLTFLoader().loadAsync(base + 'Grave-Snail.glb'); L.scene.traverse(o => { if (o.isSkinnedMesh) D = { L, body: o }; }); await finishOf(base, D.body.geometry); }

const VERT = `
#include <skinning_pars_vertex>
${FIN_IN}in vec3 aC;out vec3 vW,vN,vV,vO,vC;out vec2 vU;
void main(){${FIN_OUT}mat4 m=modelMatrix;
  #ifdef USE_SKINNING
  m=modelMatrix*bindMatrixInverse*(getBoneMatrix(skinIndex.x)*skinWeight.x+getBoneMatrix(skinIndex.y)*skinWeight.y+getBoneMatrix(skinIndex.z)*skinWeight.z+getBoneMatrix(skinIndex.w)*skinWeight.w)*bindMatrix;
  #endif
  vO=position;vC=aC;vec4 w=m*vec4(position,1.);vW=w.xyz;vN=mat3(m)*normal;vU=uv;vec4 v=viewMatrix*w;vV=v.xyz;gl_Position=projectionMatrix*v;}`;
// The flesh is mother-of-pearl under slime, the stone is old and green, and something violet is awake inside
const FR = finish({ decl: 'in vec3 vC;uniform vec3 uCol,uFire,uSoul;uniform float uRo,uBody,uOpen;', rim: 'mix(vec3(.24,.28,.29),vec3(.42,.62,.60),K.y)',
  stuff: `nt=vec3(.5,.5,uRo);ro=uRo;al*=vC*uCol;float fl=K.y;if(uBody>.5){float g=dot(al,vec3(.33));h+=(1.-fl)*(p13*.012+n3(vO*29.)*.005);al=mix(al,al*vec3(.72,.76,.50),(1.-fl)*smoothstep(.50,.80,p5+max(G.y,0.)*.22)*.55);al*=1.+(edge*.5)*(1.-fl);ro=mix(ro,.13,fl);al=mix(al,mix(vec3(g),al,1.35),fl);h+=fl*n3(vO*vec3(20.,20.,7.))*.006;}`,
  glow: `if(uBody>.5){float v=max(dot(N,V),0.);vec3 pearl=.5+.5*cos(6.2832*(v*1.35+p5*.5+vec3(0.,.33,.62)));lit+=pearl*fl*pow(1.-v,1.4)*.16*(.4+ao)+vec3(.85,.95,.92)*fl*pow(max(dot(N,normalize(uMoon+V)),0.),70.)*.55;
   // the wreaths on the side walls are windows
   vec2 w=vec2(vO.z+.28,vO.y-.92);float r=length(w*vec2(1.,1.25)),win=smoothstep(.150,.11,r)*step(.45,abs(vO.x))*(1.-fl);lit+=vec3(.55,.24,.95)*win*(.35+.45*uOpen)*(.7+.5*n3(vec3(w*14.,uT*.7)));}
  {vec3 q=uSoul-W;float e=max(0.,1.-length(q)/1.7);lit+=al*vec3(1.5,.75,2.6)*uOpen*e*e*(.3+max(dot(N,normalize(q)),0.));}
  lit+=sp*K.y*1.5;lit+=uFire*(.85+.12*sin(uT*7.)+.08*sin(uT*17.3));` });
const KIND = { 'Chipped stone': [0, 0, 0, 0], 'Under arch': [0, 0, 0, 0], 'Mourning oak': [0, 0, 0, 1], 'Raised panels': [0, 0, 0, 1], 'Tarnished bronze': [1, 0, 0, 0], 'Worn edges': [1, 0, 0, 0], 'Blackened iron': [1, 0, 0, 0] };

export class GraveSnail {
  constructor(scene, x, z, face, hgt) {
    this.name = 'Grave Snail'; this.scene = scene; this.hgt = hgt; [this.x, this.z, this.face] = [x, z, face]; this.y = hgt(x, z); this.t = 0; this.state = 'sleep'; this.st = 0; this.on = false; this.root = D.L.scene; scene.add(this.root); this.parts = []; const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.needsUpdate = true; this.u = { uHit: { value: 0 }, uGone: { value: 0 }, uOpen: { value: 0 }, uSoul: { value: new THREE.Vector3() } }; this.leaf = this.root.getObjectByName('Vesper_door'); this.soul = this.root.getObjectByName('Soul_lantern'); this.shut = this.leaf.quaternion.clone();
    this.root.traverse(o => { if (!o.isMesh) return; const m = o.material, g = o.geometry, n = g.attributes.position.count, k = KIND[m.name] || [0, 0, 0, 0], fill = (c, v, K = Float32Array) => { const a = new K(n * c); for (let i = 0; i < a.length; i++) a[i] = v[i % c]; return new THREE.BufferAttribute(a, c); }; if (!g.attributes.aF) { g.setAttribute('aF', fill(4, [.8, .25, .15, 0])); g.setAttribute('aK', fill(4, k)); } if (!g.attributes.uv) g.setAttribute('uv', fill(2, [0, 0])); const cl = g.attributes.color; g.setAttribute('aC', cl ? new THREE.BufferAttribute(Float32Array.from({ length: n * 3 }, (_, i) => cl.array[(i / 3 | 0) * cl.itemSize + i % 3] / (cl.normalized ? cl.array instanceof Uint8Array ? 255 : 65535 : 1)), 3) : fill(3, [1, 1, 1]));
      const c = m.color.clone().convertLinearToSRGB(), e = m.emissive.clone().multiplyScalar(m.emissiveIntensity); if (m.map) m.map.colorSpace = THREE.NoColorSpace; o.material = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: VERT, fragmentShader: FR, uniforms: { ...U, ...LIGHT, ...this.u, uId: { value: .53 }, tC: { value: m.map || white }, tN: { value: white }, uCol: { value: c }, uFire: { value: new THREE.Vector3(e.r, e.g, e.b).multiplyScalar(m.name === 'Eternal flame' ? .42 : .8) }, uRo: { value: m.roughness }, uBody: { value: o === D.body ? 1 : 0 } } }); o.frustumCulled = false; this.parts.push(o); });
    this.mixer = new THREE.AnimationMixer(this.root); this.clips = D.L.animations; this.play('Processional_Crawl'); this.update(0);
  }
  play(name) { this.mixer.stopAllAction(); this.mixer.clipAction(this.clips.find(c => c.name === name)).reset().play(); }
  show(on) { this.root.visible = on; }
  update(dt) { this.t += dt; this.root.position.set(this.x, this.y, this.z); this.root.rotation.y = this.face; this.mixer.update(dt); this.root.updateMatrixWorld(true); this.u.uOpen.value = Math.min(1, this.leaf.quaternion.angleTo(this.shut) / 1.1); this.soul.getWorldPosition(this.u.uSoul.value); }
}
