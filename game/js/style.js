// style.js: the look. One material lights everything: sculpted surface maps, a cold moon,
// a baked map of lantern light, up to four moving lights, rain-wet highlights and grime.
// It writes colour plus a small G-buffer (normal, depth, part id) for post.js.
import * as THREE from 'three';
THREE.ColorManagement.enabled = false; // colours below are authored as they appear on screen

export const DEEP = { v: 4 }; // how far below the square the painting's heights begin
export const PAL = {
  ink: 0x14100f, mist: 0x5d726c, fogNight: 0x2f423f, parchment: 0xc9ad7c, ochre: 0xae8850, sand: 0xc2a272, bone: 0xe2d2ac,
  stone: 0x7c7463, stoneDark: 0x5a564b, stoneCold: 0x59605a, timber: 0x46372a, timberDark: 0x2f261f, plank: 0x6a543c,
  slate: 0x3a4341, slateBrown: 0x453a30, oxblood: 0x4c332a, moss: 0x5c6140, brick: 0x7c4632, iron: 0x3b3a38, gold: 0xb5843a, cream: 0xb9a57e, red: 0x7a3024, glow: 0xffa03a, glowHot: 0xffd070, straw: 0xc09a52, clay: 0x9c6b48,
};

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true;
export const U = {
  uTex: { value: null }, uNrm: { value: null }, uWarmFog: { value: 1 }, uLmK: { value: 1 }, uPud: { value: 0 }, uT: { value: 0 }, uHero: { value: v3(0, -99, 0) }, uKey: { value: .5 }, uMoon: { value: v3(-.5, .88, .52).normalize() }, uMoonCol: { value: new THREE.Color(.62, .78, .74) }, uAmb: { value: new THREE.Color(.10, .128, .126) }, uFlash: { value: 0 },
  uShM: { value: new THREE.Matrix4() }, uSh: { value: null }, uShM2: { value: new THREE.Matrix4() }, uSh2: { value: null },
  uLM: { value: blank }, uLMo: { value: new THREE.Vector4(0, 0, 1, 1) },
  uDL: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, -99, 0, .01)) }, uDC: { value: [0, 1, 2, 3].map(() => v3(0, 0, 0)) },
  uCut: { value: new THREE.Vector4(0, 0, 0, 0) }, uFog: { value: v3(46, 120, .9) }, uFogCol: { value: new THREE.Color(PAL.fogNight) },
  uRes: { value: new THREE.Vector2(1, 1) }, uRefl: { value: blank }, uMirror: { value: 0 }, uRain: { value: 1 },
};

