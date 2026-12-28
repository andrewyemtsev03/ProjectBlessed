//#use common
// The hero's torch (and a body that burns) out in the wind of the burning field: flame.wgsl with the colours of the ring's flames (blaze-draw.wgsl), so that both are the same fire. The one of the other places is made for dark rooms: against so much fire it stood there as a pale solid blob. Here the wind tears it into tongues, yellow at the wood, orange, red where they let go
struct Sim{n:vec4f,at:vec4f,u:vec4f,w:vec4f,s:vec4f,k:vec4f}
@bind var<uniform> A:Sim;
@bind var tT:texture_3d<f32>;
fn hot(q0:vec3f)->vec2f{let r=A.s.x;let m=q0*A.n.xyz*A.n.w;let c=q0.xz-.5;let own=A.k.w<=0.;/* what tears it runs up with the gas and leans with the wind */let l=A.w.xz/(1.6+length(A.w.xz))*.75;let t=F.uTime*2.7;let a=vec3f(m.x-l.x*m.y,(m.y-t)*.36,m.z-l.y*m.y);
 let d=vec2f(cloud3(a*1.9).g,cloud3(a*1.9+vec3f(.4,0.,.7)).g)-.5;let q=q0+vec3f(d.x,0.,d.y)*(.03+select(.16,.26,own)*q0.y);if(any(q<vec3f(0.))||any(q>vec3f(1.))){return vec2f(0.);}var g=textureSampleLevel(tT,sCla,q,0.).xy;if(g.x<.02&&g.y<.03){return vec2f(0.);}
 let h=m.y/r;let n=cloud3(a*3.1+vec3f(d.x,0.,d.y)*.12).g*.56+cloud3(a*7.4+.3).g*.44;g.x=sat(g.x-(n-.34)*(.40+.95*smoothstep(.6,5.,h))*select(.62,1.,own));if(!own){return g;}/* towards the end of its box it thins to a point */g.x=sat(g.x-.60*smoothstep(.25,.48,length(c)));
 /* cooler the farther from the wood */g.x*=1.-.50*smoothstep(1.2,6.,h);g*=mix(smoothstep(1.12,.92,length(c)*A.n.x*A.n.w/r),1.,smoothstep(.30,.62,h));return g;}
// as in blaze-draw.wgsl: less than no blue, or the film makes peach of it
fn soot(t:f32,y:f32)->vec4f{let c=mix(mix(vec3f(.34,.012,-.009),vec3f(1.15,.105,-.030),smoothstep(.04,.30,t)),mix(vec3f(2.3,.46,-.045),vec3f(4.8,2.05,.02),smoothstep(.42,.86,t)),smoothstep(.20,.52,t));return vec4f(c,smoothstep(.02,.26,t));}
// one step through it: light so far, how much of what lies behind is hidden
fn burnt(e:vec4f,h:vec2f,y:f32,k:f32)->vec4f{let c=soot(h.x,y);let d=1.-exp(-c.a*k*4.2);let s=(1.-d)*(1.-exp(-h.y*k*.5));return vec4f(e.rgb+(1.-e.a)*c.rgb*d,e.a+(1.-e.a)*(d+s));}
