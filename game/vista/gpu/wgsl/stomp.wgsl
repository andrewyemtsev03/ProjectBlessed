//#use common
// The broken ground of the stomp (relic-stomp.js), straight into the five pictures of the G-buffer: slabs with the very ground they were cut out of on top and torn earth on their sides, the hole they came from, and the loose bed under them.
@bind var<uniform> A:array<vec4f,4>;// his foot: x,y,z, seconds since | turn: cos, sin; metres of the map; how much of all this is there (1; at the end it goes grain by grain) | how freshly torn, how much dust lies on it, -, - | the tone of torn earth in this place
@bindU var tM:texture_2d<f32>;// a row for each slab: its matrix now (three rows of four), a frame ago, and how far it is off its place
@bind var tC:texture_2d<f32>;// the ground from above as it was: colour, roughness
@bind var tN:texture_2d<f32>;// its normal, what kind of surface, metal
@bindU var tH:texture_2d<f32>;// how high it stood over his foot
@bind var tE:texture_2d<f32>;@bind var tEn:texture_2d<f32>;// earth, cut open
@bind var tL:texture_2d<f32>;@bind var tLn:texture_2d<f32>;// earth, loose
struct Vin{@location(0) p:vec3f,@location(1) q:vec4f,@location(2) n:vec4f}// place round his foot, depth under the ground | slab, the slab next to it, metres to the edge, metres along it | which way the side looks, w: 0 top, 1 side
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) r:vec3f,@location(2) a:vec4f,@location(3) b:vec4f,@location(4) e:vec4f,@location(5) n:vec3f,@location(6) @interpolate(flat) k:vec2f}
struct M34{a:vec4f,b:vec4f,c:vec4f}
fn row(id:i32,o:i32)->M34{return M34(textureLoad(tM,vec2i(o,id),0),textureLoad(tM,vec2i(o+1,id),0),textureLoad(tM,vec2i(o+2,id),0));}
fn at(m:M34,p:vec3f)->vec3f{let q=vec4f(p,1.);return vec3f(dot(m.a,q),dot(m.b,q),dot(m.c,q));}
fn turn(m:M34,v:vec3f)->vec3f{return vec3f(dot(m.a.xyz,v),dot(m.b.xyz,v),dot(m.c.xyz,v));}
fn rest(p:vec2f)->vec2f{return vec2f(p.x*A[1].x-p.y*A[1].y,p.x*A[1].y+p.y*A[1].x);}// round his foot -> as the map lies
fn high(u:vec2f)->f32{let s=vec2f(textureDimensions(tH));let q=clamp(u*s-.5,vec2f(0.),s-2.);let b=vec2i(q);let f=fract(q);let h=vec4f(textureLoad(tH,b,0).r,textureLoad(tH,b+vec2i(1,0),0).r,textureLoad(tH,b+vec2i(0,1),0).r,textureLoad(tH,b+vec2i(1,1),0).r);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
@vertex fn vs(v:Vin)->O{var o:O;let id=i32(v.q.x+.5);let nb=i32(v.q.y+.5);let m=row(id,0);let m0=row(id,3);let open=textureLoad(tM,vec2i(6,id),0).x;let near=textureLoad(tM,vec2i(6,nb),0).x;var p=v.p;let rim=(v.q.z<.001&&v.n.w<.5)||(v.n.w>.5&&v.p.y>-.02);
 let u=rest(p.xz)/A[1].z+.5;let h=high(u);/* closed, the pieces lie a finger's breadth over each other; torn open their edge has crumbled away */let g=max(open,near*.8);if(rim){let c=noise(p.xz*1.7).r*.6+noise(p.zx*4.3).g*.4;p+=vec3f(v.n.x,0.,v.n.z)*select(1.,-1.,id==127)*mix(.012,-.075*smoothstep(.25,.75,c)-.004,min(g*1.6,1.));p.y-=g*.055*smoothstep(.3,.8,c);}
 p.y+=h;let w=at(m,p);let wb=at(m0,p);let y1=at(row(nb,0),vec3f(p.x,h,p.z)).y;
 o.p=F.uVP*vec4f(w,1.);o.a=F.uVPn*vec4f(w,1.);o.b=F.uPVPn*vec4f(wb,1.);o.w=w;o.r=vec3f(u,-v.p.y);o.e=vec4f(v.q.z,v.q.w,g,select(1.,w.y-y1,v.n.w>.5));o.n=turn(m,vec3f(v.n.x,0.,v.n.z));o.k=vec2f(v.n.w,f32(id));return o;}
// Keep the bed below the same slope as the slabs, including on the downhill side of the rim.
@vertex fn vsB(@location(0) p:vec4f,@location(1) q:vec4f)->O{var o:O;let h=high((p.xz-A[0].xz)/A[1].z+.5);let w=p.xyz+vec3f(0.,h,0.);o.p=F.uVP*vec4f(w,1.);o.a=F.uVPn*vec4f(w,1.);o.b=F.uPVPn*vec4f(w.x,p.w+h,w.z,1.);o.w=w;o.r=vec3f(0.,0.,1.);o.e=vec4f(1.,q.xy,1.);o.n=vec3f(0.,1.,0.);o.k=vec2f(2.,0.);return o;}
struct G{@location(0) a:vec4f,@location(1) b:vec4f,@location(2) c:vec4f,@location(3) d:vec4f,@location(4) e:vec4f}
// a normal out of a picture laid over any surface
fn bump(N:vec3f,e1:vec3f,e2:vec3f,u1:vec2f,u2:vec2f,t:vec2f)->vec3f{let r1=cross(e2,N);let r2=cross(N,e1);let T=r1*u1.x+r2*u2.x;let B=r1*u1.y+r2*u2.y;let iv=inverseSqrt(max(max(dot(T,T),dot(B,B)),1e-20));return normalize(N+(T*t.x+B*t.y)*iv);}
@fragment fn fs(o:O)->G{let px=vec2i(o.p.xy);if(blue(px,16)>=A[1].w){discard;}
 let V=normalize(F.uCam-o.w);let e1=dpdx(o.w);let e2=dpdy(o.w);var gn=normalize(cross(e2,e1));if(dot(gn,V)<0.){gn=-gn;}let pit=A[0].y-o.w.y;let torn=A[2].x;
 var ul=o.w.xz/1.35;if(o.k.x>1.5&&abs(gn.y)<.72){ul=select(o.w.xy,o.w.zy,abs(gn.x)>abs(gn.z))/1.35;}let L=textureSampleBias(tL,sRep,ul,-.5);let Ln=textureSampleBias(tLn,sRep,ul,-.5);let u2=vec2f(o.e.y/1.6+o.k.y*.37,o.r.z/1.6+.02);let E=textureSampleBias(tE,sRep,u2,-.5);let En=textureSampleBias(tEn,sRep,u2,-.5);let C=textureSampleBias(tC,sCla,o.r.xy,-.5);let Cn=textureSampleBias(tN,sCla,o.r.xy,-.5);
 let l1=dpdx(ul);let l2=dpdy(ul);let s1=dpdx(u2);let s2=dpdy(u2);let big=noise(o.w.xz*.21+o.k.y*.13);var al:vec3f;var N:vec3f;var ro=.95;var fl=0.;var me=0.;var ao=1.;
 if(o.k.x<.5){/* the ground he stands on, tilted with its slab */al=C.rgb*C.rgb;ro=C.a;me=Cn.w;{/* what kind of surface it is cannot be mixed */let s=vec2f(textureDimensions(tN));fl=textureLoad(tN,vec2i(clamp(o.r.xy,vec2f(0.),vec2f(.999))*s),0).z*8.;fl=select(select(0.,fl,fl>1.9),6.01,fl>5.8);}let m=row(i32(o.k.y+.5),0);let nh=Cn.xy*2.-1.;let n=vec3f(nh.x,sqrt(max(1.-dot(nh,nh),.05)),nh.y);let l=vec3f(n.x*A[1].x+n.z*A[1].y,n.y,-n.x*A[1].y+n.z*A[1].x);N=normalize(turn(m,l));
  /* crumbs lie along the breaks and here and there upon it */let c=noise(o.r.xy*A[1].z*.43+.2).g*.5+noise(o.r.yx*A[1].z*1.31).b*.35+Ln.z*.35;let s=max(smoothstep(.20,-.02,o.e.x-(c-.6)*.55),smoothstep(.78,.92,c)*.8)*min(o.e.z*1.4,1.)*torn;if(s>.01){let k=smoothstep(.30,.62,s+(Ln.z-.5)*.7);al=mix(al,L.rgb*L.rgb*A[3].rgb*.92,k);let nl=bump(normalize(turn(m,vec3f(0.,1.,0.))),e1,e2,l1,l2,(Ln.xy*2.-1.)*1.2);N=normalize(mix(N,nl,k));ro=mix(ro,.95,k);if(k>.5){fl=0.;me=0.;}}
  /* and the dust of the blow */al=mix(al,vec3f(.115,.092,.074),A[2].y*.40*smoothstep(.25,.75,big.g*.5+c*.5)*min(o.e.z*2.,1.));}
 else if(o.k.x<1.5){/* broken through: how far this side stands out over its neighbour is what gets light */al=E.rgb*E.rgb*A[3].rgb*mix(.70,1.2,big.r)*mix(.45,1.35,smoothstep(.25,.75,En.z));let f=smoothstep(.10,.0,o.r.z-(En.z-.5)*.10);al=mix(al,C.rgb*C.rgb*.75,f*.8);var n=normalize(mix(gn,normalize(o.n+vec3f(0.,.10,0.)),.45));if(dot(n,V)<.0){n=gn;}N=bump(n,e1,e2,s1,s2,(En.xy*2.-1.)*2.6);al*=1.3;let deep=smoothstep(.03,-.55,o.e.w);ao=mix(1.,.16,deep)*mix(.35,1.,smoothstep(.15,.65,En.z));al*=mix(1.,.38,deep);}
 else{al=L.rgb*L.rgb*A[3].rgb*.70;N=bump(normalize(mix(gn,vec3f(0.,1.,0.),.4)),e1,e2,l1,l2,(Ln.xy*2.-1.)*1.4);ao=.34*mix(.6,1.,Ln.z);al*=.62;}
 /* the ring burns low: the deeper a spot lies the less of it gets down there */al*=mix(1.,.72,smoothstep(.25,1.75,pit));ao*=mix(1.,.72,smoothstep(.2,1.7,pit));
 if(dot(N,V)<.03){N=normalize(N+V*(.03-dot(N,V)));}let e=octE(N);return G(vec4f(sqrt(clamp(al,vec3f(0.),vec3f(1.))),me),vec4f(e,ro,fl),vec4f((o.a.xy/o.a.w-o.b.xy/o.b.w)*vec2f(.5,-.5),ao,0.),vec4f(0.),vec4f(e*.5+.5,.2,0.));}
