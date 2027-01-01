//#use common
// Fire that clings to a body: every small flame sits on one point of its surface (gpu/pair-fx.js chose them where the torch struck) and goes where that point goes. Of a body bent on the card (bend.js) the point is read from its own list
struct Now{a:vec4f,b:vec4f,c:vec4f,k:vec4f,w:vec4f}// three rows that lead into the world | the first of them, how many, 1 = read from the list (2: the hero's, four numbers to a point), seconds | how high the water stands: under it nothing burns
struct Pin{p:vec4f,v:vec4f}// where, how tall | which way it has been going, how fiercely
@bind var<uniform> A:Now;
@bind var<storage,read> I:array<vec4f>;// x,y,z or the number of the point | how tall, how fiercely, 1 = it has just been lit, -
@bind var<storage,read> P:array<f32>;
@bind var<storage,read_write> S:array<Pin>;
@compute @workgroup_size(32) fn main(@builtin(global_invocation_id) id:vec3u){if(id.x>=u32(A.k.y)){return;}let j=u32(A.k.x)+id.x;let q=I[j*2u];let m=I[j*2u+1u];if(q.w<0.){S[j].v.w=0.;return;}if((q.w>0.)!=(A.k.z>.5)){return;}var x=vec4f(q.xyz,1.);if(A.k.z>.5){let i=(u32(q.w)-1u)*select(3u,4u,A.k.z>1.5);x=vec4f(P[i],P[i+1u],P[i+2u],1.);}let p=vec3f(dot(A.a,x),dot(A.b,x),dot(A.c,x));var v=S[j].v.xyz;
 if(m.z>.5){v=vec3f(0.);}else if(A.k.w>0.){var w=(p-S[j].p.xyz)/A.k.w;w*=min(1.,7./max(length(w),1e-3));v+=(w-v)*(1.-exp(-A.k.w*9.));}S[j]=Pin(vec4f(p,m.x),vec4f(v,m.y*smoothstep(A.w.x-.06,A.w.x+.06,p.y)));}
