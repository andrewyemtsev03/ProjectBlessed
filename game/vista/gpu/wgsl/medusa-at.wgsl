//#use lamps
// The Frog Medusa on the ground: the numbers of js/medusa-tells.js (numbers()), and the shapes both passes and the map of the crust are cut from
struct Medusa{a:vec4f,/* between her eyes, her own seconds */g:vec4f,/* x,z, which way, half the angle */h:vec4f,/* near, range, how far wound up, how hard she looks */s:vec4f,/* the sweep from, to; how much of it is left; 1 = she still says so */
 l:vec4f,/* the landing: x,z, radius, 0..1 until she is there */k:vec4f,/* how much of that is left, 1 = in the air, how far he is stone, - */m:vec4f,/* the map: x,z, 1/width, 1 = wipe it */w:vec4f,/* he: x,z, -, seconds since the last map */
 d:vec4f,/* a landing that was: x,z, radius, seconds ago */ea:vec4f,eb:vec4f,/* her eyes */e:vec4f,/* the landing before that */c:array<vec4f,8>/* metres to the first ruin, ray by ray */}
@bind var<uniform> M:Medusa;
fn hugs(x:f32,w:f32)->f32{return exp(-x*x/(w*w));}
fn wrap(a:f32)->f32{return atan2(sin(a),cos(a));}
fn ray(i:i32)->f32{let j=clamp(i,0,31);return M.c[j>>2][j&3];}
// inside her gaze, in metres from its nearest border: more than 0 is where it hurts. far: metres it reaches in that direction
struct Wedge{side:f32,deep:f32,l:f32,a:f32,far:f32}
fn wedge(x:vec2f)->Wedge{let e=x-M.g.xy;let l=length(e);let a=wrap(atan2(e.x,e.y)-M.g.z);let u=clamp((a/M.g.w*.5+.5)*31.,0.,31.);let i=i32(floor(u));let far=mix(ray(i),ray(i+1),fract(u));let side=(M.g.w-abs(a))*max(l,.05);return Wedge(side,min(side,min(l-M.h.x,far-l)),l,a,far);}
// how high he may stand here, from the walk meshes; -999 where nobody can
@bindU var tGo:texture_2d<f32>;
@bind var<uniform> R:array<vec4f,2>;
fn floorAt(x:vec2f)->f32{let u=(x-R[0].xy)*R[0].zw;if(any(u<vec2f(0.))||any(u>=vec2f(1.))){return -999.;}return textureLoad(tGo,vec2i(u*vec2f(textureDimensions(tGo))),0).r;}
// is that the ground, and neither hero, frog nor ruin? 0..1
fn onFloor(P:vec3f)->f32{let y=floorAt(P.xz);if(y<-900.){return 0.;}let h=P.y-y;let him=length(P.xz-F.uSubj.xz);let flat0=smoothstep(.16,.10,abs(h))*select(1.,smoothstep(.045,.02,h),him<.62);/* a drift or a low block that lies on the floor takes it too: what stands still is in the roof map, she and he are not */let top=roof(P);return max(flat0,smoothstep(.14,.08,abs(P.y-top))*step(h,1.3)*smoothstep(.50,.62,him));}
@vertex fn vs(@builtin(vertex_index) v:u32)->@builtin(position) vec4f{return vec4f(f32((v<<1u)&2u)*2.-1.,f32(v&2u)*2.-1.,0.,1.);}
