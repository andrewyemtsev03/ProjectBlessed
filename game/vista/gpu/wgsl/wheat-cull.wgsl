//#use common
// Which clumps of wheat are in view, and in which of its three shapes each is drawn: the full one right before the camera, the light one, two crossed pictures far off. Where one shape takes over from the next both are drawn for a metre or two and share the pixels (wheat.wgsl), so nothing pops
struct Arg{n:u32,k:atomic<u32>,f:u32,b:u32,i:u32}
@bind var<storage,read> I:array<vec4f>;// three for a clump: x,y,z, turn | height, width, lean, burnt | tone, own number, kind, -
@bind var<storage,read> M:array<vec4u>;// for each shape (kind x 6 + level; the far one has four lists, near ones first): where its list begins, 1 = there is one
@bind var<storage,read_write> A:array<Arg>;
@bind var<storage,read_write> O:array<u32>;
@bind var<uniform> C:array<vec4f,2>;// how many clumps, full up to, light up to, how wide the change | how many of the far ones stay, how big the lens shows them
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u){let i=id.x;if(i>=u32(C[0].x)){return;}let a=I[i*3u];let b=I[i*3u+1u];let c=I[i*3u+2u];let r=1.15*max(b.x,b.y);let p=a.xyz+vec3f(0.,.55*b.x,0.);let q=F.uVPn*vec4f(p,1.);
 if(q.w<-r||abs(q.x)>q.w+r*length(vec2f(F.uP[0].x,1.))||abs(q.y)>q.w+r*length(vec2f(F.uP[1].y,1.))){return;}let d=distance(p,F.uCam);let k=u32(c.z)*6u;let ring=u32(step(C[0].z+8.,d)+step(C[0].z+17.,d)+step(C[0].z+28.,d));let w=C[0].w;
 for(var l=0u;l<3u;l++){let m=M[k+l];if(m.y==0u){continue;}let last=M[k+min(l+1u,2u)].y==0u||l==2u;let lo=select(select(C[0].y,C[0].z,l==2u)-w*f32(l),-1.,l==0u);let hi=select(select(C[0].y,C[0].z,l==1u)+w*f32(l+1u),1e9,last);if(d<lo||d>=hi){continue;}/* far off they stand behind each other: from there on ever fewer of them. And the flatter one looks over them the more of them stand in one line: only so many stay as cover the ground as well as they do from the game's own height */if(l>0u&&c.y>select(1.,C[1].x,l==2u)*max(mix(1.,.5,smoothstep(34.*C[1].y,60.*C[1].y,d))*clamp((F.uCam.y-p.y)/(d*.42),0.,1.),.42)){continue;}let e=k+l+select(0u,ring,l==2u);let n=atomicAdd(&A[e].k,1u);O[M[e].x+n]=i|(l<<30u);}}
