//#use toll bodies wax-none
// The light on everything seen: lamps with soft shadows, the moon, the light in the room, and mirrors. A wet or icy thing has two skins: the stone, rough and dark, and over it a clear film that
// has a shape of its own and throws the flames back.
@bind var tD:texture_depth_2d;
@bind var g0:texture_2d<f32>;
@bind var g1:texture_2d<f32>;
@bind var g2:texture_2d<f32>;
@bind var g3:texture_2d<f32>;
@bind var g4:texture_2d<f32>;
@bindU var hz:texture_2d<f32>;
@bind var tAO:texture_2d<f32>;
@bind var tS:texture_2d<f32>;
@bind var tC:texture_2d<f32>;
@bind var tRef:texture_2d<f32>;
@bind var tT:texture_2d<u32>;
@bind var tPrev:texture_2d<f32>;
@bind var oC:texture_storage_2d<rgba16float,write>;
override NB:i32=5;override NP:i32=8;override NC:i32=8;override FEW:f32=.04;// how many looks for what stands in the way, for the edge of the shadow, and along the screen for close contact (frame.js, TIERS)
const F0F=.05;// what the film mirrors when seen straight on. Water has .02; painters give it more, and so does the approved picture
fn toward(c:vec4f,n:vec3f)->f32{let e=max(c.w,0.);if(e<1e-7){return 0.;}let q=c.xyz/e;let r=min(length(q),.95);if(r<1e-3){return e;}let h=sat(.5+.5*dot(q,n)/r);let a=(1.-r)/(1.+r);return e*(a+(1.-a)*(2.+2.*r)*pow(h,1.+2.*r));}
// ice crystals: one tiny mirror per cell, cells as big as a pixel so that they neither swim nor crawl
fn glint(P:vec3f,N:vec3f,H:vec3f,z:f32)->f32{let px=z/(F.uP[1].y*F.uRes.y*.5);let s=max(exp2(ceil(log2(px*1.3))),.0012);let c=floor(P/s);let a=hash22(c.xz+c.y*17.31);if(a.x<.955){return 0.;}let b=hash22(c.zy*1.7+c.x*3.11+5.);let n=normalize(N+(vec3f(a.y,b)-.5)*1.7);return pow(sat(dot(n,H)),420.);}
// Soft shadow of a lamp: how far off is what stands in the way (blockers), and from that how wide the edge is. All samples are laid over the one square map the middle falls into, so that each costs a few numbers. dim: a lamp that hardly counts here is asked fewer times, below what the noise hides
fn shadow(i:i32,P:vec3f,N:vec3f,l:vec3f,dist:f32,px:vec2i,dim:bool)->f32{let S=L[i].s;if(S.w==0u){return 1.;}let K=L[i].n;let at=L[i].p;let R=max(at.w,.005);let nl=max(dot(N,l),.02);let bias=select(.010,.048,S.w==2u);
 let d=P+N*(bias+dist*.005*(1.-nl))-at.xyz;let len=length(d);let f=d/len;let B=basis(f);let n=blue(px,8+i);let sl=min(sqrt(1.-nl*nl)/max(nl,.15),3.);
 let a=abs(d);var m0=a.z;var u0=d.xy;var ut=B.t.xy;var ub=B.b.xy;var sg=sign(d.z);var mt=vec2f(B.t.z,B.b.z)*sg;var fc=select(5u,4u,d.z>0.);if(a.x>=a.y&&a.x>=a.z){m0=a.x;u0=d.zy;ut=B.t.zy;ub=B.b.zy;mt=vec2f(B.t.x,B.b.x)*sign(d.x);fc=select(1u,0u,d.x>0.);}else if(a.y>=a.z){m0=a.y;u0=d.xz;ut=B.t.xz;ub=B.b.xz;mt=vec2f(B.t.y,B.b.y)*sign(d.y);fc=select(3u,2u,d.y>0.);}
 let t=S.z+fc;let k1=(1u<<S.y)-1u;let iv=1./f32(k1+1u);let c=(vec2f(f32(t&k1),f32((t>>S.y)&k1))+.5)*iv;let lay=i32(S.x+(t>>(2u*S.y)));let e=1.-1.5/K.z;let h=.5*iv;let zb=K.y*K.x/(K.y-K.x);let za=K.y/(K.y-K.x);
 let rs=min(R*2.2,.10*len+.02);var bd=0.;var bn=0.;let ts=vec2f(textureDimensions(tShadow));for(var k=0;k<NB;k++){let q=disk(k,NB,n)*rs;let m=m0+dot(mt,q);let u=clamp((u0+ut*q.x+ub*q.y)/m,vec2f(-e),vec2f(e))*h+c;let s=zb/(za-textureLoad(tShadow,vec2i(u*ts),lay,0));if(s<m-bias-length(q)*sl*.5){bd+=s/m;bn+=1.;}if(k==2&&dim&&bn<.5){return 1.;}}
 if(bn<.5){return 1.;}bd=bd/bn*len;let pr=clamp(R*(len-bd)/max(bd,.05),len*1.3/K.z,.35);var mv=L[i].m.xyz;mv-=f*dot(mv,f);let sh=-mv*(len-bd)/max(bd,.08);let sq=vec2f(dot(sh,B.t),dot(sh,B.b));
 /* from the rim inwards: when the outer ones agree, so do the inner ones */var v=0.;for(var k=0;k<NP;k++){let q0=disk(NP-1-k,NP,n)*pr;let q=q0+sq;let m=m0+dot(mt,q);let u=clamp((u0+ut*q.x+ub*q.y)/m,vec2f(-e),vec2f(e))*h+c;v+=textureSampleCompareLevel(tShadow,sCmp,u,lay,za-zb/max(m-bias-len*.004-length(q0)*sl*.6,K.x));if(k==3){if(v<.004){return 0.;}if(v>3.996){return 1.;}if(dim){return v*.25;}}}return v/f32(NP);}
