//#use common
// The wheat, straight into the five pictures of the G-buffer: 44,000 clumps, every stalk bent by the wind that everything else feels too. The fronts of the gusts can be seen running through it, and it gives way to whoever stands in it.
@bind var<storage,read> I:array<vec4f>;
@bind var<uniform> C:array<vec4f,2>;
@bind var<uniform> W:array<vec4f,4>;// bodies: x, z, how far they push, how hard | now, and a frame ago
@bind var tC:texture_2d<f32>;
@bind var tN:texture_2d<f32>;
@bind var tR:texture_2d<f32>;
struct Vin{@location(0) p:vec3f,@location(1) n:vec4f,@location(2) uv:vec2f,@location(3) c:vec4f,@location(4) b:vec4f,@location(5) i:u32}
struct O{@builtin(position) p:vec4f,@location(0) uv:vec2f,@location(1) c:vec3f,@location(2) n:vec3f,@location(3) k:vec4f,/* height over the root, burnt, share of the pixels, own number */@location(4) a:vec4f,@location(5) b:vec4f,@location(6) w:vec3f,@location(7) far:f32}
// how far the wind lays a stalk over just now, and how it shivers across the wind. o: how far the fronts have rolled
fn blow(x:vec2f,own:f32,o:f32,t:f32)->vec2f{let w=F.uWd.xy;let s=dot(x,w);let c=dot(x,vec2f(-w.y,w.x));let g=gustAt(x,o);/* smaller waves run over the back of the big ones */let r=smoothstep(.34,.74,noise(vec2f((s-o*1.12)*.043,c*.017+o*.002)).g)*.55+smoothstep(.36,.78,noise(vec2f((s-o*1.35)*.11,c*.036)).b)*.30;
 let a=.07+.13*r+g*(.34+.24*r);let q=t*(4.6+2.2*own)+own*39.;return vec2f(a*(.84+.32*own)+sin(q)*(.018+.055*g+.03*r),sin(q*.73+x.x*2.1+x.y*1.7)*(.02+.06*g));}
struct St{q:vec3f,n:vec3f}
fn stalk(v:Vin,a:vec4f,s:vec4f,own:f32,o:f32,t:f32,k:i32)->St{let sc=vec3f(s.y,s.x,s.y);let r=vec3f(v.b.x,0.,v.b.y)*sc;let q0=(v.p-vec3f(v.b.x,0.,v.b.y))*sc;let co=cos(a.w);let si=sin(a.w);let rw=a.xz+vec2f(r.x*co+r.z*si,-r.x*si+r.z*co);let t1=max(v.b.z,0.);let tt=pow(t1,1.6);let f=blow(rw,fract(own+v.b.w),o,t);
 let an=(s.z+f.x*(1.-.5*s.w))*tt;let ca=cos(an);let sa=sin(an);var q=vec3f(q0.x*ca+q0.y*sa,-q0.x*sa+q0.y*ca,q0.z+f.y*tt*q0.y);var n=v.n.xyz;n=vec3f(n.x*ca+n.y*sa,-n.x*sa+n.y*ca,n.z);
 var e=vec3f(q.x*co+q.z*si,q.y,-q.x*si+q.z*co);n=vec3f(n.x*co+n.z*si,n.y,-n.x*si+n.z*co);
 /* whoever stands in it lays it over, away from himself */for(var i=0;i<2;i++){let b=W[k+i];let d=rw-b.xy;let l=length(d);if(b.w<=0.||l>b.z){continue;}let u=d/max(l,.05);let x=1.-l/b.z;let g=b.w*x*x*(3.-2.*x)*pow(t1,.8);let h=max(e.y,0.);e+=vec3f(u.x*sin(g)*h,-(1.-cos(g))*h,u.y*sin(g)*h);}
 return St(vec3f(rw.x,a.y+r.y,rw.y)+e,normalize(n));}
