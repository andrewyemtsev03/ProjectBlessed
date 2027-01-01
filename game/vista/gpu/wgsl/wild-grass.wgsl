//#use common wild-tuft
// The grass of the open country, blade by blade, straight into the five pictures of the G-buffer (gpu/wild/grass.js)
@bind var<uniform> Lw:Lawn;
@bind var<storage,read> Tu:array<Tuft>;
@bind var tGust:texture_2d<f32>;
struct O{@builtin(position) p:vec4f,@location(0) n:vec3f,@location(1) s:vec3f,@location(2) k:vec4f/* along, across, how dry, light that reaches it */,@location(3) a:vec4f,@location(4) b:vec4f,@location(5) w:vec3f,@location(6) @interpolate(flat) q:vec4f/* its own number, petal or blade, one of a tussock, tall */,@location(7) @interpolate(flat) go:vec2f}
struct Pt{p:vec3f,t:vec3f}
// a blade from its foot: s along it, h how high, go which way it bends, over how far. now: with the wind of this picture or of the last
fn bend(foot:vec3f,s:f32,h:f32,go:vec2f,over:f32,own:f32,o:f32,t:f32)->Pt{let w=Lw.w.xy;let g=gusts(foot.xz,o,w)*Lw.q.z;let q=t*(2.3+own*1.7)+own*40.+dot(foot.xz,w)*.8;
 var v=go*over*h+w*h*(.05+.52*g+(.035+.09*g)*sin(q))+vec2f(-w.y,w.x)*h*(.03+.06*g)*sin(q*1.37);
 /* he treads it aside */let a=foot.xz-Lw.h.xy;let l=length(a);if(l<.72&&abs(foot.y-Lw.h.z)<1.){v+=a/max(l,.05)*h*1.5*(1.-l/.72);}
 let m=length(v);let c=min(m/max(h,.01),1.25);v*=min(1.,1.25*h/max(m,1e-4));let up=h*(1.-.36*c*c);return Pt(foot+vec3f(v.x*s*s,up*(s-.22*c*s*s),v.y*s*s),normalize(vec3f(v.x*2.*s,up*(1.-.44*c*s)+.02,v.y*2.*s)));}
fn blade(t:Tuft,b:u32,s:f32,u:f32,plain:f32)->O{let n=t.own+b*17u;let own=die(n+6u);let a=(f32(b)+die(n+7u)*.9)*2.39996;let r=.19*sqrt(die(n+8u))*(1.+plain*.5);var foot=t.p+vec3f(sin(a)*r,0.,cos(a)*r);foot.y+=dot(t.c.xy,vec2f(sin(a),cos(a))*r)-.03;
 let size=t.c.z;var h=t.b.x*mix(.55,1.15,die(n+9u))*size;/* one of a tussock bends outward */let nest=t.c.w>=16.;var yaw=a+(die(n+10u)-.5)*2.2;var over=mix(.15,.95,die(n+11u));if(nest){yaw=fract(t.c.w)*6.4117+(die(n+10u)-.5)*1.5;over=mix(.45,1.15,die(n+11u));}let go=vec2f(sin(yaw),cos(yaw));let thick=(floor(t.c.w)%16.)/15.;let petal=t.b.w>0.&&b>=2u;var A:Pt;var B:Pt;var side:vec3f;var half:f32;
 if(petal){/* its stem is blade 1: the head sits on that one's tip */let m=t.own+17u;let a1=(1.+die(m+7u)*.9)*2.39996;let r1=.19*sqrt(die(m+8u))*(1.+plain*.5);var f1=t.p+vec3f(sin(a1)*r1,0.,cos(a1)*r1);f1.y+=dot(t.c.xy,vec2f(sin(a1),cos(a1))*r1)-.03;let h1=t.b.x*1.12*size;let y1=a1+(die(m+10u)-.5)*2.2;let g1=vec2f(sin(y1),cos(y1));A=bend(f1,1.,h1,g1,.25,die(m+6u),Lw.w.z,Lw.h.w);B=bend(f1,1.,h1,g1,.25,die(m+6u),Lw.w.w,Lw.h.w-Lw.q.w);
  let z=(f32(b)+die(t.own+12u))*1.5708;let d=vec3f(sin(z),.42,cos(z));let big=mix(.022,.040,die(t.own+13u))*size*(1.+plain*.7);A.p+=d*big*s;B.p+=d*big*s;A.t=normalize(d);side=vec3f(cos(z),0.,-sin(z));half=big*.50*sin(3.14159*min(s*.72+.22,1.));}
 else{var o1=over;if(t.b.w>0.&&b==1u){h=t.b.x*1.12*size;o1=.25;}A=bend(foot,s,h,go,o1,own,Lw.w.z,Lw.h.w);B=bend(foot,s,h,go,o1,own,Lw.w.w,Lw.h.w-Lw.q.w);side=normalize(cross(vec3f(go.x,.0,go.y),vec3f(0.,1.,0.)));let tw=(die(n+14u)-.5)*1.6;side=normalize(side*cos(tw)+vec3f(go.x,0.,go.y)*sin(tw));half=mix(.0042,.0078,die(n+15u))*(.7+t.b.x*.75)*t.b.y*(1.+plain*.65)*pow(1.-s,.62);/* from his height a single blade is less than a point wide and a meadow of them a blur: what bends out of a tussock is some blades in one, broad enough to be seen */if(nest){half=max(half,mix(.010,.019,die(n+15u))*(1.+plain*.5)*pow(1.-s*s,.8));}}
 /* never thinner than most of a point of the screen, or it would glitter */let px=distance(A.p,F.uCam)/(F.uP[1].y*F.uRes.y*.5);half=max(half,px*.42*(1.-s*.75));
 var o:O;let P=A.p+side*u*half;let Q=B.p+side*u*half;o.p=F.uVP*vec4f(P,1.);o.a=F.uVPn*vec4f(P,1.);o.b=F.uPVPn*vec4f(Q,1.);o.w=P;o.s=side;o.n=normalize(cross(A.t,side));o.k=vec4f(s,u,clamp(t.b.z*1.25-.15+(own-.5)*.55,0.,1.),mix(select(mix(.82,.60,thick),.30,nest),1.,smoothstep(0.,.75,s)));o.q=vec4f(own,select(0.,t.b.w,petal),select(0.,1.,nest&&!petal),t.b.x);o.go=go;return o;}
