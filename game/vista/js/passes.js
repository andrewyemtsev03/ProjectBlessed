// The fragment shaders of the frame, in the order they run.
import {HEAD,FRAME,LIGHTS,ENV,BRDF,BOUNCE} from './glsl.js';
const top=(x='')=>`${HEAD}${FRAME}${x}in vec2 vUv;`;
const GB=`uniform sampler2D tG0,tG1,tG2,tG3,tD;\n`;

// 1. occlusion and bounce light at half size: horizon search with a 32 bit visibility mask per slice.
// rgb = light arriving from what is on screen (last frame), a = how open the point is. The torch's own bounce comes on top: world.js looks where its light falls and
// leaves NV weak lamps there, which light everything around them
export const NV=48;
export const GI=`${top()}${GB}uniform sampler2D tPrev;uniform vec2 uHalf;uniform int uSl,uSt;uniform float uRad,uThick,uNear2;uniform vec4 uVp[${NV}],uVn[${NV}];uniform vec3 uVc;out vec4 o;
uint bits(float a,float b){uint s=uint(clamp(a,0.,1.)*32.),n=uint(ceil(clamp(b-a,0.,1.)*32.));if(n==0u||s>31u)return 0u;uint m=n>=32u?0xFFFFFFFFu:((1u<<n)-1u);return m<<s;}
float cnt(uint i){i=i-((i>>1u)&0x55555555u);i=(i&0x33333333u)+((i>>2u)&0x33333333u);return float((((i+(i>>4u))&0x0F0F0F0Fu)*0x01010101u)>>24u);}
void main(){float d=textureLod(tD,vUv,0.).r;if(d>=1.){o=vec4(0,0,0,1);return;}
 vec3 P=viewAt(vUv,d),V=normalize(-P),N=mat3(uV)*octD(textureLod(tG1,vUv,0.).xy);ivec2 px=ivec2(gl_FragCoord.xy);
 float n0=blue(px,0),n1=blue(px,1);float R=uRad;float rp=R*abs(uP[1][1])*.5/max(-P.z,.3);rp=min(rp,.35);// radius in screen heights
 vec2 asp=vec2(uRes.y/uRes.x,1.);float occ=0.;vec3 gi=vec3(0);
 for(int s=0;s<uSl;s++){float phi=PI*(float(s)+n0)/float(uSl);vec2 w=vec2(cos(phi),sin(phi));vec3 dir=vec3(w,0.);vec3 ort=dir-dot(dir,V)*V,ax=cross(dir,V);vec3 pn=N-ax*dot(N,ax)/max(dot(ax,ax),1e-5);float pl=length(pn);
  float cn=clamp(dot(pn,V)/max(pl,1e-4),-1.,1.),ng=sign(dot(ort,pn))*acos(cn);uint mask=0u;
  for(int k=0;k<2;k++){float sg=k==0?1.:-1.;
   for(int i=0;i<uSt;i++){float t=(float(i)+n1)/float(uSt);t=t*t+1.5/uHalf.y/rp*.5;vec2 u=vUv+sg*w*t*rp*asp;if(any(lessThan(u,vec2(0)))||any(greaterThan(u,vec2(1))))break;
    float sd=textureLod(tD,u,0.).r;if(sd>=1.)continue;vec3 S=viewAt(u,sd),dl=S-P;float ln=length(dl);if(ln<1e-4)continue;vec3 l=dl/ln;vec3 bk=normalize(dl-V*uThick);
    vec2 fb=vec2(acos(clamp(dot(l,V),-1.,1.)),acos(clamp(dot(bk,V),-1.,1.)));fb=(sg*fb-ng+PI*.5)/PI;if(k==1)fb=fb.yx;if(fb.x>fb.y)fb=fb.yx;
    float fall=sat(1.-ln/(R*1.6));uint b=bits(fb.x,fb.y)&~mask;if(fall>.15)mask|=b;
    if(b!=0u){vec3 sn=mat3(uV)*octD(textureLod(tG1,u,0.).xy);vec2 pu=u-textureLod(tG2,u,0.).xy;vec3 c=textureLod(tPrev,pu,0.).rgb;c=c/(1.+luma(c)*.12);gi+=c*(cnt(b)/32.)*sat(dot(N,l))*sat(dot(sn,-l)+.15);}}}
  occ+=1.-cnt(mask)/32.;}
 gi*=uNear2*2./float(uSl);if(uVc.r>0.){vec3 W=worldAt(vUv,d),M=octD(textureLod(tG1,vUv,0.).xy);float e=0.;for(int i=0;i<${NV};i++){float F=uVn[i].w;if(F<=0.)continue;vec3 D=uVp[i].xyz-W;float d2=dot(D,D);float k=dot(D,M),q=-dot(D,uVn[i].xyz);if(k>0.&&q>0.)e+=F*k*q/((d2+1e-3)*(d2+uVp[i].w));}gi+=uVc*e;}
 o=vec4(gi,occ/float(uSl));}`;

// 2. shared temporal filter for half size buffers
export const ACC=`${top()}${GB}uniform sampler2D tNow,tHis,tHisD;uniform vec2 uHalf;uniform float uKeep,uClip;layout(location=0) out vec4 o;layout(location=1) out vec4 oD;
void main(){float d=textureLod(tD,vUv,0.).r,z=linZ(d);vec4 c=textureLod(tNow,vUv,0.);vec2 v=textureLod(tG2,vUv,0.).xy;if(d>=1.){vec4 q=uPVPn*vec4(worldAt(vUv,.99999),1.);v=vUv-(q.xy/q.w*.5+.5);}
 vec2 p=vUv-v;oD=vec4(z);if(any(lessThan(p,vec2(0)))||any(greaterThan(p,vec2(1)))){o=c;return;}
 vec4 m=vec4(0),m2=vec4(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec4 s=textureLod(tNow,vUv+vec2(x,y)/uHalf,0.);m+=s;m2+=s*s;}m/=9.;vec4 sd=sqrt(max(m2/9.-m*m,0.));
 vec4 h=textureLod(tHis,p,0.);float hz=textureLod(tHisD,p,0.).r;h=clamp(h,m-sd*uClip-.002,m+sd*uClip+.002);
 float ok=exp(-abs(hz-z)/(z*.03+.02));if(d>=1.)ok=1.;o=mix(c,h,uKeep*ok);if(any(isnan(o))||any(isinf(o)))o=vec4(0,0,0,1);}`;

