//#use sprite torch-fire
// How the fire looks that clings (pair-cling.wgsl): flames a hand to an arm high that lean with the wind and stay behind when the body moves; embers torn from them; and on the body itself, charred skin with coals in it and the light of the flames
struct Pin{p:vec4f,v:vec4f}
@bind var<storage,read> S:array<Pin>;
@bind var g0:texture_2d<f32>;
@bind var g1:texture_2d<f32>;
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) @interpolate(flat) a:vec4f,@location(2) @interpolate(flat) b:vec4f,@location(3) @interpolate(flat) h:vec4f}
// from here on they are the hero's own (pair-fx.js: OWN)
const HIS=288u;
fn none()->O{return O(OFF,vec3f(0.),vec4f(0.),vec4f(0.),vec4f(0.));}
fn ramp(t:f32)->vec3f{return torchlight(t);}
fn wind(p:vec3f)->vec3f{return vec3f(F.uWd.x,0.,F.uWd.y)*(F.uWd.z+F.uWd.w*gust(p.xz));}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let s=S[i];let k=s.v.w;if(k<.02){return none();}let e=f32(i)*7.31;let fl=cloud3(vec3f(e*.137,F.uTime*.62,e*.071)).rg;let h=s.p.w*(.80+.95*fl.r)*mix(.55,1.30,fract(e*.377))/* no two alike, or they stand in a row */*(.35+.65*k);var a=vec3f(0.,1.5,0.)+wind(s.p.xyz)*.16-s.v.xyz*min(.26,.9/max(length(s.v.xyz),.01));a+=vec3f(fl.g-.5,0.,fl.r-.5)*.9;a.y=max(a.y,.25);a=normalize(a);let w=h*mix(.25,.36,fract(e*.618));
 let q=corner(v);let c=normalize(s.p.xyz-F.uCam);let sd=normalize(cross(a,c));let x=s.p.xyz+a*(h*(q.y*.66+.48)+w*select(.45,-1.,q.y<0.))/* seen from above its foot lies lower in the picture */+sd*q.x*w*1.45;return O(F.uVPn*vec4f(x,1.),x,vec4f(s.p.xyz,h),vec4f(a,w),vec4f(k,e,select(0.,1.,i>=HIS),0.));}
@fragment fn fs(o:O)->@location(0) vec4f{let r=normalize(o.w-F.uCam);let z=behind(o.p)/max(dot(r,fwd()),1e-3);let D=distance(o.w,F.uCam);let w=o.b.w;let h=o.a.w;let k=o.h.x;var tr=1.;var C=vec3f(0.);let j=.25+.5*textureLoad(tBlue,vec2i(o.p.xy)&vec2i(63),0).r;/* the same grain in every picture: nothing smooths flames over time */let ds=w*2.4/18.;let T=F.uTime;let sun=day();for(var i=0;i<18;i++){let t=D+w*(-1.2)+(f32(i)+j)*ds;if(t>z+.015){break;}let q=F.uCam+r*t;let e=q-o.a.xyz;let y=dot(e,o.b.xyz)/h;if(y<-.2||y>1.2){continue;}let rr=length(e-o.b.xyz*y*h)/w;
  /* one noise for all of them, so that neighbours run into one fire */let m=q-o.b.xyz*dot(e,o.b.xyz)*.70;let up=vec3f(0.,T*1.45,0.);let n=cloud3((m-up)*vec3f(2.1,1.0,2.1)+o.h.y*.011).r*.50+cloud3((m-up*1.35)*vec3f(5.2,2.3,5.2)+.4).g*.50;let wide=mix(.50,1.,smoothstep(-.12,.22,y))*pow(sat(1.12-y),1.05);let body=1.-rr/max(wide,.05);let f=body*(1.-.25*y)+(n-.55)*(2.1+2.4*sat(y));/* by day in its own soot (torch-fire.wgsl) */let sk=sun*husk(f,1.)*smoothstep(-.10,.15,y)*smoothstep(1.2,.75,y)*smoothstep(1.25,.8,rr);if(sk>0.){let al=1.-exp(-sk*ds*5.5);C+=tr*al*HUSK;tr*=1.-al;}let d=smoothstep(.0,.46,f)*smoothstep(-.18,.10,y);if(d<=0.){continue;}
  let al=1.-exp(-d*ds*(8.+3./max(h,.2)));C+=tr*al*ramp(sat(f*1.05-.58*sat(y)+.04-.21*sun-.17*o.h.z))*.96;tr*=1.-al;}
 let al=1.-tr;if(al<.004){discard;}let a=smoothstep(0.,.35,k);return vec4f(C,al*.86)*a;}
