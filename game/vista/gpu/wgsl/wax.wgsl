//#use lamps
//#use wax-list
// Light close to the candles. Every pixel asks only the groups that reach its 16 pixel square (wax-tiles.wgsl). Where stone stands in the way was found out once with rays
@bind var<storage,read> wx:Waxes;
@bind var tW0:texture_2d<u32>;
@bind var tW1:texture_2d<u32>;
@bind var tSee:texture_2d<f32>;
struct Wax3{d:vec3f,s:vec3f,c:vec3f}
fn waxSee(i:u32,d:vec3f,r:f32)->f32{let m=textureSampleLevel(tSee,sCla,waxTile(i,d),0.).rg;let b=r-m.x-.05-.05*r;if(b<=0.){return 1.;}let v=max(m.y-m.x*m.x,.0015+.0025*r);return smoothstep(.10,1.,v/(v+b*b));}
// a body between here and the flame: how much of it is left. Only those near enough to that flame are asked (crypt.js, step)
fn waxBody(P:vec3f,L0:vec3f,i:u32)->f32{var o=1.;var m=u32(wx.l[u32(wx.n.x)*2u+(i>>2u)][i&3u]);while(m!=0u){let k=countTrailingZeros(m);m&=m-1u;let b=wx.b[k];let e=L0.xz-P.xz;let t=clamp(dot(b.xy-P.xz,e)/max(dot(e,e),1e-4),0.,1.);if(t<=.02){continue;}let d=length(P.xz+e*t-b.xy);let y=mix(P.y,L0.y,t);let s=.10+.55*t*length(e)*.12;o*=1.-(1.-smoothstep(b.z-s,b.z+s,d))*smoothstep(b.w+.25,b.w-.25,y);}return o;}
fn waxes(px:vec2i,P:vec3f,N:vec3f,V:vec3f,nv:f32,f0:vec3f,a:f32,Nf:vec3f,nf:f32,fA:f32,fr:f32,rf:vec3f,clo:f32)->Wax3{var o=Wax3(vec3f(0.),vec3f(0.),vec3f(0.));let near=wx.n.y>0.;
 for(var h=0;h<2;h++){let T=select(textureLoad(tW1,px/16,0),textureLoad(tW0,px/16,0),h==0);for(var q=0u;q<4u;q++){var m=T[q];while(m!=0u){let i=u32(h)*128u+q*32u+countTrailingZeros(m);m&=m-1u;let A=wx.l[i*2u];let D=A.xyz-P;let d2=dot(D,D);if(d2>A.w*A.w){continue;}let r=sqrt(d2);let l=D/r;let nl=dot(N,l);let n2=dot(Nf,l);let wr=max(sat(nl*.92+.08),sat(nl*.7+.3)*step(.01,clo)*.6);if(wr<=0.&&n2<=0.){continue;}
  let C=wx.l[i*2u+1u];var E=C.rgb*atten(d2+.012,A.w);if(luma(E)*max(wr,.1)<6e-4){continue;}if(C.w<1.5){E*=waxSee(i,-l,r);}if(near){E*=waxBody(P,A.xyz,i);}
  o.d+=E*wr/PI;if(C.w>0.){let H=normalize(l+V);let k=.09/(r+.1);/* a row of flames is as wide as a hand is long */if(nl>0.){let b=min(a+k,1.);let z=a/b;o.s+=E*nl*D_GGX(sat(dot(N,H)),b)*z*z*V_Smith(nv,nl,b)*F_Sch(f0,sat(dot(V,H)));}
   if(fA>0.&&n2>0.){let af=max(fr*fr,.004);let b=min(af+k*.6,1.);let z=af/b;o.c+=E*n2*min(D_GGX(sat(dot(Nf,H)),b),60.)*z*V_Smith(nf,n2,b)*(.05+.95*pow(1.-sat(dot(V,H)),5.))*fA;}}}}}
 return o;}
