//#use common
// The small flames in the water: as in candle.wgsl, but upside down and plain. Never smaller than a point can be drawn, dimmer instead: so they do not sparkle
@bind var<storage,read> S:array<vec4f>;
struct O{@builtin(position) p:vec4f,@location(0) q:vec2f,@location(1) @interpolate(flat) k:vec2f}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let A=S[i*2u];let B=S[i*2u+1u];let q=vec2f(select(-1.,1.,v==1u||v==2u||v==4u),select(-1.,1.,v==2u||v==4u||v==5u));let c=F.uVP*vec4f(A.x,2.*F.uWater.x-A.y-A.w*.45,A.z,1.);if(c.w<.2||A.w<=0.||A.y<F.uWater.x){return O(vec4f(2.,2.,2.,1.),q,vec2f(0.));}
 let px=F.uP[1].y*F.uHalf.y*.5/c.w;let r=vec2f(A.w*.17,A.w*.42)*px;let R=max(r,vec2f(.9,1.1));return O(vec4f(c.xy+q*R/F.uHalf*2.*c.w,c.zw),q,vec2f(B.x*L[u32(B.w)].m.w*r.x*r.y/(R.x*R.y),c.w));}
@fragment fn fs(o:O)->@location(0) vec4f{let r=dot(o.q,o.q);let k=smoothstep(1.,.1,r)*o.k.x;return vec4f(vec3f(1.,.46,.14)*k*2.3,0.);}
