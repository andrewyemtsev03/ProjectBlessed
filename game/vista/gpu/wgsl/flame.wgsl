//#use common torch-fire
// How the gas of fire.wgsl looks: hot soot that glows, whiter where it is hotter. The grid is too coarse for the tongues of a flame, so noise that rises with the gas eats into it from outside, more the higher it gets
struct Sim{n:vec4f,at:vec4f,u:vec4f,w:vec4f,s:vec4f,k:vec4f,o:vec4f}
@bind var<uniform> A:Sim;
@bind var tT:texture_3d<f32>;
// He runs (Torch.trail): the flame is a tongue drawn out behind him. The same place told from the bed along that tongue: y the way along it, x,z across
const LONG=.44;
fn drawn(m:vec3f,k:f32)->vec3f{let b=m.xz-A.n.xz*A.n.w*.5-A.o.xy;let d=A.o.zw/k;let s=dot(b,d);let t=1.15*k;return vec3f(b-d*s-d*(m.y*sin(t)-s*cos(t)),s*sin(t)+m.y*cos(t)).xzy;}
fn hot(q0:vec3f)->vec2f{let r=A.s.x;var m=q0*A.n.xyz*A.n.w;let run=length(A.o.zw);if(run>.001){m=drawn(m,run);}let t=F.uTime*select(1.5,2.5,r>.2);let l=A.w.xz/(1.6+length(A.w.xz))*.55;let a=vec3f(m.x-l.x*m.y,(m.y-t)*.42,m.z-l.y*m.y)/r;
 let d=vec2f(cloud3(a*.17).g,cloud3(a*.17+vec3f(.4,0.,.7)).g)-.5;let q=q0+vec3f(d.x,0.,d.y)*(.03+.16*q0.y);if(any(q<vec3f(0.))||any(q>vec3f(1.))){return vec2f(0.);}var g=textureSampleLevel(tT,sCla,q,0.).xy;var far=0.;if(run>.001){/* the gas of so small a box comes and goes in gusts; the tongue has a body of its own, waving more the farther out, thinning to its end and redder there */let u=sat(m.y/(LONG*(.55+.45*run)));let w=r*(.6+1.1*sqrt(sat(m.y/r*.5)))*pow(1.-u,.65);let v=1.-smoothstep(.30,1.15,length(m.xz+d*r*4.*u)/max(w,.002));let k=smoothstep(.05,.45,run);g.x=mix(g.x,max(g.x*.6,A.u.w*step(0.,m.y+r*.5)*(1.-.42*u))*v,k);g.y*=1.-.7*k;far=k;}if(g.x<.02&&g.y<.03){return vec2f(0.);}
 let big=r>.2;let n=cloud3(a*select(.20,.40,big)+vec3f(d.x,0.,d.y)*.12).g*.62+cloud3(a*select(.46,1.05,big)+.3).g*.38;let h=m.y/r;g.x=sat(g.x-(n-.36)*(.55+.55*smoothstep(.2,2.4,h)*(1.-.45*far))*select(.62,1.,big));
 /* the torch in his hand: swung about, its gas is swept to the side of its small box and stood there cut off, a square card. It is torn and thins out before it gets there */if(!big&&A.k.w<=0.){let e=length(q0.xz-.5)*2.+(n-.55)*.55;let s=max(smoothstep(mix(.46,.72,far),mix(.92,1.02,far),e),smoothstep(.68,.98,q0.y+(n-.55)*.3));g=vec2f(sat(g.x-.95*s),g.y*(1.-s));}
 // what leans over the rim does not hang down outside of it
 if(A.k.w>0.){return g;}let c=q0.xz-.5-A.o.xy/(A.n.x*A.n.w);g*=mix(smoothstep(1.12,.92,length(c)*A.n.x*A.n.w/r),1.,smoothstep(.30,.62,h));return g;}
fn soot(t:f32,y:f32)->vec4f{let c=mix(mix(vec3f(1.,.13,.008)*.7,vec3f(1.,.33,.042)*2.8,smoothstep(.10,.42,t)),vec3f(1.,.58,.17)*6.5,smoothstep(.42,.92,t));/* by day it stands in its own soot, and glows deeper */let sun=day()*step(A.s.x,.2);return vec4f(mix(c*mix(vec3f(1.),vec3f(.62,.50,.42),sun),HUSK,sun*smoothstep(.40,.08,t)),smoothstep(.02,.30,t));}
// one step through it: light so far, how much of what lies behind is hidden
fn burnt(e:vec4f,h:vec2f,y:f32,k:f32)->vec4f{let c=soot(h.x,y);let d=1.-exp(-c.a*k*4.2);let s=(1.-d)*(1.-exp(-h.y*k*.5));return vec4f(e.rgb+(1.-e.a)*c.rgb*d,e.a+(1.-e.a)*(d+s));}
