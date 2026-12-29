//#use sprite
// What the hook tears loose: slivers of iron, white where they leave it, blood red as they die. Thrown once by the script; where each is now follows from here: air, weight, one bounce off the ground
struct T{p:vec4f,v:vec4f,k:vec4f}// where, when | how fast, how long it lives | how thick, how hot, the ground under it, how long the eye holds it
@bind var<storage,read> S:array<T>;
@bind var<uniform> A:vec4f;// now, the drag of the air
// under a high sun the ground is so bright that light laid over it is lost: there everything covers more and burns deeper. 0 by night, 1 in the desert
fn day()->f32{return sat((F.uMoonCol.r-3.5)/8.);}
struct O{@builtin(position) p:vec4f,@location(0) u:vec2f,@location(1) @interpolate(flat) c:vec4f,@location(2) @interpolate(flat) h:f32}
fn way(s:T,t:f32)->vec3f{let d=A.y;let f=(1.-exp(-d*t))/d;var p=s.p.xyz+s.v.xyz*f;p.y-=9.8*(t-f)/d;if(p.y<s.k.z){p.y=s.k.z+(s.k.z-p.y)*.30;}return p;}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let s=S[i];let t=A.x-s.p.w;let no=O(OFF,vec2f(0.),vec4f(0.),0.);if(s.v.w<=0.||t<0.||t>s.v.w){return no;}let u=t/s.v.w;let q=corner(v);let st=streak(way(s,t),way(s,max(t-s.k.w,0.)),s.k.x*(1.-.6*u)*(1.+.7*day()),q);if(st.thin<=0.){return no;}let h=(1.-u)*s.k.y;let c=mix(mix(vec3f(1.,.012,.004),vec3f(1.,.20,.035),smoothstep(.10,.55,h*(1.-.35*day()))),vec3f(1.,.78,.50),smoothstep(.6,1.15,h*(1.-.35*day())));return O(st.p,q,vec4f(c*(h*h*1.1+.10)*30.,st.p.w),sat(st.thin*(.35+h)));}
@fragment fn fs(o:O)->@location(0) vec4f{if(behind(o.p)<o.c.w-.06){discard;}let g=sat(1.-o.u.x*o.u.x)*mix(.14,1.,smoothstep(-1.,.85,o.u.y))*smoothstep(1.,.80,o.u.y)*o.h;/* it covers a little too: else it is lost on snow */return vec4f(o.c.rgb*g,g*mix(.55,1.,day()));}
