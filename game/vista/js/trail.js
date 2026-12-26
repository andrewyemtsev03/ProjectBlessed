// Footprints. A map from above over the whole place: red = how deep the snow is pressed, green = the rim it pushed up. Falling snow fills it again.
import * as THREE from 'three';
import {HEAD} from './glsl.js';import {WET} from './material.js';
const N=2048,MAX=64;
export class Trail{constructor(r,place){this.r=r;const b=place.bounds,t=place.trail||{};this.rect=t.rect||[b.min[0],b.min[2],b.max[0]-b.min[0],b.max[2]-b.min[2]];this.t=new THREE.WebGLRenderTarget(N,N,{format:THREE.RGBAFormat,type:THREE.UnsignedByteType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false});
  WET.tTrail.value=this.t.texture;WET.uTrailR.value.set(...this.rect);WET.uTrailD.value=t.depth??.11;this.fill=t.fill??240;this.q=[];this.age=0;
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);this.a=new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4);this.b=new THREE.InstancedBufferAttribute(new Float32Array(MAX*2),2);g.setAttribute('aA',this.a);g.setAttribute('aB',this.b);
  const o={glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,transparent:true,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor};
  this.stamp=new THREE.Mesh(g,new THREE.RawShaderMaterial({...o,blendEquation:THREE.MaxEquation,uniforms:{uR:WET.uTrailR},vertexShader:`${HEAD}in vec3 position;in vec4 aA;in vec2 aB;/* x,z,angle,size | depth, kind */uniform vec4 uR;out vec2 vU;out vec2 vK;void main(){vU=position.xy*1.6;vK=aB;float c=cos(aA.z),s=sin(aA.z);vec2 q=vU*aA.w;vec2 p=aA.xy+vec2(c*q.x+s*q.y,-s*q.x+c*q.y);gl_Position=vec4((p-uR.xy)/uR.zw*2.-1.,0,1);}`,
   fragmentShader:`${HEAD}in vec2 vU,vK;out vec4 o;float el(vec2 p,vec2 r){return (length(p/r)-1.)*min(r.x,r.y);}void main(){float d;if(vK.y<.5){float a=el(vU-vec2(0.,.42),vec2(.36,.50)),b=el(vU+vec2(0.,.52),vec2(.30,.36));float h=sat(.5+.5*(b-a)/.3);d=mix(b,a,h)-.3*h*(1.-h);}else d=length(vU)-.9;float k=vK.y<.5?.16:.55;float e=smoothstep(k*.5,-k*.7,d);float rim=smoothstep(.0,.12,d)*smoothstep(.46,.14,d);o=vec4(e*vK.x,rim*vK.x*.8,0,0);}`}));
  this.fade=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.RawShaderMaterial({...o,blendEquation:THREE.ReverseSubtractEquation,vertexShader:`${HEAD}in vec3 position;void main(){gl_Position=vec4(position.xy,0,1);}`,fragmentShader:`${HEAD}out vec4 o;void main(){o=vec4(1./255.);}`}));
  for(const m of [this.stamp,this.fade])m.frustumCulled=false;this.cam=new THREE.Camera();const c=r.getClearColor(new THREE.Color()),al=r.getClearAlpha();r.setClearColor(0,0);r.setRenderTarget(this.t);r.clear();r.setClearColor(c,al);
  // tracks that were there before: walked along the lines of the place
  for(const l of t.paths||[]){let k=0,rest=0;for(let i=0;i<l.length-1;i++){const [x0,z0]=l[i],[x1,z1]=l[i+1],L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(x1-x0,z1-z0);for(let d=rest;d<L;d+=.42){const f=d/L,s=k++&1?1:-1;this.foot(x0+(x1-x0)*f+Math.cos(a)*.12*s+Math.sin(k*7.3)*.03,z0+(z1-z0)*f-Math.sin(a)*.12*s+Math.cos(k*5.1)*.03,a+s*.12+Math.sin(k*3.7)*.1,(t.old??.7)*(.8+.2*Math.sin(k*2.3)));}}}
  while(this.q.length)this.flush();}
 foot(x,z,a,depth=1){this.q.push([x,z,a,.15,depth,0]);this.q.push([x,z,a,.26,depth*.32,1]);}
 press(x,z,r,depth){this.q.push([x,z,0,r,depth,1]);}
 draw(m){const r=this.r,a=r.autoClear;r.autoClear=false;r.setRenderTarget(this.t);r.render(m,this.cam);r.autoClear=a;}
 flush(){const n=Math.min(MAX,this.q.length);if(!n)return;for(let i=0;i<n;i++){const s=this.q[i];this.a.setXYZW(i,s[0],s[1],s[2],s[3]);this.b.setXY(i,s[4],s[5]);}this.q.splice(0,n);this.a.needsUpdate=this.b.needsUpdate=true;this.stamp.geometry.instanceCount=n;this.draw(this.stamp);}
 step(dt){this.flush();this.age+=dt;if(this.age>this.fill/255){this.age=0;this.draw(this.fade);}}
}
