//#use common moon-tap
// THE HERMIT'S WAVE (gpu/hermit-wave.js). u runs along his lane from his front, v across it. A swell lifts behind him while the sea draws a thin wet lip with foam on its rim up the sand before him: that is the warning. Then it breaks, a bore as high as a man's hip with a bowed front of foam, and behind it a sheet that thins out, runs back in lines and leaves the sand dark for a second and a half.
// The bore is a real height over the ground: every ray walks down through the air over the lane until it meets it
struct W{o:vec4f,/* where the lane begins, which way it runs */k:vec4f,/* half its width, its length, how far the warning is 0..1, where the front is */t:vec4f,/* seconds, seconds since it came to its end, how much of it there is, 0 warning 1 it runs 2 it goes back */r:vec4f,/* the picture of the ground: corner, 1 / side */m:vec4f}/* since the last picture: seconds, metres of the front */
@bind var<uniform> A:W;
@bind var tNow:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@bind var tWho:texture_2d<f32>;
@bind var tLand:texture_2d<f32>;// how high the ground is, how high the water stands there, 0 where it stands too high for the wave
@bind var tFoam:texture_2d<f32>;
@bind var tSwell:texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{return vec4f(f32((i<<1u)&2u)*2.-1.,f32(i&2u)*2.-1.,0.,1.);}
fn way(p:vec2f)->vec2f{let q=p-A.o.xy;return vec2f(dot(q,A.o.zw),dot(q,vec2f(A.o.w,-A.o.z)));}
fn land(p:vec2f)->vec3f{return textureSampleLevel(tLand,sCla,(p-A.r.xy)*A.r.z,0.).xyz;}
fn rag(p:vec2f)->vec2f{return (noise(p*.061).rg-.5)*2.3+(noise(p*.23+.37).gr-.5)*.75;}
// how far inside his lane, metres, from its sides; and how the front bows
fn side(q:vec2f,r:vec2f)->f32{return A.k.x*mix(.72,1.06,smoothstep(-3.,5.,q.x))+.12-abs(q.y)+r.x*.55;}
fn bow(q:vec2f,r:vec2f)->f32{let v=q.y/A.k.x;return -2.1*v*v+r.y*.9;}
// the height of the moving water over what stands there
fn high(p:vec2f)->f32{let q=way(p);let r=rag(p);let s=side(q,r);if(s<-.6){return 0.;}let st=A.t.w;
 if(st<.5){/* it lifts out of the sea at his back */let c=(q.x+3.6)/1.9;let v=q.y/(A.k.x*1.25);return .95*A.t.z*smoothstep(.15,1.,A.k.z)*exp(-c*c-v*v*v*v)*(1.+r.x*.25)*smoothstep(-.6,.9,s);}
 let d=A.k.w+bow(q,r)-q.x;let go=sat(A.k.w/A.k.y);var h=0.;let edge=smoothstep(-.25,.95,s);
 if(st<1.5){h=edge*((1.30-.50*go*go)*smoothstep(0.,.95,d)*exp(-max(d-.85,0.)*.62)+.11*smoothstep(0.,.3,d)*smoothstep(7.5,3.5,d));}
 else{let a=A.t.y;let end=A.k.y-A.k.y*1.02*smoothstep(0.,1.55,a);let e=end+bow(q,r)*(1.+a)-q.x;h=edge*(.60*exp(-a*6.5)*smoothstep(0.,.8,d)*exp(-max(d-.6,0.)*.5)+.085*smoothstep(0.,.5,e)*(1.-smoothstep(1.0,1.7,a)));}
 return h*A.t.z;}
