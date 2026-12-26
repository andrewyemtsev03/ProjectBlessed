// Surfaces. One physically based G-buffer shader with switches: parallax with real depth, detail normals, layer mixing against
// tiling, rain wetness, puddles, moss and grime, foliage, emission. On top of every surface lies the weather: snow that gathers where it can lie,
// footprints pressed into it, frost, glaze ice, and rings of slush and water around whatever is hot. Artists author none of it.
// Nothing in here knows what the place looks like.
import * as THREE from 'three';
import {HEAD,FRAME,MAXH,RIBBON} from './glsl.js';

export const WET={uWet:{value:1},tRoof:{value:null},uRoofVP:{value:new THREE.Matrix4()},tRip:{value:null},uRipple:{value:1},
 uSnow:{value:0},uSnowV:{value:0},uFrost:{value:0},uGlaze:{value:0},uSnowCol:{value:new THREE.Color(.80,.845,.90)},tSN:{value:null},tSP:{value:null},uHeatN:{value:0},uHeat:{value:Array.from({length:MAXH},()=>new THREE.Vector4())},uSweptN:{value:0},uSwept:{value:Array.from({length:12},()=>new THREE.Vector4())},
 tTrail:{value:null},uTrailR:{value:new THREE.Vector4(0,0,1,1)},uTrailD:{value:0},uWindD:{value:new THREE.Vector2(1,0)}};// weather.js, world.js and trail.js fill these

const VS=`${HEAD}${FRAME}
in vec3 position;in vec3 normal;in vec2 uv;
#ifdef USE_COLOR
in vec3 color;
#endif
#ifdef USE_INSTANCING
in mat4 instanceMatrix;
#endif
#if defined(USE_INSTANCING)&&defined(DYNAMIC)
in mat4 aPrevM;
#endif
#ifdef OWN
in vec3 aPrev;/* a shape bent anew every frame brings where it was */
#endif
#ifdef GLOW
in float aGlow;/* how close a flame sits: wax lets its light through */
out float vG;
#endif
#ifdef RIB
${RIBBON}
#endif
#ifdef SWAY
in float aSway;/* stalks and twigs: 0 at the root, 1 where the wind has them */
vec3 swayAt(vec3 p,float t,float o){float g=gustAt(p.xz,o),h=dot(p,vec3(5.1,3.7,4.3));vec2 w=uWd.xy*(.05+.30*g+.09*g*sin(t*7.3+h))+vec2(-uWd.y,uWd.x)*(.012+.075*g)*sin(t*11.7+h*1.7);return vec3(w.x,-.35*length(w)*g,w.y);}
#endif
uniform mat4 modelMatrix,uPrevModel;uniform vec2 uUvS,uUvO;
out vec3 vP,vN,vCol,vL;out vec2 vUv;out vec4 vPrev;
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
 vec4 w=M*vec4(position,1.),wp=w;
#ifdef RIB
 mat3 F,F0;w.xyz=ribAt(position,0,F);wp=vec4(ribAt(position,1,F0),1.);M=mat4(F);
#endif
#ifdef GLOW
 vG=aGlow;
#endif
#ifdef SWAY
 vec3 at0=w.xyz;w.xyz+=swayAt(at0,uTime,uWo.y)*aSway;wp.xyz+=swayAt(at0,uTime-uDt,uWo.w)*aSway;
#endif
 vP=w.xyz;vN=mat3(M)*(normal/vec3(dot(M[0].xyz,M[0].xyz),dot(M[1].xyz,M[1].xyz),dot(M[2].xyz,M[2].xyz)));
 vUv=uv*uUvS+uUvO+off;
#if defined(DYNAMIC)&&defined(USE_INSTANCING)
 vPrev=modelMatrix*aPrevM*vec4(position,1.);vL=position+vec3(1.37,.71,2.03)*float(gl_InstanceID);
#elif defined(RIB)
 vPrev=wp;vL=position*vec3(1.,-1.,1.)+aR.z;
#elif defined(OWN)
 vPrev=vec4(aPrev,1.);vL=vec3(uv,uv.x*.7);
#elif defined(DYNAMIC)
 vPrev=uPrevModel*vec4(position,1.);vL=position;
#else
 vPrev=wp;vL=w.xyz;
#endif
 gl_Position=uVP*w;}`;

