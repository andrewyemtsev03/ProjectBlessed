//#use sprite
// Sparks torn off steel by steel: hard, thin, white where they leave it and red when they die, gone in half a second. Each knows where and when it began; where it is now is worked out here: the drag of the air, its weight, and one bounce off the ground
struct T{p:vec4f,v:vec4f,k:vec4f}// where, when it begins | which way, how long it lives | how thick, how hot, the ground under it, how long the eye holds it
@bind var<storage,read> S:array<T>;
@bind var<uniform> A:vec4f;// now, whose drag
struct O{@builtin(position) p:vec4f,@location(0) u:vec2f,@location(1) @interpolate(flat) c:vec4f}
fn way(s:T,t:f32)->vec3f{let d=A.y;let f=(1.-exp(-d*t))/d;var p=s.p.xyz+s.v.xyz*f;p.y-=9.8*(t-f)/d;if(p.y<s.k.z){p.y=s.k.z+(s.k.z-p.y)*.34;}return p;}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let s=S[i];let t=A.x-s.p.w;let no=O(OFF,vec2f(0.),vec4f(0.));if(t<0.||t>s.v.w){return no;}let u=t/s.v.w;let q=corner(v);let st=streak(way(s,t),way(s,max(t-s.k.w,0.)),s.k.x*(1.-.55*u),q);if(st.thin<=0.){return no;}let h=(1.-u)*s.k.y;let c=mix(mix(vec3f(1.,.07,.004),vec3f(1.,.36,.06),smoothstep(.05,.45,h)),vec3f(1.,.80,.46),smoothstep(.45,1.1,h));return O(st.p,q,vec4f(c*(h*h*1.2+.05)*st.thin*34.,st.p.w-.75*sat(1.-t/.13)/* in the first instant they glare past what leans over the blow */));}
@fragment fn fs(o:O)->@location(0) vec4f{if(behind(o.p)<o.c.w-.05){discard;}/* the head is hot, the tail is what the eye still holds */return vec4f(o.c.rgb*sat(1.-o.u.x*o.u.x)*mix(.16,1.,smoothstep(-1.,.85,o.u.y))*smoothstep(1.,.82,o.u.y),0.);}
