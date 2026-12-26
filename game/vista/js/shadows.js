// Shadow maps: six faces per lamp in one texture array (distance in metres), one map for the moon, and two maps from above:
// what the rain hits first (roof) and what stands in the way at body height (walk). Drawn once, again when world.dirty is set.
import * as THREE from 'three';
import {HEAD} from './glsl.js';import {lights} from './pipeline.js';import {WET} from './material.js';
const VS=d=>`${HEAD}${d}in vec3 position;in vec2 uv;out vec3 vP;out vec2 vUv;
#ifdef INST
in mat4 instanceMatrix;
#endif
uniform mat4 modelMatrix,viewMatrix,projectionMatrix;void main(){mat4 m=modelMatrix;
#ifdef INST
 m=m*instanceMatrix;
#endif
 vec4 w=m*vec4(position,1.);vP=w.xyz;vUv=uv;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=(b)=>`${HEAD}in vec3 vP;in vec2 vUv;uniform vec3 uL;uniform sampler2D tC;uniform float uCut;out vec4 o;void main(){if(uCut>0.&&texture(tC,vUv).a<uCut)discard;${b}}`;
const mk=(b,cut)=>[0,1].map(i=>new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VS(i?'#define INST\n':''),fragmentShader:FS(b),uniforms:{uL:{value:new THREE.Vector3()},tC:{value:null},uCut:{value:0}},side:THREE.DoubleSide,blending:THREE.NoBlending}));
export class Shadows{
 constructor(r){this.r=r;this.dist=mk('o=vec4(length(vP-uL));');this.high=mk('o=vec4(vP.y);');this.cutM=new Map();
  this.cams=[[1,0,0,0,1,0],[-1,0,0,0,1,0],[0,1,0,0,0,1],[0,-1,0,0,0,1],[0,0,1,0,1,0],[0,0,-1,0,1,0]].map(a=>{const c=new THREE.PerspectiveCamera(90,1,.03,40);c.up.set(a[3],a[4],a[5]);c.lookAt(a[0],a[1],a[2]);return c});this.ortho=new THREE.OrthographicCamera();}
 size(tier,n){const s=tier.shadow;if(this.s!==s||this.n!==n){this.a?.dispose();this.a=new THREE.WebGLArrayRenderTarget(s,s,Math.max(1,n)*6,{format:THREE.RedFormat,type:THREE.FloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:true});this.s=s;this.n=n;}
  if(this.ms!==tier.moon){this.m?.dispose();this.m=new THREE.WebGLRenderTarget(tier.moon,tier.moon,{type:THREE.UnsignedByteType,depthBuffer:true});this.m.depthTexture=new THREE.DepthTexture(tier.moon,tier.moon,THREE.FloatType);this.m.depthTexture.minFilter=this.m.depthTexture.magFilter=THREE.NearestFilter;this.ms=tier.moon;}
  lights.tSh.value=this.a.texture;lights.uShRes.value=s;lights.tMoon.value=this.m.depthTexture;}
 swap(world,set,f,pick=m=>true){const back=[];world.solid.traverse(m=>{if(!m.isMesh)return;if(m.userData.noShadow&&set!==this.high||!pick(m)){if(m.visible){back.push([m,null]);m.visible=false;}return;}back.push([m,m.material]);const base=set[m.isInstancedMesh?1:0],src=m.material;let s=base;
   if(src.uniforms?.uAlpha?.value>0){const k=src.uuid+(set===this.high);s=this.cutM.get(k);if(!s){s=base.clone();s.uniforms.uL=base.uniforms.uL;s.uniforms.tC.value=src.uniforms.tC.value;s.uniforms.uCut.value=src.uniforms.uAlpha.value;this.cutM.set(k,s);}}m.material=s;});
  const a=this.r.autoClear;this.r.autoClear=true;const c=this.r.getClearColor(new THREE.Color()),al=this.r.getClearAlpha();f();this.r.setClearColor(c,al);this.r.autoClear=a;for(const [m,x] of back)if(x)m.material=x;else m.visible=true;}
 lamps(world,only){const r=this.r;this.swap(world,this.dist,()=>{r.setClearColor(new THREE.Color(999,999,999),1);world.lamps.forEach((l,i)=>{if(l.shadow===false||only&&!only.includes(i))return;for(const m of this.dist)m.uniforms.uL.value.copy(l.p);this.cams.forEach((c,f)=>{c.position.copy(l.p);c.near=l.near||.03;c.far=l.range;c.updateProjectionMatrix();c.updateMatrixWorld();r.setRenderTarget(this.a,i*6+f);r.render(world.solid,c);});});});}
 moon(world){const b=world.bounds,c=this.ortho,r=this.r,ce=b.getCenter(new THREE.Vector3()),R=b.getSize(new THREE.Vector3()).length()/2;const d=lights.uMoonDir.value;c.left=-R;c.right=R;c.top=R;c.bottom=-R;c.near=.1;c.far=R*4;c.up.set(0,1,0);c.position.copy(ce).addScaledVector(d,R*2);c.lookAt(ce);c.updateProjectionMatrix();c.updateMatrixWorld();lights.uMoonVP.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);
  this.swap(world,this.dist,()=>{r.setClearColor(0,0);r.setRenderTarget(this.m);r.render(world.solid,c);});}
 above(world,y,rtx,size){const b=world.bounds,c=this.ortho,r=this.r,ce=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3());c.left=-s.x/2;c.right=s.x/2;c.top=s.z/2;c.bottom=-s.z/2;c.near=0;c.far=y+5;c.up.set(0,0,-1);c.position.set(ce.x,y,ce.z);c.lookAt(ce.x,0,ce.z);c.updateProjectionMatrix();c.updateMatrixWorld();
  const t=rtx||new THREE.WebGLRenderTarget(size,size,{format:THREE.RGBAFormat,type:THREE.FloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:true});this.swap(world,this.high,()=>{r.setClearColor(new THREE.Color(-5,-5,-5),1);r.setRenderTarget(t);r.render(world.solid,c);});this.vp=new THREE.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);return t;}
 weather(world){this.roof=this.above(world,world.bounds.max.y+1,this.roof,1024);WET.tRoof.value=this.roof.texture;WET.uRoofVP.value.copy(this.vp);
  this.walkT=this.above(world,1.9,this.walkT,256);const d=new Float32Array(256*256*4);this.r.readRenderTargetPixels(this.walkT,0,0,256,256,d);const h=new Float32Array(65536);for(let i=0;i<65536;i++)h[i]=d[i*4];const b=world.bounds;
  world.heightAt=(x,z)=>{const u=(x-b.min.x)/(b.max.x-b.min.x),v=1-(z-b.min.z)/(b.max.z-b.min.z);if(u<0||v<0||u>=1||v>=1)return 9;let t=h[(v*256|0)*256+(u*256|0)];for(const s of world.place.solids||[])if(x>s[0]&&x<s[2]&&z>s[1]&&z<s[3])t=Math.max(t,s[4]??3);return t};}
}
