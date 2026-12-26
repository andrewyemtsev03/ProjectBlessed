// Footprints. A map from above over the whole place: red = how deep the snow is pressed, green = the rim it pushed up. Falling snow fills it again.
struct R{r:vec4f}
@bind var<uniform> A:R;
@bind var<storage,read> S:array<vec4f>;// x,z,angle,size | depth, kind: -1 left boot, 0 right boot, 1 a round hollow, seed
struct O{@builtin(position) p:vec4f,@location(0) u:vec2f,@location(1) @interpolate(flat) k:vec3f}
fn sat(x:f32)->f32{return clamp(x,0.,1.);}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let u=vec2f(select(-1.,1.,v==1u||v==2u||v==4u),select(-1.,1.,v==2u||v==4u||v==5u))*1.6;let a=S[i*2u];let b=S[i*2u+1u];let c=cos(a.z);let s=sin(a.z);let q=u*a.w;let p=(a.xy+vec2f(c*q.x+s*q.y,-s*q.x+c*q.y)-A.r.xy)/A.r.zw;return O(vec4f(p.x*2.-1.,1.-p.y*2.,0.,1.),u,b.xyz);}
fn h(p:vec2f)->f32{var q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
fn n(p:vec2f)->f32{let i=floor(p);var f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2f(1.,0.)),f.x),mix(h(i+vec2f(0.,1.)),h(i+vec2f(1.,1.)),f.x),f.y);}
fn cap(p:vec2f,a:vec2f,b:vec2f,ra:f32,rb:f32)->f32{let d=b-a;let t=sat(dot(p-a,d)/dot(d,d));return length(p-a-d*t)-mix(ra,rb,t);}
@fragment fn fs(o:O)->@location(0) vec4f{var p=o.u;let w=n(p*3.1+o.k.z*19.)-.5;let w2=n(p*7.3+o.k.z*31.)-.5;if(o.k.y>.5){let d=length(o.u)-.9+w*.35;return vec4f(smoothstep(.3,-.75,d)*o.k.x,0.,0.,0.);}
 p.x*=select(1.,-1.,o.k.y<-.5);let d=min(min(cap(p,vec2f(-.02,-.70),vec2f(.05,-.18),.265,.215),cap(p,vec2f(.05,-.18),vec2f(0.,.36),.215,.345)),cap(p,vec2f(0.,.36),vec2f(-.06,.68),.345,.255))+w*.07+w2*.035;let fl=mix(.80,1.,smoothstep(-.05,-.5,p.y))*mix(.86,1.,smoothstep(-.1,.35,p.y))+w2*.10;let e=smoothstep(.05,-.10,d)*fl;let drag=smoothstep(.16,.02,abs(p.x+.05+w*.2))*smoothstep(1.55,.9,p.y)*step(.6,p.y)*.30;
 let a=.45+.9*n(vec2f(atan2(p.x,p.y)*1.6+3.,o.k.z*41.));let rim=smoothstep(-.02,.10,d)*smoothstep(.10+.42*a,.08,d);return vec4f(max(e,drag)*o.k.x,rim*o.k.x*.75*a,0.,0.);}
@vertex fn vAll(@builtin(vertex_index) v:u32)->@builtin(position) vec4f{return vec4f(f32(v&1u)*4.-1.,f32(v>>1u)*4.-1.,0.,1.);}
@fragment fn fAll()->@location(0) vec4f{return vec4f(1./255.);}
