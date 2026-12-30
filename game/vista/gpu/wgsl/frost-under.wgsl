//#use common
// Where a block of ice lies: the snow and stone close under it get no light. Laid over the colour of what stood there before the ice was drawn, by how near each spot is to the flat faces of the block (js/frost-break.js), so the dark has the block's own outline and closes up where it touches
struct Pc{m0:vec4f,m1:vec4f,m2:vec4f,p0:vec4f,p1:vec4f,p2:vec4f,k:vec4f,c:vec4f,h:vec4f,e:vec4f}// frost-ice.wgsl
@bind var<storage,read> Q:array<Pc>;
@bind var<storage,read> E:array<vec4f>;
@bindU var tK:texture_depth_2d;
struct O{@builtin(position) p:vec4f,@location(0) @interpolate(flat) q:u32}
const WIDE=.17;// so far the dark reaches, metres
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) n:u32)->O{var o:O;o.p=vec4f(0.,0.,2.,1.);o.q=n;let q=Q[n];if(q.k.x<=.05){return o;}
 let l=q.c.xyz+(q.h.xyz-q.c.xyz)*q.k.x;let w=vec3f(dot(q.m0.xyz,l)+q.m0.w,dot(q.m1.xyz,l)+q.m1.w,dot(q.m2.xyz,l)+q.m2.w);let c=F.uVP*vec4f(w,1.);if(c.w<.2){return o;}let r=(.36*q.k.x+WIDE)*vec2f(F.uP[0].x,F.uP[1].y)/c.w;let u=vec2f(f32(v==1u||v==2u||v==4u),f32(v==2u||v==4u||v==5u))*2.-1.;o.p=vec4f(c.xy/c.w+u*r*1.15,.5,1.);return o;}
@fragment fn fs(o:O)->@location(0) vec4f{let px=vec2i(o.p.xy);let P=worldAt((vec2f(px)+.5)/F.uRes,textureLoad(tK,px,0));let q=Q[o.q];let d0=P-vec3f(q.m0.w,q.m1.w,q.m2.w);var L=q.m0.xyz*d0.x+q.m1.xyz*d0.y+q.m2.xyz*d0.z;L=q.c.xyz+(L-q.c.xyz)/q.k.x;
 let all=u32(q.k.z+.5)/64u;var d=-9.;for(var k=0u;k<all;k++){let e=E[o.q*24u+k];d=max(d,dot(e.xyz,L)-e.w);}d*=q.k.x;if(d>=WIDE||d<-.30){discard;}
 let k=pow(1.-sat(d/WIDE),1.7)*smoothstep(.05,.4,q.k.x);return vec4f(mix(vec3f(1.),vec3f(.30,.35,.46),k),1.);}