// 3. depth and normal aware blur
export const BLUR=`${top()}${GB}uniform sampler2D tNow;uniform vec2 uHalf,uDir;uniform float uNrm;out vec4 o;
void main(){float d=textureLod(tD,vUv,0.).r;vec4 c=textureLod(tNow,vUv,0.);if(d>=1.&&uNrm>0.){o=c;return;}float z=linZ(d);vec3 n=octD(textureLod(tG1,vUv,0.).xy);float w=1.;vec4 s=c;
 for(int i=-3;i<=3;i++){if(i==0)continue;vec2 u=vUv+uDir*float(i)/uHalf;float zz=linZ(textureLod(tD,u,0.).r);float k=exp(-float(i*i)*.12)*exp(-abs(zz-z)/(z*.02+.01));if(uNrm>0.)k*=pow(sat(dot(n,octD(textureLod(tG1,u,0.).xy))),uNrm);s+=textureLod(tNow,u,0.)*k;w+=k;}o=s/w;}`;

// 4. screen space reflections: one importance sampled ray per half size pixel -> where it hits
export const SSR=`${top()}${GB}uniform vec2 uHalf;uniform int uSt;uniform float uMaxR;out vec4 o;
void main(){float d=textureLod(tD,vUv,0.).r;o=vec4(0,0,0,0);if(d>=1.)return;vec4 g=textureLod(tG1,vUv,0.);if(g.z>uMaxR)return;
 vec3 P=viewAt(vUv,d),V=normalize(-P),N=normalize(mat3(uV)*octD(g.xy));ivec2 px=ivec2(gl_FragCoord.xy);vec2 x=blue2(px,3);x.y*=.75;float a=g.z*g.z;
 vec3 t,b;basis(N,t,b);vec3 Vl=vec3(dot(V,t),dot(V,b),dot(V,N));// visible normals (Heitz)
 vec3 Vh=normalize(vec3(a*Vl.xy,max(Vl.z,.01)));float l2=dot(Vh.xy,Vh.xy);vec3 T1=l2>0.?vec3(-Vh.y,Vh.x,0)/sqrt(l2):vec3(1,0,0),T2=cross(Vh,T1);float r=sqrt(x.y),ph=2.*PI*x.x,t1=r*cos(ph),t2=r*sin(ph),s=.5*(1.+Vh.z);t2=(1.-s)*sqrt(1.-t1*t1)+s*t2;
 vec3 Nh=t1*T1+t2*T2+sqrt(max(0.,1.-t1*t1-t2*t2))*Vh;vec3 H=normalize(vec3(a*Nh.xy,max(1e-4,Nh.z)));vec3 h=t*H.x+b*H.y+N*H.z;vec3 R=reflect(-V,h);if(dot(R,N)<.01)R=reflect(-V,N);
 float D=a*a/(PI*pow(H.z*H.z*(a*a-1.)+1.,2.)+1e-6);float pdf=max(D*.25/max(Vl.z,.05),1e-3);
 float len=R.z>0.?min(22.,(-P.z-uNear*1.5)/R.z):22.;vec3 Q=P+N*(.004-P.z*.0012);vec4 h0=uP*vec4(Q,1.),h1=uP*vec4(Q+R*len,1.);float k0=1./h0.w,k1=1./h1.w;vec3 p0=vec3(h0.xy*k0*.5+.5,k0),p1=vec3(h1.xy*k1*.5+.5,k1);
 vec3 dl=p1-p0;float cl=1.;if(p1.x>1.)cl=min(cl,(1.-p0.x)/dl.x);if(p1.x<0.)cl=min(cl,-p0.x/dl.x);if(p1.y>1.)cl=min(cl,(1.-p0.y)/dl.y);if(p1.y<0.)cl=min(cl,-p0.y/dl.y);dl*=cl;
 float pxl=length(dl.xy*uHalf);int n=int(clamp(pxl*.5,8.,float(uSt)));float st=1./float(n),j=blue(px,4);float tp=0.;bool hit=false;float th=0.;
 for(int i=0;i<n;i++){float tt=(float(i)+.3+j*.7)*st;tt=tt*mix(tt,1.,.55);vec3 q=p0+dl*tt;float sd=textureLod(tD,q.xy,0.).r;float rz=1./q.z,sz=linZ(sd);float prz=1./(p0.z+dl.z*tp);
  if(sd<1.&&rz>sz&&min(prz,rz)<sz+.12+sz*.03+abs(rz-prz)*.5){float lo=tp,hi=tt;for(int k=0;k<5;k++){float m=(lo+hi)*.5;vec3 w=p0+dl*m;if(1./w.z>linZ(textureLod(tD,w.xy,0.).r))hi=m;else lo=m;}vec3 w=p0+dl*hi;float z=linZ(textureLod(tD,w.xy,0.).r);if(abs(1./w.z-z)<.02+z*.006+abs(rz-prz)*.06){/* a ray that slips past behind something has not met it */hit=true;th=hi;break;}}tp=tt;}
 if(hit){vec2 u=p0.xy+dl.xy*th;vec2 e=smoothstep(vec2(0),vec2(.06,.08),u)*smoothstep(vec2(0),vec2(.06,.08),1.-u);o=vec4(u,min(pdf,60000.),max(e.x*e.y,.01));}else o=vec4(0,0,pdf,0);}`;

