//#use common lane-map shock stomp-wheat
// The wheat, straight into the five pictures of the G-buffer: 44,000 clumps, every stalk bent by the wind that everything else feels too. The fronts of the gusts can be seen running through it, and it gives way to whoever stands in it.
@bind var<storage,read> I:array<vec4f>;
@bind var<uniform> C:array<vec4f,2>;
@bind var<uniform> W:array<vec4f,4>;// bodies: x, z, how far they push, how hard | now, and a frame ago
@bind var tLane0:texture_2d<f32>;@bind var tPass0:texture_2d<f32>;// lane-map.wgsl a frame ago
@bind var tC:texture_2d<f32>;
@bind var tN:texture_2d<f32>;
@bind var tR:texture_2d<f32>;
struct Vin{@location(0) p:vec3f,@location(1) n:vec4f,@location(2) uv:vec2f,@location(3) c:vec4f,@location(4) b:vec4f,@location(5) i:u32}
struct O{@builtin(position) p:vec4f,@location(0) uv:vec2f,@location(1) c:vec3f,@location(2) n:vec3f,@location(3) k:vec4f,/* height over the root, burnt, share of the pixels, own number */@location(4) a:vec4f,@location(5) b:vec4f,@location(6) w:vec3f,@location(7) far:f32,@location(8) fr:vec2f/* frost, how hard it burns */}
// how far the wind lays a stalk over just now, and how it shivers across the wind. o: how far the fronts have rolled
fn blow(x:vec2f,own:f32,o:f32,t:f32)->vec2f{let w=F.uWd.xy;let s=dot(x,w);let c=dot(x,vec2f(-w.y,w.x));let g=gustAt(x,o);/* smaller waves run over the back of the big ones */let r=smoothstep(.34,.74,noise(vec2f((s-o*1.12)*.043,c*.017+o*.002)).g)*.55+smoothstep(.36,.78,noise(vec2f((s-o*1.35)*.11,c*.036)).b)*.30;
 let a=.07+.13*r+g*(.34+.24*r);let q=t*(4.6+2.2*own)+own*39.;return vec2f(a*(.84+.32*own)+sin(q)*(.018+.055*g+.03*r),sin(q*.73+x.x*2.1+x.y*1.7)*(.02+.06*g));}
struct St{q:vec3f,n:vec3f,l:vec4f,z:f32}
// a point at height h goes over by g, towards u
fn over(e:vec3f,u:vec2f,g:f32)->vec3f{let h=max(e.y,0.);return e+vec3f(u.x*sin(g)*h,-(1.-cos(g))*h,u.y*sin(g)*h);}
fn stalk(v:Vin,a:vec4f,s:vec4f,own:f32,o:f32,t:f32,k:i32)->St{let sc=vec3f(s.y,s.x,s.y);let r=vec3f(v.b.x,0.,v.b.y)*sc;let q0=(v.p-vec3f(v.b.x,0.,v.b.y))*sc;let co=cos(a.w);let si=sin(a.w);let rw=a.xz+vec2f(r.x*co+r.z*si,-r.x*si+r.z*co);let t1=max(v.b.z,0.);let tt=pow(t1,1.6);let me=fract(own+v.b.w);var l:vec4f;var ps:vec4f;if(k==0){l=laneAt(rw);ps=passAt(rw);}else{let u=rw/LANE+.5;l=textureSampleLevel(tLane0,sCla,u,0.);ps=textureSampleLevel(tPass0,sCla,u,0.);}let lies=min(length(l.xy),1.);let f=blow(rw,me,o,t)*(1.-.88*lies);
 let an=(s.z+f.x*(1.-.5*s.w))*tt;let ca=cos(an);let sa=sin(an);var q=vec3f(q0.x*ca+q0.y*sa,-q0.x*sa+q0.y*ca,q0.z+f.y*tt*q0.y);var n=v.n.xyz;n=vec3f(n.x*ca+n.y*sa,-n.x*sa+n.y*ca,n.z);
 var e=vec3f(q.x*co+q.z*si,q.y,-q.x*si+q.z*co);n=vec3f(n.x*co+n.z*si,n.y,-n.x*si+n.z*co);
 /* where somebody has gone it lies, the way he went, a stalk here and there not quite; what burnt has fallen in on itself */if(lies>.01){let u=l.xy/lies;let g=lies*(1.18+.32*fract(me*5.3))*pow(t1,.38);let w=u+vec2f(-u.y,u.x)*(me-.5)*.9;e=over(e,w/length(w),g);e.y*=1.-.40*l.w*t1;}{let pu=length(ps.xy);if(pu>.01){e=over(e,ps.xy/pu,min(pu,1.)*1.15*pow(t1,.8));}}
 /* a cry goes through it like a hand */{let c=gale(rw,select(F.uDt,0.,k==0));let cl=length(c);if(cl>.01){e=over(e,c/cl,min(cl,1.)*1.22*pow(t1,.75)*(.8+.4*me)*(1.-.8*lies));}}
 /* whoever stands in it lays it over, away from himself */for(var i=0;i<2;i++){let b=W[k+i];let d=rw-b.xy;let l=length(d);if(b.w<=0.||l>b.z){continue;}let u=d/max(l,.05);let x=1.-l/b.z;e=over(e,u,b.w*x*x*(3.-2.*x)*pow(t1,.8));}
 /* and where the ground is broken up it goes with its slab, if it is not torn out (stomp-wheat.wgsl) */let pt=pitAt(rw,me,k/2);var at=vec3f(rw.x,a.y+r.y,rw.y)+e*pt.y;if(pt.x>=0.){let up=pitRide(at+n*.5,pt.x,k/2);at=pitRide(at,pt.x,k/2);n=up-at;}
 return St(at,normalize(n),l,ps.z);}
