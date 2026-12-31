//#use sprite
// The streaks Death sheds: smoke that left him at some place, carried on by the air since then (js/unique/harvester-wisps.js moves the points). A strip through the points of each, that always shows its flat side; within it the threads of harvest-noise.wgsl, which tear as they age
struct Pt{p:vec4f,/* place, half its width */a:vec4f}// age 0..1, how thick, metres along it, which one
@bind var<storage,read> S:array<Pt>;
@bind var<storage,read> I:array<vec2u>;// from far to near: a point, and bits: 1 the first of its streak, 2 the last but one
struct Now{t:vec4f}// seconds, how bright, -, -
@bind var<uniform> A:Now;
@bind var tS:texture_3d<f32>;
@bind var tC:texture_2d<f32>;// the body, and how far away it is
@bind var tZ:texture_2d<f32>;
struct O{@builtin(position) p:vec4f,@location(0) q:vec4f,@location(1) a:vec4f,@location(2) l:vec3f,@location(3) w:vec3f,@location(4) n:vec3f}
fn cr(a:vec4f,b:vec4f,c:vec4f,d:vec4f,u:f32)->vec4f{return b+.5*u*(c-a+u*(2.*a-5.*b+4.*c-d+u*(3.*(b-c)+d-a)));}
fn lit(p:vec3f)->vec3f{var c=vec3f(0.);for(var i=0;i<i32(F.uLN);i++){let D=L[i].p.xyz-p;let d2=dot(D,D);let rg=L[i].c.w;if(d2>rg*rg){continue;}c+=L[i].c.rgb*atten(d2+.35,rg);}let l=luma(c);return mix(c,vec3f(l),.62)/(1.+l*.95);}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) n:u32)->O{let e=I[n];let i=e.x;if(i==0xffffffffu){var o:O;o.p=vec4f(2.,2.,2.,1.);return o;}let b=S[i];let c=S[i+1u];let a=select(S[i-min(i,1u)].p,b.p*2.-c.p,(e.y&1u)!=0u);let d=select(S[min(i+2u,arrayLength(&S)-1u)].p,c.p*2.-b.p,(e.y&2u)!=0u);
 let q=corner(v%6u);let u=(f32(v/6u)+q.y*.5+.5)/3.;let m=cr(a,b.p,c.p,d,u);let m2=cr(a,b.p,c.p,d,u+.02);let m0=cr(a,b.p,c.p,d,u-.02);let w=max(mix(b.p.w,c.p.w,u),.004);let e2=normalize(F.uCam-m.xyz);var x=cross(m2.xyz-m0.xyz,e2);x=x/max(length(x),1e-5);let p=m.xyz+x*q.x*w;
 var o:O;o.p=F.uVPn*vec4f(p,1.);o.q=vec4f(q.x,mix(b.a.z,c.a.z,u),w,0.);o.a=mix(b.a,c.a,u);o.a.w=b.a.w;o.l=lit(m.xyz);o.w=p;o.n=x;return o;}
const VI=vec3f(.25,.040,.60);const HOT=vec3f(1.55,.30,2.3);
fn thread(u:vec3f)->vec4f{return textureSampleLevel(tS,sRep,u,0.);}
@fragment fn fs(o:O)->@location(0) vec4f{let x=o.q.x;let y=o.q.y;let age=o.a.x;let s=o.a.w;let T=A.t.x;
 /* first what stands before it: most of what lies on Death himself or behind him is not worked out at all */let z=behind(o.p);let me=o.p.w;let near=smoothstep(0.,.22,z-me);let i=vec2i(o.p.xy*vec2f(textureDimensions(tC))/F.uOut);let c0=textureLoad(tC,i,0);let z0=textureLoad(tZ,i,0);let bz=z0.r/max(z0.a,1e-3);let rw=normalize(o.w-F.uCam);let cover=c0.a*smoothstep(-.05,.30,me/max(dot(rw,fwd()),1e-3)-bz);let free=(1.-.92*c0.a)*near*(1.-cover)*smoothstep(.0,.12,o.a.y);if(free<.003){discard;}
 /* drawn out along the way it went: a handful of threads side by side, that part from each other with age */let W=o.q.z;let b=thread(vec3f(x*W*.35+s*7.31,y*.16-T*.02,s*3.7));let u=vec3f(x*(W*.55+.05)+(b.a-.5)*.42*(.5+age),y*.36+(b.r-.5)*.14,s*5.3+T*.03);let k=thread(u);let k2=thread(u*vec3f(2.5,2.1,2.)+vec3f(.2,.5,.1));let H=k.b*.65+k2.b*.35;
 let body=1.-x*x;let f=body*1.25-.50+(H-.42)*2.6-age*1.2-(1.-o.a.y)*1.3;let d=smoothstep(0.,1.25,f)*body;if(d<.004){discard;}
 /* round, as far as light goes: the crest of each thread catches it, the hollow between is black */let e=thread(u+vec3f(.016,0.,0.));let sl=clamp((e.b-k.b)*3.2-x*.6,-1.,1.);let n=normalize(-o.n*sl+normalize(F.uCam-o.w)*.7);let up=sat(dot(n,normalize(F.uMoonDir*.7+vec3f(0.,.7,0.)))*.55+.45);var sk=F.uSkyZ*.75+F.uSkyH*.45+F.uFlake*2.2+F.uMoonCol*.10;sk=mix(sk,luma(sk)*vec3f(.98,.96,1.16),.7);
 let cr=smoothstep(.10,.70,H);var c=mix(vec3f(.0035,.003,.005),vec3f(.052,.045,.066),cr*cr*cr)*(sk*up*up*5.5+o.l*(.35+.65*sat(-n.y*.5+.5))*1.1);
 /* near where it left him the fire is still in it */let em=smoothstep(.24,.03,H)*smoothstep(.45,.0,age)*smoothstep(.15,.7,body);c+=(VI*.45+HOT*.25*em)*em*A.t.y;c+=VI*.030*(1.-age)*(1.-age)*(.10+cr*cr)*A.t.y;
 let h=F.uDraft.xyz+vec3f(0.,.95,0.)-F.uCam;let kk=dot(h,rw);var d3=rw*kk-h;d3.y-=clamp(d3.y,-.8,.8);let hide=1.-.92*(1.-smoothstep(.45,1.15,length(d3)))*step(me,kk+1.2);
 let al=d*.85*min(1.,o.a.y)*free*hide;return vec4f(c,1.)*al;}
