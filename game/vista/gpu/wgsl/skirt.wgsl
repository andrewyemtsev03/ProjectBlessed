//#use clear
//#use see
//#use window
// The glass of the skirt, laid on the lit picture before it is smoothed over time, so that its thousand edges against the lead stand still. First each wall takes from what stands behind it (fMul), then it adds what is its own (fAdd):
// the fire inside spread in the pane, brightest where it stands right behind; lamps and the shrine mirrored in it, each pane a little askew. The far wall before the near one.
struct Now{M:mat4x4f,k:vec4f}// k: panes below this are gone
@bind var<uniform> A:Now;
@bind var<storage,read> S:array<f32>;
@bind var<storage,read> N0:array<f32>;
@bind var<storage,read> U:array<f32>;
@bind var tN:texture_2d<f32>;
@bind var tHim:texture_depth_2d;// he alone (see-fade.js: him)
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) n:vec3f,@location(2) u:vec2f}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{let i=v*3u;let w=A.M*vec4f(S[i],S[i+1u],S[i+2u],1.);return O(F.uVP*w,w.xyz,(A.M*vec4f(N0[i],N0[i+1u],N0[i+2u],0.)).xyz,vec2f(U[v*2u],U[v*2u+1u]));}
struct Pane{c:vec4f,N:vec3f,G:vec3f,V:vec3f,nv:f32,f:f32,t:vec3f}
fn pane(o:O)->Pane{let c=textureSample(tC,sRep,o.u);let t0=textureSample(tN,sRep,o.u).xyz*2.-1.;let dx=dpdx(o.w);let dy=dpdy(o.w);let ux=dpdx(o.u);let uy=dpdy(o.u);if(linZ(textureLoad(tD,vec2i(o.p.xy),0))<1./o.p.w-.003||c.a<A.k.x){discard;}
 let V=normalize(F.uCam-o.w);var G=normalize(o.n);if(dot(G,V)<0.){G=-G;}let r1=cross(dy,G);let r2=cross(G,dx);let T=r1*ux.x+r2*uy.x;let B=r1*ux.y+r2*uy.y;let iv=inverseSqrt(max(max(dot(T,T),dot(B,B)),1e-12));let N=normalize(T*iv*t0.x-B*iv*t0.y+G*t0.z);let nv=max(dot(N,V),.02);let f=.04+.96*pow(1.-nv,5.);
 /* blown and cut by hand: every pane has streaks, and slanting the way through is longer */let st=cloud3(vec3f(o.u*vec2f(23.,5.),.3)).r*.6+cloud3(vec3f(o.u*vec2f(61.,17.),.7)).g*.4;return Pane(c,N,G,V,nv,f,pow(max(c.rgb,vec3f(0.)),vec3f(1.05*mix(1.,1.6,1.-nv)))*(.72+.56*st));}
// how much of a pane is left where the hero stands behind it: it opens round him as her iron and cloth do (material.js: see), but glass has no grain, it only clears
fn left(o:O)->f32{if(F.uSee.y<=0.){return 1.;}let b=seeBody(o.p.xy/F.uRes);/* and over his own shape wholly, as every body does: no rest of it, it burns too brightly (see-join.wgsl: heAt) */let d=textureLoad(tHim,vec2i(o.p.xy),0);let he=select(0.,smoothstep(0.,.05,linZ(d)-1./o.p.w)*smoothstep(0.,.5,F.uSee.y),d<1.);return 1.-max(he,F.uSee.y*b.x*smoothstep(.25,.65,b.z-1./o.p.w));}
@fragment fn fMul(o:O)->@location(0) vec4f{let p=pane(o);return vec4f(mix(vec3f(1.),p.t*(1.-p.f)*.96,left(o)),1.);}
@fragment fn fAdd(o:O)->@location(0) vec4f{let nx=fwidth(o.n);let p=pane(o);let N=p.N;let V=p.V;let R=reflect(-V,N);let heart=i32(W.h.w);let P=o.w;var a=vec3f(0.);let rough=max(.05,min(length(nx)*.5,.3));
 if(p.f>.075){a+=mirrorOf(P+p.G*.02,R,.06,heart)*p.f*1.1;}else{a+=bounce(P,R,V).rgb*p.f;}
 if(heart>=0){let D=L[heart].p.xyz-P;let d2=dot(D,D);let l=D/sqrt(d2);let E=L[heart].c.rgb*atten(d2+L[heart].p.w,L[heart].c.w);let f=sat(dot(-V,l));let g=dot(-V,l)*.5+.5;a+=p.t*E*(.045+.30*pow(g,5.)+1.35*pow(f,14.));}
 a+=gleams(P+p.G*.01,N,V,rough,heart)*1.0;
 // lamps behind it shine through, and all of them wake it a little
 for(var k=0;k<3;k++){let i=W.l[k];if(i<0){continue;}let D=L[i].p.xyz-P;let d2=dot(D,D);if(d2>L[i].c.w*L[i].c.w){continue;}let l=D/sqrt(d2);let E=L[i].c.rgb*atten(d2+L[i].p.w,L[i].c.w);a+=p.t*E*(.018+.20*pow(sat(dot(-V,l)),8.)*select(0.,1.,dot(p.G,l)<0.));}
 let l=left(o);return ok4(vec4f(min(a,vec3f(20.))*l*l*l*l/* it burns so brightly that half of it is as good as all: right round him it sinks, and he stands out */,0.));}