// near: six blades of three pieces and a tip; far: five of one piece
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let c=v%7u;let s=select(f32(c/2u)/3.2,1.,c==6u);return blade(Tu[i],v/7u,s,select(f32(c%2u)*2.-1.,0.,c==6u),0.);}
@vertex fn vf(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let c=v%3u;return blade(Tu[arrayLength(&Tu)/2u+i],v/3u,select(0.,1.,c==2u),select(f32(c)*2.-1.,0.,c==2u),1.);}
struct G{@location(0) a:vec4f,@location(1) b:vec4f,@location(2) c:vec4f,@location(3) d:vec4f,@location(4) e:vec4f}
@fragment fn fs(o:O)->G{let s=o.k.x;let own=o.q.x;var al=mix(vec3f(.040,.058,.014),vec3f(.140,.178,.042),smoothstep(.0,.90,s))*mix(vec3f(.82,.90,.95),vec3f(1.22,1.10,.85),fract(own*7.31));let dry=smoothstep(.30,.75,o.k.z+(s-.5)*.35);al=mix(al,mix(vec3f(.120,.096,.044),vec3f(.360,.285,.135),s)*mix(.8,1.15,fract(own*13.7)),dry);
 /* the rib */al*=1.-.16*(1.-smoothstep(.0,.35,abs(o.k.y)))*(1.-s);var thru=1.0;var ro=.62;
 if(o.q.y>.5){/* white with a yellow heart; violet; red */let c=select(select(vec3f(.52,.055,.030),vec3f(.25,.17,.42),o.q.y<2.5),vec3f(.62,.60,.50),o.q.y<1.5);al=mix(select(c*.35,vec3f(.50,.33,.05),o.q.y<1.5),c,smoothstep(.16,.42,s));ro=.75;}
 if(o.q.z>.5){al*=mix(.58,1.32,fract(own*31.7))*mix(.72,1.34,smoothstep(.1,.9,s))*(1.+.16*o.k.y);}
 let V=normalize(F.uCam-o.w);var N=normalize(o.n);if(dot(N,V)<0.){N=-N;}/* a meadow is lit as one soft thing: each blade leans to the light of all */N=normalize(N*.62+vec3f(0.,.85,0.)+normalize(o.s)*o.k.y*.30);/* a tussock has a side in the sun and one away from it */if(o.q.z>.5){N=normalize(N*.55+vec3f(o.go.x,0.,o.go.y)*mix(.75,.35,s)+normalize(o.s)*o.k.y*.22);}let en=octE(N);
 return G(vec4f(sqrt(clamp(al,vec3f(0.),vec3f(1.))),0.),vec4f(en,mix(ro,.80,dry),thru*(1.-.5*dry)),vec4f((o.a.xy/o.a.w-o.b.xy/o.b.w)*vec2f(.5,-.5),o.k.w,0.),vec4f(0.,0.,0.,.5),vec4f(en*.5+.5,.2,0.));}
