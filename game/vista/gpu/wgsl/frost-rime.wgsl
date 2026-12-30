//#use common frost-breath
// His own breath freezes on him: mask, hood and shoulders go white from the mouth outward and thaw again (gpu/frost-jet.js). Laid into the surfaces of the picture before any light falls on them, as on the frozen (frost-skin.wgsl): off takes that much of his own colour away, on puts the hoar's there
@bind var tD:texture_depth_2d;
@bindU var tN:texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{return vec4f(f32(i32(i&1u)*4-1),f32(i32(i>>1u)*4-1),0.,1.);}
fn rime(q:vec4f)->f32{let p=vec2i(q.xy);let d=textureLoad(tD,p,0);if(d>=1.){return 0.;}let P=worldAt(q.xy/F.uRes,d)-A.m.xyz;let r=length(P*vec3f(1.,.85,1.)+A.l.xyz*.10);if(r>.52){return 0.;}let N=octD(textureLoad(tN,p,0).xy);let n=cloud3(P*2.9+.2).r*.45+cloud3(P*8.3).g*.35+cloud3(P*21.).r*.20;let near=smoothstep(.52,.06,r);let k=A.t.y;return sat(smoothstep(.0,.30,near*1.10*k+(n-.62)*1.5+N.y*.16+dot(N,A.l.xyz)*.12-.40)*smoothstep(0.,.25,k)*.80);}
@fragment fn off(@builtin(position) q:vec4f)->@location(0) vec4f{let k=rime(q);if(k<.004){discard;}return vec4f(vec3f(1.-k),1.);}
@fragment fn on(@builtin(position) q:vec4f)->@location(0) vec4f{let k=rime(q);if(k<.004){discard;}return vec4f(vec3f(.60,.76,.96)*k,0.);}
