//#use common
// Where somebody comes down in the sun: the slab under him is broken. Cracks run out from the blow, the pieces between them have tipped a little and take the light differently, in the middle it is crushed. Laid on what is seen there, before the fog, by multiplying (js/unique/hook-fx.js)
struct C{p:vec4f,k:vec4f,o:vec4f}// where, when | how far it reaches, its own number, how long it lasts, how strong | -
@bind var<storage,read> S:array<C>;
@bind var<uniform> A:vec4f;
@bind var tD:texture_depth_2d;
struct O{@builtin(position) p:vec4f,@location(0) @interpolate(flat) i:u32}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let s=S[i];let t=A.x-s.p.w;if(s.k.z<=0.||t<0.||t>=s.k.z){return O(vec4f(2.,2.,2.,1.),i);}let x=select(-1.,1.,v==1u||v==2u||v==4u);let y=select(-1.,1.,v==2u||v==4u||v==5u);return O(F.uVP*vec4f(s.p.xyz+vec3f(x*s.k.x,.04,y*s.k.x),1.),i);}
fn h(n:f32)->f32{return fract(sin(n*91.17+3.1)*43758.55);}
@fragment fn fs(o:O)->@location(0) vec4f{let s=S[o.i];let d=textureLoad(tD,vec2i(o.p.xy),0);if(d>=1.){discard;}let P=worldAt(o.p.xy/F.uRes,d);let e=P-s.p.xyz;if(abs(e.y)>.20){discard;}let R=s.k.x;let g=s.k.y*37.;let wob=(noise(e.xz*.37+g).rg-.5)*.34+(noise(e.xz*1.3+g).rg-.5)*.10;let q=e.xz+wob*R*.55;let r=length(q)/R;if(r>1.){discard;}
 /* it runs out in the first moments */let t=A.x-s.p.w;let out=.35+.75*smoothstep(0.,.09,t);let fade=smoothstep(0.,.30,1.-t/s.k.z);
 let N=9.;let an=atan2(q.y,q.x)/6.2832*N+N;/* the long cracks, unevenly set */let i0=floor(an);var best=9.;var far=0.;for(var j=-1;j<=1;j++){let i=i0+f32(j);let c=i+.5+(h(i%N+g)-.5)*.75;let dd=(an-c)/N*6.2832*r*R;if(abs(dd)<abs(best)){best=dd;far=.55+.45*h(i%N+g+5.);}}
 let w=.055*R*(1.-r/far)+.007;var crack=smoothstep(w+.014,w*.45,abs(best))*step(r,far)*smoothstep(out,out-.08,r);
 /* and round them short ones that join two and two */let sec=floor(an);let r1=.30+.16*h(sec+g+11.);let r2=.60+.20*h(sec+g+23.);let ring=min(abs(r-r1)/.7,select(9.,abs(r-r2),h(sec+g+31.)>.35));crack=max(crack,smoothstep(.040,.014,ring)*smoothstep(out,out-.08,r)*.9);
 let id=sec*3.+step(r1,r)+step(r2,r)+g;let tip=mix(.50,1.30,h(id*1.7));let inside=smoothstep(.86,.62,r)*smoothstep(out+.04,out-.05,r);let crush=smoothstep(.30,.05,r+(noise(e.xz*.9+g).b-.5)*.3);let k=fade*s.k.w;
 return vec4f(vec3f(mix(1.,mix(1.,tip,inside)*mix(1.,.34,crush),k))*mix(vec3f(1.),vec3f(.10,.075,.065),crack*k),1.);}
