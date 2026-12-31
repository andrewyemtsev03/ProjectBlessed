//#use common
// The light a Fate shot throws on whatever stands round it (js/fate-fx.js: shine): stone, snow and bones as they are lit already, times so much, so each keeps its own face; and pearl is not one colour, it wanders over them as the body of the shot opens. Laid on before the fog
struct Maw{o:vec4f,d:vec4f,r:vec4f,w:vec4f,a:vec4f,b:vec4f,l:vec4f}// as in maw-blast.wgsl
@bind var<uniform> A:Maw;
@bind var tD:texture_depth_2d;
const FAR=8.5;const LAST=.55;
struct O{@builtin(position) p:vec4f}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{if(A.l.w>.5||A.o.w>LAST){return O(vec4f(2.,2.,2.,1.));}let f=v/6u;let c=v%6u;let q=vec2f(select(-1.,1.,c==1u||c==2u||c==4u),select(-1.,1.,c==2u||c==4u||c==5u));let g=select(-1.,1.,f<3u);let a=f%3u;var e=vec3f(0.);e[a]=g;e[(a+1u)%3u]=q.x*g;e[(a+2u)%3u]=q.y;return O(F.uVP*vec4f(A.o.xyz+e*vec3f(FAR,FAR*.7,FAR)*A.w.w,1.));}
@fragment fn fs(o:O)->@location(0) vec4f{let d=textureLoad(tD,vec2i(o.p.xy),0);let P=worldAt(o.p.xy/F.uRes,d);var n=cross(dpdx(P),dpdy(P));n=n/max(length(n),1e-9);n*=sign(dot(n,F.uCam-P)+1e-9);let T=A.o.w;let big=A.w.w;let way=vec3f(A.d.x,0.,A.d.y);
 /* from the heart of it, which goes out with it */let c=A.o.xyz+(way*min(A.r.x*(1.-exp(-(T+.018)/.034))*.42,2.4)+vec3f(0.,.35,0.))*big;let e=(c-P)/big;let r2=dot(e,e);if(d>=1.||r2>FAR*FAR){discard;}let l=sqrt(r2);let nl=.22+.78*sat(dot(n,e/max(l,.05))*.85+.15);let end=smoothstep(FAR,FAR*.55,l);
 let k=smoothstep(-.012,.02,T)*mix(exp(-max(T-.06,0.)*7.5),0.,smoothstep(LAST*.7,LAST,T));let w=noise(P.xz*.045+A.d.w*.1).r*1.1+noise(P.xz*.16).g*.14;let s=mix(vec3f(1.),film(w+l*.10-T*1.3),.9);
 return vec4f(1.+mix(5.2,2.0,A.r.w)*k*nl*end/(1.+r2*.16)*s,1.);}
