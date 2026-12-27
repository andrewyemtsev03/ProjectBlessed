//#use sprite
// Sparks: those of the brazier rise and ride the wind, those of the torch stay where they were torn off and are then carried away
@bind var<storage,read> S:array<vec4f>;// four random numbers each
struct E{at:vec4f,k:vec4f,h:vec4f}// at: place, how far they go with the wind | k: 0 brazier, 1 torch; seconds between two places of the track; how much of that has gone; newest | h: width of the bed, brightness, -, -
@bind var<uniform> A:E;
@bind var<storage,read> T:array<vec4f>;// where the torch has been
struct O{@builtin(position) p:vec4f,@location(0) u:vec2f,@location(1) h:f32}
fn was(a:f32)->vec4f{let k=max(a-A.k.z,0.)/A.k.y;let i=i32(k);let n=48;return mix(T[(i32(A.k.w)-i+n*4)%n],T[(i32(A.k.w)-i-1+n*4)%n],fract(k));}
fn path(s:vec4f,b:vec3f,t:f32,k:f32)->vec3f{if(A.k.x<.5){let y=t*(.7+s.w*1.1)*(1.-.13*t);let a=vec2f(noise(vec2f(s.x+t*.13,k*.37+s.y)).r,noise(vec2f(s.z+t*.15,k*.53+s.x)).g)-.5;return b+vec3f((s.x-.5)*A.h.x,.05,(s.y-.5)*A.h.x)+vec3f(a.x*1.7*t,y,a.y*1.7*t)+W3(t*min(t*1.3,1.)*A.at.w*(F.uWd.z*.5+F.uWd.w*.55*(gust(b.xz)+gustAt(b.xz,F.uWo.y-5.*t))));}
 let a=vec2f(noise(vec2f(s.x+t*.35,k*.37+s.y)).r,noise(vec2f(s.z+t*.4,k*.53+s.x)).g)-.5;return b+vec3f((s.x-.5)*.10,.12*s.w,(s.y-.5)*.10)+vec3f(a.x*1.2*t,t*(.55+.9*s.w)*(1.-.28*t)-.25*t*t,a.y*1.2*t)+W3(t*min(t*2.2,1.)*(F.uWd.z*.38+F.uWd.w*.42*gust(b.xz)));}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let s=S[i];let tor=A.k.x>.5;let life=select(1.3+s.y*2.4,.5+s.y*1.2,tor);let q=F.uTime/life+s.z*9.;let k=floor(q);let t=fract(q)*life;let c=corner(v);var o=O(OFF,c,0.);var b=vec4f(A.at.xyz,.72);if(tor){b=was(t);if(b.y<-50.){return o;}}if(fract(s.w*7.3+k*.618)>b.w){return o;}
 let sh=select(.030,.022,tor);let p=path(s,b.xyz,t,k);let p0=path(s,b.xyz,max(t-sh,0.),k);let a=F.uVPn*vec4f(p,1.);let e=F.uVPn*vec4f(p0,1.);if(a.w<.2){return o;}var d=(a.xy/a.w-e.xy/e.w)*F.uOut*.5;let l=length(d);d=select(vec2f(0.,1.),d/max(l,1e-6),l>.01);let r=max(select(.0010+.0013*s.w,.0008+.0011*s.w,tor)*F.uP[1].y*F.uOut.y*.5/a.w,select(.66,1.05*F.uOut.y/1080.,tor));let h=1.-t/life;o.h=h*h;let x=vec2f(-d.y,d.x)*c.x*r+d*c.y*(r+l*.5);o.p=vec4f(a.xy+x/F.uOut*2.*a.w,a.zw);return o;}
@fragment fn fs(o:O)->@location(0) vec4f{if(behind(o.p)<1./o.p.w){discard;}let a=smoothstep(1.,.1,length(o.u));return vec4f(mix(vec3f(1.,.14,.012),vec3f(1.,.55,.15),o.h)*a*o.h*A.h.y,0.);}
