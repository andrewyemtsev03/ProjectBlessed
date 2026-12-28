//#use common
// The fire he throws from the torch (torch and dagger together): one small body of gas in a box of cells that stands where he threw it, turned the way he looks (gpu/pair-fx.js). A cousin of what the serpent breathes (serpent-gas.wgsl), four and a half metres long
struct Gas{n:vec4f,o:vec4f,x:vec4f,j:vec4f,d:vec4f,w:vec4f,b:array<vec4f,4>}
// cells, side of a cell | where the box begins: the middle of its near end, on the ground; seconds of this step | sine and cosine of the way it looks, seconds, 1 = begin anew | where the fire leaves the torch, in the box; how hard | which way; how wide it opens | the wind in the box; how far the fire has got | who stands in it: x, z, how thick, how tall
@bind var<uniform> A:Gas;
// from the world into the box and back: x forwards, y up, z to his left
fn into(v:vec3f)->vec3f{return vec3f(v.x*A.x.x+v.z*A.x.y,v.y,v.x*A.x.y-v.z*A.x.x);}
fn out(v:vec3f)->vec3f{return vec3f(v.x*A.x.x+v.z*A.x.y,v.y,v.x*A.x.y-v.z*A.x.x);}
fn cell(q:vec3f)->vec3f{return vec3f(q.x,q.y,q.z+A.n.z*A.n.w*.5)/(A.n.xyz*A.n.w);}
