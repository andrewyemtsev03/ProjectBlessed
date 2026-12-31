//#use sprite
// The shot of a Fate gun, its hard part, on every pixel (js/fate-fx.js: fan): the air has cracked there. Four sheets through the bore, each a fan of straight threads that end where they end, and between the threads thin panes of nacre, some pale, some dark, that drop out one by one. Nothing marches here: a ray meets each sheet once. The veil and the smoke: fate-blast.wgsl
struct Maw{o:vec4f,d:vec4f,r:vec4f,w:vec4f,a:vec4f,b:vec4f,l:vec4f}// as in maw-blast.wgsl
@bind var<uniform> A:Maw;
@bind var<uniform> CH:array<vec4f,10>;
fn turn(v:vec3f)->vec3f{return vec3f(v.x*A.d.x+v.z*A.d.y,v.y,v.x*A.d.y-v.z*A.d.x);}
fn nacre(h:f32)->vec3f{let k=sin(h*6.2832);return mix(vec3f(1.),select(CH[9].rgb,CH[8].rgb,k>0.),abs(k));}
// the same, deeper: over so small a thing the eye would take it for grey
fn deep(h:f32)->vec3f{return pow(nacre(h),vec3f(1.6));}
fn h2(a:f32,b:f32)->f32{return fract(sin(a*127.1+b*311.7)*43758.5453);}
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{let f=v/6u;let q=corner(v%6u);let s=select(-1.,1.,f<3u);let a=f%3u;var e=vec3f(0.);e[a]=s;e[(a+1u)%3u]=q.x*s;e[(a+2u)%3u]=q.y;let b=(A.a.xyz+A.b.xyz)*.5+e*(A.b.xyz-A.a.xyz)*.5;return O(F.uVPn*vec4f(A.o.xyz+turn(b)*A.w.w,1.),b);}
@fragment fn fs(o:O)->@location(0) vec4f{let T=A.o.w;if(A.l.w>.5||T>.36){discard;}let big=A.w.w;let eye=turn(F.uCam-A.o.xyz)/big;let r=normalize(o.w-eye);let rw=turn(r);let far=behind(o.p)/max(dot(rw,fwd()),1e-3)/big;
 let tn=A.d.z;let wide=atan(tn);let sd=floor(A.d.w*50.);let day=A.r.w;let Xf=A.r.x*(1.-exp(-(T+.018)/.034));let cold=smoothstep(.05,.30,T);let px=2./(F.uP[1].y*F.uOut.y);
 var S=vec3f(0.);var al=0.;/* the bore itself */
 for(var j=0;j<4;j++){let J=f32(j);let ti=(array<f32,4>(-.34,.06,-.13,.27)[j]+(h2(sd,J)-.5)*.08)*min(tn,1.);let n=normalize(vec3f(-ti,1.,(h2(sd,J+7.)-.5)*.5));let dn=dot(n,r);if(abs(dn)<.02){continue;}let t=-dot(n,eye)/dn;if(t<.3||t>far){continue;}
  let p=eye+r*t;if(p.x<-.02){continue;}let rho=length(p);if(rho>Xf*1.08||p.y<A.a.y||p.y>A.b.y){continue;}let s=atan2(p.z,max(p.x,1e-3))/wide;if(abs(s)>1.12){continue;}
  let N=13.+J*2.;let x=(s*.5+.5)*N;let wp=t*px*.75;var line=0.;var halo=0.;var hue=0.;
  for(var k=-1;k<2;k++){let id=floor(x)+f32(k);let a=h2(id+sd,J*3.+1.);let c=id+.5+(a-.5)*.9;if(abs(c/N*2.-1.)>1.02){continue;}let b=h2(id*1.7+sd,J+5.);let L=Xf*(.50+.56*h2(id+sd*1.3,J+2.));let d=rho*(x-c)/N*2.*wide;
   /* it lets go from the bore outward, each in its own moment */let go_=smoothstep(.05+b*.12,.12+b*.22,T);let on=smoothstep(L,L-.55,rho)*smoothstep(go_*L*1.05-.25,go_*L*1.05,rho+.02);let w=max(.0045+.010*b*b*exp(-rho*.4),wp);let k0=exp(-d*d/(w*w))*min(1.,(.0045+.010*b*b)/wp*1.6);line+=k0*on*(.35+1.1*b*b);halo+=exp(-d*d/(w*w*50.))*on*b*b;hue+=k0*a;}
  /* panes */let i=floor(x);let rr=rho*(1.25+.5*h2(i+sd,J+11.))+h2(i+sd,J+9.)*3.+(fract(x)-.5)*(h2(i,sd+J)-.5)*1.6;let c=floor(rr);let v=h2(i*3.1+c*7.7+sd,J+3.);let e=smoothstep(.45,1.1,rho-.5*v)*smoothstep(1.03,.85,abs(s)+.12*v)*smoothstep(Xf*(.72+.30*v),Xf*(.72+.30*v)-.10,rho)*(1.-smoothstep(.02+v*.13,.09+v*.20,T-.02*rho));
  let edge=min(fract(rr),1.-fract(rr));let rim=smoothstep(.07,.0,edge)*step(.45,v);let sheen=.45+.55*fract(v*17.)+.4*fract(rr);
  var pc=CH[2].rgb*deep(v*2.3+rho*.10+J*.2)*sheen*1.15;var pa=select(0.,.46,v>.34)*e;if(v<.26){pc=CH[3].rgb;pa=.50*e*mix(.8,1.3,day);}
  let near=exp(-rho*2.6-T*30.)*smoothstep(1.1,.6,abs(s));let li=sat(line+rim*e*.30)*smoothstep(.10,.34,rho);
  let a1=1.-(1.-pa)*(1.-sat(li*1.1))*(1.-sat(near*1.6));let c1=pc*pa+CH[1].rgb*(nacre(hue+rho*.12+J*.3)*li*.95+deep(hue*1.7+rho*.16+J*.27)*halo*.13)*mix(1.,1.35,day)+CH[0].rgb*(li*li*.42*exp(-rho*.35-T*7.)+near*.55);
  S+=(1.-al)*c1;al+=(1.-al)*a1;}
 if(al<.003&&dot(S,vec3f(1.))<.003){discard;}
 return vec4f(S,sat(al));}