// 5. every full pixel gathers the rays of its neighbours that fit its own surface
export const RES=`${top()}${GB}${ENV}${BRDF}uniform sampler3D tShell;uniform vec3 uSo,uSs;uniform vec4 uSk;/* corner; 1/size; cell in metres, brightest value, lamps now, 1: there is one */uniform vec4 uTl;uniform vec3 uTc;/* the torch */
// where the screen ends the ray goes on through a coarse picture of the whole place that knows how far the next surface is and what light it sends out
vec4 shell(vec3 P,vec3 R,vec3 N,float ro){float t=.32,j=blue(ivec2(gl_FragCoord.xy),13);vec3 a=P+N*.10;for(int i=0;i<26;i++){vec3 p=a+R*t,u=(p-uSo)*uSs;if(any(lessThan(u,vec3(0)))||any(greaterThan(u,vec3(1))))return vec4(0);vec4 s=textureLod(tShell,u,0.);float d=s.a*2.;if(d<uSk.x*.42){vec3 c=s.rgb*s.rgb*uSk.y*uSk.z;vec3 D=uTl.xyz-p;float d2=dot(D,D);c+=uTc*.045/(d2+.3)*sat(1.-d2/(uTl.w*uTl.w));return vec4(c,1.);}t+=max(d*.92,uSk.x*.35)*(i==0?.6+.5*j:1.);if(t>16.)break;}return vec4(0);}
uniform sampler2D tRay,tPrev;uniform vec2 uHalf;uniform float uMaxR,uSSR;out vec4 o;
void main(){float d=textureLod(tD,vUv,0.).r;o=vec4(0);if(d>=1.)return;vec4 g=textureLod(tG1,vUv,0.);vec3 P=worldAt(vUv,d),V=normalize(uCam-P),N=octD(g.xy),R=reflect(-V,N);R=normalize(mix(R,N,g.z*g.z*g.z*g.z));
 float ao=textureLod(tG2,vUv,0.).z;vec3 env=envAt(R,g.z)*sat(1.+R.y*1.2)*mix(1.,ao,.6);if(uSk.w>0.&&g.z<.75){vec3 q=R;if(g.z>.1){vec3 t,b;basis(R,t,b);vec2 k=disk(int(blue(ivec2(gl_FragCoord.xy),14)*16.),16,blue(ivec2(gl_FragCoord.xy),16))*g.z*g.z*.9;q=normalize(R+t*k.x+b*k.y);if(dot(q,N)<.02)q=R;}vec4 s=shell(P,q,N,g.z);env=mix(env,s.rgb*mix(1.,ao,.5),s.a);}if(uSSR<.5||g.z>uMaxR){o=vec4(env,0.);return;}
 float a=max(g.z*g.z,.002),nv=max(dot(N,V),.03);ivec2 px=ivec2(gl_FragCoord.xy);float rt=blue(px,6)*6.283;vec2 cs=vec2(cos(rt),sin(rt));vec4 s=vec4(0);float ws=0.,cs2=0.;float z=linZ(d);
 float spread=g.z<.07?0.:mix(.6,2.2,sat(g.z*3.));
 for(int i=0;i<5;i++){vec2 q=i==0?vec2(0):vec2(i==1||i==2?1.:-1.,i==1||i==3?1.:-1.)*spread*(i>2?.8:1.);q=vec2(q.x*cs.x-q.y*cs.y,q.x*cs.y+q.y*cs.x);vec2 u=vUv+q/uHalf;vec4 r=textureLod(tRay,u,0.);if(r.z<=0.)continue;
  float zz=linZ(textureLod(tD,u,0.).r);if(abs(zz-z)>z*.04+.02)continue;
  if(r.w<=0.){float w=.35;ws+=w;continue;}
  float hd=textureLod(tD,r.xy,0.).r;vec3 L=normalize(worldAt(r.xy,hd)-P),H=normalize(L+V);float nl=dot(N,L);float w;if(g.z<.07)w=1.;else{if(nl<=0.)continue;w=min(D_GGX(sat(dot(N,H)),a)*V_Smith(nv,nl,a)*nl/r.z,8.)+1e-3;}
  vec2 pu=r.xy-textureLod(tG2,r.xy,0.).xy;vec3 c=textureLod(tPrev,pu,0.).rgb;c/=1.+luma(c)*.05;s+=vec4(c,1.)*w*r.w;cs2+=w*r.w;ws+=w;}
 float conf=ws>0.?cs2/ws:0.;conf*=1.-smoothstep(uMaxR*.75,uMaxR,g.z);vec3 c=cs2>0.?s.rgb/cs2:vec3(0);o=vec4(mix(env,c,conf),conf);}`;

// 6a. the moon's light on what is seen: how much of it gets past rock, chains and clouds
export const KEY=`${top()}${GB}${LIGHTS}uniform int uBl,uPf;uniform float uSunS;out vec4 o;
// the key light. Its shadows start crisp at the foot of a thing and soften with length. Taps are laid out on the surface itself, so a light this low needs no thick bias
float moonSh(vec3 P,vec3 N,ivec2 px){vec3 p=P+N*.018;vec4 q=uMoonVP*vec4(p,1.);vec3 s=q.xyz*.5+.5;if(any(lessThan(s,vec3(0)))||any(greaterThan(s,vec3(1))))return 1.;float n=blue(px,15),nl=max(dot(N,uMoonDir),.02);
 vec3 a=uMoonDir-N*nl;float al=length(a);vec3 t=al>.05?a/al:normalize(cross(N,vec3(.3,.1,.9))),b=cross(N,t);mat3 M=mat3(uMoonVP);vec3 T=M*t*.5*min(1./nl,2.6),B=M*b*.5;float iz=1./uMoonK.z,sr=.34,bd=0.,bn=0.;
 for(int k=0;k<uBl;k++){vec2 d=disk(k,uBl,n)*sr;vec3 u=s+T*d.x+B*d.y;float z=sunZ(u.xy);if(z<u.z-(.02+length(d)*.30)*iz){bd+=u.z-z;bn+=1.;}}if(bn<.5)return 1.;
 float r=clamp(bd/bn*uMoonK.z*uSunS,.010,sr),v=0.;for(int k=0;k<uPf;k++){vec2 d=disk(k,uPf,n)*r;vec3 u=s+T*d.x+B*d.y;v+=sunZ(u.xy)>u.z-(.012+length(d)*.30)*iz?1.:0.;}return v/float(uPf);}
void main(){float d=textureLod(tD,vUv,0.).r;o=vec4(1);if(d>=1.)return;vec3 P=worldAt(vUv,d),N=octD(textureLod(tG1,vUv,0.).xy);float fl=textureLod(tG2,vUv,0.).w,nl=dot(N,uMoonDir);if(fl==0.&&nl<=0.){o=vec4(0,0,0,1);return;}
 float cl=cloud(P);o=vec4(cl*moonSh(P,nl>.05?N:normalize(N+uMoonDir*(.1-nl)),ivec2(gl_FragCoord.xy)),cl,0.,1.);}`;

