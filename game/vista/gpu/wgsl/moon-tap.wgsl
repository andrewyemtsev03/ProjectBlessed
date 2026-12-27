// The one light from far away (the moon, or the sun of a place that has one): one smooth tap into its map
fn moonTap(p:vec3f)->f32{let q=F.uMoonVP*vec4f(p,1.);let s=vec3f(q.x*.5+.5,.5-q.y*.5,q.z);if(any(s<vec3f(0.))||any(s>vec3f(1.))){return 1.;}return textureSampleCompareLevel(tMoon,sCmp,s.xy,s.z-.05/F.uMoonK.z);}
