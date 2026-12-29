//#use frost
// The ice that stands out from the frozen: icicles, shards, the crust round their feet. While it holds they grow and stand; when it lets go every one breaks off where it is, flies, tumbles, lies on the ground and melts. All of it follows from its twelve numbers and the time
struct S{p:vec4f,n:vec4f,k:vec4f}
@bind var<storage,read> B:array<S>;
@bindU var tGo:texture_2d<f32>;// how high one stands
@bind var<uniform> R:array<vec4f,2>;
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) a:vec4f,@location(2) b:vec4f,@location(3) c:vec3f,@location(4) @interpolate(flat) k:vec4f,@location(5) h:f32}
fn floorAt(p:vec3f,y:f32)->f32{let u=(p.xz-R[0].xy)*R[0].zw;if(any(u<vec2f(0.))||any(u>=vec2f(1.))){return y;}let h=textureLoad(tGo,vec2i(u*vec2f(textureDimensions(tGo))),0).r;return select(-40.,h,h>-900.);}
fn turned(v:vec3f,ax:vec3f,a:f32)->vec3f{let c=cos(a);let s=sin(a);return v*c+cross(ax,v)*s+ax*dot(ax,v)*(1.-c);}
struct At{o:vec3f,spin:f32,s:f32}
fn at(b:S,f:Foe,back:f32,h:vec4f,floor:f32)->At{let base=f.at.xyz+b.p.xyz;let t=A.k.x-back;let g=smoothstep(0.,.10+.14*h.x,t-b.p.w);let len=b.n.w;if(f.t.z<0.){return At(base,0.,select(g,0.,b.k.x==2.));}
 let s=f.t.z-back-b.k.w;if(s<=0.){return At(base,0.,select(g,0.,b.k.x==2.));}let chip=b.k.x==2.;let dies=f.t.w>1.5;if(chip&&!dies&&h.x>.35){return At(base,0.,0.);}
 let out=normalize(vec3f(b.n.x,max(b.n.y,0.),b.n.z)+vec3f(1e-3));var v=out*mix(.5,select(1.5,2.6,chip),h.y)+vec3f(h.z-.5,.35+select(.7,1.7,chip)*h.w,h.x-.5)*1.1;if(b.k.x==0.){v=vec3f(h.y-.5,-.2,h.z-.5)*.6;}if(b.k.x==3.){v=vec3f(out.x,.6+h.w,out.z)*.7;}
 /* he died in it: it bursts; else it only slips off him */v*=select(.38,2.1,dies);let top=max(base.y-floor-len*.25,.0);let T=(v.y+sqrt(v.y*v.y+19.62*top))/9.81;let u=min(s,T);var o=base+vec3f(v.x*u,v.y*u-4.905*u*u,v.z*u);/* one small hop */let T2=T+.13+.10*h.x;if(s>T){let e=min(s,T2)-T;let v2=(T2-T)*4.905;o=vec3f(o.x+v.x*.35*e,o.y+v2*e-4.905*e*e,o.z+v.z*.35*e);}
 let melt=smoothstep(2.35,1.1+.7*h.y,s);return At(o,(4.+15.*h.z)*min(s,T2)*select(-1.,1.,h.w>.5),g*melt);}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) n:u32)->O{var o:O;o.p=vec4f(0.,0.,2.,1.);let b=B[n];let f=A.f[n/EACH];if(b.p.w<=0.||f.d.w<.5){return o;}let h=h4(b.k.y*811.+f32(n)*3.7);let y=floorAt(f.at.xyz+b.p.xyz+b.n.xyz*.4,f.at.y);let q=at(b,f,0.,h,y);if(q.s<=.01){return o;}let q0=at(b,f,A.k.y,h,y);
 /* six sides, rings from root to tip */let c=v%6u;let sx=(v/6u%6u+select(0u,1u,c==1u||c>3u))%6u;let rg=v/36u+select(0u,1u,c==2u||c==3u||c==5u);
 let ic=b.k.x==0.;var rr=0.;var hh=0.;if(ic){var a=array<f32,5>(1.15,.70,.46,.24,0.);var e=array<f32,5>(-.05,.18,.46,.76,1.);rr=a[rg]*(1.+.30*(hash1(f32(rg)*3.1+h.x*50.)-.5))*(.095+.05*h.y);hh=e[rg];}else{var a=array<f32,5>(.60,1.,.92,.46,.0);var e=array<f32,5>(-.45,-.10,.46,.84,1.);rr=a[rg]*(.30+.18*h.y);hh=e[rg]+select(0.,(hash1(f32(sx)*5.3+h.z*70.)-.5)*.40,rg==2u||rg==3u);}
 let an=f32(sx)*1.0472+(hash1(f32(sx)*2.7+h.w*90.)-.5)*.75+h.z*6.;let bend=select(0.,.05*sin(hh*7.+h.x*6.)*hh,ic);var d=vec3f(cos(an)*rr*(1.+select(.55,.1,ic)*(h.x-.3)),0.,sin(an)*rr)+vec3f(bend,hh,-bend*.6);
 let ax=normalize(b.n.xyz);let B1=basis(ax);let l=(B1.t*d.x+ax*d.y+B1.b*d.z)*b.n.w;let ra=normalize(B1.t*cos(an)+B1.b*sin(an)+ax*select(.35,.15,ic));let r=normalize(h.xyz-.5+vec3f(.01));
 let w=q.o+turned(l,r,q.spin)*q.s;let w0=q0.o+turned(l,r,q0.spin)*max(q0.s,.01);o.p=F.uVP*vec4f(w,1.);o.a=F.uVPn*vec4f(w,1.);o.b=F.uPVPn*vec4f(w0,1.);o.w=w;o.c=turned(ra,r,q.spin);o.k=vec4f(b.k.x,h.x,h.y,b.n.w);o.h=sat(hh);return o;}
struct G{@location(0) a:vec4f,@location(1) b:vec4f,@location(2) c:vec4f,@location(3) d:vec4f,@location(4) e:vec4f}
@fragment fn fs(o:O)->G{let V=normalize(F.uCam-o.w);var n=normalize(cross(dpdy(o.w),dpdx(o.w)));if(dot(n,V)<0.){n=-n;}let ic=o.k.x==0.;n=normalize(mix(n,normalize(o.c),select(.18,.70,ic)));let k=cloud3(o.w*4.3+o.k.y*7.);n=normalize(n+vec3f(k.r-.5,k.g-.5,k.r-k.g)*.5);if(dot(n,V)<.03){n=normalize(n+V*(.03-dot(n,V)));}
 /* clouded at the root, clear towards the tip */let cl=sat(select(.62,.80,ic)-o.h*select(.45,.65,ic)+(k.g-.5)*1.5);let al=mix(vec3f(.19,.26,.38),vec3f(.42,.50,.66),cl);let e=octE(n);
 return G(vec4f(sqrt(al),0.),vec4f(e,mix(.16,.5,cl),4.+mix(.34,.05,cl)),vec4f((o.a.xy/o.a.w-o.b.xy/o.b.w)*vec2f(.5,-.5),mix(.55,1.,o.h),0.),vec4f(0.),vec4f(e*.5+.5,.10,.0));}
