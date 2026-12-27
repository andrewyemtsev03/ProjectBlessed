//#use sprite
// Sparks of the torch in the burning field (spark.wgsl everywhere else): torn out of the flame where it is, carried off by the wind like those of the ring. Thin and orange, a bright head and a tail that dies away, no two of a size: against this ground broad bright ones were white dashes
@bind var<storage,read> S:array<vec4f>;// four random numbers each
struct E{at:vec4f,k:vec4f,h:vec4f}// k: -, seconds between two places of the track; how much of that has gone; newest
@bind var<uniform> A:E;
@bind var<storage,read> T:array<vec4f>;// where the torch has been, and how many it throws there
struct O{@builtin(position) p:vec4f,@location(0) u:vec2f,@location(1) h:f32,@location(2) s:f32}
fn was(a:f32)->vec4f{let k=max(a-A.k.z,0.)/A.k.y;let i=i32(k);let n=48;return mix(T[(i32(A.k.w)-i+n*4)%n],T[(i32(A.k.w)-i-1+n*4)%n],fract(k));}
fn path(s:vec4f,b:vec3f,t:f32,k:f32)->vec3f{let a=vec2f(noise(vec2f(s.x+t*.35,k*.37+s.y)).r,noise(vec2f(s.z+t*.4,k*.53+s.x)).g)-.5;let c=vec2f(noise(vec2f(s.y+t*1.3,k*.71+s.z)).b,noise(vec2f(s.w+t*1.5,k*.29+s.y)).a)-.5;
 return b+vec3f((s.x-.5)*.09,-.14+.16*s.w,(s.y-.5)*.09)+vec3f(a.x*1.3*t+c.x*.22,t*(.75+1.1*s.w)*(1.-.24*t)+c.y*.16*min(t*3.,1.),a.y*1.3*t-c.x*.22)+W3((t*min(t*2.2,1.)+.03)*(F.uWd.z*.38+F.uWd.w*.42*gust(b.xz)));}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let s=S[i];let life=.45+s.y*1.5;let q=F.uTime/life+s.z*9.;let k=floor(q);let t=fract(q)*life;let c=corner(v);var o=O(OFF,c,0.,0.);let b=was(t);if(b.y<-50.||fract(s.w*7.3+k*.618)>b.w){return o;}
 let big=fract(s.x*13.7+k*.381);let p=path(s,b.xyz,t,k);let p0=path(s,b.xyz,max(t-.016-.022*big,0.),k);let a=F.uVPn*vec4f(p,1.);let e=F.uVPn*vec4f(p0,1.);if(a.w<.2){return o;}var d=(a.xy/a.w-e.xy/e.w)*F.uOut*.5;let l=length(d);d=select(vec2f(0.,1.),d/max(l,1e-6),l>.01);
 /* never under a pixel: what is thinner gets darker instead, or it would flicker */let want=(.0008+.0016*big*big)*F.uP[1].y*F.uOut.y*.5/a.w;let r=max(want,.62*F.uOut.y/1080.);let h=1.-t/life;o.h=h;o.s=min(want/r+.35,1.)*(.45+.75*big)*smoothstep(0.,.06,t);let x=vec2f(-d.y,d.x)*c.x*r+d*(c.y*(r+l*.5)-l*.5);o.p=vec4f(a.xy+x/F.uOut*2.*a.w,a.zw);return o;}
@fragment fn fs(o:O)->@location(0) vec4f{if(behind(o.p)<1./o.p.w){discard;}let a=smoothstep(1.,.15,abs(o.u.x))*smoothstep(-1.,.75,o.u.y)*smoothstep(1.,.80,o.u.y);/* it cools: yellow, orange, red */let c=mix(vec3f(.85,.045,-.010),vec3f(2.9,.62,-.03),smoothstep(.15,.85,o.h));return vec4f(c*a*o.s*min(o.h*2.2,1.),0.);}
