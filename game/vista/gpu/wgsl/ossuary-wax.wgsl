//#use lamps
//#use wax-list
// Light close to the lamps of the ossuary (wax.wgsl does the same for the crypt's candles). Every pixel asks only the flames that reach its 16 pixel square. What stands right beside a flame, the hand in the jar, does not burn out: it is meant to be dark before its lamp
@bind var<storage,read> wx:Waxes;
@bind var tW0:texture_2d<u32>;
@bind var tW1:texture_2d<u32>;
@bind var tSee:texture_2d<f32>;
struct Wax3{d:vec3f,s:vec3f,c:vec3f}
fn waxSee(i:u32,d:vec3f,r:f32)->f32{let m=textureSampleLevel(tSee,sCla,waxTile(i,d),0.).rg;let b=r-m.x-.03-.05*r;if(b<=0.){return 1.;}let v=max(m.y-m.x*m.x,.0006+.0020*r);return smoothstep(.08,1.,v/(v+b*b));}
// a body between here and the flame: how much of it is left
fn waxBody(P:vec3f,L0:vec3f)->f32{var o=1.;for(var k=0;k<i32(wx.n.y);k++){let b=wx.b[k];let e=L0.xz-P.xz;let t=clamp(dot(b.xy-P.xz,e)/max(dot(e,e),1e-4),0.,1.);if(t<=.02){continue;}let d=length(P.xz+e*t-b.xy);let y=mix(P.y,L0.y,t);let s=.10+.55*t*length(e)*.12;o*=1.-(1.-smoothstep(b.z-s,b.z+s,d))*smoothstep(b.w+.25,b.w-.25,y);}return o;}
fn waxes(px:vec2i,P:vec3f,N:vec3f,V:vec3f,nv:f32,f0:vec3f,a:f32,Nf:vec3f,nf:f32,fA:f32,fr:f32,rf:vec3f,clo:f32)->Wax3{var o=Wax3(vec3f(0.),vec3f(0.),vec3f(0.));let near=wx.n.y>0.;
 for(var h=0;h<2;h++){let T=select(textureLoad(tW1,px/16,0),textureLoad(tW0,px/16,0),h==0);for(var q=0u;q<4u;q++){var m=T[q];while(m!=0u){let i=u32(h)*128u+q*32u+countTrailingZeros(m);m&=m-1u;let A=wx.l[i*2u];let D=A.xyz-P;let d2=dot(D,D);if(d2>A.w*A.w){continue;}let r=sqrt(d2);let l=D/r;let nl=dot(N,l);let wr=max(sat(nl*.90+.10),sat(nl*.7+.3)*step(.01,clo)*.6);if(wr<=0.){continue;}
  let C=wx.l[i*2u+1u];var E=C.rgb*atten(d2+wx.n.z,A.w);if(luma(E)*wr<5e-4){continue;}E*=waxSee(i,-l,r);if(near){E*=waxBody(P,A.xyz);}
  o.d+=E*wr/PI;if(nl>0.){let H=normalize(l+V);let k=.035/(r+.1);let b=min(a+k,1.);let z=a/b;o.s+=min(E*nl*D_GGX(sat(dot(N,H)),b)*z*z*V_Smith(nv,nl,b)*F_Sch(f0,sat(dot(V,H))),vec3f(6.));}}}}
 /* cold patches where the slate is worn smooth: they lie still in the stone and slide as one walks, for they are a mirror */if(P.y<.06&&N.y>.8&&a<.30){let R=reflect(-V,normalize(mix(N,vec3f(0.,1.,0.),.72)));var h=roofIn(P,R,sqrt(a));if(h>.003){for(var k=0;k<i32(wx.n.y);k++){let b=wx.b[k];let q=dot(b.xy-P.xz,R.xz)/max(dot(R.xz,R.xz),1e-4);if(q>0.&&P.y+R.y*q<b.w){h*=smoothstep(b.z*.6,b.z*1.5,length(P.xz+R.xz*q-b.xy));}}o.s+=F.uMoonCol*h*wx.n.w*smoothstep(.30,.05,a)*(.06+.94*pow(1.-nv,5.));}}
 return o;}
