//#use clear medium-at frost
// What bursts off him with the splinters: a puff of snow and ice powder, thrown out from where the blow met him. It hangs a moment, sinks and is gone. Lit by what is there, like the snow
const PUFFS=9u;
struct O{@builtin(position) p:vec4f,@location(0) q:vec2f,@location(1) @interpolate(flat) c:vec3f,@location(2) @interpolate(flat) k:vec3f}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) n:u32)->O{let i=n/PUFFS;let f=A.f[i];let t=f.t.z-HOLD;if(f.d.w<.5||f.t.w<1.5||t<0.||t>1.5){return O(OFF,vec2f(0.),vec3f(0.),vec3f(0.));}
 let h=h4(f32(n)*7.13+f.h.x*3.1);let j=f32(n%PUFFS)/f32(PUFFS);let root=vec3f(f.at.x,f.at.y+f.t.x*(.12+.76*j),f.at.z)+(h.xyz-.5)*vec3f(f.at.w,.2,f.at.w);let go=normalize(vec3f(f.b.x,.12,f.b.y)*.9+(h.yzx-.5)*1.7);let e=1.-exp(-t*4.5);
 let P=root+go*e*(.35+.75*h.w)*mix(1.,f.m.w,.6)-vec3f(0.,.42*t*t,0.);let s=(.13+.36*e+.10*t)*(.75+.5*h.x)*mix(1.,f.m.w,.7);let c=corner(v);let V=normalize(F.uCam-P);let E=lit(P,V)*.55+lit(P,vec3f(0.,1.,0.))*.45+bounce(P,vec3f(0.,1.,0.),V).rgb;
 return O(F.uVPn*vec4f(P+(right()*c.x+upw()*c.y)*s,1.),c,mix(E,luma(E)*vec3f(.90,1.,1.12),.4),vec3f(.50*exp(-t*3.4)*smoothstep(1.5,.8,t)*smoothstep(0.,.03,t),h.x*7.,t));}
@fragment fn fs(o:O)->@location(0) vec4f{let z=1./o.p.w;let back=linZ(textureLoad(tD,vec2i(o.p.xy/F.uOut*F.uRes),0));let q=o.q+(noise(o.q*.11+o.k.y*2.3).rg-.5)*1.1;let r=length(q);let n=noise(o.q*.16+o.k.y-o.q*o.k.z*.05).r*.55+noise(o.q*.47+o.k.y*1.7).g*.45;let a=o.k.x*smoothstep(1.,.75,length(o.q))*smoothstep(1.,.1,r+(.5-n)*1.7)*smoothstep(.30,.62,n)*smoothstep(0.,.25,back-z+.12);if(a<.003){discard;}return ok4(vec4f(o.c*.62*a,a));}
