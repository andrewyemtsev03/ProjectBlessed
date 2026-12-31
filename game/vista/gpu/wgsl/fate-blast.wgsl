//#use sprite
// The shot of a Fate gun (js/fate-fx.js): the same fan, the same reach and the same moments as the Cinder Maw's (maw-blast.wgsl), and none of its fire. A body of spun pearl: folds upon folds of thread that swell out of the bore and turn about the way they fly, dark in their hollows, and in the light of a thin layer: rose, blue, gold-green, wandering as it opens. Then the pale smoke that is left. The single threads that stand out of it: fate-skein.wgsl; the light it throws: fate-shine.wgsl. As a second kind, a breath of pale light that runs back over the hand.
struct Maw{o:vec4f,d:vec4f,r:vec4f,w:vec4f,a:vec4f,b:vec4f,l:vec4f}// as in maw-blast.wgsl
@bind var<uniform> A:Maw;
fn turn(v:vec3f)->vec3f{return vec3f(v.x*A.d.x+v.z*A.d.y,v.y,v.x*A.d.y-v.z*A.d.x);}
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) a:vec3f}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{let f=v/6u;let q=corner(v%6u);let s=select(-1.,1.,f<3u);let a=f%3u;var e=vec3f(0.);e[a]=s;e[(a+1u)%3u]=q.x*s;e[(a+2u)%3u]=q.y;let m=(A.a.xyz+A.b.xyz)*.5;let h=(A.b.xyz-A.a.xyz)*.5;let b=m+e*h;return O(F.uVPn*vec4f(A.o.xyz+turn(b)*A.w.w,1.),b,glow(A.o.xyz+turn(vec3f(A.r.x*.45,.15,0.)+e*h*.30)*A.w.w,.3));}
const SMALL=.5;
// a fold: where the noise passes through its middle (.64), w wide
fn fold(n:f32,w:f32)->f32{let x=(n-.64)/w;return exp(-x*x);}
// every slice of it turns about the way it flies, slowly and all of a piece: thread off a spool
fn spun(q:vec2f,x:f32,T:f32,s:f32)->vec2f{let a=.95*sin(x*1.25-T*8.+s)+.42*sin(x*2.9+T*12.+s*2.3);let c=cos(a);let n=sin(a);return vec2f(c*q.x-n*q.y,n*q.x+c*q.y);}
@fragment fn fs(o:O)->@location(0) vec4f{let big=A.w.w;let eye=turn(F.uCam-A.o.xyz)/big;let r=normalize(o.w-eye);let rw=turn(r);let far=linZ(textureLoad(tD,vec2i(o.p.xy/ceil(F.uOut*SMALL)*F.uRes),0))/max(dot(rw,fwd()),1e-3)/big;let iv=1./select(r,vec3f(1e-5),abs(r)<vec3f(1e-5));let u0=(A.a.xyz-eye)*iv;let u1=(A.b.xyz-eye)*iv;let mn=min(u0,u1);let mx=max(u0,u1);let t0=max(max(mn.x,max(mn.y,mn.z)),.3);let t1=min(min(mx.x,min(mx.y,mx.z)),far);if(t1<=t0){discard;}
 let T=A.o.w;let sd=vec3f(A.d.w,A.d.w*.37,A.d.w*.71);let tn=A.d.z;var tr=1.;var S=vec3f(0.);let day=A.r.w;
 if(A.l.w>.5){/* over his hand: a breath of pale light along the arm, gone in a moment */let L=A.l.xyz;let L2=max(dot(L,L),1e-3);let run=T/.10;let die=smoothstep(.10,.40,T)*1.6;let ds=max((t1-t0)/26.,.018);var t=t0+ds*blue(vec2i(o.p.xy),37);for(var i=0;i<30;i++){if(t>=t1||tr<.04){break;}let p=eye+r*t;t+=ds;let h=dot(p,L)/L2;let c=p-L*clamp(h,-.25,1.1)-vec3f(0.,.035,0.);let e=smoothstep(.15*A.l.w,.01,length(c))*smoothstep(run+.15,run-.25,h)*smoothstep(die-.5,die+.1,h+.25);if(e<=0.){continue;}
   let n=cloud3(vec3f(h*.10,c.y*2.6,c.z*2.6+c.x*1.7)+sd).r;let d=e*e*smoothstep(.56,.80,n);let al=1.-exp(-d*ds*7.);S+=tr*al*mix(CH[2].rgb*.5,CH[1].rgb*.42,d)*nacre(h*.9+n*1.5+A.d.w);tr*=1.-al;}
  let al=1.-tr;if(al<.004){discard;}return vec4f(S*A.l.w,al*.85*A.l.w);}
 let u=T/A.r.z;let Xf=A.r.x*(1.-exp(-(T+.018)/.034));let gone=smoothstep(.07,.21,T)*A.r.x*.62;let cold=smoothstep(.06,.25,T);let Xs=A.r.y*(1.-exp(-T/.15));let rise=.24*T+.08*T*T;let hang=smoothstep(.02,.13,T);let light=vec3f(-.10,.30,.10);
 let grey=mix(vec3f(dot(o.a,vec3f(.32,.53,.15))),o.a,.55*day)/* by day it takes the light of the place, or it would be blue */;
 let ds=clamp((t1-t0)/select(46.,68.,T<.34),.026,.15);var t=t0+ds*blue(vec2i(o.p.xy),33);
 for(var i=0;i<72;i++){if(t>=t1||tr<.03){break;}let p=eye+r*t;t+=ds;
  if(T<.34){let rho=length(p);let q=vec2f(p.y*1.45,p.z)/(max(p.x,0.)+.15)/tn;let lat=length(q);let e=smoothstep(1.30,.12,lat)*smoothstep(-.10,.02,p.x)*smoothstep(Xf+.35,Xf*.35,rho)*smoothstep(gone-.35,gone+.35,rho+.12);
   if(e>.01){let g=spun(p.yz/(rho+.30),rho,T,A.d.w);let n1=cloud3(vec3f(rho*.050-T*.60,g*.75)+sd).r;let n2=cloud3(vec3f(rho*.042-T*.95,g*1.9+.3*n1)+sd*1.3).g;let n3=cloud3(vec3f(rho*.085-T*1.7,g*4.4+.8*n2)+sd).r;
    /* it ends in long torn locks, each as far as it gets */let fr=cloud3(vec3f(T*1.0,g*2.6)+sd*1.7).r+(n3-.64)*.22;let Xt=Xf*mix(.46,1.10,smoothstep(.42,.78,fr));let r2=fold(n2,.085);let r3=fold(n3,.10);
    let E=smoothstep(0.,.62,e)*smoothstep(Xt+.35,Xt*.55,rho);let f=E*1.55+((n1-.64)*2.1+(n2-.64)*1.5)*smoothstep(0.,.55,E)+r2*.18+r3*.10-.50-cold*1.5;let d=smoothstep(0.,.60,f);
    if(d>0.){let al=1.-exp(-d*ds*(11.+9.*r2+3.*r3));/* lit from its own heart and from above: what the fold before it hides from there is dark */let up=cloud3(vec3f(rho*.050-T*.60-.02,(g+vec2f(.09,0.))*.75)+sd).r;let lit=sat(.42+(n1-up)*7.+(n2-.64)*2.2+.22*q.x);let near=exp(-rho*1.25-T*9.);
     let sheen=film(n1*1.7+n2*.9+rho*.17-T*.9+A.d.w*.1);let v=lit*(.22+1.10*r2+.28*r3)*smoothstep(-.05,.70,f);
     var c=mix(CH[3].rgb*2.4,CH[2].rgb*1.55,smoothstep(.03,.75,v))*sheen*mix(vec3f(1.),sheen,.6)+CH[1].rgb*mix(vec3f(1.),sheen,.72)*pow(sat(v*.96),2.4)*1.25*(1.-cold*.7);c+=CH[0].rgb*mix(vec3f(1.),sheen,.25)*smoothstep(.10,.75,near*(.75+.5*r2))*1.1;S+=tr*al*c*mix(1.,1.5,day);tr*=1.-al;}}}
  if(hang>0.){let q=p-A.w.xyz-vec3f(0.,rise*smoothstep(-.2,1.2,p.x),0.);let rho=length(q);let lat=length(vec2f(q.y*mix(1.35,.95,u),q.z))/(max(q.x,0.)+.26)/(tn*(.80+.34*T));let e=smoothstep(1.42,.0,lat)*smoothstep(-.45,.25,q.x)*smoothstep(Xs+.70,Xs*.25,rho);
   if(e>.01){let b=q*mix(1.15,.80,sqrt(u));let v=vec3f(T*.05,-T*.09,0.);let m1=cloud3(b*vec3f(.09,.19,.19)+sd+v*.4).r;let m2=cloud3(b*vec3f(.24,.46,.46)+sd-v*.8).g;let m3=cloud3(b*1.1+sd+v*1.6).r;let f=e*1.50+((m1-.64)*2.1+(m2-.64)*1.8+(m3-.64)*.8)*smoothstep(0.,.5,e)-.46-sqrt(u)*.70;let d=smoothstep(0.,1.05,f)*hang*mix(1.,.6,day);
    if(d>0.){let al=1.-exp(-d*ds*mix(5.4,1.1,pow(u,.34)));let l1=cloud3((b+light)*vec3f(.09,.19,.19)+sd+v*.4).r*3.+cloud3((b+light)*vec3f(.24,.46,.46)+sd-v*.8).g*2.2;let shade=sat(.45+(m1*3.+m2*2.2-l1)*.6+q.y*.20);let ember=exp(-T*9.)*smoothstep(.30,1.05,f);
     S+=tr*al*(grey*CH[5].rgb*mix(vec3f(1.),film(m1*2.6+m2+rho*.22),.20)*mix(1.9,2.6,day)*mix(mix(.10,.62,day),1.5,shade)+CH[2].rgb*.75*ember);tr*=1.-al;}}}}
 let al=(1.-tr);if(al<.004){discard;}let end=smoothstep(1.,.80,u);
 let c=F.uDraft.xyz+vec3f(0.,.95,0.)-F.uCam;let k=dot(c,rw);var d3=rw*k-c;d3.y-=clamp(d3.y,-.8,.8);let hide=1.-.90*(1.-smoothstep(.30,.95,length(d3)))*step(t0*big,k)*smoothstep(.10,.30,T);return vec4f(S,al)*hide*end;}
