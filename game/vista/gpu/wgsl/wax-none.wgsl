// No small candles here (wax.wgsl has them)
struct Wax3{d:vec3f,s:vec3f,c:vec3f}
fn waxes(px:vec2i,P:vec3f,N:vec3f,V:vec3f,nv:f32,f0:vec3f,a:f32,Nf:vec3f,nf:f32,fA:f32,fr:f32,rf:vec3f,clo:f32)->Wax3{return Wax3(vec3f(0.),vec3f(0.),vec3f(0.));}
