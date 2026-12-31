//#use sprite
// The threads of a Fate shot (js/fate-fx.js: skein). A few of them stand out of the body of it (fate-blast.wgsl): paid out of the bore, each on its own way through the fan, never straight, for they are thread and not rays; then the end by the gun lets go, they slacken, sink and are gone. Lines in the world, on every pixel
struct Maw{o:vec4f,d:vec4f,r:vec4f,w:vec4f,a:vec4f,b:vec4f,l:vec4f}// as in maw-blast.wgsl
@bind var<uniform> A:Maw;
const SEG=26u;const LAST=.32;
fn turn(v:vec3f)->vec3f{return vec3f(v.x*A.d.x+v.z*A.d.y,v.y,v.x*A.d.y-v.z*A.d.x);}
struct O{@builtin(position) p:vec4f,@location(0) q:vec2f,@location(1) @interpolate(flat) h:vec4f,@location(2) w:vec2f}// h: its numbers, half how wide in pixels
fn at(rho:f32,h:vec4f,k:vec2f,T:f32)->vec3f{let slack=smoothstep(.07,.34,T);let an=(h.x*2.-1.)*atan(A.d.z)*.98+sin(rho*(1.0+k.x)+h.z*40.-T*9.)*(.085+.12*slack)+sin(rho*(2.7+k.y)+h.w*30.+T*13.)*(.030+.04*slack);let y=rho*((h.y-.5)*.50)*A.d.z*.8+rho*.055*sin(rho*(1.5+k.y)+h.x*50.-T*8.)-slack*slack*(.10+.35*h.w)*min(rho,2.);return vec3f(cos(an)*rho,y,sin(an)*rho);}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let T=A.o.w;let no=O(OFF,vec2f(0.),vec4f(0.),vec2f(0.));let s=floor(A.d.w*50.)+f32(i)*7.31;let h=vec4f(hash1(s),hash1(s+1.7),hash1(s+3.1),hash1(s+5.9));let k=vec2f(hash1(s+8.3),hash1(s+9.7));if(A.l.w>.5||T>LAST){return no;}
 let q=corner(v%6u);let l=(f32(v/6u)+q.y*.5+.5)/f32(SEG);let L=A.r.x*(.50+.54*h.z);let head=min(A.r.x*(1.-exp(-(T+.018)/.034)),L);let tail=L*smoothstep(.05+.07*h.w,.30+.08*h.w,T)*.8;if(tail>=head){return no;}
 let r0=mix(tail,head,l);let p=A.o.xyz+turn(at(r0,h,k,T))*A.w.w;let e=A.o.xyz+turn(at(r0+.06,h,k,T))*A.w.w;let C=F.uVPn*vec4f(p,1.);let D=F.uVPn*vec4f(e,1.);if(C.w<.4||D.w<.4){return no;}
 var d=(D.xy/D.w-C.xy/C.w)*F.uOut;d=d/max(length(d),1e-4);let px=F.uP[1].y*F.uOut.y*.5/C.w;let w=(.008+.040*h.w*h.w*h.w)*A.w.w*sqrt(sat(sin(PI*min(l*.94+.06,1.))))*px;let r=max(w,.9);let o=vec2f(-d.y,d.x)*q.x*(r+1.)/F.uOut*2.;
 return O(vec4f(C.xy+o*C.w,C.zw),vec2f(q.x*(r+1.),r0),vec4f(h.x,h.w,r,min(w/.9,1.)),vec2f(C.w,l));}
@fragment fn fs(o:O)->@location(0) vec4f{if(behind(o.p)<o.w.x-.05){discard;}let T=A.o.w;let x=abs(o.q.x)/o.h.z;/* round, with a light along its back */let a=smoothstep(1.+1./o.h.z,1.-.4/o.h.z,x);let back=exp(-x*x*5.);let u=T/LAST;let thick=o.h.y*o.h.y;
 let k=o.h.w*pow(1.-u,1.3)*smoothstep(.02,.35,o.q.y/A.w.w+.02);let run=exp(-pow(o.w.y-T*7.,2.)*18.);let c=film(o.h.x*3.+o.q.y*.23-T*.8);let l=CH[2].rgb*c*.75+CH[1].rgb*mix(vec3f(1.),c,.7)*back*(.22+.9*thick+1.0*run*(1.-u));
 return vec4f(l*mix(1.,1.45,A.r.w),.92)*a*k;}
