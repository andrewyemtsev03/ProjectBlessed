// Shared GLSL. Every shader of the Vista is built from these pieces.
export const HEAD=`precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler3D;
#define PI 3.14159265
#define sat(x) clamp(x,0.,1.)
`;
// what every pass knows about the frame
export const FRAME=`
uniform mat4 uV,uP,uIP,uIV,uVP,uIVP,uVPn,uPVPn,uIVPn;
uniform vec3 uCam;uniform vec2 uRes,uFull;uniform float uTime,uDt,uFrame,uNear,uFar;
uniform sampler2D tBlue,tNoise;uniform sampler3D tN3;
uniform vec4 uWd,uWo;/* the wind (wind.js). blows to x,z; base speed; what a gust adds | metres the air has moved; metres the gust fronts have rolled; both one frame ago */
float luma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float hash1(float n){return fract(sin(n)*43758.5453);}
float hash2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 hash22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
// 0 calm .. 1 the middle of a gust, at a spot on the ground. Fronts roll along with the wind
float gustAt(vec2 p,float o){vec2 w=uWd.xy;return smoothstep(.40,.80,textureLod(tNoise,vec2((dot(p,w)-o)*.0125,dot(p,vec2(-w.y,w.x))*.0085+o*.0011),0.).r);}
float gust(vec2 p){return gustAt(p,uWo.y);}
// animated blue noise, k picks an independent sequence
float blue(ivec2 p,int k){float b=texelFetch(tBlue,(p+ivec2(k*23,k*37))&63,0).r;return fract(b+(uFrame+float(k)*7.)*.61803399+.5/256.);}
vec2 blue2(ivec2 p,int k){return vec2(blue(p,k),blue(p,k+5));}
vec2 octE(vec3 n){n/=abs(n.x)+abs(n.y)+abs(n.z);vec2 e=n.z>=0.?n.xy:(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);return e;}
vec3 octD(vec2 e){vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));float t=max(-n.z,0.);n.x+=n.x>=0.?-t:t;n.y+=n.y>=0.?-t:t;return normalize(n);}
void basis(vec3 n,out vec3 t,out vec3 b){float s=n.z>=0.?1.:-1.,a=-1./(s+n.z),c=n.x*n.y*a;t=vec3(1.+s*n.x*n.x*a,s*c,-s*n.x);b=vec3(c,s+n.y*n.y*a,-n.y);}
// view space depth (positive metres) from the depth buffer
float linZ(float d){return uNear*uFar/(uFar-d*(uFar-uNear));}
vec3 worldAt(vec2 uv,float d){vec4 p=uIVP*vec4(vec3(uv,d)*2.-1.,1.);return p.xyz/p.w;}
vec3 viewAt(vec2 uv,float d){vec4 p=uIP*vec4(vec3(uv,d)*2.-1.,1.);return p.xyz/p.w;}
vec2 disk(int i,int n,float r){float a=float(i)*2.39996323+r*2.*PI;return vec2(cos(a),sin(a))*sqrt((float(i)+.5)/float(n));}
`;
export const VS=`in vec3 position;out vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;

// lights and their shadows. Six faces per light in one texture array, distance in metres.
export const MAXL=8;
export const LIGHTS=`
#define MAXL ${MAXL}
uniform int uLN;uniform vec4 uLPos[MAXL];/* xyz, source radius */uniform vec4 uLCol[MAXL];/* rgb, range */uniform vec4 uLMove[MAXL];/* sway of the flame xyz, has shadow */
uniform vec4 uLBody[MAXL];/* what a mirror shows: half width, half height, brightness, 1 = the simulated flame */
uniform sampler2DArray tSh,tShD;uniform float uShRes,uShResD;uniform int uDyn;/* what moves has its own maps: bit per light, bit 8 = sun */
uniform vec3 uMoonDir,uMoonCol,uMoonK;/* 1/width, 1/height, depth of its map in metres */uniform vec4 uCl;/* clouds: drift x,z, 1/size, how dark */uniform mat4 uMoonVP;uniform sampler2D tMoon,tMoonD;
float shLook(int l,vec3 d){vec3 a=abs(d);float m;vec2 u;int f;
 if(a.x>=a.y&&a.x>=a.z){m=a.x;if(d.x>0.){f=0;u=vec2(d.z,d.y);}else{f=1;u=vec2(-d.z,d.y);}}
 else if(a.y>=a.z){m=a.y;if(d.y>0.){f=2;u=vec2(d.x,d.z);}else{f=3;u=vec2(-d.x,d.z);}}
 else{m=a.z;if(d.z>0.){f=4;u=vec2(-d.x,d.y);}else{f=5;u=vec2(d.x,d.y);}}
 u=u/m*.5+.5;ivec2 c=ivec2(clamp(u*uShRes,vec2(0),vec2(uShRes-1.)));float s=texelFetch(tSh,ivec3(c,l*6+f),0).r;if((uDyn>>l&1)==1)s=min(s,texelFetch(tShD,ivec3(ivec2(clamp(u*uShResD,vec2(0),vec2(uShResD-1.))),l*6+f),0).r);return s;}
float sunZ(vec2 u){float z=texture(tMoon,u).r;if((uDyn>>8&1)==1)z=min(z,texture(tMoonD,u).r);return z;}
float atten(float d2,float range){float x=d2/(range*range);float w=sat(1.-x*x);return w*w/(d2+.02);}
// one tap, for rain, splashes and fog
float shTap(int i,vec3 p){if(uLMove[i].w<.5)return 1.;vec3 d=p-uLPos[i].xyz;return shLook(i,d)>length(d)-.06?1.:0.;}
float moonTap(vec3 p){vec4 q=uMoonVP*vec4(p,1.);vec3 s=q.xyz*.5+.5;if(any(lessThan(s,vec3(0)))||any(greaterThan(s,vec3(1))))return 1.;return sunZ(s.xy)>s.z-.05/uMoonK.z?1.:0.;}
// clouds pass before the moon: 1 in the clear, less under them. The same for ground, fog and flakes
float cloud(vec3 p){vec2 q=(p.xz-uMoonDir.xz/max(uMoonDir.y,.2)*p.y)*uCl.z+uCl.xy;float n=textureLod(tNoise,q,0.).r*.72+textureLod(tNoise,q*2.6+.3,0.).g*.28;return 1.-uCl.w*(1.-smoothstep(.34,.56,n));}
`;

// sky and captured surroundings, prefiltered by three (PMREM cube: roughness 0..1 over the mips, the last one is diffuse light)
export const ENV=`
uniform highp samplerCube tEnv;uniform float uEnvLod;
vec3 envAt(vec3 d,float r){float k=1.-r;return textureLod(tEnv,d,uEnvLod*(1.-k*k)).rgb;}
vec3 envDiff(vec3 n){return textureLod(tEnv,n,uEnvLod).rgb;}
`;
// split sum without a lookup table (Karis)
export const BRDF=`
vec2 envBRDF(float r,float nv){vec4 c0=vec4(-1.,-.0275,-.572,.022),c1=vec4(1.,.0425,1.04,-.04);vec4 q=r*c0+c1;float a=min(q.x*q.x,exp2(-9.28*nv))*q.x+q.y;return vec2(-1.04,1.04)*a+q.zw;}
float D_GGX(float nh,float a){float a2=a*a,d=(nh*a2-nh)*nh+1.;return a2/(PI*d*d+1e-7);}
float V_Smith(float nv,float nl,float a){float a2=a*a;return .5/(nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2)+1e-5);}
vec3 F_Sch(vec3 f0,float vh){float f=pow(1.-vh,5.);return f0+(1.-f0)*f;}
`;
