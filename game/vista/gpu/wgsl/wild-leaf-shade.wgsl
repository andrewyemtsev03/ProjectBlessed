//#use wild-frond
// The shadow of the leaves, into the map of the sun (gpu/wild/sun.js). It knows nothing of common.wgsl: that one reads the very map this one writes
@bind var<uniform> M:mat4x4f;
@bind var<uniform> W:Wind;
@bind var<storage,read> I:array<Frond>;
@bind var tGust:texture_2d<f32>;
@bind var tM:texture_2d<f32>;
@bind var sRep:sampler;
struct O{@builtin(position) p:vec4f,@location(0) uv:vec2f}
const ROWS=4.;
@vertex fn vs(@builtin(vertex_index) v:u32,@location(0) i:u32)->O{var f=I[i];let th=thin(f,i);f.b.z*=th;f.b.w*=th;let s=f32(v/3u)/ROWS;let u=f32(v%3u)-1.;let A=frond(f,s,u,W.w.z,W.t.x,W.h);var o:O;o.p=M*vec4f(A.p,1.);o.uv=leafUv(floor(f.c.x),s,u);return o;}
@fragment fn fs(o:O){if(textureSample(tM,sRep,o.uv).r<.42){discard;}}
