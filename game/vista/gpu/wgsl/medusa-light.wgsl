//#use medusa-at
// The light of her eyes, laid over the lit picture: rgb gives, a takes away. A cold pale light under a hot sun is seen by what it takes from the gold as much as by what it gives, so the wedge goes darker and colder and has an edge.
//  border   exactly where it hurts, dark outside and pale inside. While she winds up it runs outward from her feet and is as long as she is ready
//  sweep    two thin lines and an arc where the sweep will end, and dust that runs the way it will go
//  air      dust in the light between her eyes and the ground. Never thick, never on the hero
@bind var tD:texture_depth_2d;
@fragment fn fs(@builtin(position) q:vec4f)->@location(0) vec4f{let left=M.s.z;if(left<=0.){return vec4f(0.);}let uv=q.xy/F.uRes;let d=textureLoad(tD,vec2i(q.xy),0);let P=worldAt(uv,min(d,.99995));let t=M.a.w;let warn=M.h.z;let live=M.h.w*left;let k0=max(warn*(1.-M.h.w)*.9,M.h.w)*left;
 /* as bright as the day asks for: measured against its own sun */let S=max(luma(F.uMoonCol)*.085,.05);let cold=vec3f(.66,1.,.90);var give=vec3f(0.);var take=0.;
 let fl=select(0.,onFloor(P),d<1.);let foot=length(P-F.uCam)*2./(F.uP[1].y*F.uRes.y);
 if(fl>0.){let w=wedge(P.xz);let front=M.h.x+(M.h.y-M.h.x)*max(warn,step(.01,M.h.w));let end=min(w.far,front);let deep=min(w.side,min(w.l-M.h.x,end-w.l));let inside=smoothstep(0.,.10,deep);
  let wd=max(.045+.030*M.h.w,foot*1.4);let rough=.45+.95*noise(P.xz*.55+t*.04).r*noise(P.xz*.17).g*2.;let line=hugs(deep-wd,wd*.75)*rough;let out=hugs(deep+wd*1.4,wd*1.5)*step(deep,0.);let still=smoothstep(.55,.3,w.l);
  let beat=1.-.22*(1.-M.h.w)*(.5+.5*cos(t*mix(7.,17.,warn)-w.l*1.1));
  /* filled: faint while it is a warning, hard when it kills *//* it streams away from her over the ground, torn like smoke, strongest near her and along its borders: light in dust, no sheet of glass */let str=noise(vec2f(w.a*1.3,w.l*.055-t*.16)).g*.55+noise(vec2f(w.a*4.2+t*.02,w.l*.10-t*.27)).b*.45;let torn=smoothstep(.30,.72,str);let brim=exp(-max(deep,0.)*1.6);let body=inside*(.25+1.15*torn)*(.40+.75*brim+.45*exp(-w.l*.28));
  give+=cold*S*body*(.12*warn*(1.-M.h.w)+.30*M.h.w)*left;take=max(take,inside*(.20*warn*(1.-M.h.w)+(.40-.16*torn)*M.h.w)*left);
  give+=cold*S*line*(1.-still)*beat*(1.05*warn*(1.-M.h.w)+.95*M.h.w)*left;take=max(take,out*.62*k0*(1.-still));
  /* where the sweep goes */let turn0=M.s.y-M.s.x;if(abs(turn0)>.02&&M.s.w>.5){let mid=(M.s.x+M.s.y)*.5;let hw=abs(turn0)*.5+M.g.w;let e=P.xz-M.g.xy;let a=wrap(atan2(e.x,e.y)-mid);let zone=step(abs(a),hw)*step(w.l,M.h.y);let b=(hw-abs(a))*w.l;let on=max(warn*.8,M.h.w);
   if(hw<PI){let bl=max(.028,foot*1.1);let rim=max(hugs(b,bl)*step(w.l,M.h.y)*step(1.,w.l),hugs(w.l-M.h.y,bl)*step(abs(a),hw));let cut=.45+.55*smoothstep(.35,.6,noise(P.xz*.9).r);/* scored into the stone, chalk along it */let chalk=max(hugs(b-bl*2.2,bl)*step(w.l,M.h.y)*step(1.,w.l),hugs(M.h.y-w.l-bl*2.2,bl)*step(abs(a),hw));take=max(take,rim*.78*on*(1.-inside));give+=cold*S*chalk*cut*.42*on*(1.-inside);}
   /* pale dust runs ahead of her light along the arcs it will take, and the border that leads glows forward */let s=sign(turn0);let ahead=(w.a*s-M.g.w);let togo=(M.s.y-M.g.z)*s;if(ahead>0.&&ahead<togo&&zone>.5){let arc=ahead*w.l;let dust=smoothstep(.56,.74,noise(vec2f((w.a*s*3.2-t*.75)*.30,w.l*.62+.31)).r*.7+noise(vec2f((w.a*s*3.2-t*1.05)*.55,w.l*1.35)).g*.3)*smoothstep(1.,2.4,w.l)*smoothstep(togo,togo*.6,ahead);let lead=exp(-arc*2.4);give+=cold*S*(dust*.26+lead*.34)*on*smoothstep(M.h.y,M.h.y-.4,w.l);take=max(take,(dust*.24+lead*.30)*on);}}
  give*=fl;take*=fl;}
 /* the air */if(k0>.01){let C=F.uCam;let ray0=P-C;let L0=length(ray0);let r=ray0/L0;let top=M.a.y+.1;if(r.y<-.02){let s0=max((top-C.y)/r.y,0.);let s1=min(L0,(-.05-C.y)/r.y);if(s1>s0){let n=9;let ds=(s1-s0)/f32(n);var sum=0.;let j=blue(vec2i(q.xy),31);for(var i=0;i<n;i++){let X=C+r*(s0+ds*(f32(i)+j));let w=wedge(X.xz);if(w.side<0.||w.l>w.far){continue;}let hi=M.a.y*(1.-w.l/M.h.y);let u=X.y/max(hi,.05);sum+=smoothstep(0.,.35,w.side)*smoothstep(1.05,.55,u)*(.35+1.3*pow(noise(X.xz*.10+vec2f(X.y*.13-t*.03,t*.05)).r,2.))/(1.+w.l*.16);}
   let him=length(P.xz-F.uSubj.xz);let clear=mix(.25,1.,smoothstep(.5,1.5,select(him,9.,P.y<F.uSubj.y+.02)));give+=cold*S*min(sum*ds*.050,.16)*k0*clear;}}}
 return vec4f(min(give,vec3f(20.)),sat(take));}