// 6. light: lamps with soft shadows, contact shadows, moon, bounce, reflections
export const LIT=`${top()}${GB}${LIGHTS}${ENV}${BRDF}${BOUNCE}uniform vec3 uSkyA;uniform sampler2D tGI,tRef,tSky,tFire,tKey;uniform vec2 uHalf;uniform int uBl,uPf,uCs;uniform float uAmb,uGI,uSkyI,uSkyRot;uniform vec3 uSkyTint,uGround;uniform sampler2D tPrev;uniform vec4 uDeep;/* top, bottom, light left down there */uniform float uSunS,uGlint,uSkyCap;out vec4 o;
// ice crystals: one tiny mirror per cell, cells as big as a pixel so that they neither swim nor crawl
float glint(vec3 P,vec3 N,vec3 H,float z,out float on){float px=z/(abs(uP[1][1])*uRes.y*.5),s=max(exp2(ceil(log2(px*1.3))),.0012);vec3 c=floor(P/s);vec2 a=hash22(c.xz+c.y*17.31),b=hash22(c.zy*1.7+c.x*3.11+5.);on=step(.955,a.x);if(on<.5)return 0.;vec3 n=normalize(N+(vec3(a.y,b)-.5)*1.7);float h=sat(dot(n,H));return pow(h,420.);}
// flames and lamp glass are not in the depth buffer, so mirrors find them here
vec3 body(int i,vec3 P,vec3 r,float ro){vec4 b=uLBody[i];if(b.z<=0.)return vec3(0);vec3 c=uLPos[i].xyz+uLMove[i].xyz,D=c-P;vec3 f=normalize(vec3(D.x,0.,D.z)+1e-5);float k=dot(r,f);if(k<.02)return vec3(0);float t=dot(D,f)/k;vec3 q=r*t-D;vec2 u=vec2(dot(q,vec3(f.z,0.,-f.x)),q.y)/b.xy;float bl=ro*ro*t*1.6;
 if(b.w>.5){u.y+=.62;vec2 e=vec2(bl)/b.xy;if(abs(u.x)>1.+e.x||u.y<-1.-e.y||u.y>1.+e.y)return vec3(0);float h=0.;for(int k=0;k<5;k++){vec2 o2=k==0?vec2(0):vec2(k==1||k==2?1.:-1.,k==1||k==3?1.:-1.)*(e*.6+.012);h+=textureLod(tFire,clamp((u+o2)*.5+.5,0.,1.),0.).x;}h*=.2*smoothstep(-.96,-.5,u.y)*smoothstep(1.,.45,abs(u.x)*(1.25+.5*u.y));return .6*(vec3(1.,.24,.03)*smoothstep(.02,.4,h)+vec3(.9,.45,.09)*smoothstep(.25,.75,h)+vec3(.8,.6,.25)*smoothstep(.65,1.,h))*b.z;}
 vec2 w=1.+vec2(bl)/b.xy;vec2 e=smoothstep(w,w*.55,abs(u));return uLCol[i].rgb/max(luma(uLCol[i].rgb),1e-3)*e.x*e.y/(w.x*w.y)*b.z;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float shadow(int i,vec3 P,vec3 N,vec3 L,float dist,ivec2 px,bool dim){int nB=dim?min(uBl,3):uBl,nP=dim?min(uPf,5):uPf;if(uLSh[i].z==0)return 1.;vec3 lp=uLPos[i].xyz;float R=max(uLPos[i].w,.005);float nl=dot(N,L);
 vec3 d=P+N*(.012+dist*.006*(1.-nl))-lp;float len=length(d);vec3 f=d/len,t,b;basis(f,t,b);float n=blue(px,8+i);float slope=sqrt(1.-nl*nl)/max(nl,.15);
 float rs=min(R*2.2,.10*len+.02),bd=0.,bn=0.;for(int k=0;k<nB;k++){vec2 q=disk(k,nB,n)*rs;float s=shLook(i,d+t*q.x+b*q.y);if(s<len-.02-length(q)*min(slope,3.)*.5){bd+=s;bn+=1.;}}
 if(bn<.5)return 1.;bd/=bn;float pr=clamp(R*(len-bd)/max(bd,.05),len*1.2/float(uLSh[i].z),.35);vec3 mv=uLMove[i].xyz;mv-=f*dot(mv,f);vec3 sh=-mv*(len-bd)/max(bd,.08);
 float v=0.;for(int k=0;k<nP;k++){vec2 q=disk(k,nP,n)*pr;float s=shLook(i,d+sh+t*q.x+b*q.y);v+=s>len-.012-len*.004-length(q)*min(slope,3.)*.7?1.:0.;}return v/float(nP);}
float contact(vec3 Pv,vec3 Lv,float len,float j,float bias){vec3 a=Pv+Lv*bias;float st=len/float(uCs);for(int i=0;i<uCs;i++){vec3 q=a+Lv*(float(i)+j)*st;vec4 c=uP*vec4(q,1.);vec2 u=c.xy/c.w*.5+.5;if(any(lessThan(u,vec2(0)))||any(greaterThan(u,vec2(1))))return 1.;float z=linZ(textureLod(tD,u,0.).r),dz=-q.z-z;if(dz>.002-q.z*.0008&&dz<.05+len*.25)return smoothstep(.5,1.,float(i)/float(uCs))*.6;}return 1.;}
void main(){float d=textureLod(tD,vUv,0.).r;ivec2 px=ivec2(gl_FragCoord.xy);
 if(d>=1.){vec3 r=normalize(worldAt(vUv,.9999)-uCam);float cr=cos(uSkyRot),sr=sin(uSkyRot);vec3 q=vec3(r.x*cr-r.z*sr,max(r.y,.004),r.x*sr+r.z*cr);vec3 c=textureLod(tSky,vec2(atan(q.z,q.x)/(2.*PI)+.5,asin(q.y)/PI+.5),0.).rgb*uSkyTint*uSkyI;{float l=luma(c);if(l>uSkyCap)c=vec3(.79,1.,1.20)*uSkyCap;}/* a storm hides the bright horizon the light comes from */o=vec4(mix(uGround,c,uGround.r<0.?1.:smoothstep(-.06,.0,r.y)),1.);return;}
 vec4 g0=textureLod(tG0,vUv,0.),g1=textureLod(tG1,vUv,0.),g2=textureLod(tG2,vUv,0.);vec3 em=textureLod(tG3,vUv,0.).rgb;vec3 al=g0.rgb*g0.rgb;float me=g0.a,ro=g1.z,fl=g2.w,wat=max(-fl,0.),sno=fl>=2.&&fl<3.5?fl-2.:0.,ice=fl>=4.&&fl<5.5?fl-4.:0.,clo=fl>=6.?fl-6.:0.,fol=fl>0.&&fl<1.5?fl:0.;vec3 N=octD(g1.xy);
 vec3 P=worldAt(vUv,d),V=normalize(uCam-P);float nv=max(dot(N,V),.03),a=ro*ro;vec3 f0=mix(vec3(mix(.04,.021,wat)),al,me),df=al*(1.-me);if(clo>0.)f0=min(al*.5+.006,vec3(.04));/* wool hardly mirrors */if(ice>0.){f0=vec3(.03);df*=.7*(1.-ice);}
 vec3 dif=vec3(0),spc=vec3(0);float sm=1e-5,sw=1e-5;/* how the small lamps around here are doing just now */vec3 Pv=(uV*vec4(P,1.)).xyz;float j=blue(px,7);
 for(int i=0;i<uLN;i++){vec3 lp=uLPos[i].xyz+uLMove[i].xyz,D=lp-P;float d2=dot(D,D),rg=uLCol[i].w;if(d2>rg*rg)continue;{float k=uLCol[i].g/(d2+.3);sm+=k;sw+=k/max(uLMove[i].w,.05);}float dist=sqrt(d2);vec3 L=D/dist;float nl=dot(N,L);float R=uLPos[i].w;
  float wrap=fol>0.?sat(nl*.6+.4)*.6:max(nl,0.);float thru=clo>0.?sat(nl+.3)*step(nl,0.):sno>0.?sat((nl+.38)/1.38)-max(nl,0.):ice>0.?1.:0.;if(nl<=0.&&fol<=0.&&thru<=0.)continue;float nr=sat(dist/(R*3.+.02));float at=atten(d2+R*R*4.,rg)*nr*nr;vec3 E=uLCol[i].rgb*at;float lu=luma(E)*max(wrap+thru,.05);if(lu<1e-3)continue;/* where a lamp hardly counts, fewer taps do */bool dim=lu<.05;
  float s=shadow(i,P,nl>0.||clo>0.?N:-N,nl>0.?L:-L*-1.,dist,px,dim);if(s>.003&&uCs>0&&fol<=0.&&!dim){float ln=min(.05-Pv.z*.045,dist*.5);s*=contact(Pv,mat3(uV)*L,min(ln,.38),j,.004-Pv.z*.0012);}
  if(s<=.003)continue;E*=s;dif+=E*wrap/PI*(fol>0.?1.+.9*pow(sat(dot(-V,L)),3.):1.);
  if(clo>0.){dif+=E*clo*.30*(sat(nl*.7+.3)-max(nl,0.))/PI;/* wool: the fuzz takes light from beside and behind and shows it at its edge */if(nl>-.25){vec3 H=normalize(L+V);float sh=sqrt(sat(1.-pow(sat(dot(N,H)),2.)));float w2=sat(nl*.8+.2);spc+=E*(al*1.4+.0008)*clo*(2.+1./.42)*pow(sh,1./.42)/(2.*PI)*w2/(4.*(w2+nv-w2*nv)+.05)*1.5;}}
  if(sno>0.){dif+=E*thru*vec3(.42,.50,.62)*sno/PI;if(nl>.02){float on;float g=glint(P,N,normalize(L+V),length(P-uCam),on);spc+=E*g*on*uGlint*sno*nl;}}// light creeps through the snow and comes out bluer
  if(ice>0.)spc+=E*ice*vec3(.66,.84,.95)*(.005+.30*pow(sat(dot(-V,normalize(L+N*.25))),5.)+.007*sat(nl)+.34*pow(sat(.22-nl),4.));// the last: the round body gathers the light on its far side
  float mir=smoothstep(.24,.08,ro)*step(1e-3,uLBody[i].z);if(mir>0.)spc+=body(i,P,reflect(-V,N),ro)*s*mir*F_Sch(f0,nv);
  if(nl>0.){vec3 r=reflect(-V,N),cr=dot(D,r)*r-D,cp=D+cr*sat(R/max(length(cr),1e-4));vec3 Ls=normalize(cp),H=normalize(Ls+V);float a2=sat(a+R/(2.*dist)),nz=a/max(a2,1e-4);nz*=nz;float nls=max(dot(N,Ls),0.),nh=sat(dot(N,H));
   spc+=E*nls*D_GGX(nh,max(a,.0025))*nz*V_Smith(nv,max(nls,.001),a)*F_Sch(f0,sat(dot(V,H)))*(1.-mir);}}
 {float nl=dot(N,uMoonDir),key=textureLod(tKey,vUv,0.).r;if(ice>0.)spc+=uMoonCol*ice*vec3(.66,.84,.95)*.10*pow(sat(.35-nl),4.)*key;float wr=sat((nl+.22)/1.22);if(nl>0.||(sno>0.&&wr>0.)||fol>0.){float s=key;if(s>0.){if(uCs>0&&fol<=0.)s*=contact(Pv,mat3(uV)*uMoonDir,.34,j,.004-Pv.z*.0012);nl=max(nl,0.);vec3 E=uMoonCol*s;dif+=E*nl/PI;if(fol>0.)dif+=E*fol*.5*sat(-dot(N,uMoonDir)*.6+.4)/PI;vec3 H=normalize(uMoonDir+V);
   if(sno>0.){/* light goes into the snow, wanders and leaves bluer; looking toward the moon the grains glow */float fw=pow(sat(dot(-V,uMoonDir)*.5+.5),3.);dif+=E*sno*((wr-nl)*vec3(.16,.28,.46)+wr*fw*vec3(.16,.21,.26))/PI;float on;spc+=E*glint(P,N,H,length(P-uCam),on)*on*uGlint*sno*nl;}float am=max(a,.05);spc+=E*nl*D_GGX(sat(dot(N,H)),am)*V_Smith(nv,nl,am)*F_Sch(f0,sat(dot(V,H)));}}}
 spc=min(spc,vec3(40.));
 // ambient, joined from half size with depth in mind
 float z=linZ(d);vec4 gi=vec4(0);float w=0.;vec2 b=vUv*uHalf-.5,fr=fract(b);b=(floor(b)+.5)/uHalf;for(int k=0;k<4;k++){vec2 q=vec2(k&1,k>>1),u=b+q/uHalf;float ww=(q.x>0.?fr.x:1.-fr.x)*(q.y>0.?fr.y:1.-fr.y)+.01;ww*=exp(-abs(linZ(textureLod(tD,u,0.).r)-z)/(z*.01+.005));gi+=textureLod(tGI,u,0.)*ww;w+=ww;}gi/=max(w,1e-5);
 float ao=min(gi.a,1.)*mix(1.,g2.z,.8);vec3 mao=max(vec3(ao),((ao*(2.0404*al-.3324)+(-4.7951*al+.6417))*ao+(2.7552*al+.6903))*ao);// coloured bounce in cracks (Jimenez)
 float deep=mix(uDeep.z,1.,smoothstep(uDeep.y,uDeep.x,P.y));float sky;vec3 bo=bounce(P,N,sm/sw,sky);sky*=mix(sat(.5+N.y*.5),1.,.25+.35*sno);vec3 amb=uSkyA*uAmb*sky*deep;dif+=(amb+bo)*mao+gi.rgb*uGI*mix(1.,g2.z,.5);
 vec2 eb=envBRDF(ro,nv);float so=sat(pow(nv+ao,exp2(-16.*ro-1.))-1.+ao);vec4 rf=textureLod(tRef,vUv,0.);vec3 ref=rf.rgb*(f0*eb.x+eb.y)*mix(so,1.,rf.a*.7);
 if(ice>0.){// what stands behind the ice, bent and tinted; seen in the last frame
  vec3 vn=mat3(uV)*N;vec2 u=vUv-vn.xy*vec2(uRes.y/uRes.x,1.)*(.085/max(z*.12,.6))*abs(uP[1][1])*.5;vec2 du=u-vUv+vec2(sign(vn.x)*.0006,0.);for(int k=0;k<5&&abs(textureLod(tG2,u,0.).w-4.5)<=.6;k++)u+=du*.8+vec2(sign(du.x)*.0012,0.);/* not through other ice: it would light itself */u-=textureLod(tG2,u,0.).xy;vec3 bg=all(greaterThan(u,vec2(0)))&&all(lessThan(u,vec2(1)))?textureLod(tPrev,u,0.).rgb:amb;bg=min(bg,vec3(6.));vec3 en=envAt(refract(-V,N,.76),.25)*uAmb*deep+bo;
  float edge=pow(1.-nv,2.);spc+=(mix(bg,en,.10)*vec3(.74,.86,.92)*(1.-.75*edge)+(amb+bo*.6)*vec3(.22,.31,.37)*(.06+1.5*edge*edge))*ice;}
 ref*=deep;o=vec4(max(df*dif+spc+ref+em,vec3(0)),1.);if(any(isnan(o))||any(isinf(o)))o=vec4(0,0,0,1);}`;

