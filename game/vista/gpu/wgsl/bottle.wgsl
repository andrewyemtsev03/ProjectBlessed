//#use clear medium-at
// The Bottled Hand's bottle: one ray per pixel is bent into the glass, through air and fluid, at the surface between them, and out again on the other side, as light is; what it meets on its way is worked out where it meets it.
// All of that in the space of the bottle (its axis is y, it stands on its neck). js/bottledhand.js says how the bottle hangs, where the surface lies and what the eye does.
struct Now{M:mat4x4f,to:mat4x4f,eye:vec4f,ex:vec4f,ey:vec4f,ez:vec4f,lev:vec4f,k:vec4f,s:vec4f,lamps:vec4i,pear:array<vec4f,17>,iris:array<vec4f,16>,bub:array<vec4f,16>}
// eye: place, radius, ex ey ez: which way it is turned | lev: the surface, direction and height | k: how tall, its own light, size, how stirred | s: how far the cracks are open, how far the fluid has turned | lamps: the three that count most here, his own
@bind var<uniform> A:Now;
@bind var<storage,read> S:array<f32>;// place, normal, uv
@bind var<storage,read> I:array<u32>;
@bind var tE:texture_2d<f32>;
@bind var tC:texture_2d<f32>;
const WALL=.955;// where the inside begins, as a share of the radius
const GLASS=1.5;const FLUID=1.34;
const SIG=vec3f(1.55,1.05,3.1);// what a metre of it swallows
const SCA=vec3f(.066,.088,.030);// and what it throws about
const OWN=vec3f(.25,.31,.075);
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) l:vec3f,@location(2) n:vec3f,@location(3) u:vec2f}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{let i=I[v]*8u;let l=vec3f(S[i],S[i+1u],S[i+2u]);let w=A.M*vec4f(l,1.);return O(F.uVPn*w,w.xyz,l,vec3f(S[i+3u],S[i+4u],S[i+5u]),vec2f(S[i+6u],S[i+7u]));}
fn pear(i:i32)->f32{return A.pear[i>>2u][i&3];}
fn rad2(y:f32)->f32{let s=clamp(y/A.k.x,0.,1.)*64.;let i=min(i32(s),63);return mix(pear(i),pear(i+1),s-f32(i));}
fn inY(y:f32)->f32{return (y-.72)/WALL+.72;}// the inside is the outside, a little smaller
fn rad(y:f32)->f32{return sqrt(max(rad2(inY(y)),0.))*WALL;}
fn slope(y:f32)->f32{let q=inY(y);return clamp((rad2(q+.016)-rad2(q-.016))/.064/max(sqrt(max(rad2(q),0.)),.02),-9.,9.);}
// metres to the inner wall, less than nothing inside
fn wall(p:vec3f)->f32{let g=slope(p.y);return max((length(p.xz)-rad(p.y))/sqrt(1.+g*g),max(.006-p.y,p.y-1.4));}
// the way out of the wall, from the square of the radius: no trouble at the crown
fn bend2(y:f32)->f32{return (rad2(y+.024)-rad2(y-.024))/.048;}
fn wallN(p:vec3f)->vec3f{return normalize(vec3f(p.x,-.5*WALL*bend2(inY(p.y)),p.z));}
// how high above the level plane the surface stands: it climbs the glass in a curve, and it is never still
fn swell(p:vec3f)->f32{let dw=max(rad(p.y)-length(p.xz),0.);let t=F.uTime;let st=A.k.w;let a=noise(p.xz*.42+vec2f(t*.10,-t*.07));let b=noise(p.zx*1.25+vec2f(-t*.17,t*.12));return .034*exp(-dw/.036)+(a.r-.5)*(.006+st*.13)+(b.g-.5)*(.004+st*.045);}
fn above(p:vec3f)->f32{return dot(A.lev.xyz,p)-A.lev.w-swell(p);}
fn surfN(p:vec3f)->vec3f{let e=.012;let n=vec3f(above(p+vec3f(e,0.,0.))-above(p-vec3f(e,0.,0.)),above(p+vec3f(0.,e,0.))-above(p-vec3f(0.,e,0.)),above(p+vec3f(0.,0.,e))-above(p-vec3f(0.,0.,e)));return normalize(n);}
fn swirl(q:vec3f)->vec3f{let a=A.s.y+(1.-length(q.xz))*.9;let c=cos(a);let s=sin(a);return vec3f(c*q.x-s*q.z,q.y,s*q.x+c*q.z);}
// old spirits: threads and clouds of what has come off the thing it was meant to keep
fn murk(q0:vec3f)->f32{let q=swirl(q0);let t=F.uTime;let a=cloud3(q*vec3f(.62,.40,.62)+vec3f(0.,-t*.012,t*.006));let b=cloud3(q*vec3f(1.9,1.15,1.9)+vec3f(a.r*.35,-t*.021,.3));return smoothstep(.36,.74,a.r*.55+b.g*.52);}
// and fine strands in it, paler than the rest
fn strands(q0:vec3f)->f32{let q=swirl(q0);let t=F.uTime;let w=cloud3(q*1.3+vec3f(.1,-t*.013,0.)).rg-.5;let a=cloud3(q*vec3f(1.5,.55,1.5)+vec3f(w.x,-t*.016,w.y)*.45).r;let r=1.-abs(a*2.-1.);return pow(r,22.);}
struct Lp{at:vec3f,E:vec3f}
var<private> lp:array<Lp,3>;
fn hg(c:f32)->f32{let g=.55;let d=1.+g*g-2.*g*c;return (1.-g*g)/(d*sqrt(d));}
// how far light from l has come through the fluid before it reaches q, and whether the eye was in its way
fn reach(q:vec3f,l:vec3f)->vec2f{let r=rad(q.y);let a=max(dot(l.xz,l.xz),1e-3);let b=dot(q.xz,l.xz);var t=(-b+sqrt(max(b*b-a*(dot(q.xz,q.xz)-r*r),0.)))/a;let up=dot(A.lev.xyz,l);if(up>.02){t=min(t,max(A.lev.w-dot(A.lev.xyz,q),0.)/up);}let e=A.eye.xyz-q;let k=dot(e,l);let d=length(e-l*k);return vec2f(min(t,1.6),mix(1.,smoothstep(A.eye.w*.80,A.eye.w*1.22,d),step(0.,k)*step(A.eye.w*.9,length(e))));}
fn arrives(q:vec3f,d:vec3f,mu:f32)->vec3f{var c=vec3f(0.);for(var j=0;j<3;j++){if(lp[j].E.g<=0.){continue;}let l=normalize(lp[j].at-q);let r=reach(q,l);c+=lp[j].E*exp(-SIG*(.55+.7*mu)*r.x)*r.y*(.35+hg(dot(l,d))*.9);}return c*.11;}
// the eye: a ball with a clear dome over the iris. The rings of the iris slide with the pupil, so where a point of the picture belongs is read from a table
fn eyeball(x0:vec3f,d:vec3f)->vec3f{let n0=normalize(x0-A.eye.xyz);let dome=smoothstep(.72,.35,acos(clamp(dot(n0,A.ez.xyz),-1.,1.)));let x=x0+d*dome*A.eye.w*.11;let n=normalize(x-A.eye.xyz);let v=vec3f(dot(n,A.ex.xyz),dot(n,A.ey.xyz),dot(n,A.ez.xyz));let s=acos(clamp(v.z,-1.,1.))/PI*63.;let i=min(i32(s),62);let r=mix(A.iris[i>>2u][i&3],A.iris[(i+1)>>2u][(i+1)&3],s-f32(i));let u=normalize(v.xy+vec2f(1e-5,0.));
 let al=textureSampleLevel(tE,sCla,vec2f(.5+r*u.x,.5-r*u.y),.6).rgb;let lit0=A.k.y;var c=vec3f(0.);for(var j=0;j<3;j++){if(lp[j].E.g<=0.){continue;}let l=normalize(lp[j].at-x0);let nl=dot(n0,l);let q=reach(x0+n0*.01,l);c+=lp[j].E*exp(-SIG*.45*q.x)*sat(nl*.8+.2)*.85;}
 let up=dot(n0,A.lev.xyz);let rim=1.-sat(-dot(n0,d));c+=vec3f(.23,.24,.10)*lit0*(1.-.55*rim*rim)*(.72+.28*up);c+=bounce((A.M*vec4f(x0,1.)).xyz,normalize((A.M*vec4f(n0,0.)).xyz),vec3f(0.)).rgb*exp(-SIG*.25);return al*mix(vec3f(1.),vec3f(1.2),dome)*c+al*lit0*vec3f(.012,.016,.004);}
