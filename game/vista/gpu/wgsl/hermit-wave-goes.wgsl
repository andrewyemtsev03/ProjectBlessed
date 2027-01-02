//#use common
// How the Hermit's wave moves (gpu/hermit-wave.js), laid over how the ground under it does, so that what puts the frames together (taa.wgsl) follows the foam and not the sand. xy: the way in the picture, a: 1 where the wave is
@bind var tGoes:texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{return vec4f(f32((i<<1u)&2u)*2.-1.,f32(i&2u)*2.-1.,0.,1.);}
@fragment fn fs(@builtin(position) frag:vec4f)->@location(0) vec4f{let g=textureLoad(tGoes,vec2i(frag.xy),0);if(g.a<.5){discard;}return vec4f(g.xy,0.,0.);}
