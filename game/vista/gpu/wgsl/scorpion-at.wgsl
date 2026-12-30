//#use lamps
// The scorpion on the ground: the numbers of js/scorpion-tells.js (numbers()), and what its passes share
struct Scorpion{a:vec4f,/* her seconds, seconds since the last map, 1 = wipe it, how many ops */m:vec4f,/* the map: x,z, 1/width, 1 = sand stands up somewhere */
 z:vec4f,/* the warned floor: x,z, 1 a sector 2 a lane, 0..1 until the blow */y:vec4f,/* its yaw, half, from, to */k:vec4f,/* how much of it is left, 1 = it stays where it is, 1 = only where no sun falls, two more lanes so far to either side */n:vec4f,/* joints of the tail */
 j:array<vec4f,18>,/* x,y,z, how thick; less than 0: nothing joins it to the one before */h:array<vec4f,6>,/* cracks: x,z, radius (less than 0: with poison in it), seconds ago */o:array<vec4f,24>,/* what works on the sand now: x,z,radius,kind | way x,z, length, how much */r:array<vec4f,6>,/* where a paw raked: pivot x,z, yaw it began at, how far it turned | its reach a + b t + c t t, seconds ago */ q:array<vec4f,10>/* what runs through the ground: x,z, yaw, how far it has come | 1 a crack 2 a ring, seconds ago, how far it goes, a number of its own */}
@bind var<uniform> M:Scorpion;
@bindU var tGo:texture_2d<f32>;
@bind var<uniform> R:array<vec4f,2>;
// smooth lumps 0..1, one to a metre: the shared noise shows its squares when it is stretched this far
fn sc_val(x:vec2f)->f32{let i=floor(x);let f=x-i;let u=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hash2(i+5.3),hash2(i+vec2f(6.3,5.3)),u.x),mix(hash2(i+vec2f(5.3,6.3)),hash2(i+6.3),u.x),u.y);}
fn sc_turn(x:vec2f)->vec2f{return vec2f(x.x*.8-x.y*.6,x.x*.6+x.y*.8);}
fn sc_hugs(x:f32,w:f32)->f32{return exp(-x*x/(w*w));}
fn sc_goAt(p:vec2i)->f32{return textureLoad(tGo,clamp(p,vec2i(0),vec2i(textureDimensions(tGo))-1),0).r;}
// how high one stands, smooth; -999 where nobody can
fn sc_floorAt(x:vec2f)->f32{let u=(x-R[0].xy)*R[0].zw;if(any(u<vec2f(0.))||any(u>=vec2f(1.))){return -999.;}let q=u*vec2f(textureDimensions(tGo))-.5;let b=vec2i(floor(q));let f=fract(q);let a=vec4f(sc_goAt(b),sc_goAt(b+vec2i(1,0)),sc_goAt(b+vec2i(0,1)),sc_goAt(b+vec2i(1,1)));if(min(min(a.x,a.y),min(a.z,a.w))<-900.){return max(max(a.x,a.y),max(a.z,a.w));}return mix(mix(a.x,a.y,f.x),mix(a.z,a.w,f.x),f.y);}
// is that the ground, and neither he, she nor a ruin? 0..1
fn sc_onFloor(P:vec3f)->f32{let y=sc_floorAt(P.xz);if(y<-900.){return 0.;}let h=P.y-y;let him=length(P.xz-F.uSubj.xz);let bare=smoothstep(.16,.10,abs(h))*select(1.,smoothstep(.045,.02,h),him<.62);return max(bare,smoothstep(.14,.08,abs(P.y-roof(P)))*step(h,1.3)*smoothstep(.50,.62,him));}
// the warned floor, in metres from its nearest border; more than 0 is where it hurts. yz: along and across
fn sc_zone(x:vec2f)->vec3f{let e=x-M.z.xy;let s=sin(M.y.x);let c=cos(M.y.x);let t=dot(e,vec2f(s,c));let u=dot(e,vec2f(c,-s));if(M.z.z>1.5){if(M.k.w>0.){/* three lanes */var b=vec3f(min(min(t,M.y.w-t),M.y.y-abs(u)),t,u);for(var i=0;i<2;i++){let o=select(-M.k.w,M.k.w,i==1);let T=t*cos(o)+u*sin(o);let U=u*cos(o)-t*sin(o);let d=min(min(T,M.y.w-T),M.y.y-abs(U));if(d>b.x){b=vec3f(d,T,U);}}return b;}return vec3f(min(min(t,M.y.w-t),M.y.y-abs(u)),t,u);}let l=length(e);return vec3f(min((M.y.y-abs(atan2(u,t)))*l,min(l-M.y.z,M.y.w-l)),l,u);}
// crooked plates: how far to the nearest border, and which plate
fn sc_plate(x:vec2f)->vec2f{let b=floor(x);let f=x-b;var d1=9.;var g1=vec2f(0.);var n1=vec2f(0.);for(var k=0;k<9;k++){let o=vec2f(f32(k%3),f32(k/3))-1.;let r=o+hash22(b+o+57.)-f;let d=dot(r,r);if(d<d1){d1=d;g1=r;n1=b+o;}}
 var e=9.;for(var k=0;k<9;k++){let o=vec2f(f32(k%3),f32(k/3))-1.;let r=o+hash22(b+o+57.)-f;let s=r-g1;if(dot(s,s)>1e-4){e=min(e,dot(.5*(g1+r),normalize(s)));}}return vec2f(e,hash2(n1+13.));}
const SC_SAND=vec3f(.55,.315,.135);// the arena's dunes are .56 .33 .15 (js/place-sundial.js); turned up from below it is a little redder
