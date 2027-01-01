// where a point of the picture lies in the world (part of common.wgsl). A file of its own so that a place may bring another under this name (g.alias): wild-world-at.wgsl
fn worldAt(uv:vec2f,d:f32)->vec3f{let p=F.uIVP*vec4f(ndc(uv),d,1.);return p.xyz/p.w;}
