//#use sprite
// The shot of the Cinder Maw as the eye sees it (js/maw-fx.js), on half the pixels each way: one body of fire that stands on the mouth of the gun and opens as wide as its scrap iron flies, torn into tongues along the way it flies, and the powder smoke it turns into, which rolls on, hangs and goes with the wind. And, as a second kind, the same fire licking back over the hand that holds it. Nothing is simulated: where the gas is follows from how old it is.
struct Maw{o:vec4f,d:vec4f,r:vec4f,w:vec4f,a:vec4f,b:vec4f,l:vec4f}
// where the bore ends (or the wrist), seconds since | sine and cosine of the way it looks, tangent of half the fan, its own number | how far the fire goes, how far the smoke, how long it all lasts, 1 = by day | how far the wind has carried it, how strong | the box it is in, near and far corner | to the elbow, 1 = the fire on his arm
@bind var<uniform> A:Maw;
fn turn(v:vec3f)->vec3f{return vec3f(v.x*A.d.x+v.z*A.d.y,v.y,v.x*A.d.y-v.z*A.d.x);}// x the way it looks, y up, z to his left; the same there and back
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) a:vec3f}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{let f=v/6u;let q=corner(v%6u);let s=select(-1.,1.,f<3u);let a=f%3u;var e=vec3f(0.);e[a]=s;e[(a+1u)%3u]=q.x*s;e[(a+2u)%3u]=q.y;let m=(A.a.xyz+A.b.xyz)*.5;let h=(A.b.xyz-A.a.xyz)*.5;let b=m+e*h;return O(F.uVPn*vec4f(A.o.xyz+turn(b),1.),b,glow(A.o.xyz+turn(vec3f(A.r.x*.45,.15,0.)+e*h*.30),.3));}
// low and red: this fire comes out of something that is not clean
fn ramp(t:f32)->vec3f{return mix(mix(vec3f(.16,.004,.001),vec3f(1.15,.095,.006),smoothstep(.0,.36,t)),mix(vec3f(3.4,.78,.06),vec3f(8.5,4.3,1.35),smoothstep(.62,1.,t)),smoothstep(.30,.68,t));}
const SMALL=.5;
@fragment fn fs(o:O)->@location(0) vec4f{let eye=turn(F.uCam-A.o.xyz);let r=normalize(o.w-eye);let rw=turn(r);let far=linZ(textureLoad(tD,vec2i(o.p.xy/ceil(F.uOut*SMALL)*F.uRes),0))/max(dot(rw,fwd()),1e-3);let iv=1./select(r,vec3f(1e-5),abs(r)<vec3f(1e-5));let u0=(A.a.xyz-eye)*iv;let u1=(A.b.xyz-eye)*iv;let mn=min(u0,u1);let mx=max(u0,u1);let t0=max(max(mn.x,max(mn.y,mn.z)),.3);let t1=min(min(mx.x,min(mx.y,mx.z)),far);if(t1<=t0){discard;}
 let T=A.o.w;let sd=vec3f(A.d.w,A.d.w*.37,A.d.w*.71);let tn=A.d.z;var tr=1.;var S=vec3f(0.);
 if(A.l.w>.5){/* on his arm */let L=A.l.xyz;let L2=max(dot(L,L),1e-3);let run=T/.13;let die=smoothstep(.16,.62,T)*1.5;let ds=max((t1-t0)/26.,.018);var t=t0+ds*blue(vec2i(o.p.xy),37);for(var i=0;i<30;i++){if(t>=t1||tr<.04){break;}let p=eye+r*t;t+=ds;let h=dot(p,L)/L2;let c=p-L*clamp(h,-.25,1.1)-vec3f(0.,.045+.05*h,0.);let q=vec3f(c.x,c.y*select(1.,.62,c.y>0.),c.z);let e=smoothstep(.19,.02,length(q))*smoothstep(run+.15,run-.25,h)*smoothstep(die-.55,die+.1,h+.25);if(e<=0.){continue;}
   let w=p*1.05+sd-L/sqrt(L2)*T*1.7-vec3f(0.,T*1.1,0.);let n=cloud3(w).r*.55+cloud3(w*2.3+.4).g*.45;let f=e*1.35+(n-.5)*2.4-.42;let d=smoothstep(0.,.22,f);if(d<=0.){continue;}let al=1.-exp(-d*ds*30.);S+=tr*al*ramp(sat(f*.62-.10-T*.25))*mix(.95,1.5,A.r.w);tr*=1.-al;}
  let al=1.-tr;if(al<.004){discard;}return vec4f(S,al*.92);}
 let u=T/A.r.z;let Xf=A.r.x*(1.-exp(-(T+.018)/.034));let gone=smoothstep(.07,.21,T)*A.r.x*.62;let cold=smoothstep(.05,.27,T);let grow=1./(.45+.55*Xf/A.r.x);let Xs=A.r.y*(1.-exp(-T/.15));let rise=.30*T+.10*T*T;let hang=smoothstep(.02,.13,T);let light=vec3f(-.10,.30,.10);
 let grey=mix(vec3f(dot(o.a,vec3f(.32,.53,.15))),o.a,mix(.35,.10,A.r.w));
 let ds=clamp((t1-t0)/select(46.,68.,T<.32),.026,.15);var t=t0+ds*blue(vec2i(o.p.xy),33);
 for(var i=0;i<72;i++){if(t>=t1||tr<.03){break;}let p=eye+r*t;t+=ds;
  if(T<.32){let rho=length(p);let lat=length(vec2f(p.y*1.45,p.z))/(max(p.x,0.)+.15)/tn;let e=smoothstep(1.30,.12,lat)*smoothstep(-.10,.02,p.x)*smoothstep(Xf+.35,Xf*.35,rho)*smoothstep(gone-.35,gone+.35,rho+.12);
   if(e>.01){let an=p.yz/(rho+.30);let n1=cloud3(vec3f(rho*.085-T*.9,an*.60)+sd).r;let n2=cloud3(vec3f(rho*.20-T*1.6,p.yz*.62*grow)+sd).g;let n3=cloud3(vec3f(rho*.55-T*3.,p.yz*1.7*grow)+sd).r;/* the cloud's middle lies at .64 */let f=e*1.45+(n1-.64)*1.9+(n2-.64)*1.6+(n3-.64)*.8-.36-cold*1.45;let d=smoothstep(0.,.30,f);
    if(d>0.){let al=1.-exp(-d*ds*10.);let hot=f*.62+(n2-.5)*.38+.80*exp(-rho*1.1-T*12.)+.13-cold*.46-.24*rho/A.r.x;S+=tr*al*ramp(sat(hot))*(1.+.5*A.r.w);tr*=1.-al;}}}
  if(hang>0.){let q=p-A.w.xyz-vec3f(0.,rise*smoothstep(-.2,1.2,p.x),0.);let rho=length(q);let lat=length(vec2f(q.y*mix(1.35,.95,u),q.z))/(max(q.x,0.)+.26)/(tn*(.80+.34*T));let e=smoothstep(1.42,.0,lat)*smoothstep(-.45,.25,q.x)*smoothstep(Xs+.70,Xs*.25,rho);
   if(e>.01){let b=q*mix(1.15,.80,sqrt(u));let v=vec3f(T*.05,-T*.09,0.);let m1=cloud3(b*.17+sd+v*.4).r;let m2=cloud3(b*.42+sd-v*.8).g;let m3=cloud3(b*1.0+sd+v*1.6).r;let f=e*1.55+(m1-.64)*1.9+(m2-.64)*1.7+(m3-.64)*.8-.38-sqrt(u)*.62;let d=smoothstep(0.,.75,f)*hang;
    if(d>0.){let al=1.-exp(-d*ds*mix(7.5,1.6,pow(u,.34)));/* a lit crown, a dark belly */let l1=cloud3((b+light)*.17+sd+v*.4).r*3.+cloud3((b+light)*.42+sd-v*.8).g*2.2;let shade=sat(.45+(m1*3.+m2*2.2-l1)*.55+q.y*.20);let ember=exp(-T*8.5)*smoothstep(.30,1.05,f);
     S+=tr*al*(grey*mix(vec3f(.36,.33,.305),vec3f(.185,.150,.118),A.r.w)*mix(.12,1.35,shade)+vec3f(1.5,.16,.015)*ember);tr*=1.-al;}}}}
 let al=(1.-tr);if(al<.004){discard;}let end=smoothstep(1.,.80,u);
 /* it thins out before him, so that he is not lost */let c=F.uDraft.xyz+vec3f(0.,.95,0.)-F.uCam;let k=dot(c,rw);var d3=rw*k-c;d3.y-=clamp(d3.y,-.8,.8);let hide=1.-.90*(1.-smoothstep(.30,.95,length(d3)))*step(t0,k)*smoothstep(.10,.30,T);return vec4f(S,al)*hide*end;}