// embers: three to a flame, torn off one after the other
@vertex fn vsE(@builtin(vertex_index) v:u32,@builtin(instance_index) n:u32)->O{let i=n/3u;let s=S[i];let k=s.v.w;if(k<.05){return none();}let e=f32(n)*3.17+.7;let T=F.uTime*(.9+.7*fract(e*.37))+e;let u=fract(T);let c=floor(T)+e;let r=hash22(vec2f(c,e));let r2=hash22(vec2f(e*1.7,c));if(r2.y>k*1.2){return none();}let life=1./(.9+.7*fract(e*.37));let t=u*life;let go=vec3f((r.x-.5)*1.1,1.1+1.7*r.y,(r2.x-.5)*1.1)+wind(s.p.xyz)*.35;
 let sw=vec3f(sin(t*13.+e),0.,cos(t*11.+e*2.))*.05*u;let p=s.p.xyz-s.v.xyz*t*.75+go*t+vec3f(0.,s.p.w*.35,0.)+sw;let q=corner(v);let st=streak(p,p-(go-s.v.xyz*.1)*.016,mix(.0055,.0022,u),q);if(st.thin<=0.){return none();}let g=(1.-u)*(1.-u);return O(st.p,vec3f(q,0.),vec4f(mix(vec3f(1.,.08,.004),vec3f(1.,.42,.09),g)*g*st.thin*22.*k,0.),vec4f(st.p.w,0.,0.,0.),vec4f(0.));}
@fragment fn fsE(o:O)->@location(0) vec4f{if(behind(o.p)<o.b.x-.03){discard;}return vec4f(o.a.rgb*sat(1.-dot(o.w.xy,o.w.xy)),0.);}
// on the body, before the fog: char, coals in its cracks, firelight on what lies near
const REACH=.85;
@vertex fn vsL(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let s=S[i];let k=s.v.w;if(k<.02){return none();}let q=corner(v);let p=s.p.xyz+vec3f(0.,.10,0.);let A=F.uVPn*vec4f(p,1.);if(A.w<.8){return none();}return O(F.uVPn*vec4f(p+(right()*q.x+upw()*q.y)*REACH*1.05,1.),s.p.xyz,vec4f(p,k),vec4f(0.),vec4f(f32(i)*.619,.8+.4*cloud3(vec3f(f32(i)*.31,F.uTime*1.4,.2)).r,select(1.,.45,i>=HIS),0.));}
@fragment fn fsL(o:O)->@location(0) vec4f{let px=vec2i(o.p.xy);let d=textureLoad(tD,px,0);if(d>=1.){discard;}let P=worldAt(o.p.xy/F.uRes,d);let D=o.a.xyz-P;let d2=dot(D,D);if(d2>REACH*REACH){discard;}let k=o.a.w;let a0=textureLoad(g0,px,0);let a1=textureLoad(g1,px,0);let N=octD(a1.xy);let l=D/sqrt(d2+1e-5);let al=a0.rgb*a0.rgb;let w=sat(1.-d2/(REACH*REACH));let nl=sat(dot(N,l)*.8+.2);let E=w*w*nl/(d2+.035)*k*o.h.y*o.h.z*o.h.z*o.h.z;
 let c=P-o.w;let r=length(c);let n=cloud3(c*1.9+o.h.x).r*.55+cloud3(c*5.+o.h.x*2.).g*.45;let rim=smoothstep(.30,.06,r+(n-.5)*.22);let ch=rim*k*o.h.z;let glo=smoothstep(.50,.70,cloud3(c*4.1+vec3f(0.,F.uTime*.09,o.h.x)).r*.6+n*.4)*rim*k*(.6+.4*o.h.y);
 return vec4f(vec3f(1.,.30,.055)*E*al*(1.-ch*.8)*.52+mix(vec3f(1.,.045,.002),vec3f(1.,.26,.03),glo)*glo*2.6*pow(o.h.z,3.2)/* on the red of his cloak coals bleach to pink */,ch*.62);}
