//#use common shore-frond
// Which fronds of the shore are in the picture, and which throw a shadow into it: two lists, for two draws (shore-plants.js)
struct Arg{n:u32,k:atomic<u32>,f:u32,b:u32,i:u32}
@bind var<storage,read> I:array<Frond>;
@bind var<storage,read_write> A:array<Arg>;// 0: seen, 1: its shadow is seen
@bind var<storage,read_write> O:array<u32>;// the numbers of the first, then those of the second
@bind var<uniform> C:vec4f;// how many there are, how far beyond him one looks for shadows, -, -
@bind var<uniform> W:Wind;
@bind var tGust:texture_2d<f32>;
fn seen(p:vec3f,r:f32)->bool{let q=F.uVPn*vec4f(p,1.);return q.w>-r&&abs(q.x)<q.w+r*length(vec2f(F.uP[0].x,1.))&&abs(q.y)<q.w+r*length(vec2f(F.uP[1].y,1.));}
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u){let i=id.x;let n=u32(C.x);if(i>=n){return;}let f=I[i];let um=floor(f.c.x)==3.;let e=f.b.x-f.b.y*.36;let l=f.b.z*select(1.,1.35,um);let p=f.a.xyz+vec3f(sin(f.a.w)*cos(e),sin(e),cos(f.a.w)*cos(e))*l*.48;let r=l*.52+f.b.w*.7+.25;
 if(seen(p,r)){O[atomicAdd(&A[0].k,1u)]=i;}
 /* its shadow lies where the light goes on to, as far as the ground */let q=F.uMoonVP*vec4f(p,1.);let k=F.uMoonK.xy*2.*r;if(F.uMoonDir.y<.05||abs(q.x)>1.+k.x||abs(q.y)>1.+k.y){return;}/* what hangs far up, a bough over the hall of the sea cave, throws it a long way, down to the level of the sea */let y=select(f.a.y-f.d.z,0.,f.a.y>12.5);let s=p-F.uMoonDir*max(p.y-y,0.)/max(F.uMoonDir.y,.2);let m=(p+s)*.5;let R=r+distance(p,s)*.5;if(seen(m,R)){O[n+atomicAdd(&A[1].k,1u)]=i;}}
