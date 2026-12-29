//#use common
// The Still Heart (frost_bind): who is frozen, how far the ice on him has grown, and the breath that ran over the ground. Written every frame by frost-bind.js
struct Foe{at:vec4f,t:vec4f,d:vec4f,s:vec4f,m:vec4f,b:vec4f}// where he stands x, base y, z, radius | height, seconds since the breath reached him, seconds since the ice let go (-1: it holds), how near it is to letting go, 2: he died in it and it bursts | which way the breath came from x,z, body he shares with others, busy | where he is on the screen in pixels | how far he has moved since he froze, size of what grows on him | the blow that broke the ice: which way x,z, how hard, 1: he was thrown by one
struct Frost{w:vec4f,v:vec4f,k:vec4f,c:array<vec4f,8>,f:array<Foe,16>}// the breath: from x,y,z, which way | its age, how far it reaches, half its angle, 1: there is one | time, step, width of the map, 1: under the sun | how far each of 32 rays gets
@bind var<uniform> A:Frost;
const EACH=320u;// shards kept for each (frost-bind.js)
fn h31(p:vec3f)->f32{var q=fract(p*vec3f(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.x+q.y)*q.z);}
fn h33(p:vec3f)->vec3f{var q=fract(p*vec3f(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yxx)*q.zyx);}
fn h4(n:f32)->vec4f{var q=fract(vec4f(n)*vec4f(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}
// it takes him from the side the breath comes from, and climbs
fn delay(i:i32,P:vec3f)->f32{let f=A.f[i];let q=P-f.at.xyz;let c=dot(normalize(q.xz+vec2f(1e-4)),f.d.xy);return (1.-c)*.035+sat(q.y/max(f.t.x,.3))*.06+min(length(q.xz)*.02,.15);}