@vertex fn vs(v:Vin)->O{let i=(v.i&0x3fffffffu)*3u;let l=v.i>>30u;let a=I[i];let s=I[i+1u];let m=I[i+2u];let A=stalk(v,a,s,m.y,F.uWo.y,F.uTime,0);let B=stalk(v,a,s,m.y,F.uWo.w,F.uTime-F.uDt,2);var o:O;o.p=F.uVP*vec4f(A.q,1.);o.uv=v.uv;o.n=A.n;o.w=A.q;o.a=F.uVPn*vec4f(A.q,1.);o.b=F.uPVPn*vec4f(B.q,1.);
 let d=distance(a.xyz+vec3f(0.,.55*s.x,0.),F.uCam);let w=C[0].w;var f=1.;/* below nought: the pixels the other one leaves */if(l==0u){f=1.-smoothstep(C[0].y,C[0].y+w,d);}else if(l==1u){let f0=smoothstep(C[0].y,C[0].y+w,d);let f1=1.-smoothstep(C[0].z-w,C[0].z+w,d);f=select(-f0,f1,f0>=1.);if(f1<1.){f=f1;}}else{f=-smoothstep(C[0].z-w,C[0].z+w,d);}
 o.k=vec4f(max(A.q.y-a.y,0.),s.w,f,m.y);o.far=select(select(0.,.8,m.z==4.),1.,l==2u);
 /* no two square metres are alike, and where a gust lays them over they show their light side: that is how one sees it run. It changes over metres, so the corners carry it and not every pixel */let pa=noise(a.xz*.031).r*.6+noise(A.q.xz*.11+.4).g*.4;o.c=v.c.rgb*m.x*mix(.48,1.22,smoothstep(.25,.75,pa))*(.74+.98*gust(A.q.xz));return o;}
struct G{@location(0) a:vec4f,@location(1) b:vec4f,@location(2) c:vec4f,@location(3) d:vec4f,@location(4) e:vec4f}
@fragment fn fs(o:O)->G{let px=vec2i(o.p.xy);if(o.k.z<1.){let n=blue(px,21);if(o.k.z>=0.){if(n>=o.k.z){discard;}}else if(n<1.+o.k.z){discard;}}
 let c=textureSampleBias(tC,sRep,o.uv,-.6);let dx=dpdx(o.uv)*vec2f(textureDimensions(tC));let dy=dpdy(o.uv)*vec2f(textureDimensions(tC));/* far off the holes in the picture grow over its thin stalks: that is held back */let lod=max(.5*log2(max(max(dot(dx,dx),dot(dy,dy)),1e-6)),0.);if(c.a*(1.+lod*.16)<.42){discard;}
 var N=normalize(o.n);{let e1=dpdx(o.w);let e2=dpdy(o.w);let u1=dpdx(o.uv);let u2=dpdy(o.uv);let r1=cross(e2,N);let r2=cross(N,e1);let T=r1*u1.x+r2*u2.x;let B=r1*u1.y+r2*u2.y;let iv=inverseSqrt(max(max(dot(T,T),dot(B,B)),1e-20));let near=sat(1.5-lod*.5);if(near>0.){let n=textureSampleLevel(tN,sRep,o.uv,max(lod-.6,0.)).xyz*2.-1.;N=normalize(T*iv*n.x*near+B*iv*n.y*near+N*max(n.z,.3));}}
 let h=o.k.x;let b=o.k.y;var al=c.rgb*o.c*vec3f(.78,.70,.62);
 var ch=0.;var em=vec3f(0.);if(b>.02){/* where the fire has licked at it the foot is black and the ear singed, and what is half eaten still glows along its edge */let nz=noise(o.w.xz*.9+vec2f(h*.6,o.k.w)).g;ch=smoothstep(.18,.75,b*1.5+(nz-.5)*.5-h*.25*(1.-b));al=mix(al,vec3f(.010,.0088,.008)+al*.05,ch);
  let gl=smoothstep(.52,.62,nz+.5*noise(vec2f(o.w.x+o.w.z,h*3.-F.uTime*.05)).b-.14)*ch*(1.-ch)*4.*smoothstep(.25,.5,b);em=vec3f(1.,.13,.012)*gl*gl*gl*.8;}
 /* stalk stands before stalk: hardly any light gets down to the roots */var dp=mix(.06,1.,smoothstep(.10,1.05,h));al*=mix(.30,1.,dp);
 /* the ears are paler than the stalks */al*=mix(.74,1.24,smoothstep(.62,1.0,h));
 /* the far shape is two flat pictures (and where the wheat lies on the ground it is nearly as flat): no stalk stands before another in them, so they took three times the light and shone in the moon, and the field turned grey where they begin. What the stalks keep from each other is taken off here, and only a little of the moon stands on them */let ro=mix(clamp(textureSampleLevel(tR,sRep,o.uv,2.).g,.55,1.),1.,o.far);if(o.far>.5){al*=vec3f(.92,.80,.62);dp*=.6;N=normalize(N-F.uMoonDir*max(dot(N,F.uMoonDir),0.)*.68);}let e=octE(N);return G(vec4f(sqrt(clamp(al,vec3f(0.),vec3f(1.))),0.),vec4f(e,ro,mix(.6,.12,ch)),vec4f((o.a.xy/o.a.w-o.b.xy/o.b.w)*vec2f(.5,-.5),dp,0.),vec4f(em,0.),vec4f(e*.5+.5,.2,0.));}
