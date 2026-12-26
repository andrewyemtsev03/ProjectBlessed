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

// lights and their shadows: six square tiles per light somewhere in one texture array (shadows.js deals them out), distance in metres.
export const MAXL=32,MAXH=32;
export const LIGHTS=`
#define MAXL ${MAXL}
uniform int uLN,uLA;uniform vec4 uLPos[MAXL];/* xyz, source radius */uniform vec4 uLCol[MAXL];/* rgb, range */uniform vec4 uLMove[MAXL];/* sway of the flame xyz, how bright it is just now */
uniform vec4 uLBody[MAXL];/* what a mirror shows: half width, half height, brightness, 1 = the simulated flame */
uniform sampler2DArray tSh;uniform ivec4 uLSh[MAXL],uLSd[MAXL];/* its shadow tiles: first layer, log2 of the tiles in a row, pixels of a tile (0: casts none), first tile. uLSd: the same for what moves before a lamp that stands still. A lamp that moves is drawn anew with everything around it */
float tile(ivec4 s,int f,vec2 u){int t=s.w+f,m=(1<<s.y)-1;ivec2 c=ivec2(clamp(u*float(s.z),vec2(0),vec2(s.z-1)))+ivec2(t&m,(t>>s.y)&m)*s.z;return texelFetch(tSh,ivec3(c,s.x+(t>>(2*s.y))),0).r;}
uniform vec3 uMoonDir,uMoonCol,uMoonK;/* 1/width, 1/height, depth of its map in metres */uniform vec4 uCl;/* clouds: drift x,z, 1/size, how dark */uniform mat4 uMoonVP;uniform sampler2D tMoon;uniform vec4 uMoonA[3],uMoonF;/* where the moon does not reach: stretches of path; it begins at these distances from them and depths below them */
float shLook(int l,vec3 d){vec3 a=abs(d);float m;vec2 u;int f;
 if(a.x>=a.y&&a.x>=a.z){m=a.x;if(d.x>0.){f=0;u=vec2(d.z,d.y);}else{f=1;u=vec2(-d.z,d.y);}}
 else if(a.y>=a.z){m=a.y;if(d.y>0.){f=2;u=vec2(d.x,d.z);}else{f=3;u=vec2(-d.x,d.z);}}
 else{m=a.z;if(d.z>0.){f=4;u=vec2(-d.x,d.y);}else{f=5;u=vec2(d.x,d.y);}}
 u=u/m*.5+.5;float s=tile(uLSh[l],f,u);if(uLSd[l].z>0)s=min(s,tile(uLSd[l],f,u));return s;}
float sunZ(vec2 u){return texture(tMoon,u).r;}
float atten(float d2,float range){float x=d2/(range*range);float w=sat(1.-x*x);return w*w/(d2+.02);}
// one tap, for rain, splashes and fog
float shTap(int i,vec3 p){if(uLSh[i].z==0)return 1.;vec3 d=p-uLPos[i].xyz;return shLook(i,d)>length(d)-.06?1.:0.;}
float moonTap(vec3 p){vec4 q=uMoonVP*vec4(p,1.);vec3 s=q.xyz*.5+.5;if(any(lessThan(s,vec3(0)))||any(greaterThan(s,vec3(1))))return 1.;return sunZ(s.xy)>s.z-.05/uMoonK.z?1.:0.;}
// clouds pass before the moon, and the storm swallows it over the path: 1 in the clear, less elsewhere. The same for ground, fog and flakes
float cloud(vec3 p){vec2 q=(p.xz-uMoonDir.xz/max(uMoonDir.y,.2)*p.y)*uCl.z+uCl.xy;float n=textureLod(tNoise,q,0.).r*.72+textureLod(tNoise,q*2.6+.3,0.).g*.28;float d=99.;if(uMoonF.y>0.){for(int i=0;i<3;i++){vec2 a=uMoonA[i].xy,b=uMoonA[i].zw-a,c=p.xz-a;d=min(d,length(c-b*sat(dot(c,b)/max(dot(b,b),1e-4))));}d=max(smoothstep(uMoonF.x,uMoonF.y,d),smoothstep(uMoonF.z,uMoonF.w,-p.y));}else d=1.;return d*(1.-uCl.w*(1.-smoothstep(.34,.56,n)));}
`;