@vertex fn vs(v:Vin)->O{let i=(v.i&0x3fffffffu)*3u;let l=v.i>>30u;let a=I[i];let s=I[i+1u];let m=I[i+2u];let A=stalk(v,a,s,m.y,F.uWo.y,F.uTime,0);let B=stalk(v,a,s,m.y,F.uWo.w,F.uTime-F.uDt,2);var o:O;o.p=F.uVP*vec4f(A.q,1.);o.uv=v.uv;o.n=A.n;o.w=A.q;o.a=F.uVPn*vec4f(A.q,1.);o.b=F.uPVPn*vec4f(B.q,1.);
 let d=distance(a.xyz+vec3f(0.,.55*s.x,0.),F.uCam);let w=C[0].w;var f=1.;/* below nought: the pixels the other one leaves */if(l==0u){f=1.-smoothstep(C[0].y,C[0].y+w,d);}else if(l==1u){let f0=smoothstep(C[0].y,C[0].y+w,d);let f1=1.-smoothstep(C[0].z-w,C[0].z+w,d);f=select(-f0,f1,f0>=1.);if(f1<1.){f=f1;}}else{f=-smoothstep(C[0].z-w,C[0].z+w,d);}
 o.k=vec4f(max(A.q.y-a.y,0.),s.w,f,m.y);o.fr=vec2f(A.l.z,A.z);o.k.y=max(o.k.y,A.l.w);o.far=select(select(0.,.8,m.z==4.),1.,l==2u);
 /* no two square metres are alike, and where a gust lays them over they show their light side: that is how one sees it run. It changes over metres, so the corners carry it and not every pixel */let pa=noise(a.xz*.031).r*.6+noise(A.q.xz*.11+.4).g*.4;o.c=v.c.rgb*m.x*mix(.48,1.22,smoothstep(.25,.75,pa))*(.74+.98*gust(A.q.xz));return o;}