// 7. fog and light in the air. Samples are placed by angle around each lamp, so halos are smooth with few steps
export const VOL=`${top()}${LIGHTS}uniform sampler2D tD;uniform vec4 uFog;/* density, height, floor density, wind */uniform vec3 uFogC,uFogM;uniform int uSt;uniform float uG,uAir;uniform vec4 uBank,uVeil;/* bank: top, softness, density, size of the billows. veil: density, height, size, speed */uniform vec3 uBankC,uBankD,uFogF;uniform vec4 uShaft;/* reach, forward, how much moon the bank takes, top of the lit air */out vec4 o;
float dens(vec3 p){return uFog.x*exp(-max(p.y,0.)/uFog.y)+uFog.z;}
float tau(vec3 a,vec3 r,float t){float k=r.y/uFog.y;float e=exp(-max(a.y,0.)/uFog.y);float h=abs(k)<1e-3?t:(1.-exp(-min(k*t,30.)))/k;if(k<0.)h=min(h,t*exp(min(-k*t,8.)));return max(uFog.x*e*h,0.)+uFog.z*t;}
float smoke(vec3 p){vec2 w=uWd.xy*uWo.x*uFog.w*.45;float a=textureLod(tNoise,p.xz*.07+p.y*.05-w*.07,0.).r,b=textureLod(tNoise,p.xz*.19+vec2(p.y*.16,-p.y*.13)-w*.16+.4,0.).g;return sat(a*b*3.6-.18)*1.35+.35;}
float hg(float c,float g){float g2=g*g;return (1.-g2)/(4.*PI*pow(1.+g2-2.*g*c,1.5));}
void main(){float d=textureLod(tD,vUv,0.).r;vec3 E=worldAt(vUv,d)-uCam;float L=length(E);vec3 r=E/L;L=d>=1.?mix(1600.,900.,sat(r.y*3.)):min(L,240.);ivec2 px=ivec2(gl_FragCoord.xy);
 float T=exp(-tau(uCam,r,L));vec3 S=mix(uFogC,uFogF,1.-exp(-L*.012))*(1.-T);
 // the bank: thick billowing fog that fills whatever lies below its top, lit from the sky, darker the deeper you look
 if(uBank.z>0.){float top=uBank.x+uBank.y*2.2,t0=r.y<0.?max((top-uCam.y)/r.y,0.):0.,t1=r.y>0.?min((top-uCam.y)/r.y,L):L;if(t1>t0){int n=uSt*2;float len=min(t1-t0,130.),j=blue(px,17),bt=1.;vec3 bs=vec3(0);vec3 w=vec3(uWd.x*uWo.x*uFog.w*.20,uTime*.17,uWd.y*uWo.x*uFog.w*.20);float mph=.35+hg(dot(r,uMoonDir),.45)*8.;
  for(int k=0;k<n;k++){float a=(float(k)+j)/float(n),dt=len*(2.*a+.25)/(1.25*float(n));float t=t0+len*(a*a+.25*a)/1.25;vec3 p=uCam+r*t;float f1=textureLod(tN3,(p-w*2.)/uBank.w,0.).r,f2=textureLod(tN3,(p-w*3.4)/(uBank.w*.29),0.).g;float nn=f1*.72+f2*.28;
   float gu=gust(p.xz);float hy=p.y-uBank.x-gu*uBank.y*.55,dn=smoothstep(uBank.y,-uBank.y*2.2,hy+(nn-.5)*uBank.y*3.2)*smoothstep(.40,.60,nn+.24*sat((uBank.x-p.y)*.05));float fh=smoothstep(.34,.60,textureLod(tN3,(p-w)/(uBank.w*3.7)+.17,0.).r+.35*sat((uBank.x-p.y)*.035));dn*=.12+.88*fh;
   // flat torn sheets that drift over the bank, one above the other
   float f3=textureLod(tN3,(p-w*1.4)*vec3(1.,3.1,1.)/(uBank.w*.95)+.41,0.).r*.68+f2*.32;dn=max(dn,smoothstep(.47,.70,f3)*smoothstep(uBank.y*2.1,-uBank.y*.3,hy)*.34);if(dn<=.002)continue;dn*=uBank.z;
   vec3 ld=normalize(uMoonDir+vec3(0.,.35,0.));float up=textureLod(tN3,(p+ld*uBank.w*.10-w*2.)/uBank.w,0.).r;float u2=textureLod(tN3,(p+ld*uBank.w*.035-w*3.4)/(uBank.w*.29),0.).g;/* the side of a billow that looks at the moon is bright, the other one is in its own shade */float li=smoothstep(-.10,.62,.16+(f1-up)*2.6+(f2-u2)*1.1)*exp(-max(uBank.x-p.y,0.)*.05);vec3 c=mix(uBankD,uBankC,li*mix(.42,1.25,smoothstep(.36,.62,textureLod(tN3,(p-w*1.2)/(uBank.w*2.1)+.63,0.).g)));if(uShaft.z>0.)c+=uMoonCol*uShaft.z*mph*moonTap(p)*cloud(p)*(.04+li*li*1.5)*exp(-max(uBank.x-p.y,0.)*.10);float e=exp(-dn*dt);bs+=bt*(1.-e)*c;bt*=e;if(bt<.01)break;}
  float Tb=exp(-tau(uCam,r,t0));S=S*mix(1.,bt,.6)+bs*Tb;T*=bt;}}
 // the air above the ground: haze, and snow the gusts tear off the ledges. The moon draws shafts in it wherever rock, posts or clouds break its light
 {float top=uShaft.w,t0=r.y<0.?max((top-uCam.y)/r.y,0.):0.,t1=min(L,t0+uShaft.x);if(r.y>0.&&uCam.y>top)t1=t0;if(t1>t0){float j=blue(px,3),vt=0.,mt=0.;int n=uSt+3;float st=(t1-t0)/float(n);vec3 s=vec3(0);float ph=mix(1.,hg(dot(r,uMoonDir),.62)*4.*PI,uShaft.y);
  for(int k=0;k<n;k++){float t=t0+(float(k)+j)*st;vec3 p=uCam+r*t;float ve=0.;if(uVeil.x>0.){float gu=gust(p.xz);vec3 q=vec3(dot(p.xz,uWd.xy)-uWo.x*uVeil.w,p.y*1.9+uTime*.35,dot(p.xz,vec2(-uWd.y,uWd.x)))/uVeil.z;float a=textureLod(tN3,q*vec3(.45,1.,1.),0.).r*textureLod(tN3,q*vec3(1.1,2.3,2.3)+.37,0.).g;ve=smoothstep(.20,.60,a)*exp(-abs(p.y-.4)/uVeil.y)*smoothstep(1.5,8.,t)*(.25+1.9*gu)*uVeil.x;}
   float m=moonTap(p)*cloud(p),tr=exp(-vt*st-tau(uCam,r,t));s+=(uFogF*1.1+uFogM*m*ph*2.2)*ve*tr;s+=uFogM*m*ph*dens(p)*smoke(p)*tr;vt+=ve;}
  S=S*mix(1.,exp(-vt*st),.7)+s*st;T*=exp(-vt*st);}}
 for(int i=0;i<uLA;i++){vec3 lp=uLPos[i].xyz+uLMove[i].xyz;float rg=min(uLCol[i].w,9.),td=dot(lp-uCam,r);vec3 cl=uCam+r*td;float D=length(cl-lp);if(D>rg)continue;float hw=sqrt(rg*rg-D*D),t0=max(td-hw,0.),t1=min(td+hw,L);if(t1<=t0)continue;
  D=max(D,.03+uLPos[i].w*.8);float a0=atan((t0-td)/D),a1=atan((t1-td)/D);int n=uSt;float j=blue(px,9+i);vec3 s=vec3(0);
  for(int k=0;k<n;k++){float an=mix(a0,a1,(float(k)+j)/float(n)),t=td+D*tan(an);vec3 p=uCam+r*t;vec3 dl=p-lp;float dd=length(dl);float x=dd/rg,win=sat(1.-x*x*x*x);// the 1/r2 falls out of the angular sampling
   float ph=hg(dot(dl/dd,-r),uG)*.6+.4/(4.*PI);s+=dens(p)*smoke(p)*win*win*ph*exp(-tau(uCam,r,t))*shTap(i,p);}
  S+=uLCol[i].rgb*s*(a1-a0)/(D*float(n))*uAir;}
 o=vec4(min(S,vec3(30.)),T);if(any(isnan(o)))o=vec4(0,0,0,1);}`;
