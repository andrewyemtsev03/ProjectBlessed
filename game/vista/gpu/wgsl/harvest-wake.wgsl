//#use sprite
// What the giant blade leaves on the ground: standing violet fire that leaps and sinks, black smoke that rolls off it, embers that rise out of it. The whole part of its number says which (0 1 2: harvester-fx.js, burn)
struct K{p:vec4f,d:vec4f}// on the ground, born | how wide, how high, how long, kind + its number
@bind var<storage,read> S:array<K>;
@bind var<uniform> CH:array<vec4f,8>;
@bind var<uniform> A:vec4f;// now
struct O{@builtin(position) p:vec4f,@location(0) u:vec2f,@location(1) @interpolate(flat) k:vec4f,@location(2) w:f32,@location(3) @interpolate(flat) z:vec2f}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{var o:O;o.p=OFF;let s=S[i];let t=(A.x-s.p.w)/max(s.d.z,.01);if(s.d.x<=0.||t<0.||t>=1.){return o;}let q=corner(v);let r=right();let kind=floor(s.d.w);let sd=fract(s.d.w);let wind=vec3f(F.uWd.x,0.,F.uWd.y);let tall=normalize(vec3f(0.,1.,0.)+upw()*1.1);var p=s.p.xyz;var y=q.y*.5+.5;
 if(kind<.5){let up=s.d.y*smoothstep(0.,.12,t)*mix(1.,.30,t*t);p+=r*q.x*s.d.x+(tall+wind*(.22+.25*sd)*y)*(y*up-.06);o.z=vec2f(s.d.x,up);}
 else if(kind<1.5){let e=1.-pow(1.-t,1.7);let R=s.d.x*mix(.45,1.7,e);p+=vec3f(0.,s.d.y*e,0.)+wind*(.2+1.1*e)+(r*q.x+upw()*q.y)*R;y=q.y;o.z=vec2f(R,R);}
 else{/* an ember: up, to and fro, and out */let a=t*(5.+6.*sd)+sd*40.;p+=vec3f(sin(a)*.22,s.d.y*(1.-pow(1.-t,1.6)),cos(a*1.3)*.22)*vec3f(t+.2,1.,t+.2)+wind*.8*t+(r*q.x+upw()*q.y)*s.d.x*(1.-.6*t);y=q.y;o.z=vec2f(1.);}
 let c=F.uVPn*vec4f(p,1.);o.p=c;o.u=vec2f(q.x,y);o.k=vec4f(t,sd,kind,0.);o.w=c.w;return o;}
@fragment fn fs(o:O)->@location(0) vec4f{let t=o.k.x;let sd=o.k.y;let T=F.uTime;let x=o.u.x;let y=o.u.y;let soft=sat((behind(o.p)-o.w)*2.+1.);
 if(o.k.z>1.5){let r=length(o.u);let g=smoothstep(1.,.15,r);let blink=.55+.45*sin(T*(17.+20.*sd)+sd*60.);return vec4f((CH[1].rgb*.42+CH[0].rgb*.10*(1.-t))*g*blink*(1.-t)*soft,g*.35*soft);}
 if(o.k.z>.5){let r=length(o.u);if(r>1.){discard;}let n=noise(o.u*.20+vec2f(sd*7.,sd*3.-t*.22)).r*.62+noise(o.u*.52+vec2f(sd*5.,-t*.5)).g*.38;let d=smoothstep(.40+.22*t,.86,n+.55*(1.-r)-.12)*smoothstep(0.,.18,t)*smoothstep(1.,.45,t)*soft;/* lit from the fire below while it is young */let under=smoothstep(.3,-.9,y)*(1.-t)*(1.-t);return vec4f((CH[3].rgb*.10+CH[2].rgb*.030*under*n)*d,d*.66);}
 // as wide as it is high in the world, so it billows and does not stand like grass. Two lots of noise, one bending the other
 let w=o.z.x;let h=o.z.y;let P=vec2f(x*w,y*h);let g=noise(vec2f(P.x*.55+sd*9.,P.y*.42-T*.62+sd*5.)).rg-.5;let q=x+g.x*(.35+1.5*y);let n=noise(vec2f(P.x*.62+g.y*.22+sd*3.1,P.y*.34-T*.80+sd*2.)).r*.62+noise(vec2f(P.x*1.7+g.x*.3+sd*7.,P.y*.95-T*1.5)).g*.38;
 let thin=mix(.95,.16,pow(y,.75));let f=1.-abs(q)/thin+(n-.5)*2.6-.55*y-.10-1.1*smoothstep(.30,1.,t);let body=smoothstep(.02,.55,f);let heat=f*(1.-.62*y)*(1.-.55*t);
 // black where it cools, violet, magenta, and a pale heart low down
 let c=CH[3].rgb*.45*body+CH[2].rgb*.085*smoothstep(.22,.70,heat)+CH[1].rgb*.060*smoothstep(.50,1.05,heat)+CH[0].rgb*.075*smoothstep(.95,1.55,heat)*(1.-t);return vec4f(c,body*.80)*soft*smoothstep(1.,.72,abs(x))*smoothstep(1.,.80,y)*smoothstep(.0,.16,y+(n-.5)*.2);}