// a strip of cloth laid along points the processor simulates (Hanging in life.js). Two rows of the picture per strip: where the points are, where they were
export const RIBBON=`
uniform highp sampler2D tRib;in vec3 aR;/* which strip, how fast it twists, phase */
vec3 ribAt(vec3 p,int old,out mat3 F){int n=textureSize(tRib,0).x-1,row=int(aR.x)*2+old;float u=clamp(p.y,0.,1.)*float(n);int j=min(int(u),n-1);float f=u-float(j);vec4 a=texelFetch(tRib,ivec2(max(j-1,0),row),0),b=texelFetch(tRib,ivec2(j,row),0),c=texelFetch(tRib,ivec2(j+1,row),0),d=texelFetch(tRib,ivec2(min(j+2,n),row),0);
 vec3 q=b.xyz+.5*f*(c.xyz-a.xyz+f*(2.*a.xyz-5.*b.xyz+4.*c.xyz-d.xyz+f*(3.*(b.xyz-c.xyz)+d.xyz-a.xyz))),t=normalize(c.xyz-a.xyz+f*(d.xyz-b.xyz-c.xyz+a.xyz));float an=b.w+sin(p.y*3.2+aR.z)*aR.y;vec3 s=vec3(cos(an),0.,sin(an));s=normalize(s-t*dot(s,t));F=mat3(s,-t,cross(t,s));return q+F*vec3(p.x,-min(p.y,0.),p.z);}
`;

// sky and captured surroundings, prefiltered by three (PMREM cube: roughness 0..1 over the mips, the last one is diffuse light)
export const ENV=`
uniform highp samplerCube tEnv;uniform float uEnvLod;
vec3 envAt(vec3 d,float r){float k=1.-r;return textureLod(tEnv,d,uEnvLod*(1.-k*k)).rgb;}
vec3 envDiff(vec3 n){return textureLod(tEnv,n,uEnvLod).rgb;}
`;
// the baked light of the place (bounce.js): what arrives after its first bounce, for the big fire and for the small lamps, and how much sky is seen
export const BOUNCE=`
uniform sampler3D tVol;uniform vec3 uVo,uVs;uniform vec4 uVk;/* corner; 1/size; fire now, small lamps now, half a cell in z, metres of a cell */
vec3 toward(vec3 e,vec3 d,vec3 n){float r=min(length(d),.98);if(r<1e-3)return e;float h=sat(.5+.5*dot(d,n)/r),a=(1.-r)/(1.+r);return e*(a+(1.-a)*(2.+2.*r)*pow(h,1.+2.*r));}/* light by direction from four numbers (Geomerics) */
vec3 bounce(vec3 P,vec3 N,float small,out float sky){vec3 u=(P+N*uVk.w*.55-uVo)*uVs;vec3 q=abs(u-.5)*2.;float out1=sat((max(q.x,max(q.y,q.z))-.96)*25.);u=vec3(clamp(u.xy,0.,1.),clamp(u.z,uVk.z,1.-uVk.z)*.25);vec4 a=textureLod(tVol,u,0.),b=textureLod(tVol,u+vec3(0,0,.25),0.);vec3 da=textureLod(tVol,u+vec3(0,0,.5),0.).xyz,db=textureLod(tVol,u+vec3(0,0,.75),0.).xyz;sky=mix(a.w,.6,out1);return(toward(a.rgb,da,N)*uVk.x+toward(b.rgb,db,N)*uVk.y*small)*(1.-out1);}
`;
// split sum without a lookup table (Karis)
export const BRDF=`
vec2 envBRDF(float r,float nv){vec4 c0=vec4(-1.,-.0275,-.572,.022),c1=vec4(1.,.0425,1.04,-.04);vec4 q=r*c0+c1;float a=min(q.x*q.x,exp2(-9.28*nv))*q.x+q.y;return vec2(-1.04,1.04)*a+q.zw;}
float D_GGX(float nh,float a){float a2=a*a,d=(nh*a2-nh)*nh+1.;return a2/(PI*d*d+1e-7);}
float V_Smith(float nv,float nl,float a){float a2=a*a;return .5/(nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2)+1e-5);}
vec3 F_Sch(vec3 f0,float vh){float f=pow(1.-vh,5.);return f0+(1.-f0)*f;}
`;
