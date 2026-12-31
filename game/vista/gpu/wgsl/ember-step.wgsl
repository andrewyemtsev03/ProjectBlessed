//#use sprite
// The way he went with the Ember step burns for a moment (gpu/ember-step.js): one low body of flame along it, walked through by the eye, uneven, torn upwards by noise that rises in it, and the thin smoke it leaves. It follows him from where he stood, and is out in under a second
struct Step{a:vec4f,/* where it begins, how long the way is */b:vec4f,/* sine and cosine of the way, seconds, its own number */c:vec4f/* how much higher the far end lies, half as wide as the rules have it, the wind along and across */}
@bind var<uniform> A:Step;
const LOW=vec3f(-.55,-.06,-.80);const TOP=1.95;
fn into(v:vec3f)->vec3f{return vec3f(v.x*A.b.x+v.z*A.b.y,v.y,v.x*A.b.y-v.z*A.b.x);}
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) @interpolate(flat) l:vec3f}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{let f=v/6u;let q=corner(v%6u);let s=select(-1.,1.,f<3u);let a=f%3u;var e=vec3f(0.);e[a]=s;e[(a+1u)%3u]=q.x*s;e[(a+2u)%3u]=q.y;let hi=vec3f(A.a.w+.55,TOP+max(A.c.x,0.),.80);let lo=LOW+vec3f(0.,min(A.c.x,0.),0.);let b=mix(lo,hi,e*.5+.5);let m=A.a.xyz+into(vec3f(A.a.w*.5,1.+A.c.x*.5,0.));return O(F.uVPn*vec4f(A.a.xyz+into(b),1.),b,glow(m,.3));}
fn ramp(t:f32)->vec3f{return mix(mix(vec3f(.30,.012,.0),vec3f(1.10,.120,.004),smoothstep(.02,.34,t)),mix(vec3f(2.3,.55,.035),vec3f(3.9,1.65,.30),smoothstep(.60,1.,t)),smoothstep(.30,.68,t));}
@fragment fn fs(o:O)->@location(0) vec4f{let eye=into(F.uCam-A.a.xyz);let r=normalize(o.w-eye);let rw=into(r);let far=behind(o.p)/max(dot(rw,fwd()),1e-3);let hi=vec3f(A.a.w+.55,TOP+max(A.c.x,0.),.80);let lo=LOW+vec3f(0.,min(A.c.x,0.),0.);let iv=1./select(r,vec3f(1e-5),abs(r)<vec3f(1e-5));let a=(lo-eye)*iv;let b=(hi-eye)*iv;let mn=min(a,b);let mx=max(a,b);let t0=max(max(mn.x,max(mn.y,mn.z)),.3);let t1=min(min(mx.x,min(mx.y,mx.z)),far);if(t1<=t0){discard;}
 let T=A.b.z;let n0=A.b.w;let ds=max(.045,(t1-t0)/72.);var tr=1.;var S=vec3f(0.);var t=t0+ds*blue(vec2i(o.p.xy),41);let grey=mix(vec3f(luma(o.l)),o.l,.25)*vec3f(1.,.80,.62);
 for(var i=0;i<72;i++){if(t>=t1||tr<.03){break;}let p=eye+r*t;t+=ds;let u=sat(p.x/A.a.w);let y=p.y-A.c.x*u;if(y<-.05){continue;}
  /* every piece of the way has its own share: some hardly catches, some stands up to his hip */let n1=noise(vec2f(p.x*.23+n0,n0*1.7)).rgb;let n2=noise(vec2f(p.x*.71+n0*2.3,.4+n0)).rg;let ends=smoothstep(-.35,.30,p.x)*smoothstep(A.a.w+.35,A.a.w-.25,p.x);
  let age=(T-.05*u)/(.46+.40*n1.b);if(age<=0.){continue;}
  let tall=(.12+1.35*smoothstep(.36,.66,n1.r*.6+n2.r*.4))*smoothstep(0.,.20,age)*(1.-.55*smoothstep(.35,1.,age))*ends;let side=p.z-(n1.g-.5)*.42-A.c.w*y*.25;
  let q=vec3f(p.x*.74-A.c.z*T*.7,(y-T*2.3)*.36,p.z*.78+n0);let c1=cloud3(q);let c2=cloud3(q*2.6+vec3f(.3,-T*.5,.1)).r;let n=c1.g*.60+c2*.40;
  let v=y/max(tall,.05);let wide=(A.c.y+.06)*mix(1.,.30,sat(v));let core=sat(1.-v)*sat(1.25-abs(side+(c1.r-.5)*.34*sat(v+.3))/wide);
  let f=sat(core*(1.75-1.05*age)-(n-.34)*(1.15+1.1*age))*smoothstep(1.02,.70,v)*smoothstep(1.,.72,age);
  if(f>.01){let al=1.-exp(-smoothstep(.02,.34,f)*ds*15.);S+=tr*al*ramp(f*.94);tr*=1.-al;}
  /* the smoke of it: thin, torn, it climbs off the flames and is gone with them */let up=.30+tall*.55+1.05*T;let e=(y-up)/(.34+.55*T);let g=side/(.24+.40*T);let sm=exp(-e*e-g*g)*ends*smoothstep(.10,.34,T)*smoothstep(.95,.48,T)*smoothstep(.36,.70,n*.7+n2.g*.3);
  if(sm>.01){let al=1.-exp(-sm*ds*2.6);S+=tr*al*(grey*.34*(.6+.8*c1.r)+vec3f(.55,.10,.010)*exp(-max(y-tall,0.)*3.5)*smoothstep(.75,.15,T)*.5);tr*=1.-al;}}
 let al=1.-tr;if(al<.004){discard;}/* before him it thins out, so that he is not lost */let c=F.uDraft.xyz+vec3f(0.,.95,0.)-F.uCam;let k=dot(c,rw);var d3=rw*k-c;d3.y-=clamp(d3.y,-.8,.8);let h=1.-.60*(1.-smoothstep(.15,.55,length(d3)))*step(t0,k);return vec4f(S,al*.9)*h;}
