//#use common
// The Still Heart (frost_bind): who is frozen, how far the ice on him has grown, and the breath that ran over the ground. Written every frame by frost-bind.js
struct Foe{at:vec4f,t:vec4f,d:vec4f,s:vec4f,m:vec4f,b:vec4f,h:vec4f}// where he stands x, base y, z, radius | height, seconds since the breath reached him, seconds since the ice let go (-1: it holds), how near it is to letting go, 2: he died in it and it bursts | which way the breath came from x,z, body he shares with others, busy (2: and he is many metres long) | where he is on the screen, in pixels of the finished picture | how far he has moved since he froze, size of what grows on him | the blow that broke the ice: which way x,z, how hard (a dagger .6, the longsword 1, a hammer 1.6 and more), how many seconds he stands cracked before he flies apart (0: he has not died in it) | where it met him, how thick his ice is in metres
struct Frost{w:vec4f,v:vec4f,k:vec4f,c:array<vec4f,8>,o:vec4f,f:array<Foe,16>,e:vec4f,l:vec4f}// the breath: from x,y,z, which way | its age, how far it reaches, half its angle, 1: there is one | time, step, width of the map, 1: under the sun | how far each of 32 rays gets | the piece of the picture that has ice in it: from x,y to x,y | the piece of the screen, 0 to 1, in which cold air can hang | where a place has a sea, its picture of the ground: corner, 1 / size (nought: no sea)
@bind var<uniform> A:Frost;
const EACH=720u;// shards kept for each (frost-bind.js), of them
const DUST=440u;// from here on ice dust
const HANG=48u;// icicles for each (frost-bind.js)
const PUFFS=32u;// puffs of powder for each who bursts (frost-bind.js)
fn hex(c:vec3f)->f32{let q=floor(sat3(c)*63.+.5);return 1.+q.x+q.y*64.+q.z*4096.;}// a colour in the number that says a piece was found
fn unhex(p:f32)->vec3f{let k=u32(p-1.+.5);return vec3f(f32(k&63u),f32((k>>6u)&63u),f32((k>>12u)&63u))/63.;}
fn sat3(c:vec3f)->vec3f{return clamp(c,vec3f(0.),vec3f(1.));}
// frost is white, and what makes it look cold is the lamp it stands in: orange light turns white frost to the colour of bone. So its own colour is as much bluer as the place is lit by fire. In a white sun (F.uMoonCol: sun or moon, whichever is up) it is nearly white, in a red one not. b: for the firelight
fn pale(b:vec3f)->vec3f{let sun=smoothstep(1.2,4.,F.uMoonCol.r)*smoothstep(.75,1.0,F.uMoonCol.r/max(F.uMoonCol.b,1e-3))*smoothstep(5.,2.5,F.uMoonCol.r/max(F.uMoonCol.b,1e-3));return mix(b,mix(b,vec3f(b.b),.72)*vec3f(.86,.95,1.),sun);}
// 1 in a dusk that is neither night nor sun: the burning field. A white as strong as snow by moonlight is brighter there than the fire
fn dusk()->f32{return select(1.,0.,A.k.w>.5)*smoothstep(.9,1.8,F.uMoonCol.r);}
fn h31(p:vec3f)->f32{var q=fract(p*vec3f(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.x+q.y)*q.z);}
fn h33(p:vec3f)->vec3f{var q=fract(p*vec3f(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yxx)*q.zyx);}
fn h4(n:f32)->vec4f{var q=fract(vec4f(n)*vec4f(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}
// it takes him from the side the breath comes from, and climbs
fn delay(i:i32,P:vec3f)->f32{let f=A.f[i];let q=P-f.at.xyz;let c=dot(normalize(q.xz+vec2f(1e-4)),f.d.xy);return (1.-c)*.035+sat(q.y/max(f.t.x,.3))*.06+min(length(q.xz)*.02,.15);}
// the same for the frost on his skin, slow enough to be seen: from the near side to the far one in a third of a second, up him as it goes
fn delay2(f:Foe,P:vec3f)->f32{let q=P-f.at.xyz;let x=sat(.5-dot(q.xz,f.d.xy)/max(f.at.w*2.,.5));return x*.20+sat(q.y/max(f.t.x,.3))*.13+.02;}
// a point of the finished picture, so many metres off along the axis of the view: in the world. The finished picture does not tremble (uVPn)
// how far off the middle of one of them is. The skin of ice is kept against this: twenty metres off, the numbers of its picture would be steps of 15 mm
fn midZ(i:i32)->f32{let f=A.f[i];return dot(vec4f(F.uVPn[0].w,F.uVPn[1].w,F.uVPn[2].w,F.uVPn[3].w),vec4f(f.at.xyz+vec3f(0.,f.t.x*.5,0.),1.));}
fn spotAt(p:vec2f,w:f32)->vec3f{let c=F.uVPn;/* two rows of it: x and y of the screen, times w */let n=vec2f(p.x/F.uOut.x*2.-1.,1.-p.y/F.uOut.y*2.);let a=F.uIVPn*vec4f(n,.5,1.);let r=a.xyz/a.w-F.uCam;return F.uCam+r*(w/dot(vec4f(c[0].w,c[1].w,c[2].w,0.).xyz,r));}
