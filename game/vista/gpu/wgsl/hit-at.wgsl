//#use sprite
// What all parts of a blow that lands share (gpu/hit-fx.js): the blow as the rules tell it, and what the card found out about it (hit-find.wgsl). Everything that flies follows from these numbers and the time: nothing is kept from one picture to the next
struct Hit{a:vec4f,b:vec4f,c:vec4f,h:vec4f,s:vec4f,t:vec4f,e:vec4f,m:vec4f,x:vec4f,y:vec4f,z:vec4f,u:vec4f}
// a where the rules met him, seconds since | b the way of the blow (length 1), how heavy: .5 a dagger, 1 the longsword, 2 and more | c the floor there, what he is made of (KINDS), its own number, 1 = it killed him | h the hero, 1 = new | s,t the steel: grip, point; s.w how much of him flies (0..1), t.w 1 = water below | e the way the edge ran over him, how long the cut (metres) | m the middle of him, how thick he is | x,y,z how the bone it sits on has moved since | u how large a wound he can have (1: a man), 1 = only what falls from a body that flies, 1 = a great body: it comes back out at who struck, 1 = he hangs over the place where he is struck
struct Got{p:vec4f,n:vec4f,l:vec4f,d:vec4f}// the point of his skin, 1 = found | which way it looks, how much lies on it from all round | the light there | from where most of it comes, how much of it is from there 0..1
const FLESH=0.;const BONE=1.;const OAK=2.;const IRON=3.;const GLASS=4.;const HORN=5.;const STRAW=6.;
fn h1(a:f32,b:f32)->f32{return fract(sin(a*127.1+b*311.7+1.7)*43758.5453);}
fn h4(a:f32,b:f32)->vec4f{return vec4f(h1(a,b),h1(a+3.1,b+.7),h1(a+7.7,b+1.9),h1(a+13.3,b+4.3));}
fn sits(h:Hit,p:vec3f)->vec3f{let q=vec4f(p,1.);return vec3f(dot(h.x,q),dot(h.y,q),dot(h.z,q));}
fn turns(h:Hit,v:vec3f)->vec3f{return vec3f(dot(h.x.xyz,v),dot(h.y.xyz,v),dot(h.z.xyz,v));}
fn away(h:Hit)->vec3f{if(h.u.w>.5&&h.u.z<.5&&h.c.w<.5){/* under a head that hangs over it nobody would see it: out to the side, the way the edge went */return normalize(h.b.xyz*.20+h.e.xyz*vec3f(1.,0.,1.)+vec3f(0.,.42,0.));}/* out of a great one: along the cut and up, past the hero's side. Straight back at him it was lost in his own red cloak */return select(h.b.xyz,normalize(vec3f(h.e.x*.75-h.b.x*.34,.60,h.e.z*.75-h.b.z*.34)),h.u.z>.5);}
// how something flies that was thrown with v: drag k, weight g
struct Fly{p:vec3f,v:vec3f,T:f32}
fn thrown(o:vec3f,v:vec3f,k:f32,g:f32,t:f32)->vec3f{let e=(1.-exp(-k*t))/k;return o+vec3f(v.x*e,v.y*e-.5*g*t*t,v.z*e);}
fn lands(o:vec3f,v:vec3f,g:f32,y:f32)->f32{let u=v.y*.92;return (u+sqrt(max(u*u+2.*g*max(o.y-y,0.),0.)))/g;}
// how large he is against a man: what flies off a great beast is larger, and so is the wound
fn great(h:Hit)->f32{/* the rules know a great one by its legs: his size is not theirs */return select(clamp(sqrt(h.m.w/.5),.9,1.75),1.7,h.u.z+h.u.w>.5);}
// how much of the sun or the moon gets to that place. Asked for every piece where it is now: what flies out from under him into the sun is seen in the sun
fn sun(p:vec3f)->f32{if(F.uMoonCol.y<=0.){return 0.;}return moonTap(p)*cloud(p);}
// the light on something small that looks to N. Half of it gets round, as it does with anything small
fn on(g:Got,N:vec3f,s:f32)->vec3f{return g.l.rgb*mix(1.,sat(dot(N,g.d.xyz)*.62+.38)*1.75,g.d.w)+F.uMoonCol*s*sat(dot(N,F.uMoonDir)*.72+.28)+(F.uSkyH+F.uMoonCol*.05)*(.62+.38*N.y);}
fn gloss(g:Got,N:vec3f,V:vec3f,a:f32,s:f32)->vec3f{return min(g.l.rgb*g.d.w*D_GGX(sat(dot(N,normalize(g.d.xyz+V))),a)*.030+F.uMoonCol*s*D_GGX(sat(dot(N,normalize(F.uMoonDir+V))),a)*.020+/* and the sky, which it mirrors in the deepest shade as well */(F.uSkyH+F.uMoonCol*.040)*smoothstep(.80,.995,reflect(-V,N).y)*.30*(1.-.75*s),vec3f(3.));}