// relief only ever lies deeper than the face it is drawn on. Told so, the card can still skip what is hidden before it runs the shader
const FS=`#if defined(GL_EXT_conservative_depth)&&(defined(POM)||defined(GROUND))
#extension GL_EXT_conservative_depth : enable
#define DEEPER
#endif
${HEAD}
#ifdef DEEPER
layout(depth_greater) out highp float gl_FragDepth;
#endif
${FRAME}
in vec3 vP,vN,vCol,vL;in vec2 vUv;in vec4 vPrev;
#ifdef GLOW
in float vG;
#endif
#ifdef DYNAMIC
#define PN vL /* what moves carries its own pattern of snow and wear with it */
#else
#define PN P
#endif
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec4 o2;layout(location=3) out vec4 o3;
uniform sampler2D tC,tN,tP,tE,tDN,tWat,tRoof,tRip;uniform vec3 uTint,uEmit,uMossCol;uniform vec2 uNS;uniform float uRough,uMetal,uAlpha,uPor,uDepth,uSteps,uDetS,uDetA,uVary,uMoss,uGrime,uFol,uWet,uRipple,uFilm,uAoS,uSat,uSnowK,uGlzK,uShel;
uniform float uSnow,uFrost,uGlaze,uTrailD,uSnowV;uniform vec3 uSnowCol;uniform sampler2D tSN,tSP,tTrail;uniform int uHeatN,uSweptN;uniform vec4 uHeat[${MAXH}],uSwept[12],uTrailR;uniform vec2 uWindD;
uniform vec4 uWatR;uniform mat4 uRoofVP;uniform float uMip,uTri;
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
float nR(vec3 p){return textureLod(tN3,p,0.).r;}float nG(vec3 p){return textureLod(tN3,p,0.).g;}
float rain(vec3 p){vec4 q=uRoofVP*vec4(p,1.);vec2 u=q.xy*.5+.5;float s=0.;for(int i=0;i<4;i++){vec2 o=(vec2(i&1,i>>1)-.5)*.006+(vNoise(p.xz*.7)-.5)*.01;s+=step(textureLod(tRoof,u+o,0.).r-.12,p.y);}return any(greaterThan(abs(q.xy),vec2(.999)))?1.:s*.25;}
// how far a point is out in the open, soft at the edge of a roof: snow blows in a little
float open(vec3 p){vec4 q=uRoofVP*vec4(p,1.);if(any(greaterThan(abs(q.xy),vec2(.995))))return 1.;vec2 u=q.xy*.5+.5,k=vec2(uRoofVP[0].x,uRoofVP[2].y)*.5;float a=blue(ivec2(gl_FragCoord.xy),11),s=0.;for(int i=0;i<6;i++){vec2 o=disk(i,6,a)*.34-uWindD*.16;s+=step(textureLod(tRoof,u+o*k,0.).r-.16,p.y);}return mix(s/6.,1.,smoothstep(.80,.985,max(abs(q.x),abs(q.y))));}
// 1 at the fire, 0 where its warmth ends, negative outside
float pool=-9.;/* the same, only for the kind of warmth under which water stands */
float warmth(vec3 p){float w=-9.;for(int i=0;i<uHeatN;i++){vec3 d=p-uHeat[i].xyz;d.y*=1.3;float k=1.-length(d)/abs(uHeat[i].w);w=max(w,k);if(uHeat[i].w>0.)pool=max(pool,k);}return w;}
float swept(vec3 p){float w=0.;for(int i=0;i<uSweptN;i++){vec2 d=p.xz-uSwept[i].xy;w=max(w,uSwept[i].w*smoothstep(1.,.45,length(d)/uSwept[i].z));}return w;}
vec2 trail(vec2 q){return textureLod(tTrail,(q-uTrailR.xy)/uTrailR.zw,0.).rg;}
void main(){
 vec3 G=normalize(vN);if(!gl_FrontFacing)G=-G;
 vec3 toC=uCam-vP;float dist=length(toC);vec3 V=toC/dist;vec2 uv=vUv;
 float mip=exp2(uMip);gx=dFdx(uv)*mip;gy=dFdy(uv)*mip;
 vec3 px=dFdx(vP),py=dFdy(vP),r1=cross(py,G),r2=cross(G,px);float det=dot(px,r1);det=abs(det)<1e-12?1e-12:det;
 vec2 dx0=dFdx(uv),dy0=dFdy(uv);vec3 gU=(r1*dx0.x+r2*dy0.x)/det,gV=(r1*dx0.y+r2*dy0.y)/det;
#ifdef TRI
 {vec3 w=pow(abs(G),vec3(9.));w/=w.x+w.y+w.z;float q=blue(ivec2(gl_FragCoord.xy),10);vec3 a,b;// one of three projections per pixel, blended by the temporal pass
 if(q<w.y){a=vec3(1,0,0);b=vec3(0,0,-1);}else if(q<w.y+w.x){a=vec3(0,0,1);b=vec3(0,1,0);}else{a=vec3(1,0,0);b=vec3(0,1,0);}
 uv=vec2(dot(a,vP),dot(b,vP))*uTri+vec2(.13,.57);gx=vec2(dot(a,px),dot(b,px))*uTri*mip;gy=vec2(dot(a,py),dot(b,py))*uTri*mip;gU=(a-G*dot(a,G))*uTri;gV=(b-G*dot(b,G))*uTri;}
#endif
 vec3 T=normalize(gU+1e-9),B=normalize(gV+1e-9);
 vec3 P=vP,vP2=vec3(0);float water=0.,wdepth=0.;vec2 bot=uv;
#ifdef VARY
 {float n=textureLod(tNoise,vP.xz*.045+vP.y*.03,0.).r;mv=smoothstep(.47,.53,n);}
#endif
 float wl=-1.;
 // what the cold and the fire do here
 float warm=-9.,fine=sat(1.6-dist*.03),mA=nG(PN*.27+.3),mB=mix(.5,nG(PN*1.55),fine);float sK=uSnow*uSnowK;
 if(uHeatN>0){float q=(mA-.5)*.20+(mB-.5)*.09;warm=warmth(P);pool+=q;warm=max(pool,warm+q*(warm>pool-q+.001?3.2:1.)-(warm>pool-q+.001?.10*smoothstep(.35,.7,mB)*sat(1.-warm*1.6):0.));}
 float melted=smoothstep(.0,.13,warm),cold=1.-smoothstep(-.16,.02,warm),damp=uFilm>0.?1.-cold:0.;
 float soft=0.,prs=0.;vec2 pg=vec2(0);
 if(sK>0.)soft=sat((G.y+dot(G.xz,-uWindD)*.16-.5)*2.6+(mA-.5)*.9)*min(sK*1.35,1.)*(1.-melted)*(1.-.8*swept(P));
#ifdef GROUND
 // footprints: the view ray walks down into the pressed snow
 if(uTrailD>0.&&soft>.05&&G.y>.35&&dist<60.){float D=uTrailD*soft,nv=max(dot(V,G),.25);vec3 st=-V*(D/nv)/9.;vec3 q=P;float a=trail(P.xz).r+trail((P-V*(D/nv)).xz).r+trail((P-V*(D/nv)*.5).xz).r;
  if(a>.004){float t0=0.,j=blue(ivec2(gl_FragCoord.xy),2);q+=st*j*.5;float k=j*.5;for(int i=0;i<10;i++){if(trail(q.xz).r*9.<=k)break;q+=st;k+=1.;}q-=st*.5;vec3 mv=q-P;P=q;vP2=mv;uv+=vec2(dot(mv,gU),dot(mv,gV));
   const float e=.017;vec2 c=trail(P.xz),x1=trail(P.xz+vec2(e,0)),x0=trail(P.xz-vec2(e,0)),y1=trail(P.xz+vec2(0,e)),y0=trail(P.xz-vec2(0,e));prs=c.r;pg=vec2((x1.r-x0.r)-(x1.g-x0.g)*.5,(y1.r-y0.r)-(y1.g-y0.g)*.5)*D/(2.*e);}}
#endif
 if(pool>-.1&&G.y>.6&&uFilm>0.)wl=mix(-.4,.06+.70*smoothstep(.48,.80,mA*.75+mB*.35),smoothstep(-.02,.2,pool));
#ifdef PUDDLE
 {vec2 q=(vP.xz-uWatR.xy)/uWatR.zw;wl=max(wl,min(textureLod(tWat,q,0.).r*1.6-.3,1.15));}
#endif
 float h=.5;
#ifdef POM
 float nv=max(dot(V,G),.06),fade=sat((26.-dist)/8.),D=uDepth*fade;
 vec2 duv=-vec2(dot(V,gU),dot(V,gV))/nv*D;// uv travelled from the top to the bottom of the relief
 if(D>1e-5){float n=mix(uSteps,uSteps*.35,nv);n=max(6.,floor(n));float st=1./n,j=blue(ivec2(gl_FragCoord.xy),2)*st;float t0=0.,h0=1.,t=j,ht=1.;
  for(int i=0;i<72;i++){ht=max(hAt(uv+duv*t),wl);if(ht>=1.-t||t>=1.)break;t0=t;h0=ht;t+=st;}
  float a=(1.-t0)-h0,b=ht-(1.-t);float k=sat(a/max(a+b,1e-5));float tm=mix(t0,t,k);
  for(int i=0;i<2;i++){float hm=max(hAt(uv+duv*tm),wl);float e=(1.-tm)-hm;if(e>0.){t0=tm;h0=hm;}else{t=tm;ht=hm;}a=(1.-t0)-h0;b=ht-(1.-t);tm=mix(t0,t,sat(a/max(a+b,1e-5)));}
  uv+=duv*tm;P-=V*(tm*D/nv);h=hAt(uv);}
 else h=hAt(uv);
#elif defined(HAS_P)
 h=hAt(uv);
#endif
 bot=uv;
#ifndef POM
 #ifndef HAS_P
 h=.5+(mB-.5)*.5;
 #endif
#endif
#ifdef ARM
 h=sat(.45+(textureGrad(tC,uv,gx*3.,gy*3.).g-.2)*.5+(mB-.5)*.3);/* the artists' stones bring no height: broad patches of tone stand in for it */
#endif
 if(wl>-.5){wdepth=wl-h;water=smoothstep(.0,.07,wdepth);
 if(water>0.){vec3 R=refract(-V,G,.75);bot=uv+vec2(dot(R,gU),dot(R,gV))/max(-dot(R,G),.2)*max(wdepth,0.)*uDepth;}}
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
 me*=p.b;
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
 float m1=nR(PN*.11),m2=nG(PN*.57+.6),m3=mix(.5,nG(PN*3.7),fine);
 al*=mix(1.,mix(.55,1.3,m1)*mix(.8,1.2,m2),uVary);
 if(uGrime>0.){float g=sat(uGrime*(1.3-m2*1.6)+uGrime*.7*exp(-max(P.y,0.)*2.2)*(.5+m3));al*=mix(vec3(1),vec3(.30,.27,.24),g);ro=mix(ro,.9,g*.4);}
 if(uMoss>0.){float up=sat(G.y*.5+.5),k=sat((m2*1.5+m3*.8-1.55+uMoss)*3.)*sat(.35+up)*sat(1.3-h*1.1);k*=.85;al=mix(al,uMossCol*(.35+m3*1.1),k);ro=mix(ro,.85,k);nt.xy*=1.-k*.5;}
 float up=sat(G.y);
 // rime on whatever is cold
 if(uFrost>0.){float f=uFrost*uSnowK*cold*smoothstep(.35,.95,m3*.55+m2*.45+(h-.5)*.35+dot(N,vec3(-uWindD.x,.5,-uWindD.y))*.22);al=mix(al,uSnowCol*.62,min(f*.42,.6));ro=mix(ro,.72,f*.5);me*=1.-f*.5;}
 // rain
 float ex=uWet>0.?rain(P+G*.05):0.;float wet=max(uWet*mix(.18,1.,ex),damp*smoothstep(-.1,.4,G.y)),run=0.;
 float glz=uGlaze*uGlzK*cold*smoothstep(.42,.60,mA*.6+mB*.35+(.5-h)*.25)*smoothstep(.55,.85,G.y);wet=max(wet,glz*.8);
 if(up<.6&&uWet>0.){// water running down walls
  vec2 q=vec2(dot(P.xz,vec2(-G.z,G.x))*1.7,P.y*.16);float s=textureLod(tNoise,q+vec2(0,uTime*.012),0.).b*textureLod(tNoise,q*vec2(2.7,1.4)+vec2(.3,uTime*.03),0.).g;run=smoothstep(.2,.42,s)*(1.-up);wet*=mix(.62,1.,run);}
 al*=mix(1.,mix(1.,.42,uPor),wet);if(uPor>0.)al=mix(al,al*al*1.9,wet*uPor*.35);
 al*=1.-.48*damp*up*min(uFilm,1.);float film=wet*uFilm*mix(.75,1.,up)*sat(1.25-h*.45);
 float wr=mix(.32,.12,sat(film*.8+run*.4+(m3-.5)*.7));wr*=1.-.45*damp;ro=mix(ro,min(ro,wr),sat(film*1.05));
 nt.xy*=1.-.15*film;N=normalize(T*nt.x+B*nt.y+G*nt.z);if(dot(N,V)<.02)N=normalize(N+V*(.03-dot(N,V)));
 // rings where drops hit
 vec2 rp=vec2(0);if(up>.7&&uRipple*uWet>0.&&dist<22.){rp=texture(tRip,P.xz/1.6).xy*2.-1.;rp+=.6*(texture(tRip,P.zx/1.13+.37).xy*2.-1.).yx;rp*=ex*uRipple;}
 nt.xy*=1.-.8*glz;ro=mix(ro,.13+.1*m3,glz*.85);al=mix(al,al*.7+vec3(.015,.022,.028),glz);N=normalize(T*nt.x+B*nt.y+G*nt.z);if(dot(N,V)<.02)N=normalize(N+V*(.03-dot(N,V)));
 float flag=uFol;
 if(water>0.){vec3 wn=normalize(vec3(rp.x*.42,1.,rp.y*.42)+vec3(textureLod(tNoise,P.xz*.9+uTime*.02,0.).g-.5,0.,textureLod(tNoise,P.zx*.8-uTime*.017,0.).g-.5)*.018);
  float mur=1.-exp(-max(wdepth,0.)*2.6);al=mix(al,al*mix(vec3(.62),vec3(.16,.15,.13),mur),water);N=normalize(mix(N,wn,water));ro=mix(ro,.035,water);var*=1.-water;ao=mix(ao,1.,water);flag=-water;}
 N=normalize(N+vec3(rp.x,0.,rp.y)*.09*film*(1.-water));
 // snow
#ifdef DRIFT
 if(melted>.35+.5*blue(ivec2(gl_FragCoord.xy),12))discard;
#endif
 if(sK>0.){
#ifdef DRIFT
  float th=1.2,sl=smoothstep(-.2,.05,warm);
#else
  float ex2=G.y>-.1?mix(1.,open(P+G*.04),uShel):0.;vec3 n0=N;
#ifdef ARM
  n0=normalize(mix(G,n0,.35));
#endif
  float uq=mix(G.y,n0.y,.4)+dot(n0.xz,-uWindD)*.14;
  float cv=uq+(mA-.5)*.42+((nG(PN*.155+.21)-.5)*1.25+(nR(PN*.62+.4)-.5)*.75)*uSnowV+(m3-.5)*.22+(.52-h)*.42*sat(1.5-sK)+(m1-.5)*.18-.75*swept(P)-(1.-ex2)*1.1;
  float th=(cv-mix(1.35,.38,sat(sK)))*(3.2-1.3*min(uSnowV,1.));th-=smoothstep(-.10,.10,warm)*3.;th-=prs*.75*sat(1.6-th);float sl=smoothstep(-.22,-.02,warm)*sat(th*4.);
#endif
  if(th>0.){float mA2=nG(PN*vec3(.9,.9,.35));vec2 su=PN.xz/1.9;vec3 sp=texture(tSP,su).rgb;vec3 sn=texture(tSN,su).xyz*2.-1.;{/* a second lay, turned and larger, so that no pattern repeats over open snow */vec3 sb=texture(tSN,mat2(.788,.616,-.616,.788)*PN.xz/2.87+.37).xyz*2.-1.;sb.xy=mat2(.788,-.616,.616,.788)*sb.xy;float kb=smoothstep(.36,.64,nR(PN*.23+.7));sn=mix(sn,sb,kb)*vec3(vec2(mix(.35,1.,smoothstep(.25,.7,nR(PN*.13+.2)))),1.);}vec3 s2=texture(tSN,PN.zx/.47+.3).xyz*2.-1.;float k=smoothstep(.0,.38+.42*min(uSnowV,1.),th-(1.-sp.b)*(.10+.25*min(uSnowV,1.))-(m3-.5)*(.05+.35*min(uSnowV,1.)));
   // the edge of the cover has a thickness of its own
   float te=min(th,.55);vec3 gS=(r1*dFdx(te)+r2*dFdy(te))/det;float gl=length(gS);gS*=min(1.,18./max(gl,1e-3))*.035;
   vec3 Ns=normalize(mix(N,G,sat(.35+th*1.1)));Ns=normalize(Ns-gS*(1.-sat(th-.6))+vec3(mA2-nG(PN*vec3(.9,.9,.35)+vec3(.045,0,0)),0.,mA2-nG(PN*vec3(.9,.9,.35)+vec3(0,0,.03)))*.45*sat(th-.2)+vec3(sn.x,0.,-sn.y)*.55+vec3(s2.y,0.,-s2.x)*.16*sat(1.6-dist*.05)-vec3(pg.x,0.,pg.y)*-1.*1.);
   vec3 sc=uSnowCol*(.90+.14*sp.b)*mix(1.,.86,sat(prs*1.4))*mix(.93,1.03,mA);sc=mix(sc,vec3(.23,.27,.31),sl*.75);
   al=mix(al,sc,k);ro=mix(ro,mix(.78,.24,sl),k);N=normalize(mix(N,Ns,k));me*=1.-k;ao=mix(ao,mix(sp.r,1.,.4)*(1.-.35*sat(prs)),k);water*=1.-k;var*=1.-k;flag=k>.02?2.+.98*k*(1.-.7*sl):flag;
   if(dot(N,V)<.02)N=normalize(N+V*(.03-dot(N,V)));}}
#ifdef ICE
 {vec3 I=PN;float b1=textureLod(tNoise,vec2(dot(I.xz,vec2(.7,.7))*2.3,I.y*.55),0.).g,b2=textureLod(tNoise,I.xz*3.1+I.y*vec2(1.3,.7),0.).b;vec3 w=1.5*vec3(textureLod(tNoise,I.xy*vec2(3.,.8),0.).r-.5,0.,textureLod(tNoise,I.zy*vec2(3.,.8)+.4,0.).r-.5);
  float k=flag>=2.&&flag<3.5?flag-2.:0.;if(k<.5){N=normalize(G+w*.55+vec3(0.,(b1-.5)*.35,0.));al=mix(vec3(.30,.42,.50),vec3(.72,.80,.86),smoothstep(.45,1.05,b2*.7+b1*.4)*.55);ro=.09+.22*smoothstep(.4,.8,b2);me=0.;ao=1.;flag=4.+.97*(1.-smoothstep(.50,1.05,b2*.7+b1*.4)*.42);water=0.;}}
#endif
 // curvature of the final normal on screen widens the highlight (Tokuyoshi)
 vec3 nx=dFdx(N),ny=dFdy(N);float k2=min(.25*(dot(nx,nx)+dot(ny,ny))*(water>.5?.15:1.),.12);float a2=ro*ro;a2=sqrt(sat(a2*a2+min(var*.5,.2)+k2));ro=clamp(sqrt(a2),.03,1.);
 vec3 em=uEmit;
#ifdef GLOW
 em*=vG*mix(vec3(1.,.55,.35),vec3(1),sat(vG));
#endif
#ifdef HAS_E
 em*=textureGrad(tE,uv,gx,gy).rgb;
#endif
#ifdef EMBER
 {float t=textureLod(tNoise,P.xz*1.7+vec2(P.y*1.3,-uTime*.021),0.).b*textureLod(tNoise,P.zx*.9+uTime*.013,0.).g;float e=smoothstep(.34,.8,t+(.5-h)*.3);em*=e*e*mix(vec3(1.,.09,.008),vec3(1.,.34,.05),e);}
#endif
 vec4 a=uVPn*vec4(P,1.),b=uPVPn*vec4(P+(vPrev.xyz-vP),1.);
 o0=vec4(sqrt(sat(al)),me);o1=vec4(octE(N),ro,water);o2=vec4((a.xy/a.w-b.xy/b.w)*.5,ao,flag);o3=vec4(em,1.);
#if defined(POM)||defined(GROUND)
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
   detail {map,scale,strength}, moss, grime, porous (how dark it gets when wet), film (how shiny; 0: stays dry, for hot iron)
   world: metres per repeat, lays the texture by world position instead of uv (cliffs, hand-made shapes)
   snow: 0..1.5 how readily snow lies here (1), ground: takes footprints, drift: is snow, ice: is ice, glaze: how much of the place's glaze ice it takes (1),
   shelter: how well a roof above keeps snow off it, 0 (the wind blows it in) .. 1    vertexColors: the geometry's colour multiplies the albedo
   water {map,rect:[x,z,w,d]} puddles, cut: alpha test, foliage: light passes through, cloth: 0..1 wool, its fuzz catches light at the edge, ember: glowing coals, scatter: random piece per instance
   dynamic: it moves, own: its vertices are set every frame (attribute aPrev: where they were), sway: the wind shakes it (attribute aSway 0..1 per vertex)
   ribbon: {value:texture} cloth bent along simulated points (Hanging in life.js), glow: emissive is multiplied by the attribute aGlow (wax near its flame) */
export function surface(o={}){
 const d={};const t=(k,f)=>{if(o[k])d[f]='';return{value:o[k]||none()}};
 const ns=o.normalScale;const sc=o.scale?[1/o.scale,1/o.scale]:o.repeat||[1,1];
 const u={...FRAME_U,...WET,uSteps:quality.steps,uMip:quality.mip,
  tC:t('map','HAS_C'),tN:t('normal','HAS_N'),tP:o.arm?(d.HAS_P='',d.ARM='',{value:o.arm}):t('pack','HAS_P'),tE:t('emissiveMap','HAS_E'),tDN:{value:o.detail?.map||none()},tWat:{value:o.water?.map||none()},
  uTint:{value:new THREE.Color(...(o.tint||[1,1,1]))},uEmit:{value:new THREE.Vector3(...(o.emissive||[0,0,0]))},uMossCol:{value:new THREE.Color(...(o.mossTint||[.045,.055,.018]))},
  uNS:{value:Array.isArray(ns)?new THREE.Vector2(...ns):new THREE.Vector2(ns??1,ns??1)},uRough:{value:o.rough??1},uMetal:{value:o.metal??(o.arm?1:0)},uAlpha:{value:o.cut||0},uPor:{value:o.porous??.8},uDepth:{value:o.depth||0},
  uDetS:{value:o.detail?.scale||1},uDetA:{value:o.detail?.strength??.5},uVary:{value:o.vary??.5},uMoss:{value:o.moss||0},uGrime:{value:o.grime||0},uFol:{value:o.cloth?6+o.cloth:o.foliage||0},uFilm:{value:o.film??1},uAoS:{value:o.ao??1},uSat:{value:o.saturation??1},
  uWatR:{value:new THREE.Vector4(...(o.water?.rect||[0,0,1,1]))},uTri:{value:o.world?1/o.world:1},uSnowK:{value:o.drift?1.5:o.snow??1},uGlzK:{value:o.glaze??1},uShel:{value:o.shelter??1},uUvS:{value:new THREE.Vector2(...sc)},uUvO:{value:new THREE.Vector2(...(o.offset||[0,0]))},uPrevModel:{value:new THREE.Matrix4()},...(o.ribbon?{tRib:o.ribbon}:{})};
 if(o.depth)d.POM='';if(o.mix)d.VARY='';if(o.detail)d.DETAIL='';if(o.water)d.PUDDLE='';if(o.cut)d.CUT='';if(o.ember)d.EMBER='';if(o.scatter)d.SCATTER='';if(o.dynamic||o.own)d.DYNAMIC='';if(o.own)d.OWN='';if(o.sway)d.SWAY='';if(o.glow)d.GLOW='';if(o.ribbon){d.RIB='';d.DYNAMIC='';}if(o.world)d.TRI='';if(o.ground||o.drift)d.GROUND='';if(o.drift)d.DRIFT='';if(o.ice)d.ICE='';if(o.vertexColors)d.USE_COLOR='';
 const m=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VS,fragmentShader:FS,uniforms:u,defines:d,blending:THREE.NoBlending,side:o.doubleSided||o.foliage?THREE.DoubleSide:THREE.FrontSide,vertexColors:!!o.vertexColors});
 m.userData={surface:true,o,cut:o.cut?u.tC:null};return m;}
export let FRAME_U={};export const setFrame=u=>{FRAME_U=u};

// a material that came with a glTF model
export function fromGLTF(m,o={}){const c=m.color;return surface({map:m.map,normal:m.normalMap,arm:m.roughnessMap||m.metalnessMap||m.aoMap,normalScale:m.normalScale?[m.normalScale.x*(o.bump??1),m.normalScale.y*(o.bump??1)]:1,tint:[c.r,c.g,c.b],rough:m.roughness,metal:m.metalness,ao:m.aoMap?1:0,cut:m.alphaTest||0,foliage:m.alphaTest?.6:0,doubleSided:m.side===THREE.DoubleSide,emissiveMap:m.emissiveMap,emissive:m.emissiveMap?[m.emissive.r,m.emissive.g,m.emissive.b]:null,vary:.2,porous:.6,...o});}
