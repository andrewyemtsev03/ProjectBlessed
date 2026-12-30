//#use sprite
// The sparks of the Cinder Maw (js/maw-fx.js: tear, bit): chaos, not coal. Pale where they leave the iron, magenta, violet, and then they do not go red but black: a crumb of dark that is still seen on sunlit stone. Each knows where and when it began; where it is now is worked out here: the drag of the air, its weight, one small hop, and it lies
struct T{p:vec4f,v:vec4f,k:vec4f}// where, when it begins | which way, how long it lives | how thick, how hot, the ground under it, how long the eye holds it
@bind var<storage,read> S:array<T>;
@bind var<uniform> A:vec4f;// now, whose drag, 1 = by day
@bind var<uniform> CH:array<vec4f,8>;// the colours of chaos: maw-fx.js, CHAOS
struct O{@builtin(position) p:vec4f,@location(0) u:vec2f,@location(1) @interpolate(flat) c:vec4f,@location(2) @interpolate(flat) z:f32}
fn way(s:T,t:f32)->vec3f{if(dot(s.v.xyz,s.v.xyz)<1e-6){return s.p.xyz;}let d=A.y;let f=(1.-exp(-d*t))/d;var p=s.p.xyz+s.v.xyz*f;p.y-=9.8*(t-f)/d;let u=s.k.z-p.y;if(u>0.){p.y=s.k.z+u*.34*exp(-u*2.6);}return p;}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let s=S[i];let t=A.x-s.p.w;let no=O(OFF,vec2f(0.),vec4f(0.),0.);if(t<0.||t>s.v.w){return no;}let u=t/s.v.w;let q=corner(v);let st=streak(way(s,t),way(s,max(t-s.k.w,0.)),s.k.x*(1.-.45*u),q);if(st.thin<=0.){return no;}
 let h=(1.-u)*s.k.y;let c=mix(mix(CH[2].rgb,CH[1].rgb,smoothstep(.16,.50,h)),CH[0].rgb,smoothstep(.55,1.05,h));return O(st.p,q,vec4f(c*(h*h*1.15+.035)*st.thin*2.6,st.thin*smoothstep(1.,.75,u)*mix(.35,.85,A.z)),st.p.w);}
@fragment fn fs(o:O)->@location(0) vec4f{if(behind(o.p)<o.z-.05){discard;}let k=sat(1.-o.u.x*o.u.x)*smoothstep(1.,.80,abs(o.u.y));return vec4f(o.c.rgb,o.c.a)*k;}