export const FOG=`${top()}uniform sampler2D tNow,tVol,tD;uniform vec2 uHalf;out vec4 o;
void main(){vec4 c=texelFetch(tNow,ivec2(gl_FragCoord.xy),0);float z=linZ(texelFetch(tD,ivec2(gl_FragCoord.xy),0).r);vec4 v=vec4(0);float w=0.;vec2 b=vUv*uHalf-.5,fr=fract(b);b=(floor(b)+.5)/uHalf;for(int k=0;k<4;k++){vec2 q=vec2(k&1,k>>1),u=b+q/uHalf;float ww=(q.x>0.?fr.x:1.-fr.x)*(q.y>0.?fr.y:1.-fr.y)+.002;ww*=1./(.02+abs(linZ(textureLod(tD,u,0.).r)-z)/z);v+=textureLod(tVol,u,0.)*ww;w+=ww;}v/=w;o=vec4(c.rgb*v.a+v.rgb,1.);}`;

// 8. temporal anti-aliasing and upscaling: jittered frames add up at output size
export const TAA=`${top()}${GB}uniform sampler2D tNow,tHis;uniform vec2 uOut,uJit;uniform float uCut,uSharp;out vec4 o;
vec3 Y(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0,-.5)),dot(c,vec3(-.25,.5,-.25)));}vec3 IY(vec3 c){float t=c.x-c.z;return vec3(t+c.y,c.x+c.z,t-c.y);}
vec3 tm(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}vec3 itm(vec3 c){return c/max(1.-max(c.r,max(c.g,c.b)),1e-3);}
vec3 cat(sampler2D t,vec2 uv,vec2 sz){vec2 p=uv*sz,c=floor(p-.5)+.5,f=p-c;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2,o12=w2/w12;vec2 a=(c-1.)/sz,b=(c+o12)/sz,d=(c+2.)/sz;
 vec4 r=vec4(tm(textureLod(t,vec2(b.x,a.y),0.).rgb),1.)*w12.x*w0.y+vec4(tm(textureLod(t,vec2(a.x,b.y),0.).rgb),1.)*w0.x*w12.y+vec4(tm(textureLod(t,b,0.).rgb),1.)*w12.x*w12.y+vec4(tm(textureLod(t,vec2(d.x,b.y),0.).rgb),1.)*w3.x*w12.y+vec4(tm(textureLod(t,vec2(b.x,d.y),0.).rgb),1.)*w12.x*w3.y;return max(r.rgb/r.a,0.);}
void main(){vec2 ip=vUv*uRes;ivec2 c0=ivec2(floor(ip));ivec2 mx=ivec2(uRes)-1;vec3 m=vec3(0),m2=vec3(0),s=vec3(0);float w=0.,best=0.;float dm=2.;ivec2 dp=c0;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 q=clamp(c0+ivec2(x,y),ivec2(0),mx);vec3 c=Y(tm(texelFetch(tNow,q,0).rgb));vec2 dl=vec2(q)+.5-uJit-ip;// where this sample really looked
  float k=exp(-2.29*dot(dl,dl)*uSharp);s+=c*k;w+=k;best=max(best,k);m+=c;m2+=c*c;float d=texelFetch(tD,q,0).r;if(d<dm){dm=d;dp=q;}}
 s/=w;m/=9.;vec3 sd=sqrt(max(m2/9.-m*m,0.));vec2 v=texelFetch(tG2,dp,0).xy;if(dm>=1.){vec4 q=uPVPn*vec4(worldAt(vUv,.99999),1.);v=vUv-(q.xy/q.w*.5+.5);}
 /* the fourth channel remembers what moved by itself. Where such a thing has just moved away, what is left of it in the history is thrown out at once: noisy wet stone would keep a red cape for a second */float own=0.;if(dm<1.){vec4 W=vec4(worldAt((vec2(dp)+.5)/uRes,dm),1.),qa=uVPn*W,qb=uPVPn*W;own=step(.08,length((v-(qa.xy/qa.w-qb.xy/qb.w)*.5)*uOut));}
 vec2 p=vUv-v;if(uCut>.5||any(lessThan(p,vec2(0)))||any(greaterThan(p,vec2(1)))){o=vec4(itm(IY(s)),own);return;}if(own<.5&&texelFetch(tHis,ivec2(p*uOut),0).a>.5){o=vec4(itm(max(IY(s),0.)),0.);if(any(isnan(o))||any(isinf(o)))o=vec4(0);return;}
 vec3 h=Y(cat(tHis,p,uOut));float mvp=length(v*uOut);float g=mix(3.2,.95,sat(mvp*.6));vec3 e=sd*g+1e-4,q=h-m;vec3 u=abs(q/e);float mu=max(u.x,max(u.y,u.z));if(mu>1.)h=m+q/mu;
 float a=mix(.021,.115,sat(mvp*.12))*mix(.35,1.,best);o=vec4(itm(max(IY(mix(h,s,a)),0.)),own);if(any(isnan(o))||any(isinf(o)))o=vec4(0);}`;

