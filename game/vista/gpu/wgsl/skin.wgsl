// The hero's meshes bent by his bones and by the edges of his cloth: the shader SKIN of js/hero.js, word for word in WGSL.
struct Skin{bone:array<mat4x4f,128>,root:mat4x4f,edge:array<vec4f,3>,mid:array<vec4f,3>}// mid: x,z | in mid[0].z how far the air has gone, in mid[1].z the gust
@bind var<uniform> S:Skin;
@bind var<storage,read> rest:array<u32>;
@bind var<storage,read_write> oP:array<vec4f>;
@bind var<storage,read_write> oN:array<vec4f>;
@bind var<storage,read_write> oW:array<vec4f>;
fn f(i:u32)->f32{return bitcast<f32>(rest[i]);}
fn v3(i:u32)->vec3f{return vec3f(f(i),f(i+1),f(i+2));}
fn blend(j:u32,o:u32)->mat4x4f{return S.bone[j&255u]*f(o)+S.bone[(j>>8u)&255u]*f(o+1)+S.bone[(j>>16u)&255u]*f(o+2)+S.bone[j>>24u]*f(o+3);}
fn m3(m:mat4x4f)->mat3x3f{return mat3x3f(m[0].xyz,m[1].xyz,m[2].xyz);}
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u){
 let i=id.x;if(i>=arrayLength(&rest)/18u){return;}let o=i*18u;let P=v3(o);let N=v3(o+3);let hang=vec2f(f(o+6),f(o+7));
 let m=blend(rest[o+8],o+9);var w=(m*vec4f(P,1.)).xyz;var n=normalize(m3(m)*N);
 let k=i32(hang.x+.001);let s=clamp(hang.x-f32(k),0.,1.);
 if(k==4){let c=blend(rest[o+13],o+14);w=mix(w,(c*vec4f(P,1.)).xyz,s);n=normalize(mix(n,normalize(m3(c)*N),s));}
 else if(k>0&&s>.001){let e=S.edge[k-1];let l=length(e.xyz);let a=S.mid[0].z;let h=hang.y*3.;let d=e.xyz/max(l,1e-4);let q=vec3f(-d.z,0.,d.x);let u=dot(w,d);let v=dot(w,q);
  let g1=sin(u*17.-a*6.2+v*5.+h)*.6+sin(u*31.-a*11.3-v*11.+w.y*9.)*.4;let g2=sin(u*13.-a*5.1+w.y*14.+h);let c=w.xz-S.mid[k-1].xy;let r=vec3f(c.x,0.,c.y)/max(length(c),.06);
  var t=e.xyz*(1.+.35*g1)+(r*g1+q*g2*.6+vec3f(0.,g2*.5,0.))*e.w;let ii=dot(t,r);if(ii<0.){t-=r*ii*.85;}w+=t*s;n=normalize(n+(d*g1+q*g2)*s*min(1.,e.w*14.)*.45);}
 oW[i]=vec4f(w,1.);oP[i]=S.root*vec4f(w,1.);oN[i]=vec4f(m3(S.root)*n,0.);}
