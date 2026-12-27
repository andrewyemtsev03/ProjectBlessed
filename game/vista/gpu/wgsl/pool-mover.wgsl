//#use pool-mirror
// Whoever moves, in the water (the same bodies the shadow maps are drawn from, shadow.wgsl)
struct Obj{m:mat4x4f,k:vec4u}
@bind var<uniform> B:Obj;
@bind var<storage,read> pos:array<f32>;
@bind var<storage,read> many:array<mat4x4f>;
@vertex fn vm(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let s=v*B.k.x;var w=vec4f(pos[s],pos[s+1],pos[s+2],1.);if(B.k.y==1u){w=many[i]*w;}let P=(B.m*w).xyz;return O(F.uVP*vec4f(P.x,2.*F.uWater.x-P.y,P.z,1.),P,vec3f(0.,1.,0.),vec3f(.05));}
@fragment fn fm(o:O)->@location(0) vec4f{return shade(o.w,normalize(cross(dpdx(o.w),dpdy(o.w))),o.c,1./o.p.w);}
