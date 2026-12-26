// Surfaces. One physically based G-buffer shader with switches: parallax with real depth, detail normals, layer mixing against
// tiling, rain wetness, puddles, moss and grime, foliage, emission. Nothing in here knows what the place looks like.
import * as THREE from 'three';
import {HEAD,FRAME} from './glsl.js';

export const WET={uWet:{value:1},tRoof:{value:null},uRoofVP:{value:new THREE.Matrix4()},tRip:{value:null},uRipple:{value:1}};// weather.js fills these

const VS=`${HEAD}
in vec3 position;in vec3 normal;in vec2 uv;
#ifdef USE_COLOR
in vec3 color;
#endif
#ifdef USE_INSTANCING
in mat4 instanceMatrix;
#endif
uniform mat4 modelMatrix,uPrevModel;uniform mat4 uVP,uVPn,uPVPn;uniform vec2 uUvS,uUvO;
out vec3 vP,vN,vCol;out vec2 vUv;out vec4 vPrev;
void main(){
 mat4 M=modelMatrix;vec2 off=vec2(0);vCol=vec3(1);
#ifdef USE_COLOR
 vCol=color;
#endif
#ifdef USE_INSTANCING
 M=modelMatrix*instanceMatrix;vec3 ip=instanceMatrix[3].xyz;float r=fract(sin(dot(ip,vec3(12.99,78.23,37.72)))*43758.5453);
 #ifdef SCATTER
 off=vec2(fract(r*91.7),fract(r*53.3));vCol*=mix(.55,1.25,fract(r*17.3));
 #endif
#endif
 vec4 w=M*vec4(position,1.);vP=w.xyz;vN=mat3(M)*(normal/vec3(dot(M[0].xyz,M[0].xyz),dot(M[1].xyz,M[1].xyz),dot(M[2].xyz,M[2].xyz)));
 vUv=uv*uUvS+uUvO+off;
#ifdef DYNAMIC
 vPrev=uPrevModel*vec4(position,1.);
#else
 vPrev=w;
#endif
 gl_Position=uVP*w;}`;

