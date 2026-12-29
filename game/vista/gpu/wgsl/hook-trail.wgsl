//#use sprite
// The way of the Widow's Hook through the air (js/unique/hook-fx.js). Three things on one line that was really flown, drawn one over the other:
//  0 the afterimage  a torn sheet of crimson between the hook and the chain behind it, in the plane it was swung in
//  1 the fire        ragged red round the line, licking off it the way it came from
//  2 the core        white where the iron is this moment, thick there, thinner and redder the longer ago
// All of it covers a little as well as shines: on snow and on sunny stone light alone would not be seen.
struct K{p:vec4f,i:vec4f,m:vec4f}// where, how long ago 0..1 | which way the chain ran to his hand, how hot | metres flown, m/s, its own number, -
@bind var<storage,read> S:array<K>;
const N=128u;
// under a high sun the ground is so bright that light laid over it is lost: there everything covers more and burns deeper. 0 by night, 1 in the desert
fn day()->f32{return sat((F.uMoonCol.r-3.5)/8.);}
struct O{@builtin(position) p:vec4f,@location(0) u:vec4f,@location(1) m:vec4f,@location(2) @interpolate(flat) l:u32}
fn scr(p:vec3f)->vec4f{return F.uVPn*vec4f(p,1.);}
// what flies between him and the eye steps back a little, so that he stays seen
fn clearOf(p:vec3f)->f32{let e=p-F.uCam;let far=length(e);let f=e/max(far,.01);let h=F.uSubj.xyz+vec3f(0.,1.,0.)-F.uCam;let t=dot(h,f);var d=f*t-h;d.y-=clamp(d.y,-.9,.9);return select(1.,mix(.22,1.,smoothstep(.30,1.05,length(d))),far<t+.5);}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) n:u32)->O{var o:O;o.p=OFF;let L=n%3u;let b=(n/3u)*N;var T=array<vec2u,6>(vec2u(0u,0u),vec2u(1u,0u),vec2u(0u,1u),vec2u(1u,0u),vec2u(1u,1u),vec2u(0u,1u));let t=T[v%6u];let j=v/6u;
 if(S[b+j].p.w>=1.){return o;}/* the older end of the piece is dead */let i=j+t.x;let k=S[b+i];let a=sat(k.p.w);let side=f32(t.y);o.l=L;
 if(L==0u){let w=mix(1.55,.75,a);let y=side*1.06-.06;let p=k.p.xyz+k.i.xyz*w*y;let c=scr(p);if(c.w<.3){return o;}o.p=c;o.u=vec4f(y,a,k.m.x,c.w);o.m=vec4f(k.i.w*clearOf(p),k.m.z,k.m.y,0.);return o;}
 let c=scr(k.p.xyz);let c0=scr(S[b+max(i,1u)-1u].p.xyz);let c1=scr(S[b+min(i+1u,N-1u)].p.xyz);if(c.w<.3||c0.w<.3||c1.w<.3){return o;}var d=(c1.xy/c1.w-c0.xy/c0.w)*F.uOut;let l=length(d);d=select(vec2f(1.,0.),d/max(l,1e-5),l>1e-3);
 /* pointed in front, thick at once behind it, and long in going */let head=smoothstep(0.,.035,a+.006);let r=select(.030+.125*pow(1.-a,2.2),.62*mix(.62,1.,sqrt(a))*(1.-.55*a),L==1u)*mix(.35,1.,head)*sqrt(clamp(k.i.w,.1,2.));let px=max(r*F.uP[1].y*F.uOut.y*.5/c.w,select(1.5,3.,L==1u));let x=side*2.-1.;
 o.p=vec4f(c.xy+vec2f(-d.y,d.x)*x*px/F.uOut*2.*c.w,c.zw);o.u=vec4f(x,a,k.m.x,c.w);o.m=vec4f(k.i.w*select(mix(.6,1.,clearOf(k.p.xyz)),clearOf(k.p.xyz),L==1u),k.m.z,k.m.y,0.);return o;}
@fragment fn fs(o:O)->@location(0) vec4f{let z=behind(o.p);let a=o.u.y;let s=o.u.z;let q=o.m.y;let k=sat(o.m.x);let old=1.-a;let D=day();
 if(o.l==0u){let soft=sat((z-o.u.w)*5.+.5);let y=o.u.x;/* many fine smears along the way, never a flat band: each its own length, and holes that grow */let fine=noise(vec2f(s*.021+q,y*.83+q*3.)).g;let hair=noise(vec2f(s*.05-q,y*2.7+q)).r;let big=noise(vec2f(s*.13+q*5.,y*.21+a*.10)).b;let body=smoothstep(mix(.30,.62,a),mix(.52,.86,a),fine*.50+hair*.42+big*.22+.10*(1.-y)-.04);let edge=smoothstep(-.06,.01,y)*pow(sat(1.-y),1.7);let g=min(body*edge*pow(old,mix(1.25,.9,D))*k*soft*(1.+.7*D),1.);let near=exp(-max(y,0.)*7.);
  return vec4f(mix(vec3f(.42,.0,.004),vec3f(3.4,.05,.012),near*old*old)*g*(1.+2.6*D),g*mix(.62,.93,D));}
 let x=o.u.x;let soft=sat((z-o.u.w)*7.+.8);
 if(o.l==1u){let lick=noise(vec2f(s*.085+q*7.,x*.24+a*.55)).r*.6+noise(vec2f(s*.23-a*.4,x*.55+q)).g*.4;let r=abs(x);let body=smoothstep(.22+.62*r+.36*a,.56+.52*r+.34*a,lick+.42*(1.-r));let f=exp(-r*r*3.4);let g=(body*.85+.42*old*exp(-r*r*16.))*f*pow(old,1.35)*k*soft*smoothstep(1.,.8,r)*(1.+.8*D);
  return vec4f(mix(vec3f(1.15,.002,.0),vec3f(7.5,.30,.04),exp(-r*r*12.)*old*old*old)*g*(1.+1.3*D),sat(g*mix(.62,1.15,D)));}
 /* white and whole in front; behind it the line frays, wanders and breaks into threads */let y=x+(noise(vec2f(s*.10+q,.3)).r-.5)*1.5*a;let r=y*y;let thread=noise(vec2f(s*.19+q*3.,x*.32+.2)).g*.6+noise(vec2f(s*.61,x*.5+q)).r*.4;let rag=mix(1.,smoothstep(.30+.30*a,.52+.28*a,thread),smoothstep(.10,.45,a));let g=pow(sat(1.-r),1.4)*rag*k*soft*smoothstep(1.,.86,abs(x));let w=pow(old,2.4);let hot=mix(mix(vec3f(4.2,.03,.01),vec3f(13.,1.5,.28),smoothstep(.12,.55,w)),vec3f(38.,27.,20.),smoothstep(mix(.36,.52,D),mix(.80,.96,D),w)*smoothstep(1.,.15,r));return vec4f(hot*g*smoothstep(0.,.22,old),sat(g*mix(1.1,1.6,D))*smoothstep(0.,.3,old));}
