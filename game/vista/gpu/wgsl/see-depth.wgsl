//#use common
//#use see
// After the mend (see-join.wgsl): along the edge of the opening the distances are still a sieve, and flames, sparks and rain, which are drawn later and ask them, would show it as dots. Each spot gets the one distance of whichever is the more of it, wall or what lies behind
@bindU var tC:texture_2d<f32>;
struct O{@builtin(position) p:vec4f}
// a box round him, and one round the enemy
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let on=select(max(F.uSeeD.z,max(F.uSee.x,F.uSee.y)),F.uSeeD.w,i==1u);let A=select(F.uSeeA.xy,F.uSeeC.xy,i==1u);let B=select(F.uSeeB.xy,F.uSeeD.xy,i==1u);let r=select(max(F.uSeeE.w*step(.0001,F.uSeeD.z),F.uSeeB.z),F.uSeeC.z,i==1u)*3.*vec2f(1./F.uSeeA.z,1.);let q=vec2f(f32((0x32u>>v)&1u),f32((0x2Cu>>v)&1u));let u=mix(min(A,B)-r,max(A,B)+r,q);return O(vec4f(ndc(u)*step(.0001,on),0.,1.));}
@fragment fn fs(@builtin(position) p:vec4f)->@builtin(frag_depth) f32{let d=textureLoad(tC,vec2i(p.xy),0).r;if(d<=0.){discard;}return d;}
