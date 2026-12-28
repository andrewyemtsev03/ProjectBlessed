// The black water of the Hanged Man's Hand (relic-flood.js): where it is in this moment, and how high it stands
struct Flood{a:vec4f,/* corner x,z, side in metres, height of the ground where he knelt */b:vec4f,/* how far it has run, how thick it lies, 0 running out 1 running back, seconds */c:vec4f,/* x,z where he knelt, the farthest it ever was, how wet the ground still is */d:vec4f,/* how many swells, how strong the small waves, 1 a ring of fire stands round it, 1 it runs over loose earth */
 s:array<vec4f,8>,/* where something is about to come up: x,z, how high, how wide */r:array<vec4f,32>/* the ring of fire, sixty-four ways round: how far away, how hard it burns, two to a line */}
@bind var<uniform> A:Flood;
@bind var tLay:texture_2d<f32>;// height of the calm surface over a.w, metres the water has to run to get here, 1 where there is ground, height of the ground
fn smooth3(u:vec2f,m:f32)->vec4f{return textureSampleLevel(tNoise,sRep,u,m);}
// height, how thick, metres behind the front
fn film(p:vec2f)->vec3f{let q=textureSampleLevel(tLay,sCla,(p-A.a.xy)/A.a.z,0.);let n=smooth3(p*.047+A.c.xy*.013,1.).r-.5;let m=smooth3(p*.15+A.c.yx*.011,3.).g-.5;let l=smooth3(p*.40,4.).b-.5;let far=sat(q.g*.4);
 /* it feels its way in tongues, the longer the farther it is from him */let way=q.g*(1.+.60*n+.13*m)+(m*.8+l*.13)*far;let s=A.b.x-way;var T=0.;
 if(s>0.&&q.b>.35){let w=mix(.34,.60,A.b.z);let u=sat(s/w);T=A.b.y*sqrt(u*(2.-u));/* the lip it pushes before itself */let live=(1.-A.b.z)*sat(2.1-A.b.w*.85)*sat(.35+q.g*.3);let e=(s-.42)/.30;let e2=(s-1.7)/.5;T+=live*(mix(.075,.17,A.d.w)*(.75+l*.9+m*.5)*exp(-e*e)+.035*exp(-e2*e2))*u;}
 var h=A.a.w+q.r+T-.012;for(var i=0;i<i32(A.d.x);i++){let v=p-A.s[i].xy;h+=A.s[i].z*exp(-dot(v,v)/(A.s[i].w*A.s[i].w));}return vec3f(h,T,s);}