// 9. depth of field, only in the inspect camera
export const DOF=`${top()}uniform sampler2D tNow,tD;uniform float uFocus,uAper,uMaxC;uniform vec2 uOut;out vec4 o;
float coc(float z){return clamp((z-uFocus)/z*uAper,-uMaxC*.6,uMaxC);}
void main(){float z=linZ(textureLod(tD,vUv,0.).r),c=coc(z);vec3 s=textureLod(tNow,vUv,0.).rgb;float w=1.;float n=blue(ivec2(gl_FragCoord.xy),12);float R=max(abs(c),uMaxC*.35);
 for(int i=0;i<30;i++){vec2 q=disk(i,30,n)*R;vec2 u=vUv+q*vec2(uOut.y/uOut.x,1.);float zz=linZ(textureLod(tD,u,0.).r),cc=coc(zz);float l=length(q);float cv=abs(cc);if(zz>z)cv=min(cv,abs(c)*1.5);float k=smoothstep(l-.0012,l+.0004,cv);vec3 t=textureLod(tNow,u,0.).rgb;s+=t*k;w+=k;}
 o=vec4(s/w,1.);}`;

// 10. bloom chain
export const DOWN=`${top()}uniform sampler2D tNow;uniform vec2 uPx;uniform float uFirst;out vec4 o;
vec3 S(float x,float y){return textureLod(tNow,vUv+vec2(x,y)*uPx,0.).rgb;}float K(vec3 c){return uFirst>.5?1./(1.+luma(c)):1.;}
void main(){vec3 a=S(-2.,2.),b=S(0.,2.),c=S(2.,2.),d=S(-2.,0.),e=S(0.,0.),f=S(2.,0.),g=S(-2.,-2.),h=S(0.,-2.),i=S(2.,-2.),j=S(-1.,1.),k=S(1.,1.),l=S(-1.,-1.),m=S(1.,-1.);
 vec3 A=(j+k+l+m)*.25,B=(a+b+d+e)*.25,C=(b+c+e+f)*.25,D=(d+e+g+h)*.25,E=(e+f+h+i)*.25;vec4 s=vec4(A,1.)*K(A)*.5+(vec4(B,1.)*K(B)+vec4(C,1.)*K(C)+vec4(D,1.)*K(D)+vec4(E,1.)*K(E))*.125;o=vec4(min(s.rgb/s.a,vec3(200.)),1.);}`;
