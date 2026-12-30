//#use sprite
// Death's body, worked out in a picture of its own, laid over the scene
@bind var tC:texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) v:u32)->@builtin(position) vec4f{return vec4f(f32((v<<1u)&2u)*2.-1.,f32(v&2u)*2.-1.,0.,1.);}
@fragment fn fs(@builtin(position) p:vec4f)->@location(0) vec4f{let c=textureSampleLevel(tC,sCla,p.xy/F.uOut,0.);if(max(c.a,c.b)<.002){discard;}return c;}
