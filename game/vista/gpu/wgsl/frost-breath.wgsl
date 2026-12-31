// What the passes of the breath share: gpu/frost-jet.js writes it
struct Jet{o:vec4f,d:vec4f,r:vec4f,s:vec4f,m:vec4f,l:vec4f,t:vec4f,a:vec4f,b:vec4f,c:array<vec4f,8>}
// where it leaves him, seconds since (-1: it has not) | sine and cosine of the way of the wedge, half its angle, its own number | how far it goes, how long he blows, how long it needs to get there, 1 = by day | the stream goes from this angle to that, the ground against his mouth, when all of it is gone | his mouth now, 0..1 how far he has drawn the air in | which way his mask looks, seconds since he stopped | time, how white he is, seconds against the moment it leaves | the box it is in | how far each of 32 rays gets
@bind var<uniform> A:Jet;
fn turn(v:vec3f)->vec3f{return vec3f(v.x*A.d.x+v.z*A.d.y,v.y,v.x*A.d.y-v.z*A.d.x);}// x the way of the wedge, y up, z to his left; the same there and back
fn ray(a:f32)->f32{let x=clamp((a/A.d.z*.5+.5)*31.,0.,31.);let i=i32(x);let j=min(i+1,31);return min(A.c[i/4][i%4],A.c[j/4][j%4]);}
fn comes(t:f32)->f32{return 1.-pow(1.-sat(t/A.r.z),2.3);}// js/frost-bind.js
fn when(r:f32)->f32{return A.r.z*(1.-pow(max(1.-r/A.r.x,0.),.43));}// and back: when it is there
fn sweep(t:f32)->f32{return mix(A.s.x,A.s.y,smoothstep(0.,1.,t/A.r.y));}
// as white as it is by the little light there is, and never whiter than snow under a lamp
fn white(c:vec3f)->vec3f{let l=max(luma(c),1e-4);let top=mix(mix(.70,1.9,A.r.w),.115,dusk());return c/l*top*(1.-exp(-l*mix(mix(3.4,1.5,A.r.w),.9,dusk())/top));}
// 1 in the burning field: neither night nor sun
fn dusk()->f32{return (1.-smoothstep(3.5,5.,F.uMoonCol.r))*smoothstep(.9,1.8,F.uMoonCol.r);}
// the way the cold air comes: before him, not only where his mask points as he throws it back
fn into(l:vec3f)->vec3f{return normalize(l+vec3f(A.d.x,0.,A.d.y)*1.3);}
fn h4(n:f32)->vec4f{var q=fract(vec4f(n)*vec4f(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}
// what falls on cold vapour there. Fine ice throws back every colour it gets, and firelight looks paler on it than on smoke
fn cold(c:vec3f)->vec3f{return mix(c,vec3f(luma(c))*vec3f(.80,1.02,1.30),mix(.74,.45,dusk()));}
