//#use common
// The light that runs out over the ground from under whoever fate has taken (js/fate-fx.js: sever): one pale front, broken up by the ground itself, and gone before it is a ring that lies there. Laid on what is really seen, before the fog
struct E{a:vec4f,b:vec4f,c:vec4f}
@bind var<storage,read> S:array<E>;
@bind var<uniform> A:vec4f;
@bind var<uniform> CH:array<vec4f,10>;
@bind var tD:texture_depth_2d;
const FAR=1.5;const LAST=.36;
struct O{@builtin(position) p:vec4f,@location(0) @interpolate(flat) i:u32}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let s=S[i];let t=A.x-s.a.w-s.b.y;if(s.b.x<=0.||s.b.w<.9||t<0.||t>LAST){return O(vec4f(2.,2.,2.,1.),i);}let f=v/6u;let c=v%6u;let q=vec2f(select(-1.,1.,c==1u||c==2u||c==4u),select(-1.,1.,c==2u||c==4u||c==5u));let g=select(-1.,1.,f<3u);let a=f%3u;var e=vec3f(0.);e[a]=g;e[(a+1u)%3u]=q.x*g;e[(a+2u)%3u]=q.y;return O(F.uVP*vec4f(s.a.xyz+e*vec3f(FAR,.5,FAR),1.),i);}
@fragment fn fs(o:O)->@location(0) vec4f{let s=S[o.i];let d=textureLoad(tD,vec2i(o.p.xy),0);if(d>=1.){discard;}let P=worldAt(o.p.xy/F.uRes,d);let e=P-s.a.xyz;if(abs(e.y)>.40){discard;}let r=length(e.xz);if(r>FAR){discard;}let u=(A.x-s.a.w-s.b.y)/LAST;let R=FAR*(1.-pow(1.-u,2.4))*.95;
 let n=noise(P.xz*.42+s.b.z).r*.6+noise(P.xz*1.9+s.b.z*1.7).g*.4;let y=r-R+(n-.5)*.30;let front=exp(-y*y*select(16.,150.,y>0.))*smoothstep(.34,.62,n+.10);let pool=exp(-r*r*2.6)*pow(1.-u,3.);let h=sin(6.2832*(r*.7+n));let c=mix(vec3f(1.),select(CH[9].rgb,CH[8].rgb,h>0.),abs(h));
 return vec4f(CH[1].rgb*c*(front*.30*pow(1.-u,1.5)+pool*.16)*mix(1.,1.5,s.c.w),0.);}