export const UP=`${top()}uniform sampler2D tNow,tBase;uniform vec2 uPx;uniform float uMix;out vec4 o;
vec3 S(float x,float y){return textureLod(tNow,vUv+vec2(x,y)*uPx,0.).rgb;}
void main(){vec3 s=S(0.,0.)*4.+(S(-1.,0.)+S(1.,0.)+S(0.,1.)+S(0.,-1.))*2.+S(-1.,-1.)+S(1.,1.)+S(-1.,1.)+S(1.,-1.);o=vec4(mix(textureLod(tBase,vUv,0.).rgb,s/16.,uMix),1.);}`;

// 11. film: exposure, bloom, tone curve, grade, grain, vignette
export const FILM=`${top()}uniform sampler2D tNow,tBloom;uniform vec2 uOut;uniform float uExp,uBloom,uGrain,uVig,uSharp,uSat,uCon,uBlack;uniform vec3 uShC,uMidC,uHiC;out vec4 o;
vec3 agx(vec3 v){v=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104)*v;v=clamp(log2(max(v,1e-10)),-12.47393,4.026069);v=(v+12.47393)/(4.026069+12.47393);
 vec3 x2=v*v,x4=x2*x2;return 15.5*x4*x2-40.14*x4*v+31.96*x4-6.868*x2*v+.4298*x2+.1191*v-.00232;}
vec3 iagx(vec3 v){v=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116)*v;return v;}
vec3 px(vec2 u){return textureLod(tNow,u,0.).rgb;}
void main(){vec2 c=vUv-.5;float r2=dot(c,c);vec2 ca=c*r2*.0022;vec3 h=vec3(px(vUv+ca).r,px(vUv).g,px(vUv-ca).b);
 if(uSharp>0.){vec2 e=1./uOut;vec3 a=px(vUv+vec2(e.x,0)),b=px(vUv-vec2(e.x,0)),d=px(vUv+vec2(0,e.y)),f=px(vUv-vec2(0,e.y));vec3 mn=min(h,min(min(a,b),min(d,f))),mxx=max(h,max(max(a,b),max(d,f)));vec3 s=h+(h*4.-a-b-d-f)*uSharp;h=clamp(s,mn*.8,mxx*1.15+.0005);}
 h=mix(h,textureLod(tBloom,vUv,0.).rgb,uBloom);h*=uExp*mix(1.,1.-uVig,smoothstep(.08,.62,r2*1.35));
 vec3 v=agx(h);// grade in log-like display space
 float l=luma(v);v=pow(max(v,0.),vec3(uCon));v*=1.06;l=luma(v);v=l+(v-l)*uSat;
 float sh=1.-smoothstep(0.,.42,l),hi=smoothstep(.45,1.,l);v+=uShC*sh*(l*.8+.012)+uMidC*(1.-sh)*(1.-hi)*l+uHiC*hi*.1;
 v=iagx(v);v=max(v-uBlack,0.)/(1.-uBlack);
 float n=hash2(gl_FragCoord.xy+fract(uTime)*731.)+hash2(gl_FragCoord.xy*1.37+fract(uTime*1.7)*517.)-1.;v+=n*uGrain*(1.-.6*l)*(.35+l);v+=(hash2(gl_FragCoord.xy+9.)-.5)/255.;o=vec4(v,1.);}`;
// hot air over a fire bends what is behind it
export const HAZE=`${top()}uniform sampler2D tNow;uniform vec4 uHz[4];uniform int uHzN;out vec4 o;void main(){vec2 u=vUv;for(int i=0;i<uHzN;i++){vec2 q=(vUv-uHz[i].xy)/uHz[i].zw;float k=smoothstep(1.,.1,length(q));if(k<=0.)continue;vec2 n=vec2(textureLod(tNoise,vec2(q.x*.33,q.y*.42-uTime*.62)+float(i)*.3,0.).b,textureLod(tNoise,vec2(q.x*.37+.5,q.y*.36-uTime*.55),0.).b)-.5;u+=n*k*uHz[i].zw*.05;}o=textureLod(tNow,u,0.);}`;
export const COPY=`${top()}uniform sampler2D tNow;out vec4 o;void main(){o=textureLod(tNow,vUv,0.);}`;
