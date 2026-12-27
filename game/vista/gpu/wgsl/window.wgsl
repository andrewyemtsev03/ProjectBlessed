//#use common
// The skirt of Our Lady of the Fallen Window as something light goes through. Same sums as STAIN in js/lady-gl.js: how far out the glass stands and where it ends, over direction and height (tR), and what it shows there (tC); the skirt sways, lags and opens.
struct Win{o:vec4f,a:vec4f,s:vec4f,h:vec4f,ga:vec4f,gb:vec4f,gc:vec4f,gk:vec4f,l:vec4i,n:vec4i,t:array<vec4f,14>}
// o: her place, which way she faces | a: axis x z, how far open, how much glass is gone | s: sway x z, lag, how strongly the window burns | h: the fire inside her, which lamp
// ga: the gaze begins, which way | gb: half its width, strength, warning, near | gc: her body x z, which lamp, how far | gk: its colour | l: the lamps outside that count most here, the shadow map without herself | n: how many tears | t: tears, how bright
@bind var<uniform> W:Win;
@bind var tR:texture_2d<f32>;
@bind var tC:texture_2d<f32>;
fn wTurn(q:vec3f)->vec3f{let s=sin(W.o.w);let c=cos(W.o.w);return vec3f(c*q.x-s*q.z,q.y,s*q.x+c*q.z);}
fn wIn(P:vec3f)->vec3f{return wTurn(P-W.o.xyz);}
fn wDown(y:f32)->f32{return 1.-smoothstep(.0055,3.718,y);}
// xyz: where on the window (u, v) and how far above the hem; w: how far outside the glass, in metres
fn wAt(p:vec3f)->vec4f{var l=wDown(p.y);var y=p.y-l*l*W.a.z*.85;l=wDown(y);y=p.y-l*l*W.a.z*.85;let q=p.xz-W.a.xy-W.s.xy*l*l;let k=1.+l*W.a.z*.62;let u=atan2(q.x,q.y)*.15915494+.5+W.s.z*l*.0875;let v=(3.86-y)/3.86;let h=textureSampleLevel(tR,sRep,vec2f(u,v*.96+.02),0.).rg;return vec4f(u,v,y-h.g,length(q)/k-h.r);}
fn wTint(h:vec3f,soft:f32)->vec3f{let c=textureSampleLevel(tC,sRep,h.xy,clamp(log2(max(soft*300.,1.)),0.,7.));return mix(pow(c.rgb,vec3f(1.15))*1.25,vec3f(1.),smoothstep(.02,-.02,c.a-W.a.w));}