struct G{@location(0) a:vec4f,@location(1) b:vec4f,@location(2) c:vec4f,@location(3) d:vec4f,@location(4) e:vec4f}
@fragment fn fs(o:O)->G{let px=vec2i(o.p.xy);if(o.k.z<1.){let n=blue(px,21);if(o.k.z>=0.){if(n>=o.k.z){discard;}}else if(n<1.+o.k.z){discard;}}
 let c=textureSampleBias(tC,sRep,o.uv,-.6);let dx=dpdx(o.uv)*vec2f(textureDimensions(tC));let dy=dpdy(o.uv)*vec2f(textureDimensions(tC));/* far off the holes in the picture grow over its thin stalks: that is held back */let lod=max(.5*log2(max(max(dot(dx,dx),dot(dy,dy)),1e-6)),0.);if(c.a*(1.+lod*.16)<.42){discard;}
 var N=normalize(o.n);{let e1=dpdx(o.w);let e2=dpdy(o.w);let u1=dpdx(o.uv);let u2=dpdy(o.uv);let r1=cross(e2,N);let r2=cross(N,e1);let T=r1*u1.x+r2*u2.x;let B=r1*u1.y+r2*u2.y;let iv=inverseSqrt(max(max(dot(T,T),dot(B,B)),1e-20));let near=sat(1.5-lod*.5);if(near>0.){let n=textureSampleLevel(tN,sRep,o.uv,max(lod-.6,0.)).xyz*2.-1.;N=normalize(T*iv*n.x*near+B*iv*n.y*near+N*max(n.z,.3));}}
 let h=o.k.x;let b=o.k.y;var al=c.rgb*o.c*vec3f(.78,.70,.62);
 var ch=0.;var em=vec3f(0.);if(b>.02){/* where the fire has licked at it the foot is black and the ear singed, and what is half eaten still glows along its edge */let nz=noise(o.w.xz*.9+vec2f(h*.6,o.k.w)).g;ch=smoothstep(.18,.75,b*1.5+(nz-.5)*.5-h*.25*(1.-b));al=mix(al,vec3f(.010,.0088,.008)+al*.05,ch);
  let gl=smoothstep(.52,.62,nz+.5*noise(vec2f(o.w.x+o.w.z,h*3.-F.uTime*.05)).b-.14)*ch*(1.-ch)*4.*smoothstep(.25,.5,b);em=vec3f(1.,.13,.012)*gl*gl*gl*.8;}
 /* what a body of fire went through: it catches at the foot, the glow eats its way up, and the ears go last */if(o.fr.y>.02){let z=o.fr.y;let c=noise(vec2f(o.w.x*1.7+o.w.z*1.3+o.k.w*3.,h*1.9-F.uTime*.16)).rg;let li=smoothstep(1.02-z*.95,1.18-z*.55,c.x*.62+c.y*.38+.20*gust(o.w.xz)+.10*(1.-h));em+=mix(vec3f(1.,.055,.003),vec3f(1.,.27,.028),li*z)*li*z*z*1.1;al*=1.-.75*smoothstep(.2,.7,z);}
 /* and frost: white over everything, thickest on the ears */var fz=0.;if(o.fr.x>.02){let c=noise(o.w.xz*.7+vec2f(h*.9,o.k.w*2.)).rg;fz=smoothstep(.10,.75,o.fr.x*1.35+(c.x-.5)*.7+.18*smoothstep(.4,1.,h)-.10);al=mix(al,vec3f(.60,.71,.82)*(.60+.7*c.y),fz);}
 /* stalk stands before stalk: hardly any light gets down to the roots */var dp=mix(.06,1.,smoothstep(.10,1.05,h));al*=mix(.30,1.,dp);
 /* the ears are paler than the stalks */al*=mix(.74,1.24,smoothstep(.62,1.0,h));
 /* so white a thing lights itself up a little between its stalks */dp=mix(dp,max(dp,.5),fz);/* the far shape is two flat pictures (and where the wheat lies on the ground it is nearly as flat): no stalk stands before another in them, so they took three times the light and shone in the moon, and the field turned grey where they begin. What the stalks keep from each other is taken off here, and only a little of the moon stands on them */let ro=mix(clamp(textureSampleLevel(tR,sRep,o.uv,2.).g,.55,1.),1.,o.far);if(o.far>.5){al*=mix(vec3f(.92,.80,.62),vec3f(.9),fz);dp*=.6;N=normalize(N-F.uMoonDir*max(dot(N,F.uMoonDir),0.)*.68);}let e=octE(N);return G(vec4f(sqrt(clamp(al,vec3f(0.),vec3f(1.))),0.),vec4f(e,mix(ro,.5,fz*.7),mix(.6,.12,ch)),vec4f((o.a.xy/o.a.w-o.b.xy/o.b.w)*vec2f(.5,-.5),dp,0.),vec4f(em,0.),vec4f(e*.5+.5,.2,0.));}
