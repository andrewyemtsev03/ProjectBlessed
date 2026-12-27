// The cloth of the court follows the points that court-cloth.js has worked out: every corner hangs on four of them, each of which has turned and moved. On top of that the small ripples, that run down the free edges with the gust
struct Now{t:f32,wx:f32,wz:f32,first:f32,base:f32,more:f32,p:vec2f}
struct Pt{r0:vec4f,r1:vec4f,r2:vec4f,k:vec4f}
@bind var<uniform> A:Now;
@bind var<storage,read> rest:array<u32>;// 16 numbers a corner: place, normal, four points, how much each, how free it is, phase
@bind var<storage,read> pt:array<Pt>;
@bind var<storage,read_write> oP:array<f32>;
@bind var<storage,read_write> oN:array<f32>;
@bind var<storage,read_write> oW:array<f32>;
fn f(i:u32)->f32{return bitcast<f32>(rest[i]);}
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u){let i=id.x;let o=i*16u;if(o>=arrayLength(&rest)){return;}let q=i*3u;let x=vec4f(f(o),f(o+1u),f(o+2u),1.);let n0=vec3f(f(o+3u),f(o+4u),f(o+5u));let free=f(o+14u);let ph=f(o+15u);
 var r0=vec4f(0.);var r1=vec4f(0.);var r2=vec4f(0.);var g=0.;for(var k=0u;k<4u;k++){let w=f(o+10u+k);let P=pt[rest[o+6u+k]];r0+=P.r0*w;r1+=P.r1*w;r2+=P.r2*w;g+=P.k.x*w;}
 let hold=smoothstep(.015,.13,free);var p=mix(x.xyz,vec3f(dot(r0,x),dot(r1,x),dot(r2,x)),hold);var n=normalize(mix(n0,vec3f(dot(r0.xyz,n0),dot(r1.xyz,n0),dot(r2.xyz,n0)),hold));
 // ripples: three small waves, along the wind and down
 let v=A.base*.5+A.more*g;let am=free*free*(.0035+.0024*v)*hold;let d=vec3f(A.wx,-.55,A.wz);let s=dot(x.xyz,d);let c=dot(x.xyz,vec3f(-A.wz,.35,A.wx));let a1=s*8.3-A.t*(3.1+1.35*v)+ph*9.;let a2=s*15.1-A.t*(5.3+2.2*v)+c*5.+ph*23.;let a3=c*11.7-A.t*(4.1+1.1*v)+ph*15.;
 p+=n*am*(sin(a1)+.42*sin(a2)+.4*sin(a3));let gr=am*(d*8.3*cos(a1)+.42*(d*15.1+vec3f(-A.wz,.35,A.wx)*5.)*cos(a2)+.4*vec3f(-A.wz,.35,A.wx)*11.7*cos(a3));n=normalize(n-(gr-n*dot(gr,n)));
 let was=select(vec3f(oP[q],oP[q+1u],oP[q+2u]),p,A.first>.5);oW[q]=was.x;oW[q+1u]=was.y;oW[q+2u]=was.z;oP[q]=p.x;oP[q+1u]=p.y;oP[q+2u]=p.z;oN[q]=n.x;oN[q+1u]=n.y;oN[q+2u]=n.z;}
