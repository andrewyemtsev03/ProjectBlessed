//#use clear
// The fluid flies when the bottle breaks: drops and threads of it, clear, each a small lens
struct Now{k:vec4f}// the hand's own lamp
@bind var<uniform> A:Now;
@bind var<storage,read> P:array<vec4f>;// place, size | which way and how fast, how long it lives on
struct O{@builtin(position) p:vec4f,@location(0) q:vec2f,@location(1) w:vec3f,@location(2) @interpolate(flat) k:f32}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let a=P[i*2u];let b=P[i*2u+1u];let q=corner(v);if(b.w<=0.||a.w<=0.){return O(OFF,q,a.xyz,0.);}let s=streak(a.xyz+b.xyz*.012,a.xyz-b.xyz*.012,a.w,q);return O(s.p,q,a.xyz,s.thin*min(b.w*4.,1.));}
@fragment fn fs(o:O)->@location(0) vec4f{let r=dot(o.q,o.q);if(r>1.||behind(o.p)<1./o.p.w-.02){discard;}let n=normalize(right()*o.q.x+upw()*o.q.y-fwd()*sqrt(1.-r));let V=normalize(F.uCam-o.w);let own=i32(A.k.x);let uv=o.p.xy/F.uOut;let back=textureSampleLevel(tB,sCla,clamp(uv-vec2f(o.q.x,-o.q.y)*.020,vec2f(.001),vec2f(.999)),0.).rgb;
 let f=.03+.97*pow(1.-sat(dot(n,V)),5.);let c=back*mix(vec3f(.80,.86,.34),vec3f(.40,.46,.10),r)+gleams(o.w,n,V,.10,own)+f*.4*bounce(o.w,n,V).rgb;let a=(1.-smoothstep(.6,1.,r))*o.k*.9;return ok4(vec4f(c,1.))*a;}