const FS=`${HEAD}${FRAME}
in vec3 vP,vN,vCol;in vec2 vUv;in vec4 vPrev;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec4 o2;layout(location=3) out vec4 o3;
uniform sampler2D tC,tN,tP,tE,tDN,tWat,tRoof,tRip;uniform vec3 uTint,uEmit,uMossCol;uniform vec2 uNS;uniform float uRough,uMetal,uAlpha,uPor,uDepth,uSteps,uDetS,uDetA,uVary,uMoss,uGrime,uFol,uWet,uRipple,uFilm,uAoS,uSat;
uniform vec4 uWatR;uniform mat4 uRoofVP;uniform float uMip;
vec2 gx,gy;float mv;
// two differently laid copies of the texture meet where noise says so, the higher stone wins: no visible repeat
#define ROT(u) (vec2(.37,.61)-(u))
float hA(vec2 u){return textureGrad(tP,u,gx,gy).b;}
float hAt(vec2 u){
#ifdef VARY
 if(mv<.001)return hA(u);if(mv>.999)return hA(ROT(u));
 float a=hA(u)+(1.-mv)*1.2,b=hA(ROT(u))+mv*1.2,w=sat((b-a)*6.+.5);return mix(a-(1.-mv)*1.2,b-mv*1.2,w);
#else
 return hA(u);
#endif
}
float vNoise(vec2 p){return textureLod(tNoise,p,0.).r;}
float rain(vec3 p){vec4 q=uRoofVP*vec4(p,1.);vec2 u=q.xy*.5+.5;float s=0.;for(int i=0;i<4;i++){vec2 o=(vec2(i&1,i>>1)-.5)*.006+(vNoise(p.xz*.7)-.5)*.01;s+=step(textureLod(tRoof,u+o,0.).r-.12,p.y);}return any(greaterThan(abs(q.xy),vec2(.999)))?1.:s*.25;}
void main(){
 vec3 G=normalize(vN);if(!gl_FrontFacing)G=-G;
 vec3 toC=uCam-vP;float dist=length(toC);vec3 V=toC/dist;vec2 uv=vUv;
 float mip=exp2(uMip);gx=dFdx(uv)*mip;gy=dFdy(uv)*mip;
 vec3 px=dFdx(vP),py=dFdy(vP),r1=cross(py,G),r2=cross(G,px);float det=dot(px,r1);det=abs(det)<1e-12?1e-12:det;
 vec2 dx0=dFdx(uv),dy0=dFdy(uv);vec3 gU=(r1*dx0.x+r2*dy0.x)/det,gV=(r1*dx0.y+r2*dy0.y)/det;
 vec3 T=normalize(gU+1e-9),B=normalize(gV+1e-9);
 vec3 P=vP;float water=0.,wdepth=0.;vec2 bot=uv;
#ifdef VARY
 {float n=textureLod(tNoise,vP.xz*.045+vP.y*.03,0.).r;mv=smoothstep(.47,.53,n);}
#endif
 float wl=-1.;
#ifdef PUDDLE
 {vec2 q=(vP.xz-uWatR.xy)/uWatR.zw;wl=textureLod(tWat,q,0.).r*1.6-.3;wl=min(wl,1.15);}
#endif
 float h=.5;
#ifdef POM
 float nv=max(dot(V,G),.06),fade=sat((26.-dist)/8.),D=uDepth*fade;
 vec2 duv=-vec2(dot(V,gU),dot(V,gV))/nv*D;// uv travelled from the top to the bottom of the relief
 if(D>1e-5){float n=mix(uSteps,uSteps*.35,nv);n=max(6.,floor(n));float st=1./n,j=blue(ivec2(gl_FragCoord.xy),2)*st;float t0=0.,h0=1.,t=j,ht=1.;
  for(int i=0;i<72;i++){ht=max(hAt(uv+duv*t),wl);if(ht>=1.-t||t>=1.)break;t0=t;h0=ht;t+=st;}
  float a=(1.-t0)-h0,b=ht-(1.-t);float k=sat(a/max(a+b,1e-5));float tm=mix(t0,t,k);
  for(int i=0;i<2;i++){float hm=max(hAt(uv+duv*tm),wl);float e=(1.-tm)-hm;if(e>0.){t0=tm;h0=hm;}else{t=tm;ht=hm;}a=(1.-t0)-h0;b=ht-(1.-t);tm=mix(t0,t,sat(a/max(a+b,1e-5)));}
  uv+=duv*tm;P=vP-V*(tm*D/nv);h=hAt(uv);}
 else h=hAt(uv);
#elif defined(HAS_P)
 h=hAt(uv);
#endif
 bot=uv;
#ifdef PUDDLE
 wdepth=wl-h;water=smoothstep(.0,.07,wdepth);
 if(water>0.){vec3 R=refract(-V,G,.75);bot=uv+vec2(dot(R,gU),dot(R,gV))/max(-dot(R,G),.2)*max(wdepth,0.)*uDepth;}
#endif
 // base maps
 vec4 c=vec4(1);vec3 nt=vec3(0,0,1);vec3 p=vec3(1,1,.5);
#ifdef HAS_C
 c=textureGrad(tC,bot,gx,gy);
#endif
#ifdef HAS_N
 nt=textureGrad(tN,bot,gx,gy).xyz*2.-1.;
#endif
#ifdef HAS_P
 p=textureGrad(tP,bot,gx,gy).xyz;
#endif
#ifdef VARY
 {float a=p.b+(1.-mv)*1.2;vec3 p2=textureGrad(tP,ROT(bot),gx,gy).xyz;float b=p2.b+mv*1.2,w=sat((b-a)*6.+.5);w=mv<.001?0.:mv>.999?1.:w;
 if(w>0.){c=mix(c,textureGrad(tC,ROT(bot),gx,gy),w);vec3 n2=textureGrad(tN,ROT(bot),gx,gy).xyz*2.-1.;n2.xy=-n2.xy;nt=mix(nt,n2,w);p=mix(p,p2,w);}}
#endif
#ifdef CUT
 if(c.a<uAlpha)discard;
#endif
 vec3 al=c.rgb*uTint*vCol;float ao=mix(1.,p.r,uAoS),ro=p.g*uRough,me=uMetal;
#ifdef ARM
 me*=p.b;h=.5;
#endif
 al=mix(vec3(luma(al)),al,uSat);
 nt.xy*=uNS;
#ifdef DETAIL
 {vec3 d=texture(tDN,uv*uDetS).xyz*2.-1.;nt.xy+=d.xy*uDetA*sat(1.4-dist*.12);}
#endif
 // how much the mip averaged the normals away becomes roughness: no sparkling in the distance
 float nl=min(length(nt),1.);float var=(1.-nl)/max(nl,.05);
 nt=normalize(nt);vec3 N=normalize(T*nt.x+B*nt.y+G*nt.z);
 if(dot(N,V)<.02)N=normalize(N+V*(.03-dot(N,V)));
 // large scale life: tone, soot and moss
 float m1=vNoise(P.xz*.11+P.y*vec2(.09,.13)),m2=textureLod(tNoise,P.xz*.43+P.yy*vec2(.31,.17)+.3,0.).g,m3=textureLod(tNoise,(P.xz+P.y*vec2(.7,1.1))*1.9,0.).b;
 al*=mix(1.,mix(.55,1.3,m1)*mix(.8,1.2,m2),uVary);
 if(uGrime>0.){float g=sat(uGrime*(1.3-m2*1.6)+uGrime*.7*exp(-max(P.y,0.)*2.2)*(.5+m3));al*=mix(vec3(1),vec3(.30,.27,.24),g);ro=mix(ro,.9,g*.4);}
 if(uMoss>0.){float up=sat(G.y*.5+.5),k=sat((m2*1.5+m3*.8-1.55+uMoss)*3.)*sat(.35+up)*sat(1.3-h*1.1);k*=.85;al=mix(al,uMossCol*(.35+m3*1.1),k);ro=mix(ro,.85,k);nt.xy*=1.-k*.5;}
 // rain
 float ex=uWet>0.?rain(P+G*.05):0.;float up=sat(G.y),wet=uWet*mix(.18,1.,ex),run=0.;
 if(up<.6){// water running down walls
  vec2 q=vec2(dot(P.xz,vec2(-G.z,G.x))*1.7,P.y*.16);float s=textureLod(tNoise,q+vec2(0,uTime*.012),0.).b*textureLod(tNoise,q*vec2(2.7,1.4)+vec2(.3,uTime*.03),0.).g;run=smoothstep(.2,.42,s)*(1.-up);wet*=mix(.62,1.,run);}
 al*=mix(1.,mix(1.,.42,uPor),wet);if(uPor>0.)al=mix(al,al*al*1.9,wet*uPor*.35);
 float film=wet*uFilm*mix(.75,1.,up)*sat(1.25-h*.45);
 float wr=mix(.34,.14,sat(film*.8+run*.4+(m3-.5)*.7));ro=mix(ro,min(ro,wr),sat(film*1.05));
 nt.xy*=1.-.35*film;N=normalize(T*nt.x+B*nt.y+G*nt.z);if(dot(N,V)<.02)N=normalize(N+V*(.03-dot(N,V)));
 // rings where drops hit
 vec2 rp=vec2(0);if(up>.7&&uRipple>0.&&dist<22.){rp=texture(tRip,P.xz/1.6).xy*2.-1.;rp+=.6*(texture(tRip,P.zx/1.13+.37).xy*2.-1.).yx;rp*=ex*uRipple;}
 float flag=uFol;
#ifdef PUDDLE
 if(water>0.){vec3 wn=normalize(vec3(rp.x*.42,1.,rp.y*.42)+vec3(textureLod(tNoise,P.xz*.9+uTime*.02,0.).g-.5,0.,textureLod(tNoise,P.zx*.8-uTime*.017,0.).g-.5)*.018);
  float mur=1.-exp(-max(wdepth,0.)*2.6);al=mix(al,al*mix(vec3(.62),vec3(.16,.15,.13),mur),water);N=normalize(mix(N,wn,water));ro=mix(ro,.035,water);var*=1.-water;ao=mix(ao,1.,water);flag=-water;}
#endif
 N=normalize(N+vec3(rp.x,0.,rp.y)*.09*film*(1.-water));
 // curvature of the final normal on screen widens the highlight (Tokuyoshi)
 vec3 nx=dFdx(N),ny=dFdy(N);float k2=min(.25*(dot(nx,nx)+dot(ny,ny))*(water>.5?.15:1.),.12);float a2=ro*ro;a2=sqrt(sat(a2*a2+min(var*.5,.2)+k2));ro=clamp(sqrt(a2),.03,1.);
 vec3 em=uEmit;
#ifdef HAS_E
 em*=textureGrad(tE,uv,gx,gy).rgb;
#endif
#ifdef EMBER
 {float t=textureLod(tNoise,P.xz*1.7+vec2(P.y*1.3,-uTime*.021),0.).b*textureLod(tNoise,P.zx*.9+uTime*.013,0.).g;float e=smoothstep(.34,.8,t+(.5-h)*.3);em*=e*e*mix(vec3(1.,.09,.008),vec3(1.,.34,.05),e);}
#endif
 vec4 a=uVPn*vec4(P,1.),b=uPVPn*vec4(P+(vPrev.xyz-vP),1.);
 o0=vec4(sqrt(sat(al)),me);o1=vec4(octE(N),ro,water);o2=vec4((a.xy/a.w-b.xy/b.w)*.5,ao,flag);o3=vec4(em,1.);
#ifdef POM
 vec4 q=uVP*vec4(P,1.);gl_FragDepth=q.z/q.w*.5+.5;
#endif
}`;

