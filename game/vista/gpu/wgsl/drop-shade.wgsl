//#use carve
// gpu/drop-shade.js: the shade of something that is about to come down. Only darkens, by so much as the sky over that spot is covered. Its edge is uneven, as the shadow of hair and limbs is, and the softer the higher up it still is
struct Shade{a:vec4f/* x,y,z, how far out */,b:vec4f/* how dark, how soft its edge (share of how far out) */}
@bind var<uniform> K:array<Shade,4>;
@bind var<uniform> R:array<vec4f,2>;
@bind var tGo:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@bind var g1:texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) v:u32)->@builtin(position) vec4f{return vec4f(f32((v<<1u)&2u)*2.-1.,f32(v&2u)*2.-1.,0.,1.);}
fn ground(p:vec2f)->f32{let n=vec2f(textureDimensions(tGo));let u=(p-R[0].xy)*R[0].zw;if(any(u<vec2f(0.))||any(u>=vec2f(1.))){return -999.;}return textureLoad(tGo,vec2i(u*n),0).r;}
@fragment fn fs(@builtin(position) q:vec4f)->@location(0) vec4f{let px=vec2i(q.xy);let d=textureLoad(tD,px,0);if(d>=1.){discard;}let P=worldAt(q.xy/F.uRes,d);var s=0.;
 for(var i=0;i<4;i++){let w=K[i];if(w.b.x<=0.||abs(P.y-w.a.y)>1.5){continue;}let e=P.xz-w.a.xz;let r=length(e);if(r>w.a.w*1.3){continue;}let n=(noise(e*2.1+w.a.x).r-.5)*.34+(noise(e*6.3+w.a.z).g-.5)*.12;let o=w.a.w*(1.+n*.5);s=max(s,w.b.x*smoothstep(o,o*(1.-w.b.y),r));}
 if(s<=.003){discard;}let N=octD(textureLoad(g1,px,0).xy);s*=smoothstep(.30,.60,N.y)*smoothstep(.50,.30,abs(P.y-ground(P.xz)));if(s<=.003){discard;}return vec4f(0.,0.,0.,sat(s));}
