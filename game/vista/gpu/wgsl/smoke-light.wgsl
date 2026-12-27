//#use common blaze-list
// What the volume over the field shows to everybody who asks (thru-field.wgsl): how much fire light arrives in a cell from all fires of the ring, the smoke, and how much of the moon the smoke lets through to there
struct B{n:vec4f,lo:vec4f,sz:vec4f,k:vec4f}
@bind var<uniform> A:B;
@bind var tS:texture_3d<f32>;
@bind var oW:texture_storage_3d<rgba16float,write>;
fn at(p:vec3f)->vec4f{return textureSampleLevel(tS,sCla,(p-A.lo.xyz)/A.sz.xyz,0.);}
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) id:vec3u){if(any(vec3f(id)>=A.n.xyz)){return;}let u=(vec3f(id)+.5)/A.n.xyz;let p=A.lo.xyz+u*A.sz.xyz;let s=at(p);var e=0.;let N=i32(bz[0].x);
 for(var j=0;j<(N+3)/4;j++){let q=BZ+(N+j)*2;let G=bz[q].xyz-p;let g2=dot(G,G);if(bz[q+1].w>.5&&g2>12.){e+=bz[q+1].x/(g2+.55)*exp(-g2*.0035);continue;}for(var i=j*4;i<min(j*4+4,N);i++){let D=bz[BZ+i*2].xyz-p;let d2=dot(D,D);e+=bz[BZ+i*2+1].x/(d2+.55)*exp(-d2*.0035);}}
 /* smoke shades smoke */let up=at(p-vec3f(0.,1.2,0.)).y;e*=exp(-up*.55);
 var t=0.;for(var k=1;k<=7;k++){let q=p+F.uMoonDir*(f32(k)*1.15-.4);t+=at(q).y*step(q.y,A.lo.y+A.sz.y);}
 textureStore(oW,vec3i(id),vec4f(e,s.y,s.z,exp(-t*.50)));}
