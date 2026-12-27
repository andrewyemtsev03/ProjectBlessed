//#use toll
//#use medium-at
// The air over the burning field, under the name of air.wgsl: haze toward the horizon that takes the colour of the moon, smoke in wisps that hides what lies behind it, lit from below by the ring and from the side by the moon, and the light of the torch in it
@bind var tD:texture_depth_2d;
@bind var oC:texture_storage_2d<rgba16float,write>;
@bind var oZ:texture_storage_2d<r32float,write>;
fn hg(c:f32,g:f32)->f32{let g2=g*g;return (1.-g2)/(4.*PI*pow(1.+g2-2.*g*c,1.5));}
// the cells are half a metre: noise that runs with the same wind tears their soft lumps into strands, drawn out along it
fn wisp(p:vec3f,d:f32)->f32{let w=F.uWd.xy*F.uWo.x*.52;let c=p-vec3f(w.x,F.uTime*.42,w.y);/* drawn out along the way it goes: up and away */let l=dot(c.xz,F.uWd.xy);let q=vec3f((l*.90+c.y*.44)*.36,(c.y*.90-l*.44)*1.25,dot(c.xz,vec2f(-F.uWd.y,F.uWd.x))*1.1);let b=cloud3(q*.15).rg;let n=b.x*.30+cloud3(q*.38+vec3f(b.y*.30,.3,b.x*.30)).g*.38+cloud3(q*1.05+.6+b.yxy*.25).r*.32;let e=d/(1.+.7*d);/* the thinner the smoke the more of it is torn away: a plume is close at its foot and ends in threads */let k=smoothstep(0.,.21,n-.69+.52*e);let c0=smoothstep(.40,.72,n);return e*k*k*(.10+3.7*c0*c0);}
// how far the smoke opens before somebody along this ray, and up to where. b: his feet, how wide
fn open(b:vec4f,r:vec3f)->vec2f{if(b.w<=0.){return vec2f(0.);}let c=b.xyz+vec3f(0.,.95,0.)-F.uCam;let t=dot(c,r);var d=r*t-c;d.y-=clamp(d.y,-.85,.85);return vec2f(1.-smoothstep(.7,2.4,length(d)/b.w),t+.6);}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let px=vec2i(id.xy);if(any(vec2f(px)>=F.uAirR)){return;}let uv=(vec2f(px)+.5)/F.uAirR;let d=textureLoad(tD,vec2i(uv*F.uRes),0);textureStore(oZ,px,vec4f(select(linZ(d),1e4,d>=1.),0.,0.,0.));
 let E=worldAt(uv,min(d,.99999))-F.uCam;var len=length(E);let r=E/len;if(d>=1.){len=900.;}let st=i32(F.uQ2.z);let mu=dot(r,F.uWinP.xyz);
 var T=exp(-tau(F.uCam,r,len));let red=F.uWinA.rgb*F.uWinA.w*(.020+.30*pow(sat(mu*.5+.5),14.));/* the sky already is what is seen through the haze */var S=(mix(F.uFogC,F.uFogF,1.-exp(-len*.012))+red*(1.-exp(-len*.010)))*(1.-T)*select(1.,.55,d>=1.);if(d>=1.){T=mix(T,1.,smoothstep(.0,.10,r.y));S*=smoothstep(.16,.0,r.y);}
 {let lo=F.uWaxO.xyz;let hi=lo+1./F.uWaxS.xyz;let iv=1./select(r,vec3f(1e-5),abs(r)<vec3f(1e-5));let a=(lo-F.uCam)*iv;let b=(hi-F.uCam)*iv;let mn=min(a,b);let mx=max(a,b);let t0=max(max(mn.x,max(mn.y,mn.z)),.3);let t1=min(min(mx.x,min(mx.y,mx.z)),len);
  if(t1>t0){let n=st*2;let dt=(t1-t0)/f32(n);let j=blue(px,3);var tr=1.;var s=vec3f(0.);/* whoever fights is not lost behind it */let sa=open(F.uDraft,r);let sb=open(F.uDraftV,r);let ph=.45+hg(dot(r,F.uMoonDir),.55)*7.;let amb=F.uSkyA*1.1+F.uSkyH*.9;
   for(var k=0;k<n;k++){let t=t0+(f32(k)+j)*dt;let p=F.uCam+r*t;let f=field(p);let sm=select(0.,wisp(p,f.g),f.g>.05)*F.uWaxS.w*(1.-.88*sa.x*step(t,sa.y))*(1.-.80*sb.x*step(t,sb.y))*smoothstep(1.5,9.,t);let thin=(.0016+.0080*exp(-max(p.y,0.)*.55))*F.uWaxO.w;let fire=F.uWaxC.rgb*f.r;var m=vec3f(0.);if(sm>.002){m=F.uMoonCol*f.a*moonTap(p)*ph;}
    /* fresh smoke is dense and brown, old smoke pale */let al=mix(vec3f(.60,.61,.63),vec3f(.42,.36,.32),sat(f.b));let c=al*(fire*(.020+.090*sat(f.b*1.4))+m*.040+amb*1.05);let e=1.-exp(-sm*dt);s+=tr*(c*e+fire*.08*thin*dt);tr*=1.-e;if(tr<.02){break;}}
   /* it may veil the ground where they walk and fight, never take it away: up to twenty metres it hides half of it at the most, and only toward the horizon and the sky as much as it likes */if(d<1.){let keep=.50*smoothstep(75.,20.,len);let tk=keep+(1.-keep)*tr;s*=(1.-tk)/max(1.-tr,1e-4);tr=tk;}
   let Tb=exp(-tau(F.uCam,r,t0));S=S*mix(1.,tr,.85)+s*Tb;T*=tr;}}
 // the torch lights the air about it, and whatever else burns in the hand of somebody
 for(var i=0;i<i32(F.uLA);i++){let lp=L[i].p.xyz+L[i].m.xyz;let rg=min(L[i].c.w,10.);let td=dot(lp-F.uCam,r);let cl=F.uCam+r*td;var D=length(cl-lp);if(D>rg){continue;}let hw=sqrt(rg*rg-D*D);let t0=max(td-hw,0.);let t1=min(td+hw,len);if(t1<=t0){continue;}D=max(D,.03+L[i].p.w*.8);let a0=atan((t0-td)/D);let a1=atan((t1-td)/D);let j=blue(px,9+i);var s=0.;let n=select(st,max(st-3,3),D>4.5);
  for(var k=0;k<n;k++){let an=mix(a0,a1,(f32(k)+j)/f32(n));let t=td+D*tan(an);let p=F.uCam+r*t;let dl=p-lp;let dd=length(dl);let x=dd/rg;let win=sat(1.-x*x*x*x);let ph=hg(dot(dl/dd,-r),F.uG)*.6+.4/(4.*PI);s+=(F.uFog.x*exp(-max(p.y,0.)/F.uFog.y)+F.uFog.z+field(p).g*.10)*win*win*ph*shTap(i,p,.02);}
  S+=L[i].c.rgb*L[i].m.w*s*(a1-a0)/(D*f32(n))*F.uAir;}
 textureStore(oC,px,ok4(vec4f(min(S,vec3f(30.)),T)));}
