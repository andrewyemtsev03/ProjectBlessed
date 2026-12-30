// The pieces of all streaks from far to near: each counts how many lie farther than itself, and that is its place
const LONG=40u;
struct Pt{p:vec4f,a:vec4f}
@bind var<uniform> E:vec4f;// the eye, how many points there is room for
@bind var<storage,read> S:array<Pt>;
@bind var<storage,read_write> D:array<f32>;
@bind var<storage,read_write> I:array<vec2u>;// a point, and bits: 1 the first of its streak, 2 the last but one. None: 0xffffffff
fn live(i:u32)->bool{return i%LONG<LONG-1u&&S[i].a.x>=0.&&S[i+1u].a.x>=0.;}
@compute @workgroup_size(64) fn far(@builtin(global_invocation_id) g:vec3u){let i=g.x;if(i>=u32(E.w)){return;}D[i]=select(-1.,distance((S[i].p.xyz+S[min(i+1u,u32(E.w)-1u)].p.xyz)*.5,E.xyz),live(i));}
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) g:vec3u){let i=g.x;let n=u32(E.w);if(i>=n){return;}let d=D[i];var k=0u;
 /* the rows a streak does not fill are skipped whole */for(var s=0u;s<n;s+=LONG){for(var j=s;j<s+LONG;j++){let e=D[j];if(e<0.){if(d<0.){k+=select(0u,1u,j<i);continue;}break;}k+=select(0u,1u,e>d||(e==d&&j<i));}}
 if(d<0.){I[k]=vec2u(0xffffffffu,0u);return;}let m=i%LONG;I[k]=vec2u(i,select(0u,1u,m==0u)|select(0u,2u,m==LONG-2u||S[i+2u].a.x<0.));}
