//#use sprite
// The light and the gold dust of the shrine's chest (gpu/chest-fx.js): everything here is lit by the one lamp that burns in it, and dark when that is. Thrown once by the script; where each grain is now follows from here.
//  vs, fs    what flies: 0 a flake of leaf gold, a tiny mirror that turns over and flashes when it catches the light, 1 a breath of fine dust, seen only as far as it is lit
//  vL, fL    the light that leaks out between lid and coffer: a hair thin line, stronger where the old lid fits worse
struct B{p:vec4f,v:vec4f,k:vec4f,q:vec4f}// where, when | which way, how long | what and its own number behind the point, how big, how bright, how high the ground lies there | the strand it goes with: at which turn, how wide, how fast; how much the wind has of it
@bind var<storage,read> S:array<B>;
struct Q{now:vec4f,lamp:vec4f,color:vec4f,seam:array<vec4f,4>,gift:vec4f}// seconds, how strong the line is, where along it breathes | where the lamp stands, how strong | its colour | the seam: back, front, front, back corner | the thing that hangs there, how clear it is kept
@bind var<uniform> A:Q;
struct O{@builtin(position) p:vec4f,@location(0) q:vec2f,@location(1) @interpolate(flat) c:vec4f,@location(2) @interpolate(flat) k:vec4f}
fn lit(p:vec3f)->f32{let d=p-A.lamp.xyz;return A.lamp.w/(dot(d,d)*.34+.24);}
// what drifts between the eye and the gift thins out, so that one sees what it is
fn clear(p:vec3f)->f32{let g=A.gift.xyz-F.uCam;let L=length(g);let d=g/L;let q=p-F.uCam;let along=dot(q,d);let off=length(q-d*along);return 1.-A.gift.w*(1.-smoothstep(.42,.80,off))*select(.6,1.,along<L+.25);}
fn way(s:B,t:f32)->vec3f{let drag=select(1.55,2.2,s.k.x>=1.);let e=(1.-exp(-t*drag))/drag;let late=max(t-e,0.);var p=s.p.xyz+s.v.xyz*e;
 // it goes up in strands that wind about each other and open as they rise
 let an=s.q.x+t*s.q.z;let r=s.q.y*(1.-exp(-t*1.4));p+=vec3f(cos(an)-cos(s.q.x),.12*sin(an*1.7),sin(an)-sin(s.q.x))*r;
 // then the storm has it
 p+=vec3f(F.uWd.x,0.,F.uWd.y)*(F.uWd.z*.42+F.uWd.w*.30)*late*s.q.w;let f=fract(s.k.x);p+=vec3f(sin(t*2.1+f*40.),.5*sin(t*1.7+f*71.),cos(t*1.9+f*23.))*.05*min(t,1.5);
 p.y-=select(.16,-.05,s.k.x>=1.)*late;p.y=max(p.y,s.k.w+.012);return p;}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{var o:O;o.p=OFF;let s=S[i];let t=A.now.x-s.p.w;if(s.v.w<=0.||t<0.||t>=s.v.w){return o;}let u=t/s.v.w;let q=corner(v);let f=fract(s.k.x);let p=way(s,t);let l=lit(p);
 if(s.k.x<1.){let c=F.uVPn*vec4f(p,1.);if(c.w<.4){return o;}/* how it turns: mostly edge on, now and then full in the light */let spin=t*(5.+13.*f)*(1.-.55*u)+f*90.;let face=abs(sin(spin)*cos(spin*.37+f*17.));let flash=pow(face,18.);let on=smoothstep(0.,.05,u)*(1.-smoothstep(.62,1.,u))*clear(p);
  let st=streak(p,way(s,max(t-.014,0.)),s.k.y*(1.+.9*flash),q);if(st.thin<=0.){return o;}let e=l*on*s.k.z*(.10+.22*face+3.4*flash);o.p=st.p;o.q=q;/* gold stays gold however near the light it is: only what flashes goes pale */let g=min(e,1.5+5.*flash);o.c=vec4f(mix(vec3f(1.,.36,.035),vec3f(1.,.54,.13),flash)*g*st.thin,c.w);o.k=vec4f(0.,st.thin*on,0.,0.);return o;}
 let r=s.k.y*(.45+1.4*sqrt(u));let c=F.uVPn*vec4f(p,1.);if(c.w<.8){return o;}o.p=F.uVPn*vec4f(p+(right()*q.x+upw()*q.y)*r,1.);o.q=q;let back=sat(dot(normalize(p-A.lamp.xyz),normalize(F.uCam-p))*.5+.5);o.c=vec4f(A.color.rgb*vec3f(1.,.74,.40)*min(l,24.)*s.k.z*(.35+.65*back)*smoothstep(0.,.12,u)*pow(1.-u,1.3)*(.25+.75*clear(p)),c.w);o.k=vec4f(f,u,r,1.);return o;}