// A lamp of which next to nothing arrives: one look at its map, already smooth over four points. What is left out here is below the grain of the picture; a mirror would show it, so metal is always asked in full
fn shadow1(i:i32,P:vec3f,N:vec3f,l:vec3f,dist:f32,px:vec2i)->f32{let S=L[i].s;if(S.w==0u){return 1.;}let at=L[i].p;let nl=max(dot(N,l),.02);let bias=select(.010,.048,S.w==2u);let B=basis(l);let q=disk(0,1,blue(px,8+i))*max(at.w,.005)*.5;return shTap(i,P+N*(bias+dist*.005*(1.-nl))-B.t*q.x-B.b*q.y,bias+dist*(.004+2.6/L[i].n.z*min(sqrt(1.-nl*nl)/max(nl,.15),3.)));}
//#use moon-soft
// Contact shadow: a short walk through the depth picture towards the lamp. What it meets darkens less the further off it is and not at all at the end of the search, so the shadow never stops dead; a surface counts as th metres thick, and less towards that depth, so that a thin limb casts a thin shadow and no box. A soft hit lets the walk go on (something firmer may follow), and one step fewer than NC pays for that. A walk that goes in under its own surface at once, and only ever deeper, is inside something solid (the fire in the Last Door, seen from the back of his stones): there the thickness is that of a wall. Behind a limb the depth jumps, and it stays thin
fn contact(Pv:vec3f,Lv:vec3f,len:f32,j:f32,bias:f32)->f32{if(NC==0){return 1.;}let a=Pv+Lv*bias;let n=NC-1;let st=len*.95/f32(n);var s=1.;var own=true;var was=0.;for(var i=0;i<n;i++){let d=(f32(i)+j)*st;let q=a+Lv*d;let u=uvOf(F.uP*vec4f(q,1.));if(any(u<vec2f(0.))||any(u>vec2f(1.))){break;}let z=linZ(textureLoad(tD,vec2i(u*F.uRes),0));let dz=-q.z-z;let hit=dz>.002-q.z*.0008;own=own&&(hit||i==0)&&dz<was+st*3.;was=dz;let th=select(.03+len*.09,.06+len*.6,own);if(hit&&dz<th){let w=smoothstep(.35,.95,d/len);s=min(s,max(w,smoothstep(.5,1.,dz/th)));if(s<=w){break;}}}return s;}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let px=vec2i(id.xy);if(any(vec2f(px)>=F.uRes)){return;}let uv=(vec2f(px)+.5)/F.uRes;let d=textureLoad(tD,px,0);
 if(d>=1.){let r=normalize(worldAt(uv,.9999)-F.uCam);textureStore(oC,px,vec4f(mix(F.uBankD*1.5,sky(r),smoothstep(-.06,0.,r.y)),1.));return;}
 let a0=textureLoad(g0,px,0);let a1=textureLoad(g1,px,0);let a2=textureLoad(g2,px,0);let em=textureLoad(g3,px,0).rgb;let a4=textureLoad(g4,px,0);let al=a0.rgb*a0.rgb;let me=a0.a;let ro=a1.z;let fl=a1.w;let sno=select(0.,fl-2.,fl>=2.&&fl<3.5);let ice=select(0.,fl-4.,fl>=4.&&fl<5.5);let clo=select(0.,fl-6.,fl>=5.9);let fol=select(0.,fl,fl>0.&&fl<1.5);let N=octD(a1.xy);
 let fA=select(0.,a4.w,a4.w>.03);let Nf=octD(a4.xy*2.-1.);let fr=max(a4.z,.03);let P=worldAt(uv,d);let z=linZ(d);let V=normalize(F.uCam-P);let nv=max(dot(N,V),.03);let nf=max(dot(Nf,V),.03);let a=ro*ro;var f0=mix(vec3f(.04),al,me);var df=al*(1.-me);if(clo>0.){f0=min(al*.5+.006,vec3f(.04));}if(ice>0.){f0=vec3f(.03);df*=.7*(1.-ice);}if(fol>0.){df*=.60;}
 let Ff=(F0F+(1.-F0F)*pow(1.-nf,5.))*fA;// what the film keeps for itself
 var dif=vec3f(0.);var spc=vec3f(0.);var coat=vec3f(0.);let Pv=(F.uV*vec4f(P,1.)).xyz;let j=blue(px,7);let rf=reflect(-V,Nf);let rb=reflect(-V,N);var m=textureLoad(tT,px/16,0).r;
 /* of what lies under water only so much is seen (pool.wgsl) */let vis=select(1.,exp((P.y-F.uWater.x)*10.5*F.uWater.w),P.y<F.uWater.x);while(m!=0u){let i=i32(countTrailingZeros(m));m&=m-1u;let lp=L[i].p.xyz+L[i].m.xyz;let D=lp-P;let d2=dot(D,D);let rg=L[i].c.w;if(d2>rg*rg){continue;}let dist=sqrt(d2);let l=D/dist;let nl=dot(N,l);let R=L[i].p.w;
  let wrap=select(max(nl,0.),sat(nl*.6+.4)*.6,fol>0.);var thru=0.;if(clo>0.){thru=select(0.,sat(nl+.3),nl<=0.);}else if(sno>0.){thru=sat((nl+.38)/1.38)-max(nl,0.);}else if(ice>0.){thru=1.;}if(nl<=0.&&fol<=0.&&thru<=0.){continue;}
  let nr=sat(dist/(R*3.+.02));var E=L[i].c.rgb*atten(d2+R*R*4.,rg)*nr*nr;let lu=luma(E)*max(wrap+thru,.05);if(lu<2e-3){continue;}E*=smoothstep(2e-3,6e-3,lu);
  let lv=lu*vis;let Ns=select(-N,N,nl>0.||clo>0.);var s=0.;if(lv<FEW&&me<.5){s=shadow1(i,P,Ns,l,dist,px);}else{s=shadow(i,P,Ns,l,dist,px,lv<.1);}if(s>.003&&fol<=0.&&lv*s>.4){/* close contact is only looked for where the lamp counts */s*=contact(Pv,(F.uV*vec4f(l,0.)).xyz,min(min(.05-Pv.z*.045,dist*.5),.38),j,.004-Pv.z*.0012);}if(s<=.003){continue;}E*=s;
  dif+=E*wrap/PI*select(1.,1.+.9*pow(sat(dot(-V,l)),3.),fol>0.);
  if(clo>0.){dif+=E*clo*.30*(sat(nl*.7+.3)-max(nl,0.))/PI;if(nl>-.25){let H=normalize(l+V);let sh=sqrt(sat(1.-pow(sat(dot(N,H)),2.)));let w2=sat(nl*.8+.2);spc+=E*(al*1.4+.0008)*clo*(2.+1./.42)*pow(sh,1./.42)/(2.*PI)*w2/(4.*(w2+nv-w2*nv)+.05)*1.5;}}
  if(sno>0.){dif+=E*thru*vec3f(.42,.50,.62)*sno/PI;if(nl>.02){spc+=E*glint(P,N,normalize(l+V),z)*F.uGlint*sno*nl;}}
  if(ice>0.){spc+=E*ice*vec3f(.66,.84,.95)*(.005+.30*pow(sat(dot(-V,normalize(l+N*.25))),5.)+.007*sat(nl)+.34*pow(sat(.22-nl),4.));}
  if(nl>0.){// a round source: the point of it nearest to the mirrored ray (Karis)
   let mb=smoothstep(.26,.10,ro)*step(1e-3,L[i].b.z);if(mb>0.){spc+=body(i,P,rb,ro)*s*mb*F_Sch(f0,nv);}
   {let cr=dot(D,rb)*rb-D;let ls=normalize(D+cr*sat(R/max(length(cr),1e-4)));let H=normalize(ls+V);let q=sat(a+R/(2.*dist));var nz=a/max(q,1e-4);nz*=nz;let ns=max(dot(N,ls),0.);spc+=E*ns*D_GGX(sat(dot(N,H)),max(a,.0025))*nz*V_Smith(nv,max(ns,.001),a)*F_Sch(f0,sat(dot(V,H)))*(1.-mb);}}
  if(fA>0.&&dot(Nf,l)>0.){let af=fr*fr;let mb=smoothstep(.30,.14,fr)*step(1e-3,L[i].b.z);if(mb>0.){coat+=body(i,P,rf,fr)*s*mb*Ff;}
   let cr=dot(D,rf)*rf-D;let ls=normalize(D+cr*sat(R/max(length(cr),1e-4)));let H=normalize(ls+V);let q=sat(af+R/(2.*dist));var nz=af/max(q,1e-4);nz*=nz;let ns=max(dot(Nf,ls),0.);coat+=E*ns*D_GGX(sat(dot(Nf,H)),max(af,.0025))*nz*V_Smith(nf,max(ns,.001),af)*(F0F+(1.-F0F)*pow(1.-sat(dot(V,H)),5.))*fA*(1.-mb);}}
 {let w=waxes(px,P,N,V,nv,f0,a,Nf,nf,fA,fr,rf,clo);dif+=w.d;spc+=w.s;coat+=w.c;}
 {let nl=dot(N,F.uMoonDir);let wr=sat((nl+.22)/1.22);if(nl>0.||(sno>0.&&wr>0.)||fol>0.||ice>0.){var s=cloud(P);if(s>.01){s*=moonSh(P,select(normalize(N+F.uMoonDir*(.1-nl)),N,nl>.05),px);if(s>.003&&fol<=0.&&luma(F.uMoonCol)*max(nl,.2)>luma(dif)*.8){s*=contact(Pv,(F.uV*vec4f(F.uMoonDir,0.)).xyz,.34,j,.004-Pv.z*.0012);}}
  if(s>.003){let E=F.uMoonCol*moonHue(P)*s*mix(.10,1.,smoothstep(-13.,-2.5,P.y));let n1=max(nl,0.);dif+=E*n1/PI;if(ice>0.){spc+=E*ice*vec3f(.66,.84,.95)*.10*pow(sat(.35-nl),4.);}if(fol>0.){dif+=E*fol*.5*sat(-nl*.6+.4)/PI;}let H=normalize(F.uMoonDir+V);
   if(sno>0.){let fw=pow(sat(dot(-V,F.uMoonDir)*.5+.5),3.);dif+=E*sno*((wr-n1)*vec3f(.08,.14,.23)+wr*fw*vec3f(.16,.21,.26))/PI;spc+=E*glint(P,N,H,z)*F.uGlint*sno*n1;}
   let am=max(a,.05);spc+=E*n1*D_GGX(sat(dot(N,H)),am)*V_Smith(nv,n1,am)*F_Sch(f0,sat(dot(V,H)));if(fA>0.){let n2=max(dot(Nf,F.uMoonDir),0.);let af=max(fr*fr,.03);coat+=E*n2*D_GGX(sat(dot(Nf,H)),af)*V_Smith(nf,n2,af)*(.02+.98*pow(1.-sat(dot(V,H)),5.))*fA;}}}}
 // a toll rushing outwards: a hoop of bronze light low over the ground, the point of it that is nearest (toll.wgsl)
 if(F.uFx.y>0.){for(var i=0;i<4;i++){let H=hoop(i,P);if(H.E<=0.){continue;}let r2=dot(H.L,H.L);let dist=sqrt(r2+1e-4);let l=H.L/dist;let nl=dot(N,l);var wr=max(nl,0.);if(sno>0.){wr=mix(wr,sat(nl*.7+.3),sno);}if(fol>0.){wr=sat(nl*.6+.4)*.6;}if(clo>0.){wr=max(wr,sat(-nl)*.5);}
  var s=1.;if(H.s>.12&&H.E>.01){s=ringSh(i,P,N,F.uRing[i].w,px);}if(s>0.&&fol<=0.&&dist<3.){s*=contact(Pv,(F.uV*vec4f(l,0.)).xyz,min(dist*.7,.5),j,.004-Pv.z*.0012);}
  /* close to it as js/fight-fx.js has it; farther out a hoop fades with the distance, not with its square: that is what floods the place */let near=(.42/(r2+.11)*exp(-max(H.h-1.6,0.)*1.3)+.62/(dist+.7)*exp(-dist*.20))*mix(s,1.,.03);let wide=.035*exp(-r2*.16)*smoothstep(-4.4,0.,H.s)*select(.4*(.35+.65*s),1.,H.s<0.);let E=GOLD*H.E;dif+=E*(near*wr+wide)*(1.+sno*.4+ice);
  let Hv=normalize(l+V);let am=max(a+.10/(dist+.4),.02);if(nl>0.){spc+=E*near*nl*min(D_GGX(sat(dot(N,Hv)),am),40.)*.22*f0;if(sno>0.){spc+=E*near*glint(P,N,Hv,z)*F.uGlint*sno*nl*.5;}}if(fA>0.){let n2=dot(Nf,l);if(n2>0.){let af=max(fr*fr+.06/(dist+.4),.02);coat+=E*near*n2*min(D_GGX(sat(dot(Nf,Hv)),af),40.)*.25*(F0F+(1.-F0F)*pow(1.-sat(dot(V,Hv)),5.))*fA;}}}}
 spc=min(spc,vec3f(40.));coat=min(coat,vec3f(60.));
 // the light in the room, joined from half size with distance in mind
 var gi=vec4f(0.);var S=vec4f(0.);var C=vec3f(0.);var w=0.;{let q=uv*F.uHalf-.5;let b=vec2i(floor(q));let f=fract(q);let mx=vec2i(F.uHalf)-1;for(var k=0;k<4;k++){let o=vec2i(k&1,k>>1);let t=clamp(b+o,vec2i(0),mx);var g=select(1.-f.x,f.x,o.x==1)*select(1.-f.y,f.y,o.y==1)+.01;g*=exp(-abs(textureLoad(hz,t,0).r-z)/(z*.008+.005));gi+=textureLoad(tAO,t,0)*g;S+=textureLoad(tS,t,0)*g;C+=textureLoad(tC,t,0).rgb*g;w+=g;}}
 w=max(w,1e-6);gi/=w;S/=w;C/=w;let ao=min(gi.a,1.)*mix(1.,a2.z,.8);let mao=max(vec3f(ao),((ao*(2.0404*al-.3324)+(-4.7951*al+.6417))*ao+(2.7552*al+.6903))*ao);let deep=mix(F.uDeep.z,1.,smoothstep(F.uDeep.y,F.uDeep.x,P.y));
 let room=(toward(S,N)*C*F.uBounce+F.uSkyA*F.uAmbK*sat(.5+N.y*.5)+aglow(P,N))*deep;dif+=room*mao+gi.rgb*mix(1.,a2.z,.5);
 let eb=envBRDF(ro,nv);let so=sat(pow(nv+ao,exp2(-16.*ro-1.))-1.+ao);let mi=textureLoad(tRef,px,0);let film=a4.w>.04;let rough=toward(S,normalize(mix(rb,N,a)))*C*F.uBounce*deep;
 var refl=mix(rough,mi.rgb*F.uMirror,select(mi.a,0.,film))*(f0*eb.x+eb.y)*so;
 if(ice>0.){// what stands behind the ice, bent and tinted; seen in the last frame
  let vn=(F.uV*vec4f(N,0.)).xyz;var u=uv-vec2f(vn.x,-vn.y)*vec2f(F.uRes.y/F.uRes.x,1.)*(.085/max(z*.12,.6))*F.uP[1].y*.5;let du=u-uv+vec2f(sign(vn.x)*.0006,0.);for(var k=0;k<5;k++){let q=textureLoad(g1,vec2i(clamp(u,vec2f(0.),vec2f(.999))*F.uRes),0).w;if(q<4.||q>=5.5){break;}u+=du*.8+vec2f(sign(du.x)*.0012,0.);}u-=textureLoad(g2,vec2i(clamp(u,vec2f(0.),vec2f(.999))*F.uRes),0).xy;var bg=room;if(all(u>vec2f(0.))&&all(u<vec2f(1.))&&F.uCut<.5){bg=min(textureSampleLevel(tPrev,sCla,u,0.).rgb,vec3f(6.));}
  let en=toward(S,refract(-V,N,.76))*C;let edge=pow(1.-nv,2.);spc+=(mix(bg,en,.10)*vec3f(.74,.86,.92)*(1.-.75*edge)+room*vec3f(.22,.31,.37)*(.06+1.5*edge*edge))*ice;}
 var c=max(df*dif+spc+refl+em,vec3f(0.));if(fA>0.){c=c*(1.-Ff)+coat+select(rough,mi.rgb*F.uMirror,mi.a>0.)*Ff*mix(ao,1.,.5);}
 textureStore(oC,px,ok4(vec4f(c,1.)));}
