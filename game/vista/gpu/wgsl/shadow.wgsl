// Draws the shadow maps. One lamp, one face at a time: a square map for each of the six directions, or the moon and the view from above, which look along straight lines.
struct Eye{m:mat4x4f,l:vec4f,k:vec4f}// m: for the straight ones | l: lamp, face | k: near, far, 1 = a lamp
struct Obj{m:mat4x4f,k:vec4u}// k: numbers per point, 1 = many copies
@group(0)@binding(0) var<uniform> E:Eye;
@bind var<uniform> O:Obj;
@bind var<storage,read> pos:array<f32>;
@bind var<storage,read> many:array<mat4x4f>;
@bindU var tRib:texture_2d<f32>;
struct Out{@builtin(position) p:vec4f,@location(0) y:f32}
fn look(w:vec3f)->Out{if(E.k.z<.5){return Out(E.m*vec4f(w,1.),w.y);}let d=w-E.l.xyz;let f=u32(E.l.w);var u:vec2f;var m:f32;if(f<2u){u=d.zy;m=d.x;}else if(f<4u){u=d.xz;m=d.y;}else{u=d.xy;m=d.z;}if((f&1u)==1u){m=-m;}let n=E.k.x;let r=E.k.y;return Out(vec4f(u.x,-u.y,m*r/(r-n)-r*n/(r-n),m),w.y);}
@vertex fn vs(@location(0) p:vec3f)->Out{return look(p);}
@vertex fn vm(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->Out{let s=v*O.k.x;var w=vec4f(pos[s],pos[s+1],pos[s+2],1.);if(O.k.y==1u){w=many[i]*w;}return look((O.m*w).xyz);}
// the light copy of the place, straight from the triangles the rays run through (rays.wgsl): a corner and two edges
@vertex fn vt(@builtin(vertex_index) v:u32)->Out{let s=v/3u*12u;let k=v%3u;var p=vec3f(pos[s],pos[s+1u],pos[s+2u]);if(k>0u){let e=s+k*4u;p+=vec3f(pos[e],pos[e+1u],pos[e+2u]);}return look(p);}
// strips of cloth: seven numbers a point (place, which strip, its twist, phase), bent along the simulated points
@vertex fn vr(@builtin(vertex_index) v:u32)->Out{let s=v*6u;let p=vec3f(pos[s],pos[s+1],pos[s+2]);let r=vec3f(pos[s+3],pos[s+4],pos[s+5]);let row=i32(r.x+.5)*2;let q=clamp(p.y,0.,1.)*8.;let j=min(i32(q),7);let f=q-f32(j);
 let a=textureLoad(tRib,vec2i(max(j-1,0),row),0);let b=textureLoad(tRib,vec2i(j,row),0);let c=textureLoad(tRib,vec2i(j+1,row),0);let d=textureLoad(tRib,vec2i(min(j+2,8),row),0);let o=b.xyz+.5*f*(c.xyz-a.xyz+f*(2.*a.xyz-5.*b.xyz+4.*c.xyz-d.xyz+f*(3.*(b.xyz-c.xyz)+d.xyz-a.xyz)));
 let t=normalize(c.xyz-a.xyz+f*(d.xyz-b.xyz-c.xyz+a.xyz));let an=b.w+sin(p.y*3.2+r.z)*r.y;var e=vec3f(cos(an),0.,sin(an));e=normalize(e-t*dot(e,t));return look(o+e*p.x);}
@fragment fn high(o:Out)->@location(0) vec4f{return vec4f(o.y);}
