//#use sprite
//#use wax-list
// The bell jars, and every splinter of one. Old glass, blind with a hundred years of dust and grease: the film on it catches the flame inside, so that a jar is a lantern and what stands in it a dark shape before the light. Behind the film clear glass: it mirrors the lamps around and the night in the roof, and is darkest where one looks along it.
// Drawn on the lit picture, before the air (ossuary-glass.js), from the farthest vessel to the nearest
struct Jar{M:mat4x4f,K:vec4f}// K: which lamp burns in it (-1: none), seed, how dirty, 1/how high it is
@bind var<storage,read> wx:Waxes;
@bind var<storage,read> J:array<Jar>;
@bind var<storage,read> S:array<vec4f>;// place, tint and dirt (four bytes) | which way it faces
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) n:vec3f,@location(2) c:vec4f,@location(3) l:vec3f,@location(4) @interpolate(flat) i:u32}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let A=S[v*2u];let M=J[i].M;let w=M*vec4f(A.xyz,1.);return O(F.uVP*w,w.xyz,(M*vec4f(S[v*2u+1u].xyz,0.)).xyz,unpack4x8unorm(bitcast<u32>(A.w)),A.xyz,i);}
@fragment fn fs(o:O)->@location(0) vec4f{let z=1./o.p.w;if(linZ(textureLoad(tD,vec2i(o.p.xy),0))<z-.003){discard;}let K=J[o.i].K;let V=normalize(F.uCam-o.w);var N=normalize(o.n);let G=N;let inner=dot(N,V)<0.;if(inner){N=-N;}
 // the glass was blown, not cast: it is never quite smooth
 let an=atan2(o.l.x,o.l.z);let hh=o.l.y*K.w;let wv=noise(vec2f(an*.55+K.y,o.l.y*1.7)).rg-.5;let B=basis(N);N=normalize(N+(B.t*wv.x+B.b*wv.y)*.16);let nv=max(dot(N,V),.02);let fr=.045+.955*pow(1.-nv,5.);
 // the film: runs that came down the side, blooms of grease, and the dust that settled on the shoulder and at the foot
 let run=noise(vec2f(an*1.9+K.y*3.,o.l.y*.22+K.y)).r;let blot=noise(vec2f(an*.42-K.y,o.l.y*.9+.3)).g;let fine=noise(vec2f(an*3.1,o.l.y*4.3)).b;let foot=smoothstep(.34,.0,hh);var di=sat((o.c.a*.80+.03)*(.10+1.25*smoothstep(.36,.72,run*.50+blot*.36+fine*.14))*(.55+.9*foot)+.40*sat(G.y-.35)*o.c.a)*K.z;/* what lies broken on the floor is clear, but for its rims */let loose=K.x<-1.5;if(loose){di*=.22;}
 let limb=pow(1.-nv,2.6)*select(1.,1.8,loose);var c=vec3f(0.);var a=sat(di*select(.22,.40,inner)+fr*.55+limb*.34);let tint=o.c.rgb;
 // its own flame, through the film. The far side of the jar glows widest: that is what the hand stands before
 let id=i32(K.x);if(id>=0){let A=wx.l[u32(id)*2u];let C=wx.l[u32(id)*2u+1u].rgb;let D=A.xyz-o.w;let d2=dot(D,D);let l=D/sqrt(d2);let k=A.xyz-F.uCam;let x=cross(k,-V);let ln2=dot(x,x);let past=dot(k,-V)<length(o.w-F.uCam);
  let lit=(.35+.65*abs(dot(G,l)))/(d2+.030);/* light that goes on through the film nearly straight: strongest where the look passes close to the flame */let thru=select(.55,1.,inner==past)*.020/(ln2+.012);let up=mix(1.,.30,smoothstep(.05,.8,hh));let glow=(di*.80+.085)*(min(lit,14.)*.030+thru*.16)*up;c+=C*tint*4.4*vec3f(1.,.56,.19)*glow*select(.045,1.10,inner);if(inner){a=sat(a+min(glow*2.2,.34));}
  /* the flame seen again in the wall behind it */let H=normalize(l+V);if(dot(N,l)>0.){c+=C*pow(sat(dot(N,H)),190.)*.9*fr/(d2+.05);}}
 // what falls on the film from outside
 let q=waxAt(o.w+G*.25);var e=F.uWaxC.rgb*(max(dot(q.xyz,G),0.)*.8+q.w*.12);var cold=aglow(o.w,G)*PI;{let s=cloud(o.w);if(s>.004){let m=s*moonTap(o.w+G*.05);cold+=F.uMoonCol*m*(.25+.75*abs(dot(G,F.uMoonDir)));}}
 for(var i=0;i<i32(F.uLN);i++){let D=L[i].p.xyz-o.w;let d2=dot(D,D);let r=L[i].c.w;if(d2>r*r){continue;}let l=D/sqrt(d2);let E=L[i].c.rgb*atten(d2+.06,r);let s=shTap(i,o.w,.10);if(s<=0.){continue;}e+=E*s*(.18+.60*abs(dot(G,l)));if(L[i].p.w<.2){c+=E*s*pow(sat(dot(N,normalize(l+V))),240.)*14.*fr;}}
 c+=(e*.115+cold*.16)*tint*(di*.75+limb*.20)*select(vec3f(1.,.84,.60)*select(.62,1.,inner),vec3f(1.),loose);
 // what it mirrors: lamps on the other side of the hall, and the holes in the roof as pale slivers on its shoulder
 let R=reflect(-V,N);{let w=waxAt(o.w+R*1.1);let w2=waxAt(o.w+R*3.);c+=F.uWaxC.rgb*(max(dot(w.xyz,R),0.)*.30+max(dot(w2.xyz,R),0.)*.30)*fr;let u=smoothstep(.0,.45,R.y);if(u>0.){let h=o.w+R*min((9.5-o.w.y)/max(R.y,.05),24.);c+=F.uMoonCol*(cloud(h)*select(.75,.16,loose)+.030)*fr*(1.-di*.5)*u;}}
 return ok4(vec4f(min(c,vec3f(9.)),min(a,.86)));}
