//#use sprite
// The way of the Widow's Hook through the air (js/unique/hook-fx.js). Four things on one line that was really flown, drawn one over the other:
//  0 the chain's way a few thin streaks where links went, close behind the fire, gone at once. No sheet
//  3 the curtain     flames that stand up out of that line and tear, with smoke over their tips
//  1 the fire        a comet: sharp on the side of the hero, on the outer side torn tongues that lean back the way it came, smoke at their ends
//  2 the core        white hot behind the iron, a few metres long, then a thread that breaks
// It is eaten away from its old end by the same grain that shapes it, so that nothing of it fades as a whole or ends in a line. All of it covers as well as shines: on snow and on sunny stone light alone would not be seen.
struct K{p:vec4f,i:vec4f,m:vec4f}// where, how long ago 0..1 | which way the chain ran to his hand, how hot | metres flown, m/s, its own number, how many metres of the chain smear the air behind it
@bind var<storage,read> S:array<K>;
const N=128u;
// under a high sun the ground is so bright that light laid over it is lost: there everything covers more and burns deeper. 0 by night, 1 in the desert
fn day()->f32{return sat((F.uMoonCol.r-3.5)/8.);}
struct O{@builtin(position) p:vec4f,@location(0) u:vec4f,@location(1) m:vec4f,@location(2) @interpolate(flat) l:u32}
fn scr(p:vec3f)->vec4f{return F.uVPn*vec4f(p,1.);}
// what flies between him and the eye steps back a little, so that he stays seen
fn clearOf(p:vec3f)->f32{let e=p-F.uCam;let far=length(e);let f=e/max(far,.01);let h=F.uSubj.xyz+vec3f(0.,1.,0.)-F.uCam;let t=dot(h,f);var d=f*t-h;d.y-=clamp(d.y,-.9,.9);return select(1.,mix(.22,1.,smoothstep(.30,1.05,length(d))),far<t+.5);}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) n:u32)->O{var o:O;o.p=OFF;let L=(n+3u)%4u;let b=(n/4u)*N;/* the curtain first, everything else before it */var T=array<vec2u,6>(vec2u(0u,0u),vec2u(1u,0u),vec2u(0u,1u),vec2u(1u,0u),vec2u(1u,1u),vec2u(0u,1u));let t=T[v%6u];let j=v/6u;
 if(S[b+j].p.w>=1.){return o;}/* the older end of the piece is dead */let i=j+t.x;let k=S[b+i];let a=sat(k.p.w);let side=f32(t.y);o.l=L;/* metres behind the iron, and how far it had flown there: it begins as thin as it ends */let dh=S[b].m.x-k.m.x;let born=smoothstep(.0,2.2,k.m.x);
 if(L==0u){/* where the hook flies along the picture's lower edge, or under it, torn threads of fire reach further in, towards him */let e0=scr(k.p.xyz);let gone=smoothstep(-.42,-.74,e0.y/max(e0.w,.3))*step(.3,e0.w);let w=max(k.m.w*.62,mix(.3,2.4*(1.-.35*a),gone));let y=side*1.04-.04;let p=k.p.xyz+k.i.xyz*w*y;let c=scr(p);if(c.w<.3){return o;}o.p=c;o.u=vec4f(y,a,k.m.x,c.w);o.m=vec4f(k.i.w*clearOf(p)*born*smoothstep(0.,.3+3.0*side,dh),k.m.z,w*y,gone);return o;}
 if(L==3u){/* it leans outwards, and back the way it came */let up=mix(-.22,1.55*(.30+.70*sqrt(a))*sqrt(clamp(k.i.w,.05,1.4))*(.35+.65*born),side);let bk=S[b+min(i+6u,N-1u)].p.xyz-k.p.xyz;let p=k.p.xyz+vec3f(0.,up,0.)-vec3f(k.i.x,0.,k.i.z)*.55*side*sqrt(a)+vec3f(bk.x,0.,bk.z)*side*.9;let c=scr(p);if(c.w<.3){return o;}o.p=c;o.u=vec4f(side,a,k.m.x,c.w);o.m=vec4f(k.i.w*clearOf(p)*smoothstep(.25,1.6,dh)*sat(k.m.w*1.5)*born,k.m.z,k.m.y,0.);return o;}
 let c=scr(k.p.xyz);let c0=scr(S[b+max(i,1u)-1u].p.xyz);let c1=scr(S[b+min(i+1u,N-1u)].p.xyz);if(c.w<.3||c0.w<.3||c1.w<.3){return o;}var d=(c1.xy/c1.w-c0.xy/c0.w)*F.uOut;let l=length(d);d=select(vec2f(1.,0.),d/max(l,1e-5),l>1e-3);
 /* which side of the line is the outer one, as it is seen */let ou=scr(k.p.xyz-k.i.xyz*.4);let sg=select(-1.,1.,dot((ou.xy/max(ou.w,.3)-c.xy/c.w)*F.uOut,vec2f(-d.y,d.x))>=0.);
 let r=select((.026+.115*pow(1.-a,3.4))*smoothstep(0.,.65,dh)*mix(.10,1.,born),.98*smoothstep(-.05,1.3,dh)*mix(1.,.42,pow(a,.8))*mix(.25,1.,born),L==1u)*sqrt(clamp(k.i.w,.1,2.));let px=max(r*F.uP[1].y*F.uOut.y*.5/c.w,select(1.4,3.,L==1u));let x=side*2.-1.;
 o.p=vec4f(c.xy+vec2f(-d.y,d.x)*x*px/F.uOut*2.*c.w,c.zw);o.u=vec4f(x*sg,a,k.m.x,c.w);o.m=vec4f(k.i.w*select(mix(.6,1.,clearOf(k.p.xyz)),clearOf(k.p.xyz),L==1u),k.m.z,k.m.y,dh);return o;}
