//#use sprite serpent-gas
// The fire she breathes: the hot gas of the box, in the colours of the ring's flames, at every pixel of the screen. Where the cells only know a glowing cloud, noise that flies along with it makes tongues, rolls and torn edges
@bind var tG:texture_3d<f32>;
@bind var tV:texture_3d<f32>;
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{let f=v/6u;let q=corner(v%6u);let s=select(-1.,1.,f<3u);let a=f%3u;var e=vec3f(0.);e[a]=s;e[(a+1u)%3u]=q.x*s;e[(a+2u)%3u]=q.y;let p=mix(A.f0.xyz,A.f1.xyz,e*.5+.5);return O(F.uVPn*vec4f(p,1.),p);}
fn ramp(t:f32)->vec3f{return mix(mix(vec3f(.30,.010,-.009),vec3f(1.05,.095,-.030),smoothstep(.02,.34,t)),mix(vec3f(2.1,.40,-.045),vec3f(3.3,1.15,-.05),smoothstep(.62,1.,t)),smoothstep(.30,.68,t));}
@fragment fn fs(o:O)->@location(0) vec4f{let r=normalize(o.w-F.uCam);let far=behind(o.p)/max(dot(r,fwd()),1e-3);let iv=1./select(r,vec3f(1e-5),abs(r)<vec3f(1e-5));let a=(A.f0.xyz-F.uCam)*iv;let b=(A.f1.xyz-F.uCam)*iv;let mn=min(a,b);let mx=max(a,b);let t0=max(max(mn.x,max(mn.y,mn.z)),.3);let t1=min(min(mx.x,min(mx.y,mx.z)),far);if(t1<=t0){discard;}
 let R=A.n.xyz*A.lo.w;let ds=clamp(.055+t0*.0045,.075,.17);let T=A.k.x;let P=.30;let f1=fract(T/P);let f2=fract(T/P+.5);let w1=1.-abs(f1*2.-1.);let o1=floor(T/P)*.37;let o2=floor(T/P+.5)*.37+.5;
 var tr=1.;var fog=1.;var S=vec3f(0.);var t=t0+ds*blue(vec2i(o.p.xy),33);for(var i=0;i<110;i++){if(t>=t1){break;}let p=F.uCam+r*t;let u=(p-A.lo.xyz)/R;let g=textureSampleLevel(tG,sCla,u,0.);if(g.y<.015){t+=ds*1.8;continue;}
  let v=textureSampleLevel(tV,sCla,u,0.).xyz;let q1=p-v*(f1-.5)*P;let q2=p-v*(f2-.5)*P;let nb=mix(cloud3(q2*.36+o2),cloud3(q1*.36+o1),w1);let n=nb.r*.48+mix(cloud3(q2*.95+o2).g,cloud3(q1*.95+o1).g,w1)*.34+mix(cloud3(q2*2.3+o2).r,cloud3(q1*2.3+o1).r,w1)*.18;
  let f=g.y*.84+(n-.57)*2.3;let d=smoothstep(.04,.42,f)*smoothstep(.02,.16,g.y)*smoothstep(1.,.86,u.y+(n-.5)*.2);if(d>0.){/* hot gas is clear: one sees into it, so it is brightest where it is deep and red where it is thin */let al=1.-exp(-d*ds*2.7);/* rolls that have burnt out turn over in it, dark */let soot=smoothstep(.56,.36,nb.g*.7+n*.3)*smoothstep(1.35,.55,g.y);S+=fog*tr*al*ramp(sat(f*.74-.02-.30*soot))*1.2*(1.-.62*soot);tr*=1.-al;}fog*=exp(-(g.x+g.z*1.3+g.w*.7)*ds*1.1);if(tr*fog<.03){break;}t+=ds;}
 /* before the hero it thins out, so that he is not lost */{let b=F.uDraft;let c=b.xyz+vec3f(0.,.95,0.)-F.uCam;let k=dot(c,r);var d3=r*k-c;d3.y-=clamp(d3.y,-.85,.85);let h=1.-.72*(1.-smoothstep(.5,1.5,length(d3)/max(b.w,.1)))*step(t0,k);S*=h;tr=1.-(1.-tr)*h;}
 let al=1.-tr;if(al<.004){discard;}return vec4f(S,al*fog*.80);}
