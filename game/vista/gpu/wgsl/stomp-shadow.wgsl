// The shadow maps while the ground is broken (relic-stomp.js): as shadow.wgsl, but the flat ground has a hole where the slabs are drawn. The hole is a circle with three waves in it, a hand's breadth inside the real one
struct Eye{m:mat4x4f,l:vec4f,k:vec4f}struct Obj{m:mat4x4f,k:vec4u}
@group(0)@binding(0) var<uniform> E:Eye;
@group(1)@binding(0) var<uniform> O:Obj;@group(1)@binding(1) var<storage,read> pos:array<f32>;
struct Out{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) @interpolate(flat) a:vec4f,@location(2) @interpolate(flat) b:vec4f,@location(3) @interpolate(flat) c:vec2f}
fn look(w:vec3f)->vec4f{if(E.k.z<.5){return E.m*vec4f(w,1.);}let d=w-E.l.xyz;let f=u32(E.l.w);var u:vec2f;var m:f32;if(f<2u){u=d.zy;m=d.x;}else if(f<4u){u=d.xz;m=d.y;}else{u=d.xy;m=d.z;}if((f&1u)==1u){m=-m;}let n=E.k.x;let r=E.k.y;return vec4f(u.x,-u.y,m*r/(r-n)-r*n/(r-n),m);}
// a: x,z,y of his foot, how wide | b,c: the waves, cosine and sine
@vertex fn vt(@builtin(vertex_index) v:u32)->Out{let s=v/3u*12u;let k=v%3u;var p=vec3f(pos[s],pos[s+1u],pos[s+2u]);if(k>0u){let e=s+k*4u;p+=vec3f(pos[e],pos[e+1u],pos[e+2u]);}return Out(look(p),p,O.m[0],O.m[1],O.m[2].xy);}
// the moon's map: what is asked for stands in the numbers only a lamp needs (Eye.l, .k), two waves folded into each
fn two(x:f32)->vec2f{let h=floor(x/4096.);return vec2f(x-h*4096.,h)/4095.-.5;}
@vertex fn vs(@location(0) p:vec3f)->Out{if(E.k.z>.5||E.l.w<=0.){return Out(look(p),p,vec4f(0.),vec4f(0.),vec2f(0.));}return Out(look(p),p,E.l,vec4f(two(E.k.x),two(E.k.y)),two(E.k.w));}
@fragment fn fs(o:Out){if(o.a.w>0.&&o.w.y<o.a.z+.10){let d=o.w.xz-o.a.xy;let r=length(d);if(r<o.a.w+.8){let t=atan2(d.y,d.x);if(r<o.a.w-.10+o.b.x*cos(t)+o.b.y*sin(t)+o.b.z*cos(2.*t)+o.b.w*sin(2.*t)+o.c.x*cos(3.*t)+o.c.y*sin(3.*t)){discard;}}}}
