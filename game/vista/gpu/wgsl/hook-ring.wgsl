//#use common
// The blow that runs out over the ground from where they all come down (js/unique/hook-fx.js: ring, slam): a torn front of fire, embers combed out behind it, and the stone under it scorched. Laid on what is really seen there, before the fog: fMul darkens (and by day stains, where added light would be lost), fHot glows
struct R{p:vec4f,k:vec4f,o:vec4f}// where, when | how far it runs, its own number, how long the front lives, how strong | how long the scorch stays, -
@bind var<storage,read> S:array<R>;
@bind var<uniform> A:vec4f;
@bind var tD:texture_depth_2d;
struct O{@builtin(position) p:vec4f,@location(0) @interpolate(flat) i:u32}
fn day()->f32{return sat((F.uMoonCol.r-3.5)/8.);}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let s=S[i];let t=A.x-s.p.w;if(s.k.z<=0.||t<0.||t>=max(s.k.z,s.o.x)){return O(vec4f(2.,2.,2.,1.),i);}let x=select(-1.,1.,v==1u||v==2u||v==4u);let y=select(-1.,1.,v==2u||v==4u||v==5u);return O(F.uVP*vec4f(s.p.xyz+vec3f(x,0.,y)*s.k.x*1.25+vec3f(0.,.04,0.),1.),i);}
// r: metres from the middle; f: where the front is; n: how torn it is there; a: round, 0..1
struct H{r:f32,f:f32,n:f32,m:f32,u:f32,t:f32,ok:f32}
fn hit(o:O)->H{let s=S[o.i];let t=A.x-s.p.w;let d=textureLoad(tD,vec2i(o.p.xy),0);if(d>=1.){return H(0.,0.,0.,0.,0.,0.,0.);}let P=worldAt(o.p.xy/F.uRes,d);let e=P-s.p.xyz;/* what stands on the ground is not painted with it */if(abs(e.y)>.42){return H(0.,0.,0.,0.,0.,0.,0.);}let r=length(e.xz);let g=s.k.y*17.;let dir=e.xz/max(r,.001);
 let n=noise(dir*.55+g).r*.55+noise(dir*1.6+g*1.7+r*.05).g*.30+noise(e.xz*.55+g).b*.15;let m=noise(dir*2.3+g).g*.6+noise(dir*5.1-g+r*.02).r*.4;let u=sat(t/s.k.z);let f=s.k.x*(1.-pow(1.-u,2.6))*(.86+.30*(n-.5)*2.);return H(r,f,n,m,u,t,1.);}
@fragment fn fMul(o:O)->@location(0) vec4f{let h=hit(o);if(h.ok<.5){discard;}let s=S[o.i];let D=day();let k=min(s.k.w,1.3);
 /* the scorch: black in the middle, torn out in long rays, and it stays */let reach=min(h.f,s.k.x*(.40+.75*smoothstep(.35,.72,h.m)));let stay=select(0.,smoothstep(0.,.45,1.-h.t/max(s.o.x,.01)),s.o.x>0.);let burnt=smoothstep(reach,reach*.25,h.r)*stay*sat(k)*(.55+.45*smoothstep(.30,.60,h.m));
 /* the front: pressed dark right behind it */let w=.10+.34*h.u;let x=(h.r-h.f)/w;let front=exp(-x*x)*pow(1.-h.u,.8)*step(h.t,s.k.z)*sat(k);let behind_=smoothstep(-5.,-.6,x)*smoothstep(.1,-.5,x)*pow(1.-h.u,1.2)*step(h.t,s.k.z)*sat(k);
 let c=mix(vec3f(1.),mix(vec3f(.22,.16,.14),vec3f(.30,.20,.15),D),burnt*mix(.85,.62,D))*mix(1.,.55,behind_*.7)*mix(vec3f(1.),vec3f(1.65,.10,.035),front*D);return vec4f(c,1.);}
@fragment fn fHot(o:O)->@location(0) vec4f{let s=S[o.i];if(A.x-s.p.w>s.k.z){discard;}let h=hit(o);if(h.ok<.5){discard;}let w=.07+.26*h.u;let x=(h.r-h.f)/w;let old=1.-h.u;
 let edge=exp(-x*x*2.2)*smoothstep(.25,.62,h.m*.6+h.n*.6);/* what it combs out behind it */let trail=smoothstep(-1.,0.,(h.r-h.f)/(s.k.x*.42))*step(h.r,h.f)*smoothstep(.50,.78,h.m)*old;let heart=exp(-h.r*h.r*.9)*pow(old,4.);
 let c=mix(vec3f(5.5,.18,.02),vec3f(30.,10.,1.4),pow(old,3.)*exp(-x*x*5.))*edge*pow(old,1.25)+vec3f(2.2,.07,.01)*trail*old*old+vec3f(4.,.7,.1)*heart;return vec4f(c*s.k.w,0.);}