// how fire looks at a heat 0..1
fn burns(h:f32)->vec3f{return mix(mix(vec3f(.75,.006,.002),vec3f(5.6,.50,.035),smoothstep(.0,.50,h)),vec3f(13.,4.3,.55),smoothstep(.50,1.05,h));}
@fragment fn fs(o:O)->@location(0) vec4f{let z=behind(o.p);let a=o.u.y;let s=o.u.z;let q=o.m.y;let k=sat(o.m.x);let old=1.-a;let D=day();
 if(o.l==0u){let soft=sat((z-o.u.w)*5.+.5);let y=o.u.x;let m=o.m.z;let hair=noise(vec2f(s*.050-q-m*.05,m*1.15+q)).r;let line=noise(vec2f(s*.028+q*2.,m*2.9+a*.2)).b;let big=noise(vec2f(s*.12+q*5.-a*.4,m*.24+a*.35)).b;let far=o.m.w*smoothstep(.10,.45,y);
  let cut_=.60+.30*a+.10*y;let thread=smoothstep(cut_,cut_+.12,hair*.42+line*.40+big*.24+.10*exp(-m*2.));let g=thread*smoothstep(-.04,.02,y)*pow(sat(1.-y),mix(1.7,.9,far))*pow(old,2.1)*k*soft*(.85+.5*D);let hot=sat(exp(-m*1.7)*old*1.2);return vec4f(mix(vec3f(1.3,.012,.003),vec3f(7.5,.95,.08),hot)*g*(1.+1.4*D),g*mix(.5,.95,D));}
 if(o.l==3u){let soft=sat((z-o.u.w)*4.+.8);let y=o.u.x;let t0=noise(vec2f(s*.055+q,y*.16-a*.40)).b-.5;let t1=noise(vec2f(s*.125+q*3.+t0*.10,y*.26-a*.62+q)).r;let t2=noise(vec2f(s*.31+q+t0*.2,y*.55-a*1.25)).g;let t3=noise(vec2f(s*.71-q,y*1.05-a*2.1)).b;let n=t1*.50+t2*.34+t3*.16;let foot=smoothstep(0.,.14,y);let e=.33+.42*y+.34*a;let body=smoothstep(e,e+.10,n);let g=body*foot*smoothstep(1.,.80,y)*smoothstep(.0,.06,a)*sat(old*2.4)*k*soft;let hot=sat((n-e)*3.6)*old;
  /* smoke over the tips: it takes a little red from below */let sm=smoothstep(e-.20,e+.02,n)*(1.-body)*foot*smoothstep(1.,.62,y)*sat(old*1.8)*smoothstep(.0,.12,a)*k*soft*mix(.55,.80,D);return vec4f(burns(hot)*g*mix(.62,1.5,D)+vec3f(.085,.012,.006)*sm*old,sat(max(g*mix(.55,.97,D),sm)));}
 let x=o.u.x;let soft=sat((z-o.u.w)*7.+.8);
 if(o.l==1u){let y=x+.30;/* the line itself lies towards the inner side */let r=select(-y*3.2,y*.80,y>0.);let w0=noise(vec2f(s*.060+q*2.,y*.12-a*.3)).b-.5;let n1=noise(vec2f(s*.105+q*7.+y*.085+w0*.10,y*.20-a*.70)).r;let n2=noise(vec2f(s*.27+y*.20+w0*.16,y*.46-a*1.3+q)).g;let n3=noise(vec2f(s*.66+y*.33,y*.95-a*2.2)).b;let n=n1*.50+n2*.33+n3*.17;
  let e=.12+.52*r+.46*a;let body=smoothstep(e,e+.13,n);let edge=smoothstep(1.,.86,abs(x));let g=body*edge*sat(old*2.6)*k*soft;let hot=sat((n-e)*2.5-.20*a)*mix(1.,.25,a);
  let sm=smoothstep(e-.24,e+.03,n)*(1.-body)*edge*step(0.,y)*sat(old*1.7)*k*soft*mix(.60,.88,D);return vec4f(burns(hot)*g*mix(.80,1.25,D)+vec3f(.10,.013,.006)*sm*old,sat(max(g*mix(.72,1.1,D),sm)));}
 /* white and whole in front; behind it the line frays, wanders and breaks into threads */let y=x+(noise(vec2f(s*.10+q,.3)).r-.5)*1.5*a;let r=y*y;let thread=noise(vec2f(s*.19+q*3.,x*.32+.2)).g*.6+noise(vec2f(s*.61,x*.5+q)).r*.4;let w=exp(-o.m.w*.46)*old;let g=pow(sat(1.-r),1.4)*mix(1.,smoothstep(.36+.24*a,.52+.26*a,thread),smoothstep(.06,.34,a))*k*smoothstep(.10,.40,k)*soft*smoothstep(1.,.86,abs(x))*smoothstep(.05,.45,old);
 let hot=mix(mix(vec3f(3.6,.05,.01),vec3f(15.,3.4,.42),smoothstep(.06,.40,w)),mix(vec3f(34.,17.,6.),vec3f(24.,9.,1.8),D),smoothstep(mix(.42,.50,D),.92,w)*smoothstep(1.,.10,r));return vec4f(hot*g,sat(g*mix(1.05,1.5,D)));}
