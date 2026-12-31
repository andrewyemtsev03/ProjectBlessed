// The pieces of all streaks from far to near: each counts how many lie farther than itself, and that is its place. Eight neighbours of a streak are one block, and what lies wholly before or behind a piece is counted as a whole
const LONG=40u;
struct Pt{p:vec4f,a:vec4f}
@bind var<uniform> E:vec4f;// the eye, how many points there is room for
@bind var<storage,read> S:array<Pt>;
@bind var<storage,read_write> D:array<f32>;
@bind var<storage,read_write> I:array<vec2u>;// a point, and bits: 1 the first of its streak, 2 the last but one. None: 0xffffffff
@bind var<storage,read_write> B:array<vec4f>;// of each block: nearest, farthest, how many
const EIGHT=8u;
fn live(i:u32)->bool{return i%LONG<LONG-1u&&S[i].a.x>=0.&&S[i+1u].a.x>=0.;}
@compute @workgroup_size(64) fn far(@builtin(global_invocation_id) g:vec3u){let i=g.x;if(i>=u32(E.w)){return;}I[i]=vec2u(0xffffffffu,0u);D[i]=select(-1.,distance((S[i].p.xyz+S[min(i+1u,u32(E.w)-1u)].p.xyz)*.5,E.xyz),live(i));}
@compute @workgroup_size(64) fn block(@builtin(global_invocation_id) g:vec3u){let s=g.x*EIGHT;if(s>=u32(E.w)){return;}var a=1e9;var b=-1.;var n=0.;for(var j=s;j<s+EIGHT;j++){let e=D[j];if(e<0.){break;}a=min(a,e);b=max(b,e);n+=1.;}B[g.x]=vec4f(a,b,n,0.);}
const MANY=64u;
var<private> mid:array<u32,64>;
fn inside(s:u32,d:f32,i:u32)->u32{var k=0u;for(var j=s;j<s+EIGHT;j++){let e=D[j];if(e<0.){break;}k+=select(0u,1u,e>d||(e==d&&j<i));}return k;}
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) g:vec3u){let i=g.x;let n=u32(E.w);if(i>=n){return;}let d=D[i];if(d<0.){return;}var k=0u;
 /* what a streak does not fill is empty: nearest 1e9, farthest -1, none */var m_=0u;for(var s=0u;s<n;s+=EIGHT){let c=B[s/EIGHT];if(d>c.y){continue;}if(d<c.x){k+=u32(c.z);continue;}if(m_<MANY){mid[m_]=s;m_++;}else{k+=inside(s,d,i);}}
 /* those it lies in the middle of come after, or the card's hands would wait for each other at every block */for(var q=0u;q<m_;q++){k+=inside(mid[q],d,i);}
 let m=i%LONG;I[k]=vec2u(i,select(0u,1u,m==0u)|select(0u,2u,m==LONG-2u||S[i+2u].a.x<0.));}