fn top(p:vec2f)->f32{let g=land(p);return max(g.x,g.y)+high(p)*g.z;}
fn lace(p:vec2f,s:f32,l:f32)->f32{return textureSampleLevel(tFoam,sRep,p/s,l).r;}
// Foam moves, and the picture is put together from frames that are smaller than the screen (taa.wgsl): what is finer than one drawn pixel stands there as little squares. So every pixel looks at four places of itself and a little of its neighbours. a and b are the pixel on the ground, in the foam's own measure; x: how much foam, y: how dense
fn web(p:vec2f,o:vec2f,s:f32,w:f32,far:f32,a:vec2f,b:vec2f,k:f32,lo:f32,hi:f32,l:f32)->vec2f{var z=vec2f(0.);for(var i=0;i<4;i++){let t=array<vec2f,4>(vec2f(.2,.6),vec2f(-.6,.2),vec2f(-.2,-.6),vec2f(.6,-.2))[i];let d=a*t.x+b*t.y;let v=mix(lace(p+d,s,l),lace((o+d)*2.7+far,s,l+1.4),w);z+=vec2f(smoothstep(1.-k-lo,1.-k+hi,v),v);}return z*.25;}
struct Two{@location(0) c:vec4f,@location(1) goes:vec4f}
// from where in the last picture what stands at p now came, if it went u metres along the lane
fn came(p:vec3f,u:f32)->vec4f{return vec4f(uvOf(F.uVPn*vec4f(p,1.))-uvOf(F.uPVPn*vec4f(p-vec3f(A.o.z,0.,A.o.w)*u,1.)),0.,1.);}
@fragment fn fs(@builtin(position) frag:vec4f)->Two{var mv=vec4f(0.);let px=vec2i(frag.xy);let now=textureLoad(tNow,px,0);let d=textureLoad(tD,px,0);let uv=(vec2f(px)+.5)/F.uRes;let P=worldAt(uv,min(d,.99999));let V=normalize(F.uCam-P);if(V.y<.05){return Two(now,mv);}
 let q0=way(P.xz);/* far off the lane there is nothing of it */if(q0.x<-13.||q0.x>A.k.y+4.||abs(q0.y)>A.k.x+6.){return Two(now,mv);}let him=textureLoad(tWho,px,0).a>2.5;let wide=linZ(d)/(F.uP[1].y*F.uRes.y*.5);let lod=clamp(log2(wide*540.)-.2,0.,6.);/* the pixel on the ground, across and away, in his lane's measure */let vh=normalize(V.xz+vec2f(1e-5,0.));let fa=vec2f(dot(vec2f(vh.y,-vh.x),A.o.zw),dot(vec2f(vh.y,-vh.x),vec2f(A.o.w,-A.o.z)))*wide;let fb=vec2f(dot(vh,A.o.zw),dot(vh,vec2f(A.o.w,-A.o.z)))*wide/V.y;let wa=vec2f(vh.y,-vh.x)*wide;let wb=vh*wide/V.y;let g0=land(P.xz);let sun=F.uMoonCol*max(F.uMoonDir.y,0.)/PI;let air=mix(F.uSkyH,F.uSkyZ,.5);var c=now.rgb;let T=A.t.x;
 // ---- what lies on the ground: the wet lip, the foam on its rim, and what the wave leaves. On the sea it is foam alone
 let sea=P.y<g0.y;let dry_=1.-smoothstep(0.,.05,g0.y-P.y);let Q=select(P,P+V*((g0.y-P.y)/V.y),sea);
 if((!him&&P.y<g0.x+.34)||sea){let q=way(Q.xz);let r=rag(Q.xz);let s=side(q,r);
  if(A.t.w<.5){/* it runs out ahead by fits, as the sea does, and lies over all of his lane before he strikes */let p=A.k.z;let run=(A.k.y+.9)*(1.-pow(1.-sat(p*1.12),1.7))+.22*sin(T*5.+q.y*.8)*sat(p*3.);let e=min((run+.4*bow(q,r)-q.x)*.8,s);let in_=smoothstep(0.,.10,e)*smoothstep(-2.6,-1.2,q.x)*A.t.z*smoothstep(.3,.8,g0.z);
   if(dry_>0.){c*=mix(vec3f(1.),vec3f(.27,.27,.31),in_*dry_);let tap=moonTap(Q+vec3f(0.,.05,0.));let n=textureSampleLevel(tSwell,sRep,(Q.xz+vec2f(0.,T*.2))/1.7,0.).xy*2.-1.;let N=normalize(vec3f(n.x*.07,1.,n.y*.07));let H=normalize(V+F.uMoonDir);c+=in_*dry_*(mix(F.uSkyH,F.uSkyZ,.7)*(.012+.2*pow(1.-sat(dot(N,V)),5.))+F.uMoonCol*tap*D_GGX(sat(dot(N,H)),.16)*.0025);}
   let rim=exp(-max(e,0.)/.24)*smoothstep(-.05,.05,e);/* and after the rim the threads the sheet draws behind it */let draws=.46*exp(-max(e,0.)/.8)+.10+.30*smoothstep(.56,.70,noise(vec2f(q.y*.35+r.x*.1,q.x*.05)).r);let k=(max(rim*1.15,draws*mix(1.35,1.,dry_)))*in_;let f2=vec2f(q.x-T*.7,q.y);let wf=web(f2,q,1.5,.4,.21,fa,fb,k,.14,.14,lod);let l=wf.y;let f=wf.x*smoothstep(.03,.25,k);let tap=moonTap(Q+vec3f(0.,.06,0.));c=mix(c,vec3f(.72,.74,.72)*(sun*mix(.14,1.,tap)*(.72+.4*l)+air*.62),f*.93);if(f>.35){mv=came(Q,.42*A.m.x);}}
  else if(!sea){/* before its front the lip still lies there */if(A.t.w<1.5){let e=min((A.k.y+.9+.4*bow(q,r)-q.x)*.8,s);let in_=smoothstep(.3,.8,g0.z)*smoothstep(0.,.10,e)*smoothstep(0.,-.3,A.k.w+bow(q,r)-q.x);c*=mix(vec3f(1.),vec3f(.27,.27,.31),in_);let k=1.15*exp(-max(e,0.)/.24)*in_;let wf=web(Q.xz,Q.xz,1.5,.4,.21,wa,wb,k,.14,.14,lod);let l=wf.y;c=mix(c,vec3f(.72,.74,.72)*(sun*mix(.14,1.,moonTap(Q+vec3f(0.,.06,0.)))*(.72+.4*l)+air*.62),.93*wf.x*smoothstep(.03,.25,k));}
   /* where it has been the sand is dark and dries from its far end back to the sea; the water draws lines down it */let a=A.t.y;let d_=A.k.w+bow(q,r)-q.x;let was=smoothstep(.3,.8,g0.z)*smoothstep(0.,.25,d_)*smoothstep(0.,.5,s)*smoothstep(-3.,-1.5,q.x);let dry=smoothstep(0.,1.5,a-1.05-.75*(1.-q.x/A.k.y)+r.x*.25);let wet=was*(1.-dry)*A.t.z;let st=noise(vec2f(q.y*.55+r.x*.08,q.x*.035+a*.10)).r;let st2=noise(vec2f(q.y*1.9,q.x*.09+.3)).g;let lines=(smoothstep(.50,.66,st)*.6+smoothstep(.52,.70,st2)*.4)*smoothstep(.25,.9,a);
   c*=mix(vec3f(1.),vec3f(.44,.43,.45)*(1.-.34*lines),wet);let fm=lines*wet*(1.-smoothstep(.9,2.1,a));let lp=vec2f(q.x*.35+a*1.6,q.y*1.5);let lk=vec2f(.35,1.5);let l=web(lp,lp,1.2,0.,0.,fa*lk,fb*lk,.43,.15,.15,lod+.6);c=mix(c,vec3f(.70,.72,.70)*(sun*mix(.14,1.,moonTap(Q+vec3f(0.,.06,0.)))+air*.6),.42*fm*l.x);}}
 // ---- the water itself: down through the air over the lane until the ray meets it
 let base=max(g0.x,g0.y);let y1=max(base,P.y)+1.45;let from_=P+V*((y1-P.y)/V.y);let n=30;var a0=0.;var hit=-1.;
 if(A.t.w>.5||A.k.z>.1){for(var i=1;i<=n;i++){let k=f32(i)/f32(n);let p=mix(from_,P,k);if(p.y<top(p.xz)&&high(p.xz)*land(p.xz).z>.014){var lo=a0;var hi=k;for(var j=0;j<5;j++){let m=(lo+hi)*.5;let w=mix(from_,P,m);if(w.y<top(w.xz)){hi=m;}else{lo=m;}}hit=hi;break;}a0=k;}}
 if(hit>=0.){let S=mix(from_,P,hit);let h=high(S.xz)*land(S.xz).z;let q=way(S.xz);let r=rag(S.xz);let e=.09;let gx=(top(S.xz+vec2f(e,0.))-top(S.xz-vec2f(e,0.)))/(2.*e);let gz=(top(S.xz+vec2f(0.,e))-top(S.xz-vec2f(0.,e)))/(2.*e);let go_=A.o.zw*T*1.9;let n1=textureSampleLevel(tSwell,sRep,(S.xz-go_)/2.3,0.).xy*2.-1.;let n2=textureSampleLevel(tSwell,sRep,(S.zx-go_.yx*1.4)/.9,0.).xy*2.-1.;let rip=(n1*.34+n2*.22)*smoothstep(.02,.3,h);let N=normalize(vec3f(-gx*.9-rip.x,1.,-gz*.9-rip.y));let tap=moonTap(S+vec3f(0.,.06,0.));let thick=distance(S,P);
  let bu=clamp(uv-N.xz*vec2f(.020,-.014)*min(thick,1.),vec2f(0.),vec2f(1.));let bed=select(c,textureSampleLevel(tNow,sCla,bu,0.).rgb*.72,thick>.12);let keep=exp(-thick*vec3f(2.3,.95,1.2));let murk=1.-exp(-thick*vec3f(1.9,2.1,2.2));let lit=mix(.35,1.,tap);/* the sun through the thin of its crest */let thin=smoothstep(.25,.95,h);
  var w=bed*keep+mix(vec3f(.030,.150,.118),vec3f(.055,.235,.180),thin)*(sun*lit*.78+air*.5)*murk;let nv=sat(dot(N,V));let R=reflect(-V,N);w=mix(w,mix(F.uSkyH,F.uSkyZ,sat(R.y*1.25)),.02+.9*pow(1.-nv,5.));let H=normalize(V+F.uMoonDir);w+=F.uMoonCol*tap*D_GGX(sat(dot(N,H)),.16)*.007*smoothstep(.03,.2,h);
  // foam: the whole front of it tumbles white, its back is drawn out in threads
  var k=0.;var f2=vec2f(0.);var fk=vec2f(1.);var rim_=1.;/* the edge of it two drawn pixels soft */let soft=max(.05,wide*3.);let s=side(q,r);if(A.t.w<.5){k=.52*smoothstep(.45,.95,A.k.z)*smoothstep(.45,.9,h)+.10;f2=vec2f(q.x-T*1.1,q.y);}
  else if(A.t.w<1.5){let d_=A.k.w+bow(q,r)-q.x;k=max(1.15*smoothstep(1.35,.35,d_),.50*exp(-max(d_-.9,0.)/1.5)+.10);k=max(k,.8*smoothstep(.8,.1,s));fk=vec2f(.55,1.);f2=vec2f((q.x-A.k.w*.62)*.55,q.y);mv=came(S,mix(.62,1.,smoothstep(1.5,.6,d_))*A.m.y);rim_=smoothstep(0.,soft,d_-.03)*smoothstep(0.,soft,s+.25);}
  else{let a=A.t.y;k=.62*exp(-a*1.1)*(.55+.45*smoothstep(.0,.5,h*6.));fk=vec2f(.42,1.);f2=vec2f(q.x*.42+a*2.6,q.y);if(h>.02){mv=came(S,-6.19*A.m.x);}}
  f2+=vec2f(-.9,.35)*(S.y-base);let wf=web(f2,f2,1.9,.38,.37,fa*fk,fb*fk,k,.20,.16,lod);let l=wf.y;let f=wf.x*smoothstep(.03,.3,k);let lump=.62+.62*lace(f2*1.7+.13,1.9,lod+1.);let Nl=.5+.5*sat(dot(normalize(vec3f(-gx,1.2,-gz)),F.uMoonDir));
  let white=vec3f(.76,.79,.78)*(sun*mix(.16,1.,tap)*lump*Nl*1.25+air*.66);c=mix(c,mix(w,white,f*mix(.70,.98,sat(k))),smoothstep(.014,select(.05,.16,A.t.w<.5),h)*rim_);}
 return Two(ok4(vec4f(c,now.a)),mv);}
