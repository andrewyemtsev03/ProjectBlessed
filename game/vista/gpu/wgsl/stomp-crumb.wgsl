//#use common
// The soil that flies (js/relic-stomp.js, sprays): every finger of it flings CRUMBS lumps, from grains to the size of a fist, each on the curve anything heavy flies on. The fast ones go highest and farthest out, so a finger draws itself out of the ground, stands ragged for a moment and comes down again. Every fourth is no single lump but a clot of soil, cut out of the picture of loose earth, that falls apart into grains as it flies: the body of the finger. They are solid, cover each other and are lit one by one, in the heart of a finger hardly at all: that is what gives it a dark inside and a bright edge.
struct S{p:vec4f,v:vec4f,e:vec4f,k:vec4f}
@bind var<storage,read> I:array<S>;
@bind var<uniform> A:array<vec4f,4>;
@bind var tLn:texture_2d<f32>;
struct O{@builtin(position) p:vec4f,@location(0) u:vec2f,@location(1) @interpolate(flat) a:vec3f,@location(2) @interpolate(flat) x:vec3f,@location(3) @interpolate(flat) y:vec3f,@location(4) @interpolate(flat) f:vec3f,@location(5) @interpolate(flat) k:vec4f,@location(6) @interpolate(flat) m:vec4f}
const CRUMBS=200u;
fn h4(n:f32)->vec4f{var q=fract(vec4f(n)*vec4f(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}
fn at(i:S,h:vec4f,g:vec4f,s:f32,small:f32,r:vec3f)->vec3f{let q=pow(h.x,.62);let V=sqrt(4.9*i.v.x)*(.10+.95*q);let c=mix(.25,1.5,small);let t=(1.-exp(-c*s))/c;let e=vec3f(i.e.x,0.,i.e.y);let w=i.v.z;let side=(h.y+g.x-1.);let on=(h.z+g.y-1.);
 return i.p.xyz+r*(side*w*(.20+.62*t*(.30+.70*q)))+e*(on*w*.24+i.v.y*(.30+.80*q)*t)+vec3f(0.,V*t-4.9*s*s*mix(1.,.72,small)-.05,0.);}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) n:u32)->O{var o:O;let i=I[n/CRUMBS];let h=h4(i.k.y*613.+f32(n%CRUMBS)*7.31+1.);let g=h4(i.k.y*317.+f32(n%CRUMBS)*3.17+71.);let s=A[0].w-i.p.w-g.z*.09*(1.4-h.x);let kind=i.k.z;
 let clot=(n%CRUMBS)<52u;let big=select(pow(h.w,9.),.12,clot);var z=.0050+.0095*g.w+.040*big;if(clot){z=(.075+.13*g.w*g.w)*(.45+.75*smoothstep(0.,.45,s))*mix(.72,1.1,sat(i.v.z*.7))*select(1.,.55,kind==3.);}let sm=1.-smoothstep(.0,.35,big);
 if(s<=0.||s>2.1||i.v.w<=0.){o.p=vec4f(0.,0.,2.,1.);return o;}let d=F.uCam.xz-i.p.xz;let r=vec3f(d.y,0.,-d.x)/max(length(d),.1);let w=at(i,h,g,s,sm,r);let dt=max(A[2].z,1e-3);let b=at(i,h,g,max(s-dt,0.),sm,r);if(w.y<i.p.y-2.2){o.p=vec4f(0.,0.,2.,1.);return o;}
 /* seen from here: drawn out a little along its way, as an eye sees anything that flies fast */let f=normalize(F.uCam-w);let far=distance(F.uCam,w);/* plates of ice, scales burnt black */if(kind>0.&&kind<3.&&n%CRUMBS>=190u){z=.030+.075*g.w*g.w;}z=max(z,far*.00062)*mix(.62,1.,smoothstep(5.,12.,far));let go=(w-b)/dt;let gp=go-f*dot(go,f);let gl=length(gp);let up=select(vec3f(0.,1.,0.),gp/max(gl,1e-3),gl>.4);let y=normalize(up-f*dot(up,f));let x=cross(y,f);let long=1.+min(gl*.0052/z,1.1);
 let c=select(select(vec2f(0.,2.),vec2f(1.7321,-1.),v==1u),vec2f(-1.7321,-1.),v==0u);let q=x*c.x*z+y*c.y*z*long;o.p=F.uVP*vec4f(w+q,1.);let A1=F.uVPn*vec4f(w,1.);let B1=F.uPVPn*vec4f(b,1.);o.m=vec4f((A1.xy/A1.w-B1.xy/B1.w)*vec2f(.5,-.5),clamp(log2(1.7*1024.*far/(F.uRes.y*F.uP[1].y)),0.,6.),z*1.7);o.u=c;o.x=x;o.y=y;o.f=f;
 /* how deep in the finger it flies */let out=sat(length(vec2f(h.y+g.x-1.,h.z+g.y-1.))*1.5+h.x*.55-.25);
 var al=mix(vec3f(.070,.052,.038),vec3f(.175,.132,.096),g.x*g.x*g.x)*A[3].rgb*1.9;if(kind==1.){al=mix(vec3f(.30,.36,.44),vec3f(.66,.73,.80),g.w);}else if(kind==2.){al=mix(vec3f(.016,.015,.015),vec3f(.060,.054,.050),g.w*g.w);}
 o.a=al;if(clot){al*=mix(.38,.85,out);}o.a=al;o.k=vec4f(h.w*41.+g.w*7.,out,/* loose soil lets light through at its edges: that is the lit seam of the curtain when moon or fire stand behind it */select(select(0.,.55*out,clot&&kind!=2.),.6,kind==1.),select(-1.,sat(s/select(1.25,.7,kind==3.)),clot));return o;}
