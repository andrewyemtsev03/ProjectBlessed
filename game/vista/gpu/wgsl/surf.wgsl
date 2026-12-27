//#use sprite
// The surface under a pixel, for light that is laid on after the lamps (an enemy's own light): what it is made of, and what it sends to the eye of light that comes from somewhere. The same skins as in light.wgsl
@bind var g0:texture_2d<f32>;
@bind var g1:texture_2d<f32>;
@bind var g4:texture_2d<f32>;
struct Surf{P:vec3f,z:f32,N:vec3f,a:f32,V:vec3f,nv:f32,df:vec3f,sno:f32,f0:vec3f,clo:f32,Nf:vec3f,fA:f32,fr:f32,fol:f32,ice:f32,hit:f32}
fn surf(px:vec2i)->Surf{var s:Surf;let d=textureLoad(tD,px,0);if(d>=1.){return s;}s.hit=1.;let a0=textureLoad(g0,px,0);let a1=textureLoad(g1,px,0);let a4=textureLoad(g4,px,0);let al=a0.rgb*a0.rgb;let fl=a1.w;s.sno=select(0.,fl-2.,fl>=2.&&fl<3.5);s.ice=select(0.,fl-4.,fl>=4.&&fl<5.5);s.clo=select(0.,fl-6.,fl>=5.9);s.fol=select(0.,fl,fl>0.&&fl<1.5);
 s.P=worldAt((vec2f(px)+.5)/F.uRes,d);s.z=linZ(d);s.N=octD(a1.xy);s.V=normalize(F.uCam-s.P);s.nv=max(dot(s.N,s.V),.03);s.a=max(a1.z*a1.z,.004);s.df=al*(1.-a0.a);s.f0=mix(vec3f(.04),al,a0.a);s.Nf=octD(a4.xy*2.-1.);s.fA=select(0.,a4.w,a4.w>.03);s.fr=max(a4.z,.03);return s;}
// spread and thrown back, for one unit of light across its way
fn spread(s:Surf,l:vec3f)->vec3f{let nl=dot(s.N,l);var w=max(nl,0.);if(s.sno>0.){w=mix(w,sat((nl+.38)/1.38),s.sno*.5);}if(s.fol>0.){w=sat(nl*.6+.4)*.6;}if(s.clo>0.){w+=s.clo*.30*(sat(nl*.7+.3)-w);}return s.df*w*(1.+s.ice)/PI;}
// w: how wide the source is, seen from there
fn mirrored(s:Surf,l:vec3f,w:f32)->vec3f{let H=normalize(l+s.V);let nl=dot(s.N,l);let f=pow(1.-sat(dot(s.V,H)),5.);var c=vec3f(0.);if(nl>0.){let a=min(s.a+w*.5,1.);let k=s.a/a;c=nl*min(D_GGX(sat(dot(s.N,H)),a),60.)*k*k*V_Smith(s.nv,nl,a)*(s.f0+(1.-s.f0)*f);}
 if(s.fA>0.){let n2=dot(s.Nf,l);if(n2>0.){let b=s.fr*s.fr;let a=min(b+w*.5,1.);let k=b/a;c+=n2*min(D_GGX(sat(dot(s.Nf,H)),a),60.)*k*k*V_Smith(max(dot(s.Nf,s.V),.03),n2,a)*(.05+.95*f)*s.fA;}}return c;}
// a lamp's shadow, soft over r metres
fn shSoft(i:i32,P:vec3f,N:vec3f,r:f32,px:vec2i)->f32{if(i<0){return 1.;}let p=P+N*.03;let B=basis(normalize(p-L[i].p.xyz));let n=blue(px,31);var v=0.;for(var k=0;k<6;k++){let o=disk(k,6,n)*r;v+=shTap(i,p+B.t*o.x+B.b*o.y,.03);}return v/6.;}
