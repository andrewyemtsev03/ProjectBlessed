//#use sprite
// How far away everything is, the great scythe with it: the splinters of the fight (fight-fx.js) would be drawn over it wherever they fly. NEAR metres before it they give way as well
@bind var tZ:texture_2d<f32>;
const NEAR=1.1;
@vertex fn vs(@builtin(vertex_index) v:u32)->@builtin(position) vec4f{return vec4f(f32((v<<1u)&2u)*2.-1.,f32(v&2u)*2.-1.,0.,1.);}
@fragment fn fs(@builtin(position) p:vec4f)->@builtin(frag_depth) f32{let i=vec2i(p.xy);let b=textureLoad(tZ,i,0);let d=textureLoad(tD,i,0);if(b.a<.45){return d;}let n=(p.xy/F.uRes*2.-1.)*vec2f(1.,-1.);let v=vec3f(n.x/F.uP[0].x,n.y/F.uP[1].y,-1.);let z=max(b.r/b.a/length(v)-NEAR,F.uNear*2.);return min(d,(F.uFar-F.uNear*F.uFar/z)/(F.uFar-F.uNear));}