struct G{@location(0) a:vec4f,@location(1) b:vec4f,@location(2) c:vec4f,@location(3) d:vec4f,@location(4) e:vec4f}
@fragment fn fs(o:O)->G{if(o.k.w>=0.){let t=textureSampleLevel(tLn,sRep,o.u*o.m.w+vec2f(o.k.x*.173,o.k.x*.611),o.m.z);let r=dot(o.u,o.u);let a=t.b*1.15+.42-r*.62-o.k.w*.72;if(a<.50){discard;}let g=t.xy*2.-1.;let N=normalize(o.x*(o.u.x*.8+g.x*1.5)+o.y*(o.u.y*.8-g.y*1.5)+o.f*.75);let e=octE(N);
  return G(vec4f(sqrt(o.a*mix(.5,1.7,smoothstep(.2,.8,t.b))),0.),vec4f(e,.95,select(0.,o.k.z,o.k.z>.05)),vec4f(o.m.xy,mix(.45,1.,o.k.y)*mix(.6,1.,smoothstep(.2,.6,t.b)),0.),vec4f(0.),vec4f(e*.5+.5,.2,0.));}
 /* a lump with five sides, no ball */var m=0.;var w=vec2f(0.);for(var k=0;k<5;k++){let a=o.k.x+f32(k)*1.2566+.45*sin(o.k.x*7.+f32(k)*2.4);let d=vec2f(cos(a),sin(a));let e=dot(o.u,d)/(.70+.28*fract(sin(o.k.x*3.1+f32(k)*5.7)*437.5));if(e>m){m=e;w=d;}}if(m>1.){discard;}
 let r=o.u*.9+w*.55*m;let N=normalize(o.x*r.x+o.y*r.y+o.f*(1.15-m*.6));let e=octE(N);let al=o.a*mix(.75,1.2,step(.45,m));
 return G(vec4f(sqrt(al),0.),vec4f(e,.94,select(0.,o.k.z,o.k.z>.05)),vec4f(o.m.xy,mix(.22,1.,o.k.y),0.),vec4f(0.),vec4f(e*.5+.5,.2,0.));}