@fragment fn fs(o:O)->@location(0) vec4f{let mz=1./o.p.w;let nx=fwidth(o.n);let ux=dpdx(o.u);let uy=dpdy(o.u);
 // what stands before the bottle covers it: five looks, so that the edge is smooth
 let uv=o.p.xy/F.uOut;var see=0.;for(var i=0;i<5;i++){let q=vec2f(f32((i&1)*2-1),f32((i>>1u)*2-1))*.5*select(1.,0.,i==4);if(linZ(textureLoad(tD,vec2i((o.p.xy+q)/F.uOut*F.uRes),0))>mz-.03){see+=.2;}}if(see<=0.){discard;}
 let Vw=normalize(F.uCam-o.w);let far=length(F.uCam-o.w);let V=normalize((A.to*vec4f(Vw,0.)).xyz);var N=normalize(vec3f(o.l.x,-.5*bend2(o.l.y),o.l.z));if(o.l.y<.05){N=normalize(o.n);}
 // blown by mouth, long ago: the wall is not quite even
 {let w=cloud3(o.l*vec3f(.55,.33,.55)).rg-.5;let w2=cloud3(o.l*vec3f(1.6,.45,1.6)+.37).rg-.5;let B=basis(N);N=normalize(N+(B.t*(w.x+w2.x*.5)+B.b*(w.y+w2.y*.5))*.04);}
 let nv=max(dot(N,V),.012);let d=-V;let px=mz*.00105;
 for(var j=0;j<3;j++){let i=A.lamps[j];if(i<0){lp[j].E=vec3f(0.);continue;}let c=(A.M*vec4f(0.,.72,0.,1.)).xyz;let D=L[i].p.xyz-c;let l=normalize(D);var sh=0.;let B=basis(l);for(var k=0;k<4;k++){let a=f32(k)*1.5708+.6;sh+=shTap(i,c+l*.78*A.k.z+(B.t*cos(a)+B.b*sin(a))*.26,.05)*.25;}lp[j]=Lp((A.to*vec4f(L[i].p.xyz,1.)).xyz,L[i].c.rgb*atten(dot(D,D)*.92+.2,L[i].c.w)*sh);}
 let mu0=.5;var arrive=vec3f(0.);for(var j=0;j<3;j++){arrive+=lp[j].E*sat(dot(N,normalize(lp[j].at-o.l))*.6+.4);}let room=bounce(o.w,normalize((A.M*vec4f(N,0.)).xyz),Vw).rgb;arrive=arrive/PI+room;
 // into the glass, to its inner side
 let F1=.04+.96*pow(1.-nv,5.);let dg=refract(d,N,1./GLASS);var t=0.;for(var i=0;i<9;i++){let e=wall(o.l+dg*t);if(e<.0012){break;}t+=max(e,.002);}var p=o.l+dg*t;var glass=t;var c=vec3f(0.);var thr=vec3f(1.-F1);var Ni=wallN(p);var med=above(p)<0.;
 // cracks in the near wall: air between the halves, so they throw light back
 {let a=textureSampleGrad(tC,sRep,o.u,ux,uy).a;let k=smoothstep(A.s.x-.05,A.s.x+.12,a)*step(A.s.x,1.);c+=thr*k*(arrive*.55+OWN*A.k.y*.05);thr*=1.-k*.75;}
 // the wet band above the surface, where it ran down the glass
 let h0=above(p);{let run=noise(vec2f(o.u.x*5.,.3)).r;let w=exp(-max(h0,0.)/(.03+.10*run+.10*A.k.w))*step(0.,h0);thr*=mix(vec3f(1.),vec3f(.80,.88,.42),w);c+=SCA*(arrive*.10+OWN*A.k.y*.02)*w;}
 var out=vec3f(0.);var x=p;var Nx=Ni;var gone=false;var dir=refract(dg,Ni,GLASS/select(1.,FLUID,med));
 if(dot(dir,dir)<.5){/* at its very rim an empty bottle is only glass: light runs round in the wall */dir=reflect(dg,Ni);out=refract(dir,-N,GLASS);if(dot(out,out)<.5){out=reflect(d,N);}glass+=.10;gone=true;}
 else{var eyeLeft=A.eye.w>0.;p+=dir*.0015;for(var s=0;s<6;s++){
   var tw=.002;{var a=0.;for(var i=0;i<30;i++){let e=-wall(p+dir*tw);if(e<=0.){var b=tw;for(var k=0;k<7;k++){let m=(a+b)*.5;if(wall(p+dir*m)<0.){a=m;}else{b=m;}}tw=a;break;}a=tw;tw+=max(e*1.12,.006);}}
   var te=1e9;var cov=0.;if(eyeLeft){let q=A.eye.xyz-p;let b=dot(q,dir);let m=length(q-dir*b);if(m<A.eye.w&&b>0.){te=b-sqrt(A.eye.w*A.eye.w-m*m);cov=smoothstep(0.,px*1.6,A.eye.w-m);if(te<0.||te>tw){te=1e9;}}}
   let tm=min(tw,te);var ts=1e9;{var was=0.;let e=min(.07,tm*.25);for(var i=1;i<=14;i++){var q=mix(e,tm-e,f32(i-3)/8.);if(i<3){q=e*select(.5,.16,i==1);}else if(i>11){q=tm-e*select(select(0.,.16,i==13),.5,i==12);}if((above(p+dir*q)<0.)!=med){var a=was;var b=q;for(var k=0;k<6;k++){let m=(a+b)*.5;if((above(p+dir*m)<0.)!=med){b=m;}else{a=m;}}ts=b;break;}was=q;}}
   let T=min(tm,ts);
   if(med){let dt=T/5.;for(var i=0;i<5;i++){let q=p+dir*dt*(f32(i)+.5);let mu=murk(q);let e=q-A.eye.xyz;let r2=max(dot(e,e),A.eye.w*A.eye.w);let st=strands(q);let own=OWN*A.k.y*(.013/(r2+.01)+.075)*exp(-SIG*.5*(sqrt(r2)-A.eye.w));let ex=SIG*(.42+1.7*mu*mu+.6*st)*dt;let tr=exp(-ex);let sc=(SCA*(.10+2.0*mu*mu)+vec3f(.55,.56,.30)*st)*(own+arrives(q,dir,mu)+room*.9);c+=thr*sc*dt*(1.+tr)*.5;thr*=tr;}
    for(var i=0;i<16;i++){let b=A.bub[i];let q=b.xyz-p;let k=dot(q,dir);if(k<0.||k>T){continue;}let m=length(q-dir*k)/b.w;if(m<1.+px/b.w){let a=smoothstep(1.+px/b.w,1.-px/b.w,m);let r=smoothstep(.50,.92,m)*a;let g=exp(-SIG*k*.7);c+=g*(r*(OWN*A.k.y*.10+arrive*vec3f(.35,.42,.22))+a*(1.-r)*.02*arrive);thr*=1.-r*.55;}}}
   if(ts<tm){p+=dir*ts;var n=surfN(p);if(dot(n,dir)>0.){n=-n;}let n1=select(1.,FLUID,med);let n2=select(FLUID,1.,med);let next=refract(dir,n,n1/n2);let r=reflect(dir,n);let cs=-dot(dir,n);let nw=normalize((A.M*vec4f(n,0.)).xyz);let rw=normalize((A.M*vec4f(r,0.)).xyz);let pw=(A.M*vec4f(p,1.)).xyz;
    if(dot(next,next)<.5){/* from below, flat: the surface is a perfect mirror */dir=r;p+=dir*.004;continue;}let c2=select(cs,abs(dot(next,n)),med);let f=.021+.979*pow(1.-sat(c2),5.);
    if(!med){c+=thr*f*(bounce(pw,rw,-rw).rgb+sky(rw)*.6)+thr*gleams(pw,nw,-normalize((A.M*vec4f(dir,0.)).xyz),.05,A.lamps.w)*.8;}else{c+=thr*f*SCA*(OWN*A.k.y*.2+arrive);}
    /* where it climbs the glass the light runs along it */let dw=max(rad(p.y)-length(p.xz),0.);let ring=exp(-dw/.012);c+=thr*ring*(OWN*A.k.y*.10+arrive*vec3f(.20,.24,.10));
    thr*=1.-f;dir=next;med=!med;p+=dir*.004;continue;}
   if(te<tw){let q=p+dir*te;c+=thr*cov*eyeball(q,dir);thr*=1.-cov;if(cov>=.995){thr=vec3f(0.);gone=true;break;}/* the rest of the pixel looks past it */eyeLeft=false;p=q-dir*.002;continue;}
   p+=dir*tw;x=p;Nx=wallN(p);/* down in the neck it is corked */thr*=mix(.12,1.,smoothstep(.01,.13,p.y));let w=refract(dir,-Nx,select(1.,FLUID,med));if(dot(w,w)<.5){thr*=.92;dir=reflect(dir,Nx);p+=dir*.004-Nx*.002;continue;}
   let f=.04+.96*pow(1.-sat(dot(w,Nx)),5.);let nw=normalize((A.M*vec4f(-Nx,0.)).xyz);let vw=-normalize((A.M*vec4f(dir,0.)).xyz);let pw=(A.M*vec4f(p,1.)).xyz;c+=thr*f*bounce(pw,nw,vw).rgb;/* lamps glint in the far wall as well */c+=thr*gleams(pw,nw,vw,.045,A.lamps.w)*.45;
   {let cu=vec2f(atan2(p.x,p.z)/6.2831853,1.-p.y*.7011);let a=textureSampleLevel(tC,sRep,cu,1.).a;let k=smoothstep(A.s.x-.05,A.s.x+.15,a)*step(A.s.x,1.);c+=thr*k*arrive*.25;thr*=1.-k*.6;}
   thr*=1.-f;out=w;gone=true;break;}
  if(!gone){c+=thr*SCA*(arrive+OWN*A.k.y*.15);thr=vec3f(0.);}}
 let T=mediumT0(far,-Vw);c*=T;var at=vec3f(0.);if(luma(thr)>.004&&dot(out,out)>.5){thr*=exp(-glass*vec3f(2.2,1.2,2.4));let dw=normalize((A.M*vec4f(out,0.)).xyz);let pw=(A.M*vec4f(x+Nx*.03,1.)).xyz;at=through(pw,dw);if(at.z<.5){c+=thr*bounce(pw,dw,-dw).rgb;}}
 {let gx=dpdx(at.xy);let gy=dpdy(at.xy);if(at.z>.5){c+=thr*behindAt(at.xy,gx,gy);}}
 // on the glass itself: what it mirrors, twice, for a wall has two sides; the dirt of years
 let Nw=normalize((A.M*vec4f(N,0.)).xyz);let R=reflect(-Vw,Nw);c+=F1*mirrorOf(o.w,R,.05,A.lamps.w)*T+gleams(o.w,Nw,Vw,max(.028,min(length(nx)*.5,.2)),A.lamps.w)*T+gleams(o.w-Vw*.03,normalize((A.M*vec4f(Ni,0.)).xyz),Vw,.05,A.lamps.w)*.35*T;
 {let sm=cloud3(o.l*vec3f(.9,.35,.9)+.2).r*.55+cloud3(o.l*vec3f(2.6,.5,2.6)).g*.45;let sp=cloud3(o.l*5.3).g;let k=smoothstep(.47,.80,sm)*.055+smoothstep(.70,.86,sp)*.05;let e=1.+2.5*pow(1.-nv,2.);c=c*(1.-k*e)+arrive*vec3f(.80,.78,.68)*k*e*T;}
 let aa=sat(nv/max(length(nx)*1.1,.02))*see;return ok4(vec4f(c,1.))*aa;}
fn mediumT0(t:f32,r:vec3f)->f32{return exp(-tau(F.uCam,r,t));}
