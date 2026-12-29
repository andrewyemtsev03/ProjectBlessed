//#use sprite
//#use medusa-at
// Her two eyes as light: a small hard core and a little glare round it. Hidden by whatever stands before them, her own brow too
struct O{@builtin(position) p:vec4f,@location(0) u:vec2f,@location(1) z:f32}
@vertex fn vEye(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let e=select(M.eb,M.ea,i==0u);let k=max(M.h.z*.7,M.h.w)*M.s.z;let c=e.xyz+normalize(F.uCam-e.xyz)*.22;let q=corner(v);let A=F.uVPn*vec4f(c,1.);if(k<=.01||e.w<.5||A.w<.5){return O(OFF,vec2f(0.),0.);}return O(F.uVPn*vec4f(c+(right()*q.x+upw()*q.y)*.62,1.),q,A.w);}
@fragment fn fEye(o:O)->@location(0) vec4f{if(behind(o.p)<o.z-.05){discard;}let l=length(o.u);if(l>1.){discard;}let k=max(M.h.z*.7,M.h.w)*M.s.z;let S=max(luma(F.uMoonCol)*.085,.05);let f=1.-l;return vec4f(vec3f(.70,1.,.88)*S*k*k*(3.2*exp(-l*l*130.)+.55*exp(-l*l*22.)+.10*f*f),0.);}
