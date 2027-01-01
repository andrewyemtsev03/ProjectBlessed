//#use common wild-frond
// Which leaves of the open country are in the picture, which throw a shadow into it, and which lie in the sun's wide map: four lists (gpu/wild/leaves.js). Near ones are drawn finely, far ones with fewer corners
struct Arg{n:u32,k:atomic<u32>,f:u32,b:u32,i:u32}
@bind var<storage,read> I:array<Frond>;
@bind var<storage,read_write> A:array<Arg>;// 0: seen near by, 1: its shadow is seen, 2: in the wide map, 3: seen far off
@bind var<storage,read_write> O:array<u32>;// the numbers of each, one list after the other
@bind var<uniform> C:vec4f;// how many there are, how far the wide map reaches, from where on they are drawn with fewer corners, -
@bind var<uniform> W:Wind;
@bind var tGust:texture_2d<f32>;
fn seen(p:vec3f,r:f32)->bool{let q=F.uVPn*vec4f(p,1.);return q.w>-r&&abs(q.x)<q.w+r*length(vec2f(F.uP[0].x,1.))&&abs(q.y)<q.w+r*length(vec2f(F.uP[1].y,1.));}
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u){let i=id.x;let n=u32(C.x);if(i>=n){return;}var f=I[i];if(f.b.z<=0.){return;}let th=thin(f,i);if(th<=0.){return;}f.b.z*=th;let um=floor(f.c.x)==3.;let e=f.b.x-f.b.y*.36;let l=f.b.z*select(1.,1.35,um);let p=f.a.xyz+vec3f(sin(f.a.w)*cos(e),sin(e),cos(f.a.w)*cos(e))*l*.48;let r=l*.52+f.b.w*.7+.25;let d=distance(f.d.xy,W.g.xy);
 if(seen(p,r)){if(distance(f.a.xyz,F.uCam)<C.z){O[atomicAdd(&A[0].k,1u)]=i;}else{O[3u*n+atomicAdd(&A[3].k,1u)]=i;}}
 if(d<C.y){O[2u*n+atomicAdd(&A[2].k,1u)]=i;}
 /* its shadow lies where the light goes on to, as far as the ground */let q=F.uMoonVP*vec4f(p,1.);let k=F.uMoonK.xy*2.*r;if(F.uMoonDir.y<.05||abs(q.x)>1.+k.x||abs(q.y)>1.+k.y){return;}/* of a crown only a seventh of its height is told (it sways by that: js/wild/dress/grow.js, head) */let y=f.a.y-f.d.z*select(1.,7.2,floor(f.c.x)==2.);let s=p-F.uMoonDir*max(p.y-y,0.)/max(F.uMoonDir.y,.2);let m=(p+s)*.5;let R=r+distance(p,s)*.5;if(seen(m,R)){O[n+atomicAdd(&A[1].k,1u)]=i;}}