@fragment fn fs(o:O)->@location(0) vec4f{let z=behind(o.p);if(o.k.w<.5){if(z<o.c.w-.03){discard;}/* leaf, not a spark: it covers what is behind it, so it is seen before the lit snow too */let a=sat(1.35*(1.-dot(o.q,o.q)));return vec4f(o.c.rgb*a,a*o.k.y*.8);}
 let d=length(o.q);if(d>1.){discard;}let a=o.k.x*6.283+o.k.y*.7;let w=vec2f(o.q.x*cos(a)+o.q.y*sin(a),o.q.y*cos(a)-o.q.x*sin(a));let y=w*.11+vec2f(o.k.x*7.3,o.k.x*3.1-o.k.y*.05);let n=noise(y).r*.55+noise(y*2.4+.3).g*.30+noise(y*5.1).b*.15;
 let g=smoothstep(.36+.16*o.k.y,.74+.10*o.k.y,n+.26*(1.-d))*pow(1.-d*d,1.6)*sat((z-o.c.w+o.k.z*.5)/(o.k.z*.8));return vec4f(o.c.rgb*g,g*.03);}
// the line. Three pieces, each a flat band that looks at the eye, a finger's breadth off the wood
@vertex fn vL(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{var o:O;o.p=OFF;if(A.now.y<.003){return o;}let q=corner(v);let a=A.seam[i].xyz;let b=A.seam[i+1u].xyz;let p=mix(a,b,q.x*.5+.5);let c=F.uVPn*vec4f(p,1.);if(c.w<.5){return o;}let A1=F.uVPn*vec4f(a,1.);let B1=F.uVPn*vec4f(b,1.);var e=(B1.xy/B1.w-A1.xy/A1.w)*F.uOut;e/=max(length(e),1e-4);let px=max(.11*F.uP[1].y*F.uOut.y*.5/c.w,5.);o.p=vec4f(c.xy+vec2f(-e.y,e.x)*q.y*px/F.uOut*2.*c.w,c.zw);o.q=q;o.c=vec4f(A.color.rgb,c.w);o.k=vec4f(dot(p,vec3f(1.,.3,1.7)),px,length(b-a)*(q.x*.5+.5),select(1.,0.,i!=1u)/* the angels stand before the sides */);return o;}
@fragment fn fL(o:O)->@location(0) vec4f{if(behind(o.p)<o.c.w-.05){discard;}let x=o.k.x;let n=noise(vec2f(x*.42,.31+A.now.x*.006)).r*.6+noise(vec2f(x*1.9,.77-A.now.x*.011)).g*.4;let gap=smoothstep(.40,.74,n);let y=abs(o.q.y)*o.k.y;/* the gap itself, and what of it hangs in the frosty air right before it *//* the gap is some 6 mm high, but never thinner than a point of the picture: it is there from far too */let fat=max(.45,.006*F.uP[1].y*F.uOut.y*.5/o.c.w);let line=exp(-y*y/(fat*fat*(1.+1.6*gap)*2.))*(.16+1.2*gap*gap);let halo=exp(-abs(o.q.y)*4.2)*(1.-o.q.y*o.q.y)*(.05+.16*gap);return vec4f(o.c.rgb*(line*34.+halo*22.)*A.now.y*o.k.w*smoothstep(1.,.93,abs(o.q.x)),0.);}
