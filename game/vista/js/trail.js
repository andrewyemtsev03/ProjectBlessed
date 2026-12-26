// Footprints. A map from above over the whole place: red = how deep the snow is pressed, green = the rim it pushed up. Falling snow fills it again.
import * as THREE from 'three';
import {HEAD} from './glsl.js';import {WET} from './material.js';
const MAX=64;
export class Trail{constructor(r,place,N=2048){this.r=r;const b=place.bounds,t=place.trail||{};this.rect=t.rect||[b.min[0],b.min[2],b.max[0]-b.min[0],b.max[2]-b.min[2]];this.t=new THREE.WebGLRenderTarget(N,N,{format:THREE.RGFormat,type:THREE.UnsignedByteType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false});
  WET.tTrail.value=this.t.texture;WET.uTrailR.value.set(...this.rect);WET.uTrailD.value=t.depth??.11;this.fill=t.fill??240;this.q=[];this.age=0;
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);this.a=new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4);this.b=new THREE.InstancedBufferAttribute(new Float32Array(MAX*3),3);g.setAttribute('aA',this.a);g.setAttribute('aB',this.b);
  const o={glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,transparent:true,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor};
  this.stamp=new THREE.Mesh(g,new THREE.RawShaderMaterial({...o,blendEquation:THREE.MaxEquation,uniforms:{uR:WET.uTrailR},vertexShader:`${HEAD}in vec3 position;in vec4 aA;in vec3 aB;/* x,z,angle,size | depth, kind: -1 left boot, 0 right boot, 1 a round hollow, seed */uniform vec4 uR;out vec2 vU;out vec3 vK;void main(){vU=position.xy*1.6;vK=aB;float c=cos(aA.z),s=sin(aA.z);vec2 q=vU*aA.w;vec2 p=aA.xy+vec2(c*q.x+s*q.y,-s*q.x+c*q.y);gl_Position=vec4((p-uR.xy)/uR.zw*2.-1.,0,1);}`,
   fragmentShader:`${HEAD}in vec2 vU;in vec3 vK;out vec4 o;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   float cap(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 d=b-a;float t=sat(dot(p-a,d)/dot(d,d));return length(p-a-d*t)-mix(ra,rb,t);}
   void main(){vec2 p=vU;float w=n(p*3.1+vK.z*19.)-.5,w2=n(p*7.3+vK.z*31.)-.5;
    if(vK.y>.5){float d=length(vU)-.9+w*.35;o=vec4(smoothstep(.3,-.75,d)*vK.x,0,0,0);return;}
    float s=vK.y<-.5?-1.:1.;p.x*=s;// heel, waist, ball, toe: the outline of a sole, a little turned in
    float d=min(min(cap(p,vec2(-.02,-.70),vec2(.05,-.18),.265,.215),cap(p,vec2(.05,-.18),vec2(.0,.36),.215,.345)),cap(p,vec2(.0,.36),vec2(-.06,.68),.345,.255))+w*.07+w2*.035;
    float fl=mix(.80,1.,smoothstep(-.05,-.5,p.y))*mix(.86,1.,smoothstep(-.1,.35,p.y))+w2*.10;// heel and ball press deepest
    float e=smoothstep(.05,-.10,d)*fl;float drag=smoothstep(.16,.02,abs(p.x+.05+w*.2))*smoothstep(1.55,.9,p.y)*step(.6,p.y)*.30;
    float a=.45+.9*n(vec2(atan(p.x,p.y)*1.6+3.,vK.z*41.)),rim=smoothstep(-.02,.10,d)*smoothstep(.10+.42*a,.08,d);o=vec4(max(e,drag)*vK.x,rim*vK.x*.75*a,0,0);}`}));
  this.fade=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.RawShaderMaterial({...o,blendEquation:THREE.ReverseSubtractEquation,vertexShader:`${HEAD}in vec3 position;void main(){gl_Position=vec4(position.xy,0,1);}`,fragmentShader:`${HEAD}out vec4 o;void main(){o=vec4(1./255.);}`}));
  for(const m of [this.stamp,this.fade])m.frustumCulled=false;this.cam=new THREE.Camera();const c=r.getClearColor(new THREE.Color()),al=r.getClearAlpha();r.setClearColor(0,0);r.setRenderTarget(this.t);r.clear();r.setClearColor(c,al);
  // tracks that were there before: walked along the lines of the place
  for(const l of t.paths||[]){let k=0,rest=0;for(let i=0;i<l.length-1;i++){const [x0,z0]=l[i],[x1,z1]=l[i+1],L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(x1-x0,z1-z0);for(let d=rest;d<L;d+=.46){const f=d/L,s=k++&1?1:-1;this.foot(x0+(x1-x0)*f+Math.cos(a)*.12*s+Math.sin(k*7.3)*.03,z0+(z1-z0)*f-Math.sin(a)*.12*s+Math.cos(k*5.1)*.03,a+s*.12+Math.sin(k*3.7)*.1,(t.old??.7)*(.8+.2*Math.sin(k*2.3)),s);}}}
  while(this.q.length)this.flush();}
 foot(x,z,a,depth=1,side=1){this.q.push([x,z,a,.155,depth,side<0?-1:0]);this.q.push([x,z,a,.24,depth*.13,1]);}
 press(x,z,r,depth){this.q.push([x,z,0,r,depth,1]);}
 draw(m){const r=this.r,a=r.autoClear;r.autoClear=false;r.setRenderTarget(this.t);r.render(m,this.cam);r.autoClear=a;}
 flush(){const n=Math.min(MAX,this.q.length);if(!n)return;for(let i=0;i<n;i++){const s=this.q[i];this.a.setXYZW(i,s[0],s[1],s[2],s[3]);this.b.setXYZ(i,s[4],s[5],(s[0]*7.3+s[1]*3.1)%1);}this.q.splice(0,n);this.a.needsUpdate=this.b.needsUpdate=true;this.stamp.geometry.instanceCount=n;this.draw(this.stamp);}
 step(dt){this.flush();this.age+=dt;if(this.age>this.fill/255){this.age=0;this.draw(this.fade);}}
}
