//#use common
// The way he went with the Ember step (gpu/ember-step.js): one long body of gas in a box of cells that lies along it, from a little before where he stood to a little past where he came out. Everything that shows it reads its numbers and its bed of fire from here, so that flame, ground and light agree
struct Step{n:vec4f,o:vec4f,x:vec4f,p:vec4f,s:vec4f,w:vec4f,k:vec4f,e:vec4f,b:array<vec4f,4>,v:vec4f}
// cells, side of a cell | where the box begins, on the ground; seconds of this step | sine and cosine of the way, seconds since he went, 1 = begin anew | how long the way is, how much it climbs a metre, half as wide as the rules have it, its own number
// s: how far he has got, 1 while he is on his way, how fiercely the ground burns, seconds since it went out | w: the wind along, -, across; how much water there is to boil | k: 1 snow, 1 sand, 1 water, 1 by day | e: when he arrives, the flash where he went, the flash where he came out, how far he had got a moment before
// v: how high the water stands (k.z), from where to where along the way there is some
// b: who stands in it: along, across, how thick, how tall
@bind var<uniform> A:Step;
const M=.62;// so much of the box lies before the way and behind it
// x along the way, y above its ground, z across
fn into(v:vec3f)->vec3f{let x=v.x*A.x.x+v.z*A.x.y;return vec3f(x,v.y-A.p.y*x,v.x*A.x.y-v.z*A.x.x);}
fn out(v:vec3f)->vec3f{return vec3f(v.x*A.x.x+v.z*A.x.y,v.y+A.p.y*v.x,v.x*A.x.y-v.z*A.x.x);}
fn cell(q:vec3f)->vec3f{return vec3f(q.x,q.y,q.z+A.n.z*A.n.w*.5)/(A.n.xyz*A.n.w);}
// where its middle runs: nowhere straight
fn bow(u:f32)->f32{return (noise(vec2f(u*.19+A.p.w,A.p.w*1.7)).r-.5)*1.05;}
// how the fire is dealt out along it: a few great hearths that wander, thin places between, and a ragged end on both sides. Not the time it is lit nor how fiercely
fn share(u:f32,T:f32)->f32{let a=noise(vec2f(u*.090+A.p.w*2.3,T*.050+A.p.w)).g;let b=noise(vec2f(u*.27-T*.035,A.p.w*3.1+T*.11)).b;return smoothstep(.26,.60,a*.55+b*.45)*smoothstep(-.42,.30,u+(b-.5)*.5)*smoothstep(A.p.x+.42,A.p.x-.25,u+(a-.5)*.7);}
fn bed(u:f32,z:f32,T:f32)->f32{let h=share(u,T);let e=abs(z-bow(u)+(noise(vec2f(u*.52+A.p.w,z*.4+T*.16)).r-.5)*.62)/(A.p.z*(.62+.95*h));/* and across it: single hearths left and right of the line with dark ground between them, never one wall. Seen along the way a wall is a flat sheet */let c=noise(vec2f(u*.46+A.p.w*1.3,z*.60+A.p.w*.7+T*.03)).g*.62+noise(vec2f(u*1.07+.3,z*1.2+A.p.w)).b*.38;let less=.11*smoothstep(.40,1.5,T);/* and fewer of them as it burns down */return h*smoothstep(.45+less,.60+less,c)*smoothstep(1.25,.35,e)*smoothstep(0.,.22,T-A.e.x*sat(u/A.p.x)-.05);}