const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.13+7.)*.3+vn(p*4.31+3.)*.15;}`;

const VERT = `
in vec4 aC; in vec4 aX; out vec3 vW,vN,vV; out vec4 vC; out vec2 vU; flat out vec4 vX;
uniform float uT,uMirror;
void main(){
  vec4 w=modelMatrix*vec4(position,1.);
  #ifdef INST
  w=modelMatrix*instanceMatrix*vec4(position,1.);
  #endif
  float s=aX.w/255.; if(s>0.){w.x+=sin(uT*1.9+w.y*1.3+w.z)*s*.22;w.z+=cos(uT*1.6+w.x*.8+w.y*1.1)*s*.18;}
  vW=w.xyz; if(uMirror>.5)w.y=-w.y;
  #ifdef INST
  vN=mat3(modelMatrix)*mat3(instanceMatrix)*normal; vC=vec4(aC.rgb*instanceColor,aC.a);
  #else
  vN=mat3(modelMatrix)*normal; vC=aC;
  #endif
  vU=uv; vX=aX; vX.x=fract(aX.x/255.+modelMatrix[3].x*.377+modelMatrix[3].z*.713);
  #ifdef FIXID
  vX.x=aX.x/255.;
  #endif
  #ifdef INST
  vX.x=fract(vX.x+float(gl_InstanceID)*.137);
  #endif
  vec4 v=viewMatrix*w; vV=v.xyz; gl_Position=projectionMatrix*v;
}`;

const FRAG = `
precision highp float; precision highp int; precision highp sampler2DArray; precision highp sampler2DShadow;
layout(location=0) out vec4 oC; layout(location=1) out vec4 oG;
in vec3 vW,vN,vV; in vec4 vC; in vec2 vU; flat in vec4 vX;
uniform sampler2DArray uTex,uNrm; uniform sampler2DShadow uSh,uSh2; uniform sampler2D uLM,uRefl;
uniform mat4 uShM,uShM2; uniform vec4 uLMo,uCut; uniform vec4 uDL[4]; uniform vec3 uDC[4];
uniform vec3 uMoon,uMoonCol,uAmb,uFog,uFogCol; uniform vec2 uRes; uniform float uT,uFlash,uMirror,uRain,uHit,uWarmFog,uLmK,uPud;
${NOISE}
float shadow(vec3 w){
  vec3 p=(uShM*vec4(w,1.)).xyz*.5+.5; float s=0.; const float e=.00036;
  s=texture(uSh,vec3(p.xy+vec2(-e,-e),p.z))+texture(uSh,vec3(p.xy+vec2(e,-e),p.z))+texture(uSh,vec3(p.xy+vec2(-e,e),p.z))+texture(uSh,vec3(p.xy+vec2(e,e),p.z)); s*=.25;
  vec3 q=(uShM2*vec4(w,1.)).xyz*.5+.5;
  if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&q.z<1.)s=min(s,texture(uSh2,q));
  return s;
}
float rings(vec2 p){ // rain rings on standing water
  float r=0.; for(int k=0;k<2;k++){vec2 q=p*(1.3+float(k)*.6)+float(k)*9.7,i=floor(q);float h=h21(i),t=fract(uT*(.8+h*.5)+h*7.);vec2 c=vec2(h21(i+3.),h21(i+8.))*.5+.25;float d=length(fract(q)-c);r+=smoothstep(.035,.0,abs(d-t*.24))*(1.-t);}
  return r*uRain;
}
void main(){
  int layer=int(vX.y+.5); vec3 W=vW;
  if(uMirror>.5&&W.y<.03)discard;
  if(uCut.w>.02&&uMirror<.5&&vX.z>.5&&vV.z>uCut.z+.8){ // open a hole in whatever hides the hero
    vec2 s=vV.xy*(uCut.z/vV.z)-uCut.xy; float r=length(s*vec2(1.,.82))+(vn(W.xy*2.+W.z)-.5)*.5;
    if(r<uCut.w)discard;
  }
  vec3 G=normalize(vN), V=normalize(cameraPosition-W); vec4 t=texture(uTex,vec3(vU,float(layer))); float h=t.a, em=vC.a;
  // sculpted relief
  vec2 nm=texture(uNrm,vec3(vU,float(layer))).rg*2.-1.; vec3 N=G;
  { vec3 a=dFdx(W),b=dFdy(W); vec2 c=dFdx(vU),d=dFdy(vU); vec3 bp=cross(b,G),ap=cross(G,a); vec3 T=bp*c.x+ap*d.x,B=bp*c.y+ap*d.y; float k=1./sqrt(max(max(dot(T,T),dot(B,B)),1e-12)); float st=layer==6?.55:layer==9?.28:1.; N=normalize(G+(T*nm.x+B*nm.y)*k*st*1.15); }
  bool ground=(layer==2||layer==8||layer==10||layer==12)&&G.y>.8; float up=max(G.y,0.);
  vec3 alb=vC.rgb*t.rgb*1.62;
  #ifndef HERO
  // years of weather: soot, rain streaks, damp at the foot of walls, moss where water sits
  vec2 q=abs(G.y)>.6?W.xz:vec2(dot(W.xz,vec2(-G.z,G.x)),W.y); float f1=fbm(q*.42+G.xz*3.), f2=fbm(q*1.7+11.);
  float wall=1.-abs(G.y); alb*=mix(.46,1.12,smoothstep(.28,.66,f1*.65+f2*.35));
  alb*=1.-.55*wall*smoothstep(.5,.82,vn(vec2(q.x*3.1,q.y*.22))*.7+vn(vec2(q.x*9.,q.y*.5))*.3)*step(em,.1);
  alb*=1.-.5*wall*exp(-max(W.y,0.)*.9);
  if(layer<2||layer==4||layer==5||layer==8||layer==13){ float ms=smoothstep(.56,.74,f2*.55+f1*.45+up*.01+.09*exp(-W.y*.7)-(h-.5)*.12); alb=mix(alb,vec3(.085,.098,.045)*(.6+t.g*1.5),ms*.72); }
  #endif
  // moon
  float gl=dot(G,uMoon), sh=gl>0.?shadow(W+G*.07):0., nl=max(dot(N,uMoon),0.)*sh;
  float brk=smoothstep(.03,.5,nl+(h-.5)*.2*step(.001,nl)); vec3 cool=uMoonCol*(nl*.42+brk*.16)*(1.+uFlash*3.);
  float gloss=mix(16.,64.,up), wet=mix(.32,1.,up); if(layer==9)wet+=.5; if(layer==6||layer==7)wet*=.35; if(layer==0||layer==3)wet*=.6; if(layer==4){wet*=.42;gloss=26.;} if(layer==13)wet*=.55;
  vec3 H=normalize(uMoon+V); vec3 spec=uMoonCol*pow(max(dot(N,H),0.),gloss)*sh*wet*.85*(1.+uFlash*2.);
  // lanterns, windows and fires, baked into a map
  vec4 lm=texture(uLM,(W.xz+G.xz*.5-uLMo.xy)*uLMo.zw)*vec4(uLmK); vec3 wc=vec3(0.);
  if(lm.r>.003){ vec3 d=vec3(lm.g/lm.r,lm.a/lm.r-W.y,lm.b/lm.r); float dv=abs(d.y); vec3 Ld=normalize(d);
    float I=lm.r*smoothstep(7.5,.8,dv); I=I/(1.+I*.32); I*=1.+.06*sin(uT*11.+W.x*.35)+.05*sin(uT*17.3+W.z*.5);
    float n=clamp(dot(N,Ld)*.92+.10,0.,1.)*smoothstep(-.35,.15,dot(G,Ld)); float x=I*n; x*=mix(.72,1.18,smoothstep(.2,.8,h));
    vec3 tint=mix(vec3(1.,.40,.13),vec3(1.,.63,.31),smoothstep(.05,.75,x)); wc=tint*(x*1.35+smoothstep(.1,.6,x)*.35);
    spec+=vec3(1.,.62,.28)*pow(max(dot(N,normalize(Ld+V)),0.),gloss*.8)*I*wet*1.25; }
  for(int i=0;i<4;i++){ vec3 d=uDL[i].xyz-W; float a=max(0.,1.-length(d)/uDL[i].w); if(a>0.){ vec3 Ld=normalize(d); a*=a; wc+=uDC[i]*a*(max(dot(N,Ld),0.)*1.5+.12); spec+=uDC[i]*a*pow(max(dot(N,normalize(Ld+V)),0.),gloss)*wet; } }
  vec3 amb=uAmb*(.55+.45*N.y)*(.55+h*.8)*(1.+uFlash*1.6);
  vec3 col=alb*(amb+cool+wc);
  float fr=pow(1.-max(dot(N,V),0.),4.); spec+=vec3(.17,.225,.22)*fr*(.25+up)*wet*(1.+uFlash*1.5);
  #ifdef HERO
  col+=alb*(.10+.12*max(N.y,0.)); spec+=vec3(.24,.30,.29)*pow(1.-max(dot(N,V),0.),3.)*smoothstep(-.1,.7,N.y)*.8;
  col=mix(col,vec3(.9,.78,.6),uHit*.6);
  #endif
  #ifdef PAINT // match the brush: solid blacks, stepped light, dry edges
  { col*=1.75; col+=alb*.10; float l=dot(col+spec*.6,vec3(.3,.55,.15)); float s=(floor(l*7.+(h-.5)*1.1+.35))/7.; col*=mix(1.,s/max(l,.02),.6); col*=mix(.45,1.,smoothstep(.02,.10,l)); spec=min(spec*smoothstep(.08,.30,dot(spec,vec3(.4))),vec3(.42,.42,.38)); }
  #endif
  float puddle=0.;
  if(ground&&uMirror<.5){
    float n=fbm(W.xz*.17+3.)+(fbm(W.xz*1.3)-.5)*.09; float lv=smoothstep(.50,.60,n+uPud); puddle=smoothstep(.42,.60,lv-(h-.45)*.55)*step(W.y,.12)*step(-.3,W.y); if(layer==12)puddle=1.; if(layer==10)puddle*=.8;
    float rg=rings(W.xz*1.35)*puddle; vec2 su=gl_FragCoord.xy/uRes; vec3 Nr=normalize(mix(N,G,puddle*(layer==12?.72:.93)));
    vec2 ds=vec2(Nr.x-Nr.z,-(Nr.x+Nr.z))*.055+rg*.004+(vec2(vn(W.xz*2.6+uT*.5),vn(W.xz*2.2+9.-uT*.4))-.5)*.006; float st=mix(.030,.012,puddle);
    vec3 R=vec3(0.); for(int i=0;i<8;i++)R+=min(texture(uRefl,su+ds+vec2(0.,(float(i)-1.)*st)).rgb,vec3(1.8)); R/=8.; float g0=step(W.y,.12);
    float film=(.30+.62*smoothstep(.35,.9,h))*(layer==10?.4:1.); // thin film of water on the high points
    col=mix(col*mix(1.,.62,g0),col*.16,puddle); col+=R*g0*mix(film*.62,.96,puddle); spec*=mix(1.,.25,puddle);
    if(layer==12)col=vec3(.022,.034,.034)+R*.85;
    col+=rg*vec3(.10,.13,.125)*(.4+R.r*3.);
  }
  col+=spec*(1.-em);
  vec3 gcol=vC.rgb*t.rgb*1.75*(1.+.05*sin(uT*7.+vX.x*40.)); if(layer==11)gcol*=.42+1.05*fbm(vec2(W.x+W.z,W.y)*.8+vX.x*9.); if(layer!=11)gcol=vC.rgb*(.6+t.g*.8);
  col=mix(col,gcol*1.25,smoothstep(0.,1.,em));
  // mist: deep in the distance, low in the streets, and lit by whatever burns inside it
  float dist=-vV.z, f=1.-exp(-pow(max(dist-uFog.x,0.)/(uFog.y-uFog.x)*1.9,1.35)); f*=uFog.z;
  float nz=fbm(W.xz*.085+vec2(uT*.05,uT*.02)); float low=exp(-max(W.y+.3,0.)*.42)*smoothstep(.36,.78,nz);
  f=clamp(f+low*.20*(1.-f),0.,.97)*(1.-em*.6);
  vec3 fc=uFogCol*(.62+.5*nz)*(1.+uFlash*1.4)+vec3(.62,.27,.09)*min(lm.r,1.2)*uWarmFog*exp(-abs(W.y-2.)*.25);
  col=mix(col,fc,f);
  oC=vec4(col,1.);
  vec3 vn3=normalize(mat3(viewMatrix)*mix(G,N,.35));
  oG=vec4(vn3.xy*.5+.5,dist*.01,ground?.5:vX.x);
  #ifdef NOINK
  oG=vec4(.5,.5,0.,0.);
  #endif
}`;

export function worldMaterial(defs = {}, extra = {}) {
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, defines: defs, uniforms: { ...U, uHit: { value: 0 }, ...extra } });
  mirrored.push(m); return m;
}
export const mirrored = []; // materials whose winding flips in the puddle pass

// depth-only material for the two moon shadow maps
export const depthMat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: `void main(){vec4 p=vec4(position,1.);
#ifdef USE_INSTANCING
p=instanceMatrix*p;
#endif
gl_Position=projectionMatrix*viewMatrix*modelMatrix*p;}`, fragmentShader: `precision highp float;out vec4 o;void main(){o=vec4(1.);}`, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 3 });

export function shadowTarget(size) {
  const rt = new THREE.WebGLRenderTarget(size, size, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const d = new THREE.DepthTexture(size, size, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; rt.depthTexture = d; return rt;
}

// painted night sky for the title view
export function skyMaterial() {
  const m = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, side: THREE.BackSide, depthWrite: false, uniforms: { ...U, uBolt: { value: 0 } },
    vertexShader: `out vec3 vD;uniform float uMirror;void main(){vD=position;vec4 w=modelMatrix*vec4(position,1.);if(uMirror>.5)w.y=-w.y;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec3 vD;uniform float uT,uFlash,uBolt,uMirror;${NOISE}
    float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,r=b-a;return length(q-r*clamp(dot(q,r)/dot(r,r),0.,1.));}
    void main(){vec3 d=normalize(vD);float y=d.y;vec2 a=vec2(atan(d.x,-d.z),y);
      vec2 p=vec2(a.x*2.3,y*3.6);vec2 k=vec2(fbm(p*1.1+uT*.012),fbm(p*1.1+7.3-uT*.009));float w=fbm(p*1.25+k*1.9);float w2=fbm(p*4.5+k*3.+2.);float c=w*.72+w2*.28;
      float lit=smoothstep(.36,.68,c);vec3 col=mix(vec3(.052,.070,.069),vec3(.255,.325,.305),lit);
      float g=exp(-pow((a.x+.12)*1.5,2.)-pow((y-.42)*2.3,2.));col*=.78;col+=vec3(.21,.265,.24)*g*(.4+lit*.9);
      col=mix(col,vec3(.24,.305,.285),smoothstep(.30,-.02,y)*.85);col*=1.-.55*smoothstep(.45,.95,y);
      col*=.94+.12*vn(p*38.);col+=uFlash*vec3(.20,.26,.25)*(.3+lit);
      if(uBolt>0.){vec2 b=vec2(-.36,.95);float g=1.;for(int i=0;i<9;i++){float f=float(i);vec2 n=b+vec2((h21(vec2(f,uBolt))-.5)*.13,-.075);float e=seg(a,b,n);g=min(g,e);if(i==3||i==5){vec2 k=n+vec2((h21(vec2(f,uBolt+4.))-.5)*.3,-.1);g=min(g,seg(a,n,k)*1.6);}b=n;}
        col+=vec3(.95,1.,.92)*smoothstep(.0034,.0010,g)*uFlash*1.6+vec3(.3,.4,.38)*exp(-g*22.)*uFlash;}
      col*=mix(1.,.5,uMirror);oC=vec4(col,1.);oG=vec4(.5,.5,2.,.0);}` });
  mirrored.push(m); return m;
}

// glows, flames and smoke: instanced billboards. aP = centre + size, aK = kind, seed, stretch, tint
export function fxMaterial() {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...U },
    vertexShader: `in vec4 aP,aK;out vec2 vQ;flat out vec4 vK;out float vF;uniform float uT,uMirror;uniform vec3 uFog;
    void main(){vQ=position.xy;vK=aK;vec3 c=aP.xyz;float s=aP.w;float k=aK.x;
      if(k>1.5&&k<2.5){float a=fract(uT*.13+aK.y);c.y+=a*5.5;c.x+=a*a*2.2+sin(a*9.+aK.y*20.)*.25;s*=.45+a*1.5;vK.w=a;}
      if(uMirror>.5)c.y=-c.y;
      vec4 v=viewMatrix*vec4(c,1.);vF=smoothstep(uFog.x,uFog.y*1.15,-v.z);v.xyz+=normalize(-v.xyz)*(k<.5?.5:.15);
      vec2 q=position.xy*s;if(k>2.5)q=vec2(q.x,(position.y*.5+.5)*s*aK.z+position.x*s*.17);if(k>.5&&k<1.5){q.y=(position.y+.92)*s*aK.z;if(uMirror>.5)q.y=-q.y;}
      v.xy+=q;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in vec2 vQ;flat in vec4 vK;in float vF;uniform float uT;uniform vec3 uFogCol;${NOISE}
    void main(){oG=vec4(0.);float k=vK.x,s=vK.y*31.;
      if(k<.5){float d=length(vQ);if(d>1.)discard;float g=pow(1.-d,3.)*.8+pow(1.-d,9.)*.7;g*=.8+.4*fbm(vQ*2.2+s+uT*.08);float fl=1.+.08*sin(uT*9.+s)+.05*sin(uT*21.+s*2.);
        vec3 c=mix(vec3(1.,.42,.13),vec3(1.,.72,.38),g);if(vK.w>.5)c=vec3(.95,.70,.32);oC=vec4(c*g*vK.z*fl*(1.-vF*.45),0.);}
      else if(k<1.5){vec2 p=vQ;float y=p.y*.5+.5;float n=fbm(vec2(p.x*1.6+s,y*2.2-uT*2.3+s)),n2=vn(vec2(p.x*4.6+s,y*5.-uT*4.6));
        p.x+=(n-.5)*1.5*y+(n2-.5)*.35*y;float w=pow(max(1.-y,0.),.75)*.62*smoothstep(-.03,.2,y)+.01;float d=abs(p.x)/w;float tear=fbm(vec2(p.x*5.+s*3.,y*3.2-uT*3.1));float body=1.-smoothstep(.35,1.,d+y*(n2*.7+n*.4)+max(tear-.42,0.)*2.6*smoothstep(.1,.6,y));if(body<.02||y>.985)discard;
        float heat=body*(1.15-y*.75);vec3 c=mix(vec3(.55,.12,.02),vec3(1.,.42,.07),smoothstep(.05,.4,heat));c=mix(c,vec3(1.3,.86,.34),smoothstep(.35,.75,heat));c=mix(c,vec3(1.15,.95,.58),smoothstep(.8,1.05,heat));float al=smoothstep(.02,.3,body);oC=vec4(c*al,al*.8);}
      else if(k>2.5){ // a fire in a hole in the wall: a bed of coals from side to side, and tongues that rise from it
        float x=vQ.x,y=vQ.y*.5+.5,side=smoothstep(1.,.82,abs(x)),n=fbm(vec2(x*2.6+s,y*1.5-uT*1.7)),n2=vn(vec2(x*7.+s+n*2.,y*3.2-uT*3.3)),top=(.42+.5*vn(vec2(x*3.1+s,uT*1.3)))*(1.-.35*x*x);float body=smoothstep(0.,.30,top-y+(n-.5)*.55+(n2-.5)*.22),coal=smoothstep(.26,.0,y)*(.7+.5*vn(vec2(x*9.+s,uT*.7)));float h=max(body*(1.05-y*.7),coal)*side*smoothstep(0.,.05,y);if(h<.03)discard;
        vec3 c=mix(vec3(.50,.10,.02),vec3(1.,.42,.07),smoothstep(.08,.45,h));c=mix(c,vec3(1.25,.84,.34),smoothstep(.5,.95,h));float al=smoothstep(.03,.35,h)*.85;oC=vec4(c*al,al*.75);}
      else {float d=length(vQ)+(.5-fbm(vQ*2.1+s+uT*.12))*.75;if(d>.86)discard;float a=vK.w;float e=smoothstep(.86,.35,d);vec3 c=mix(vec3(.10,.125,.12),vec3(.30,.345,.33),smoothstep(-.5,.6,dot(vQ,vec2(-.5,.7))+(fbm(vQ*3.+s)-.5)*.9));float al=(1.-a)*smoothstep(0.,.12,a)*.5*vK.z;c=mix(c,uFogCol,vF*.7);oC=vec4(c*al*e,al*e);}
    }` });
}

export const rainMaterial = () => new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...U, uC: { value: v3(0, 0, 0) }, uBox: { value: v3(46, 26, 46) }, uW: { value: 1 } },
  vertexShader: `in vec4 aR;out float vA;uniform float uT,uW,uRain;uniform vec3 uC,uBox;
  void main(){vec3 b=uBox;float sp=26.+aR.w*9.;vec3 p=vec3(aR.x*b.x,aR.y*b.y-uT*sp,aR.z*b.z);p.x+=uT*sp*.13;p=mod(p-uC+b*.5,b)+uC-b*.5;
    vec3 d=normalize(vec3(.13,-1.,.03));vec4 A=viewMatrix*vec4(p,1.),B=viewMatrix*vec4(p-d*(.7+aR.w*.9),1.);vec4 v=mix(A,B,position.y);
    vec2 s=normalize((B.xy/-B.z)-(A.xy/-A.z)+1e-5);v.xy+=vec2(-s.y,s.x)*position.x*uW*(-v.z)*(.7+aR.w*.6);
    vA=(.17+.36*aR.w)*(1.-position.y*.75)*smoothstep(1.5,5.,-v.z)*uRain;gl_Position=projectionMatrix*v;}`,
  fragmentShader: `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;in float vA;uniform float uFlash;void main(){oG=vec4(0.);oC=vec4(vec3(.62,.73,.70)*vA*(1.+uFlash),vA*.35);}` });
