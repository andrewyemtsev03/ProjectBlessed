//#use pool-at
// What touches the water pushes it: one square for every push, added to the height of the waves
@bind var<uniform> A:Pool;
@bind var<storage,read> B:array<vec4f>;// x,z, how wide, how high | which way it is dragged (0: a drop), -
struct O{@builtin(position) p:vec4f,@location(0) q:vec2f,@location(1) @interpolate(flat) k:vec3f}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let b=B[i*2u];let c=B[i*2u+1u];let q=vec2f(select(-1.,1.,v==1u||v==2u||v==4u),select(-1.,1.,v==2u||v==4u||v==5u))*2.4;let u=(b.xy+q*b.z-A.a.xy)/A.a.z;return O(vec4f(u.x*2.-1.,1.-u.y*2.,0.,1.),q,vec3f(c.xy,b.w));}
@fragment fn fs(o:O)->@location(0) vec4f{let r=dot(o.q,o.q);let e=exp(-r);let drop=(1.-r)*e;let l=length(o.k.xy);let drag=dot(o.q,o.k.xy)*e;return vec4f(select(drag,drop,l<1e-4)*o.k.z,0.,0.,0.);}
