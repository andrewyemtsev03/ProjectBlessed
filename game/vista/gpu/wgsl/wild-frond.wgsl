// ONE LEAF of the open country, wherever it is drawn: a strip that rises from its foot, bends over and gives way to the wind. wild-leaf.wgsl draws it, wild-leaf-shade.wgsl its shadow; js/wild/dress/grow.js says how each plant carries its leaves. It began as the shore's (shore-frond.wgsl) and is this country's own.
// a: foot x y z, which way it goes (0: +z) | b: how steeply it leaves the plant, how far it bends over on its way, length, half the width | c: kind + how dry (0 to .99), light or dark, a number of its own, fold along the rib (+: like a V, -: its edges hang)
// d: where the plant stands x z, how high above the ground the foot is (the crown of a tree sways), how much light reaches the foot
struct Frond{a:vec4f,b:vec4f,c:vec4f,d:vec4f}
// w: where the wind goes x z, metres the fronts of the gusts have rolled now, and a frame ago | t: seconds, seconds of this frame, how strong the wind is, - | h: the hero x z, how far he pushes leaves aside, height of his feet | g: the spot they are thinned from x z, from where on, and where the last is gone
struct Wind{w:vec4f,t:vec4f,h:vec4f,g:vec4f}
// where each kind lies in the picture (tools/vista/shore/leaves.mjs): left, foot, width, height
const CELL=array<vec4f,6>(vec4f(0.,.5,.25,.5),vec4f(.25,.5,.375,.5),vec4f(.625,.5,.375,.5),vec4f(0.,0.,.5,.5),vec4f(.5,0.,.25,.5),vec4f(.75,0.,.25,.5));
fn leafUv(kind:f32,s:f32,u:f32)->vec2f{let c=CELL[u32(kind)];return c.xy+c.zw*vec2f(.5+.5*u*.985,.004+s*.99);}
// 0 calm .. 1 the middle of a gust: gustAt of common.wgsl, for passes that must not know the sun's map
fn puff(p:vec2f,o:f32)->f32{let w=W.w.xy;return smoothstep(.40,.80,textureSampleLevel(tGust,sRep,vec2f((dot(p,w)-o)*.0125,dot(p,vec2f(-w.y,w.x))*.0085+o*.0011),0.).r);}
/* FAR OFF there are fewer of them, and those that are left are wider: each goes at a distance of its own, and shrinks over a few metres before it does, so that none ever springs in or out. Gives its size, 0: gone */
fn thin(f:Frond,i:u32)->f32{let d=distance(f.d.xy,W.g.xy);if(d<W.g.z){return 1.;}let x=clamp((d-W.g.z)/(W.g.w-W.g.z),0.,1.);/* how many are left */let k=mix(1.,.30,pow(x,.7))*(1.-smoothstep(.90,1.,x));let own=fract(f32(i)*.61803399);return clamp((k-own)*14.,0.,1.)*(1.+1.1*pow(x,.6));}
struct Pt{p:vec3f,t:vec3f,s:vec3f,n:vec3f}
// how steeply it goes at a place along it. A great round leaf (3) stands on a stalk and lies flat on its end
fn steep(e:f32,b:f32,m:f32,um:bool)->f32{return select(e-b*m*sqrt(m),e-b*smoothstep(.14,.34,m)-.30*max(m-.4,0.),um);}
// s: 0 foot .. 1 tip, u: -1 .. 1 from edge to edge
fn frond(f:Frond,s:f32,u:f32,o:f32,t:f32,h:vec4f)->Pt{let kind=floor(f.c.x);let um=kind==3.;let own=f.c.z;let w=W.w.xy;let k=W.t.z;let g=puff(f.d.xy,o)*k;var yaw=f.a.w;let H0=vec2f(sin(yaw),cos(yaw));let al=dot(H0,w);let cr=H0.x*w.y-H0.y*w.x;let q=t*(1.7+1.3*own)+own*43.+f.d.x*.7;
 /* the crown goes with its trunk; fronds turn into the wind, those before it are pressed up, those behind it stream out */let sway=f.d.z*(.008+.050*g)*(1.+.30*sin(t*1.15+f.d.x*1.9+f.d.y*1.3))*k;yaw+=(-cr*(.04+.26*g)+sin(q*.83)*(.012+.045*g))*k;
 let e0=f.b.x+(max(-al,0.)*.26*g+sin(q)*(.012+.045*g))*k;let bend=f.b.y*(1.-max(al,0.)*.26*g)+sin(q*1.31+1.7)*(.018+.075*g)*k;let H=vec2f(sin(yaw),cos(yaw));
 var p=f.a.xyz+vec3f(w.x,0.,w.y)*sway;for(var i=0;i<8;i++){let m=(f32(i)+.5)/8.*s;let e=steep(e0,bend,m,um);p+=vec3f(H.x*cos(e),sin(e),H.y*cos(e))*(f.b.z*s/8.*select(1.,2.3,um&&m<.24));}
 let e=steep(e0,bend,s,um);let T=vec3f(H.x*cos(e),sin(e),H.y*cos(e));let S0=vec3f(H.y,0.,-H.x);let N0=vec3f(-H.x*sin(e),cos(e),-H.y*sin(e));/* it turns about itself a little, more toward its tip, and flutters */let tw=(own-.5)*.9*s+sin(q*1.9+s*2.)*(.02+.15*g)*s*k;let S=S0*cos(tw)+N0*sin(tw);let N=N0*cos(tw)-S0*sin(tw);
 let fo=f.c.w;p+=S*(u*f.b.w*cos(fo))+N*(abs(u)*f.b.w*sin(fo)+sin(q*3.1+s*9.+u*2.)*(.003+.016*g)*abs(u)*k);
 /* whoever goes through it pushes it aside */if(h.z>0.){let v=p.xz-h.xy;let l=length(v);if(l<h.z&&p.y<h.w+1.9){let x=(1.-l/h.z)*smoothstep(0.,.3,s);p+=vec3f(v.x,0.,v.y)*(x*h.z*.62/max(l,.06))-vec3f(0.,x*.14,0.);}}
 return Pt(p,T,S,N);}
