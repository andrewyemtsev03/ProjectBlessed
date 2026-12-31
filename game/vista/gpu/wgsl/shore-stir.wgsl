//#use shore-wake-at
// What moves in the water pushes it: a square for every part of a body, from one joint to the next. Where it has come the water rises, where it has been it falls, so one who stands still does nothing and nothing is left over when he is gone
@bind var<uniform> A:Wake;
@bind var<storage,read> B:array<Part>;
struct Part{a:vec4f,b:vec4f,/* the two ends now: x, z, how wide, how high it lifts the water */c:vec4f,d:vec4f,/* the same a step ago */e:vec4f}// froth, 1: a drop (a: x, z, how wide, how deep), -, -
struct O{@builtin(position) p:vec4f,@location(0) w:vec2f,@location(1) @interpolate(flat) i:u32}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) n:u32)->O{let i=n>>2u;let q=B[i];let S=f32(N)*A.k.x;let m=max(max(q.a.z,q.b.z),max(q.c.z,q.d.z))*2.4;let lo=min(min(q.a.xy,q.b.xy),min(q.c.xy,q.d.xy))-m;let hi=max(max(q.a.xy,q.b.xy),max(q.c.xy,q.d.xy))+m;let w=mix(lo,hi,vec2f(select(0.,1.,v==1u||v==2u||v==4u),select(0.,1.,v==2u||v==4u||v==5u)));
 /* where the picture begins anew: up to four pieces of it */let u=(w-floor(lo/S)*S)/S-vec2f(f32(n&1u),f32((n>>1u)&1u));return O(vec4f(u.x*2.-1.,1.-u.y*2.,0.,1.),w,i);}
// from the line between two ends: how high it lifts the water at a place, and how near that is to its rim
fn lift(p:vec2f,a:vec4f,b:vec4f)->f32{let d=b.xy-a.xy;let t=clamp(dot(p-a.xy,d)/max(dot(d,d),1e-6),0.,1.);let r=mix(a.z,b.z,t);let s=distance(p,a.xy+d*t)/r;return mix(a.w,b.w,t)*exp(-s*s*1.1);}
@fragment fn fs(o:O)->@location(0) vec4f{let q=B[o.i];if(q.e.y>.5){let v=(o.w-q.a.xy)/q.a.z;let r=dot(v,v);let e=exp(-r);return vec4f(vec2f(-(1.-r)*e*q.a.w),e*q.e.x,0.);}
 /* it froths where it is thrown aside: before the shoulders, behind the hips, where the tail beats */let n=lift(o.w,q.a,q.b)-lift(o.w,q.c,q.d);return vec4f(n,n,max(abs(n)-.0010,0.)*q.e.x,0.);}
