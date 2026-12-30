//#use frost
// Where the shards come from: found on the bodies as they are seen, once the ice holds them, and from there anywhere through the thickness of it. Each empty place throws a few pixels and takes the first that is his
struct S{p:vec4f,n:vec4f}// place, counted from where he stands; 1: found | which way is out of the ice there, how long it is
@bindU var tM:texture_2d<f32>;
@bind var<storage,read_write> B:array<S>;
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u){let i=i32(id.x/EACH);let j=id.x%EACH;if(i>15){return;}let f=A.f[i];if(f.d.w<.5||f.t.z>=0.||B[id.x].p.w>0.){return;}
 for(var k=0;k<14;k++){let h=h4(f32(id.x)*1.37+f32(k)*71.3+F.uFrame*13.7);let p=mix(f.s.xy,f.s.zw,h.xy);let t=textureLoad(tM,vec2i(p),0);if(t.x<.5||A.f[i32(t.x+.5)-1].d.z!=f.d.z){continue;}
  let q=spotAt(p,t.y)-f.at.xyz;if(length(q.xz)>f.at.w+1.6||q.y<-.1){continue;}let V=normalize(F.uCam-f.at.xyz);let h2=h4(f32(id.x)*2.71+9.);let n=normalize(vec3f(q.x,(q.y-f.t.x*.5)*.5,q.z)+(h2.xyz-.5)*.5*max(f.at.w,.3));
  let big=pow(h2.w,3.2);let s=select((.022+.105*big)*mix(1.,f.m.w,.6),.006+.010*h2.w,j>=DUST);
  B[id.x]=S(vec4f(q+V*(h.z*.9-.6)*f.h.w*1.6+(h2.yzx-.5)*.05,1.),vec4f(n,s));return;}}
