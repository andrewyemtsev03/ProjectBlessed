//#use sprite
// The light on a ball of dust over the sundial: exactly as bright as sand of its colour in the same sun, with a sunny and a shaded side. Against the sun it stands dark with a bright rim on top, as dust does; it never shines by itself.
// u: where on the ball, -1..1  w: two random numbers that make it lumpy  tap: how much sun gets there
fn dustLit(u:vec2f,w:vec2f,tap:f32)->vec3f{let N=normalize(right()*(u.x+(w.x-.5)*1.3)+upw()*(u.y+(w.y-.5)*1.3)-fwd()*sqrt(max(0.,1.-dot(u,u))));let sun=F.uMoonCol/PI*(.13+.74*sat(dot(N,F.uMoonDir)*.62+.30))*mix(.25,1.,tap);let sky=F.uMoonCol*vec3f(.022,.020,.022);return vec3f(.58,.36,.18)*(sun+sky);}
// A blow to the head greys and darkens the picture before dust is laid over it: dust takes the same on itself, or it alone keeps its colour. The numbers are those of blow.wgsl. p: where on the screen
fn dustDazed(c:vec3f,p:vec2f)->vec3f{let B=F.uBlow;let q=p/F.uOut*2.-1.;let l=luma(c);return mix(c,vec3f(l)*vec3f(.92,.98,1.08),B.z*.5)*(1.-.22*B.z)*(1.-B.w*(.35+.65*smoothstep(.1,1.5,dot(q,q))));}
