//#use common shore-frond
// The leaves of the shore, straight into the five pictures of the G-buffer, before three draws the ground behind them
@bind var<storage,read> I:array<Frond>;
@bind var<uniform> W:Wind;
@bind var tGust:texture_2d<f32>;
@bind var tC:texture_2d<f32>;// colour
@bind var tM:texture_2d<f32>;// leaf or none, how the surface leans
struct O{@builtin(position) p:vec4f,@location(0) uv:vec2f,@location(1) t:vec3f,@location(2) s:vec3f,@location(3) n:vec3f,@location(4) k:vec4f,/* along, across, light or dark, light that reaches it */@location(5) a:vec4f,@location(6) b:vec4f,@location(7) w:vec3f,@location(8) @interpolate(flat) q:vec4f/* kind, how dry, its own number, fold */}
const ROWS=8.;
@vertex fn vs(@builtin(vertex_index) v:u32,@location(0) i:u32)->O{let f=I[i];let s=f32(v/3u)/ROWS;let u=f32(v%3u)-1.;let A=frond(f,s,u,W.w.z,W.t.x,W.h);let B=frond(f,s,u,W.w.w,W.t.x-W.t.y,W.g);let kind=floor(f.c.x);var o:O;o.p=F.uVP*vec4f(A.p,1.);o.uv=leafUv(kind,s,u);o.t=A.t;o.s=A.s;o.n=A.n;o.w=A.p;o.a=F.uVPn*vec4f(A.p,1.);o.b=F.uPVPn*vec4f(B.p,1.);
 o.k=vec4f(s,u,f.c.y,mix(f.d.w,1.,smoothstep(0.,.8,s)));o.q=vec4f(kind,fract(f.c.x),f.c.z,f.c.w);return o;}
struct G{@location(0) a:vec4f,@location(1) b:vec4f,@location(2) c:vec4f,@location(3) d:vec4f,@location(4) e:vec4f}
// how rough the skin of each kind is, and how much light comes through it
const SKIN=array<vec2f,6>(vec2f(.56,.80),vec2f(.72,1.15),vec2f(.60,.85),vec2f(.60,1.05),vec2f(.54,.75),vec2f(.62,1.05));
// how much finer than usual its picture is looked at, and how much its blades grow when they are small
const FINE=array<vec2f,6>(vec2f(.9,.030),vec2f(1.3,-.030),vec2f(.8,.030),vec2f(.8,.020),vec2f(.9,.045),vec2f(1.1,.075));
@fragment fn fs(o:O,@builtin(front_facing) ff:bool)->G{let px=vec2i(o.p.xy);let n=blue(px,21);
 /* the eye has to find the hero: what stands before him opens round him */{let c=F.uCam;let h=vec3f(F.uSubj.x,F.uSubj.y+1.05,F.uSubj.z)-c;let L=length(h);let u=h/L;let v=o.w-c;let t=dot(v,u);if(t<L-.45){let r=length(v-u*t);if(smoothstep(.70,1.45,r)<n*.98+.01){discard;}}}
 let dx=dpdx(o.uv)*2048.;let dy=dpdy(o.uv)*2048.;let lod=max(.5*log2(max(max(dot(dx,dx),dot(dy,dy)),1e-6)),0.);let kind=u32(o.q.x);let m=textureSampleLevel(tM,sRep,o.uv,max(lod-FINE[kind].x,0.)).xyz;/* thin blades keep their width in the small pictures, and their edges are strewn, which the pictures that follow make smooth */let a=(m.x-.5)*1.7+.5+min(lod,4.)*FINE[kind].y;if(a<.5+(n-.5)*.62){discard;}
 let dry=o.q.y;var al=textureSampleLevel(tC,sRep,o.uv,max(lod-.8,0.)).rgb;al=pow(al,vec3f(2.2))*mix(.52,1.12,smoothstep(.30,.95,m.x));/* darker where one blade lies over the next */let l=luma(al);
 /* no two are alike: some yellower, some bluer, and the old ones dry from the tip */al*=o.k.z*mix(vec3f(.93,1.,1.06),vec3f(1.22,1.05,.80),fract(o.q.z*7.31));let d=sat(dry*1.25-.12+(o.k.x-.6)*dry*.9);al=mix(al,l*vec3f(2.5,1.85,.85),smoothstep(0.,.5,d));al=mix(al,l*vec3f(2.3,1.45,.72),smoothstep(.45,1.,d));
 // the two halves of a folded frond look different ways
 let fo=o.q.w;let e=clamp(o.k.y*9.,-1.,1.);let S=normalize(o.s);let T=normalize(o.t);var N=normalize(o.n);N=normalize(N*cos(fo)-S*sin(fo)*e);let V=normalize(F.uCam-o.w);let under=dot(N,V)<0.;/* one sees its lower side, which is paler */let nm=(m.yz*2.-1.)*(1.-smoothstep(2.5,5.,lod)*.5);N=normalize(N*sqrt(max(1.-dot(nm,nm),.05))+S*nm.x*1.1+T*nm.y*1.1);if(under){N=-N;al=al*vec3f(1.12,1.10,1.28)+.005;}{let q=dot(N,V);if(q<.05){N=normalize(N+V*(.05-q));}}
 let sk=SKIN[kind];let en=octE(N);return G(vec4f(sqrt(clamp(al,vec3f(0.),vec3f(1.))),0.),vec4f(en,mix(sk.x,.8,smoothstep(.2,.8,dry)),sk.y*(1.-.6*smoothstep(.3,.9,dry))),vec4f((o.a.xy/o.a.w-o.b.xy/o.b.w)*vec2f(.5,-.5),o.k.w,0.),vec4f(0.,0.,0.,/* told to shore-sea.wgsl: this is a leaf */.5),vec4f(en*.5+.5,.2,0.));}
