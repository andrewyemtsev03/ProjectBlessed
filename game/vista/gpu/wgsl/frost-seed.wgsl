//#use frost
// Where the shards come from: found on the bodies as they are seen, once the ice holds them, and from there anywhere through the thickness of it. Each empty place throws a few pixels and takes the first that is his. What colour he has there goes with it, looked up again now and then while the frost still grows on him
struct S{p:vec4f,n:vec4f}// place, counted from where he stands; from 1 on: found, and his colour there (hex) | which way is out of the ice there, how long it is
@bindU var tM:texture_2d<f32>;
@bindU var c0:texture_2d<f32>;// his surface with the frost on it (g0)
@bind var<storage,read_write> B:array<S>;
fn tint(p:vec2f)->f32{return hex(textureLoad(c0,vec2i(p/F.uOut*vec2f(textureDimensions(c0))),0).rgb);}
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u){let i=i32(id.x/EACH);let j=id.x%EACH;if(i>15){return;}let f=A.f[i];if(f.d.w<.5||f.t.z>=0.){return;}
 if(B[id.x].p.w>0.){if(j<DUST&&f.t.y<4.&&(id.x+u32(F.uFrame))%16u==0u){let c=F.uVPn*vec4f(f.at.xyz+B[id.x].p.xyz,1.);let p=vec2f(c.x/c.w*.5+.5,.5-c.y/c.w*.5)*F.uOut;if(c.w>0.&&all(p>=vec2f(0.))&&all(p<F.uOut)){let t=textureLoad(tM,vec2i(p),0);if(i32(t.x+.5)-1==i){B[id.x].p.w=tint(p);}}}return;}
 for(var k=0;k<14;k++){let h=h4(f32(id.x)*1.37+f32(k)*71.3+F.uFrame*13.7);let p=mix(f.s.xy,f.s.zw,h.xy);let t=textureLoad(tM,vec2i(p),0);if(t.x<.5||A.f[i32(t.x+.5)-1].d.z!=f.d.z){continue;}
  let q=spotAt(p,t.y)-f.at.xyz;if(length(q.xz)>f.at.w+1.6||q.y<-.1){continue;}let V=normalize(F.uCam-f.at.xyz);let h2=h4(f32(id.x)*2.71+9.);let n=normalize(vec3f(q.x,(q.y-f.t.x*.5)*.5,q.z)+(h2.xyz-.5)*.5*max(f.at.w,.3));
  /* a few are lumps as thick as his arm, most are small */let big=pow(h2.w,3.2);let s=select((.031+.122*big+select(0.,.055+.05*h2.x,j<26u))*mix(1.,f.m.w,.6),.006+.010*h2.w,j>=DUST);
  B[id.x]=S(vec4f(q+V*(h.z*.9-.6)*f.h.w*1.6+(h2.yzx-.5)*.05,tint(p)),vec4f(n,s));return;}}
