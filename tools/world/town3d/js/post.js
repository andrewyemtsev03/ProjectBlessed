// post.js: finishes the frame. Contact shadow from the G-buffer, a hairline of ink where shapes
// overlap, rain-light on wet top edges, lantern bloom, then the grade and paper grain.
import * as THREE from 'three';
import { U } from './style.js';

const VS = `out vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
const pass = (fs, u) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: `precision highp float;in vec2 v;out vec4 o;\n` + fs, uniforms: u, depthTest: false, depthWrite: false });

export class Ink {
  constructor(r, samples) {
    this.r = r; const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    this.main = new THREE.WebGLRenderTarget(4, 4, { ...o, count: 2, samples });
    this.main.textures[1].minFilter = this.main.textures[1].magFilter = THREE.NearestFilter;
    this.refl = new THREE.WebGLRenderTarget(4, 4, o);
    this.b = [0, 1, 2, 3].map(() => new THREE.WebGLRenderTarget(4, 4, { ...o, depthBuffer: false }));
    this.flat = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
    this.aoT = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.scene = new THREE.Scene();
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); this.tri = new THREE.Mesh(g); this.tri.frustumCulled = false; this.scene.add(this.tri);
    const T = () => ({ value: null }), V = () => ({ value: new THREE.Vector2() });
    this.bright = pass(`uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 d=vec2(i%2,i/2)*2.-1.;c+=min(texture(t,v+d*px).rgb,vec3(1.6));}c*=.25;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(.9,1.3,l),1.);}`, { t: T(), px: V() });
    this.blur = pass(`uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture(t,v).rgb*.2;float w[4]=float[4](.17,.12,.075,.035);for(int i=0;i<4;i++){vec2 q=d*(float(i)*1.7+1.);c+=(texture(t,v+q).rgb+texture(t,v-q).rgb)*w[i];}o=vec4(c,1.);}`, { t: T(), d: V() });
    this.ao = pass(`uniform sampler2D tG;uniform vec2 px,tan2;uniform float uT;
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      vec3 P(vec2 u){float z=texture(tG,u).z*100.;return vec3((u*2.-1.)*tan2*z,-z);}
      void main(){vec4 g=texture(tG,v);float z=g.z*100.;if(z>170.){o=vec4(1.);return;}vec2 q=g.xy*2.-1.;vec3 n=vec3(q,sqrt(max(0.,1.-dot(q,q)))),p=P(v);float r0=h(gl_FragCoord.xy)*6.283,a=0.;
        for(int i=0;i<14;i++){float f=(float(i)+.5)/14.,an=float(i)*2.399+r0,R=mix(.12,2.1,f*f);vec2 u=v+vec2(cos(an),sin(an))*R/z/tan2*.5;vec3 d=P(u)-p;float l=length(d);a+=max(0.,dot(n,d/max(l,.001))-.12)*smoothstep(2.6,.3,l)*(1.2-f*.5);}
        o=vec4(clamp(1.-a/14.*2.6,0.,1.));}`, { tG: T(), px: V(), tan2: V(), uT: U.uT });
    this.ink = pass(`uniform sampler2D tC,tG,b1,b2,tA;uniform vec2 px;uniform float th,uT;uniform vec3 uFog;
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      vec3 nv(vec4 g){vec2 p=g.xy*2.-1.;return vec3(p,sqrt(max(0.,1.-dot(p,p))));}
      void main(){
        vec4 g=texture(tG,v);vec3 n=nv(g);float z=g.z*100.,z0=z,sil=0.,cr=0.,rim=0.;float lim=.3+(1.-n.z)*2.;
        vec2 D[4]=vec2[4](vec2(1,0),vec2(-1,0),vec2(0,1),vec2(0,-1));
        for(int i=0;i<4;i++){vec4 a=texture(tG,v+D[i]*px*th);float za=a.z*100.;sil=max(sil,smoothstep(lim,lim*3.,z0-za));cr=max(cr,smoothstep(.006,.02,abs(a.w-g.w))*.5+smoothstep(.25,.7,1.-dot(n,nv(a)))*.5);if(i!=3)rim=max(rim,smoothstep(lim*1.2,lim*4.,za-z0)*(i==2?1.:.35));}
        float far=1.-exp(-pow(max(z0-uFog.x,0.)/(uFog.y-uFog.x)*1.9,1.35));
        float ao=0.;for(int i=0;i<4;i++)ao+=texture(tA,v+(vec2(i%2,i/2)*2.-1.)*px*1.6).r;ao*=.25;
        vec3 c=texture(tC,v).rgb;float hot=smoothstep(.55,1.1,max(c.r,c.g));c*=mix(1.,mix(ao*ao,1.,hot),1.-far*.8);
        float br=n2(v/px*.21);float k=max(sil*.72,cr*.26)*(1.-far)*(1.-hot);c*=1.-k;
        c+=rim*vec3(.15,.19,.182)*smoothstep(.28,.75,br)*(1.-far*.8)*(1.-hot);
        c+=texture(b1,v).rgb*.20+texture(b2,v).rgb*.34;
        o=vec4(sqrt(clamp(c,0.,1.6)/1.6),1.);
      }`, { tC: T(), tG: T(), tA: T(), b1: T(), b2: T(), px: V(), th: { value: 1 }, uFog: U.uFog, uT: U.uT });
    this.print = pass(`uniform sampler2D t;uniform vec2 px,res;uniform float uT,frame,sat,dim;
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      vec3 s(vec2 p){vec3 c=texture(t,p).rgb;return c*c*1.6;}
      float l(vec3 c){return dot(c,vec3(.3,.59,.11));}
      void main(){
        // light antialias along the pen lines
        vec3 m=s(v);float a=l(s(v+px*vec2(-1,-1))),b=l(s(v+px*vec2(1,-1))),c=l(s(v+px*vec2(-1,1))),d=l(s(v+px*vec2(1,1))),q=l(m);
        vec2 r=vec2(-((a+b)-(c+d)),((a+c)-(b+d)));float rm=max((a+b+c+d)*.03,.008);r=clamp(r/(min(abs(r.x),abs(r.y))+rm),-6.,6.)*px;
        vec3 A=.5*(s(v+r*(1./3.-.5))+s(v+r*(2./3.-.5)));float lo=min(q,min(min(a,b),min(c,d))),hi=max(q,max(max(a,b),max(c,d)));vec3 C=(hi-lo)>.05?A:m;
        // grade: crushed warm blacks, teal shade against ochre light, dry pigment and dust
        C=C*1.36;C=C/(1.+max(vec3(0.),C-.55)*.55);float L=l(C);C=mix(vec3(L),C,sat);
        C=mix(C,C*C*(3.-2.*C),.42);C*=mix(vec3(.90,1.03,1.02),vec3(1.08,.985,.89),smoothstep(.06,.42,L));C=C+vec3(.017,.0145,.0125);
        vec2 p=v*res*(1080./res.y);float gr=h(floor(p)+.5),g=n2(p*.8)*.5+gr*.5;float mid=smoothstep(.02,.2,L)*(1.-smoothstep(.55,1.,L));
        C*=1.+(g-.5)*.42*mid;C*=1.+(n2(p*.13)-.5)*.10;C+=smoothstep(.90,.96,n2(p*.55))*.06*mid;C*=1.-smoothstep(.88,.95,n2(p*.62+50.))*.45*mid;
        vec2 u=v*2.-1.;float vg=dot(u*vec2(.72,.82),u*vec2(.72,.82));C*=1.-smoothstep(.35,1.4,vg)*.5;
        C*=1.-dim;
        // worn paper margin
        p=v*res;vec2 e=min(p,res-p);float w=res.y*.0056*frame,ed=min(e.x,e.y)+(n2(p*.06)-.5)*w*1.5+(n2(p*.31)-.5)*w*1.1;
        float cr=length(max(vec2(w*3.4)-e,0.))-w*2.2;ed=min(ed,w-cr*.6+(n2(p*.12)-.5)*w);
        vec3 pap=vec3(.80,.69,.49)*(.86+.2*g)*(1.-.25*n2(p*.02));
        C=mix(pap,C,smoothstep(w*.75,w*1.0,ed)*step(.001,frame)+(1.-step(.001,frame)));
        o=vec4(C,1.);}`, { t: T(), px: V(), res: V(), uT: U.uT, frame: { value: 1 }, sat: { value: .86 }, dim: { value: 0 } });
  }
  size(w, h, W, H) {
    this.main.setSize(w, h); this.refl.setSize(w >> 1, h >> 1); this.aoT.setSize(w >> 1, h >> 1); this.flat.setSize(w, h);
    this.b[0].setSize(w >> 2, h >> 2); this.b[1].setSize(w >> 2, h >> 2); this.b[2].setSize(w >> 4, h >> 4); this.b[3].setSize(w >> 4, h >> 4);
    U.uRes.value.set(w, h); this.w = w; this.h = h; this.W = W; this.H = H; this.ink.uniforms.th.value = Math.max(.8, h / 1080 * .95);
  }
  run(m, u, to) { for (const k in u) { const q = m.uniforms[k]; if (q.value?.isVector2) q.value.set(...u[k]); else q.value = u[k]; } this.tri.material = m; this.r.setRenderTarget(to); this.r.render(this.scene, this.cam); }
  finish(cam) {
    const { w, h, b } = this, [c, g] = this.main.textures;
    this.run(this.bright, { t: c, px: [1.5 / w, 1.5 / h] }, b[0]);
    this.run(this.blur, { t: b[0].texture, d: [4 / w, 0] }, b[1]); this.run(this.blur, { t: b[1].texture, d: [0, 4 / h] }, b[0]);
    this.run(this.blur, { t: b[0].texture, d: [16 / w, 0] }, b[3]); this.run(this.blur, { t: b[3].texture, d: [0, 16 / h] }, b[2]);
    const ty = Math.tan(cam.fov * Math.PI / 360); this.run(this.ao, { tG: g, px: [1 / w, 1 / h], tan2: [ty * cam.aspect, ty] }, this.aoT);
    this.run(this.ink, { tA: this.aoT.texture, tC: c, tG: g, b1: b[0].texture, b2: b[2].texture, px: [1 / w, 1 / h] }, this.flat);
    this.run(this.print, { t: this.flat.texture, px: [1 / w, 1 / h], res: [this.W, this.H] }, null);
  }
}
