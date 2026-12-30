//#use lamps
// The Last Door on the floor of the works: the numbers of gpu/foes/door-fx.js, and what its passes share. Everything lies on one level floor (M.m.w)
struct DoorNow{a:vec4f,/* his seconds, seconds since the last map, 1 = wipe it, how many ops */m:vec4f,/* the map: x,z of its corner, 1/width, the height of the floor */n:vec4f,/* how many shapes are warned of, 0..2 how much of him has burned, 1 = something of the map still shows */
 z:array<vec4f,72>,/* 24 shapes on the floor, three each: x,z, face, 1 sector 2 lane 3 spot | a or half, b, r, R | 0..1 until it comes, how much of it shows, 0 fire 1 glass 2 wind, 1 = it will not move any more */
 o:array<vec4f,48>/* 24 ops on the map: x,z, face, kind | what each kind says */}
@bind var<uniform> M:DoorNow;
fn d_val(x:vec2f)->f32{let i=floor(x);let f=x-i;let u=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hash2(i+5.3),hash2(i+vec2f(6.3,5.3)),u.x),mix(hash2(i+vec2f(5.3,6.3)),hash2(i+6.3),u.x),u.y);}
fn d_wrap(a:f32)->f32{return atan2(sin(a),cos(a));}
// metres to the nearest border of shape i, more than 0 inside; y along its way, z across it
fn d_shape(i:i32,x:vec2f)->vec3f{let A=M.z[i*3];let B=M.z[i*3+1];let e=x-A.xy;let s=sin(A.z);let c=cos(A.z);let t=dot(e,vec2f(s,c));let u=dot(e,vec2f(c,-s));let l=length(e);if(A.w>2.5){return vec3f(min(B.w-l,select(9.,l-B.z,B.z>0.)),l,atan2(u,t));}
 if(A.w>1.5){return vec3f(min(min(t-B.z,B.w-t),B.x-abs(u)),t,u);}let an=atan2(u,t);let side=min(an-B.x,B.y-an);return vec3f(min(side*max(l,.15),min(l-B.z,B.w-l)),l,an);}
// crooked plates: how far to the nearest border, and which plate
fn d_plate(x:vec2f)->vec2f{let b=floor(x);let f=x-b;var d1=9.;var g1=vec2f(0.);var n1=vec2f(0.);for(var k=0;k<9;k++){let o=vec2f(f32(k%3),f32(k/3))-1.;let r=o+hash22(b+o+57.)-f;let d=dot(r,r);if(d<d1){d1=d;g1=r;n1=b+o;}}
 var e=9.;for(var k=0;k<9;k++){let o=vec2f(f32(k%3),f32(k/3))-1.;let r=o+hash22(b+o+57.)-f;let s=r-g1;if(dot(s,s)>1e-4){e=min(e,dot(.5*(g1+r),normalize(s)));}}return vec2f(e,hash2(n1+13.));}
// what glows, by its heat 0..1: dark red, orange, gold, nearly white
fn d_heat(k:f32)->vec3f{let h=sat(k);return vec3f(1.,.13,.012)*smoothstep(0.,.30,h)*.55+vec3f(1.,.34,.055)*smoothstep(.18,.62,h)*1.2+vec3f(1.,.62,.24)*smoothstep(.55,1.,h)*2.2;}
