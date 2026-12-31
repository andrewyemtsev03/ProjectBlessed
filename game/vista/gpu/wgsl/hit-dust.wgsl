//#use hit-at
// The breath that goes up where he is struck: ground bone, old dust out of oak, powdered glass, the red mist of a wound. Round and torn, lit from the side the light is on, and gone before anybody asks what it was
@bind var<storage,read> H:array<Hit>;
@bind var<storage,read> G:array<Got>;
const EACH=14u;
struct O{@builtin(position) p:vec4f,@location(0) q:vec2f,@location(1) @interpolate(flat) k:vec4f,@location(2) @interpolate(flat) i:u32,@location(3) @interpolate(flat) c:vec4f,@location(4) @interpolate(flat) r:vec2f,@location(5) @interpolate(flat) s:f32}// k: its own number, age, how thick, how wide | c what it is made of
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) n:u32)->O{var o:O;o.p=OFF;let i=n/EACH;let j=n%EACH;let h=H[i];if(h.b.w<=0.){return o;}let g=G[i];let kind=h.c.y;let r=h4(h.c.z+2.9,f32(j));let r2=h4(h.c.z+4.1,f32(j)+.21);let pw=sqrt(min(h.b.w,3.));let kill=h.c.w;
 /* the last of them go up from the ground under him, when the blow was a heavy one */let foot=j>=9u;if((foot&&(h.b.w<1.7||h.t.w>.5))||(!foot&&f32(j)>3.5+3.*min(h.b.w,1.5)+3.*kill)){return o;}
 let life=select(.26+.30*r.x+.14*kill,.50+.45*r.x,foot);let t=h.a.w-r2.x*.03;let u=t/life;if(t<=0.||u>=1.){return o;}
 var al=vec4f(.48,.42,.32,.52);var size=.13+.13*r.y;if(kind==FLESH){al=vec4f(.085,.0050,.0036,.55);size=.09+.10*r.y;}else if(kind==OAK){al=vec4f(.34,.25,.17,.50);}else if(kind==GLASS){al=vec4f(.55,.62,.58,.34);size*=.8;}else if(kind==HORN){al=vec4f(.50,.45,.36,.60);}else if(kind==IRON){al=vec4f(.13,.11,.10,.42);size*=.8;}else if(kind==STRAW){al=vec4f(.46,.36,.20,.50);}
 /* what has left him goes its own way, however far he himself is thrown */let q0=g.p.xyz;let N=g.n.xyz;let W=h.b.xyz;var src=q0;var d=normalize(W*.9+N*.7+h.e.xyz*(r.z*2.-1.)*.9+vec3f(0.,.35,0.)+(r2.yzw-.5)*.9)*(1.+3.6*r.w)*mix(.7,1.2,sat(pw-.4));
 if(foot){al=vec4f(.40,.35,.28,.42);let a=(f32(j-9u)+r.x*.8)*1.2566;src=vec3f(q0.x,h.c.x+.12,q0.z);d=vec3f(sin(a),.16,cos(a))*(2.4+1.6*r.w);size=.22+.14*r.y;}
 let e=(1.-exp(-5.5*t))/5.5;let P=src+d*e+vec3f(0.,.12*t,0.);let z=size*(.55+1.5*pow(u,.45))*mix(.85,1.25,sat(pw-.6))*great(h);let c=corner(v);let a=r2.w*6.283;let q=vec2f(c.x*cos(a)-c.y*sin(a),c.x*sin(a)+c.y*cos(a));o.p=F.uVPn*vec4f(P+(right()*c.x+upw()*c.y)*z+normalize(F.uCam-P)*z*.45,1.);o.q=c;o.s=sun(P);o.r=vec2f(cos(a),sin(a));o.k=vec4f(r.x*9.+f32(j),u,al.w,z);o.c=vec4f(al.rgb,select(0.,1.,kind==FLESH&&!foot));o.i=i;return o;}
@fragment fn fs(o:O)->@location(0) vec4f{let l=length(o.q);if(l>=1.){discard;}let g=G[o.i];let z=behind(o.p)-1./o.p.w;let q=vec2f(o.q.x*o.r.x-o.q.y*o.r.y,o.q.x*o.r.y+o.q.y*o.r.x);let u=o.k.y;let n=cloud3(vec3f(q*.42+o.k.x*1.7,o.k.x*.31+u*.16)).rg;let m=cloud3(vec3f(q*1.15+o.k.x*.9,u*.35+o.k.x)).rg;let b=n.x*.62+m.x*.38;
 /* it tears from its rim inwards */let d=sat((1.-l*l)*1.25-(b-.30)*1.55-u*.75);let a=(1.-exp(-d*2.3))*o.k.z*sat((z+o.k.w*.45)*2.2/o.k.w)*(1.-smoothstep(.55,1.,u));if(a<.004){discard;}
 let hgt=sqrt(max(1.-l*l,0.));let N=normalize(right()*(o.q.x+(m.y-.5)*1.3)+upw()*(o.q.y+(n.y-.5)*1.3)-fwd()*(hgt+.15));let E=on(g,N,o.s)/PI;let c=E*o.c.rgb*mix(1.35,.75,d)*(1.+.8*o.c.w);return ok4(vec4f(c*a,a));}