let white;const none=()=>white||(white=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1),white.needsUpdate=true,white);
export const quality={steps:{value:44},mip:{value:0}};// set by the tier

/* A surface. Everything is optional:
   map, normal, pack (R occlusion, G roughness, B height) or arm (B metalness, as in glTF), emissiveMap
   scale: metres covered by one repeat (for uv in metres), offset, tint, saturation, rough, metal, normalScale, emissive [r,g,b]
   depth: metres of relief, seen through parallax with correct depth
   vary: 0..1 large scale change of tone, mix: true lays the texture twice to hide the repeat
   detail {map,scale,strength}, moss, grime, porous (how dark it gets when wet), film (how shiny)
   water {map,rect:[x,z,w,d]} puddles, cut: alpha test, foliage: light passes through, ember: glowing coals, scatter: random piece per instance */
export function surface(o={}){
 const d={};const t=(k,f)=>{if(o[k])d[f]='';return{value:o[k]||none()}};
 const ns=o.normalScale;const sc=o.scale?[1/o.scale,1/o.scale]:o.repeat||[1,1];
 const u={...FRAME_U,...WET,uSteps:quality.steps,uMip:quality.mip,
  tC:t('map','HAS_C'),tN:t('normal','HAS_N'),tP:o.arm?(d.HAS_P='',d.ARM='',{value:o.arm}):t('pack','HAS_P'),tE:t('emissiveMap','HAS_E'),tDN:{value:o.detail?.map||none()},tWat:{value:o.water?.map||none()},
  uTint:{value:new THREE.Color(...(o.tint||[1,1,1]))},uEmit:{value:new THREE.Vector3(...(o.emissive||[0,0,0]))},uMossCol:{value:new THREE.Color(...(o.mossTint||[.045,.055,.018]))},
  uNS:{value:Array.isArray(ns)?new THREE.Vector2(...ns):new THREE.Vector2(ns??1,ns??1)},uRough:{value:o.rough??1},uMetal:{value:o.metal??(o.arm?1:0)},uAlpha:{value:o.cut||0},uPor:{value:o.porous??.8},uDepth:{value:o.depth||0},
  uDetS:{value:o.detail?.scale||1},uDetA:{value:o.detail?.strength??.5},uVary:{value:o.vary??.5},uMoss:{value:o.moss||0},uGrime:{value:o.grime||0},uFol:{value:o.foliage||0},uFilm:{value:o.film??1},uAoS:{value:o.ao??1},uSat:{value:o.saturation??1},
  uWatR:{value:new THREE.Vector4(...(o.water?.rect||[0,0,1,1]))},uUvS:{value:new THREE.Vector2(...sc)},uUvO:{value:new THREE.Vector2(...(o.offset||[0,0]))},uPrevModel:{value:new THREE.Matrix4()}};
 if(o.depth)d.POM='';if(o.mix)d.VARY='';if(o.detail)d.DETAIL='';if(o.water)d.PUDDLE='';if(o.cut)d.CUT='';if(o.ember)d.EMBER='';if(o.scatter)d.SCATTER='';if(o.dynamic)d.DYNAMIC='';
 const m=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VS,fragmentShader:FS,uniforms:u,defines:d,blending:THREE.NoBlending,side:o.doubleSided||o.foliage?THREE.DoubleSide:THREE.FrontSide,vertexColors:!!o.vertexColors});
 m.userData={surface:true,o,cut:o.cut?u.tC:null};return m;}
export let FRAME_U={};export const setFrame=u=>{FRAME_U=u};

// a material that came with a glTF model
export function fromGLTF(m,o={}){const c=m.color;return surface({map:m.map,normal:m.normalMap,arm:m.roughnessMap||m.metalnessMap||m.aoMap,normalScale:m.normalScale?[m.normalScale.x*(o.bump??1),m.normalScale.y*(o.bump??1)]:1,tint:[c.r,c.g,c.b],rough:m.roughness,metal:m.metalness,ao:m.aoMap?1:0,cut:m.alphaTest||0,foliage:m.alphaTest?.6:0,doubleSided:m.side===THREE.DoubleSide,emissiveMap:m.emissiveMap,emissive:m.emissiveMap?[m.emissive.r,m.emissive.g,m.emissive.b]:null,vary:.2,porous:.6,...o});}
