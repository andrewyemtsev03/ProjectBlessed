//#use sprite
//#use glassworks-kilns
//#use see
// Carboys, flasks and splinters: blown glass one looks through. Every vessel is a closed skin with an outside and an inside, so a look goes through it four times. It is drawn twice:
//  tint   what lies behind takes the colour of the glass, the more the longer the way through it: pale in the middle, deep at the rim (order does not matter)
//  shine  what the glass gives itself: the mouths of the kilns and the night as they lie on it, the light that is caught in it, and at the rim, where it is thick, what stands behind it bent out of place
struct Jar{M:mat4x4f,K:vec4f}// K: -, seed, how clean, 1/how high it is
@bind var<storage,read> J:array<Jar>;
@bind var<storage,read> S:array<vec4f>;// place, colour of the glass (four bytes) | which way it faces
@bind var tB:texture_2d<f32>;// the picture before this one, for what stands behind (glassworks.js)
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) n:vec3f,@location(2) c:vec3f,@location(3) l:vec3f,@location(4) @interpolate(flat) i:u32}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let A=S[v*2u];let M=J[i].M;let w=M*vec4f(A.xyz,1.);return O(F.uVP*w,w.xyz,(M*vec4f(S[v*2u+1u].xyz,0.)).xyz,unpack4x8unorm(bitcast<u32>(A.w)).rgb,A.xyz,i);}
// a bottle on a rack that stands open before him thins out with it (court-open.js)
fn stays(p:vec4f)->f32{return 1.-seeAt(seeHoles(p.xy/F.uRes),1./p.w);}
fn hidden(p:vec4f)->bool{return linZ(textureLoad(tD,vec2i(p.xy),0))<1./p.w-.004;}
@fragment fn fsTint(o:O)->@location(0) vec4f{if(hidden(o.p)){discard;}let nv=max(abs(dot(normalize(o.n),normalize(F.uCam-o.w))),.05);let way=min(1./nv,7.);/* four skins, and old glass is never clean */let T=exp(log(max(o.c,vec3f(.02)))*(.30+.20*(way-1.)));return vec4f(mix(vec3f(1.),T*mix(1.,.93,sat(way*.15)),stays(o.p)),1.);}
// the light of the kilns and the lamps on one spot of the glass, with their shadows
@fragment fn fsShine(o:O,@builtin(front_facing) ff:bool)->@location(0) vec4f{if(hidden(o.p)){discard;}let K=J[o.i].K;let V=normalize(F.uCam-o.w);let G0=normalize(o.n);let inner=dot(G0,V)<0.;let G=select(G0,-G0,inner);let B=basis(G);
 // blown, not cast: it is never quite smooth. Rain runs down it in crooked threads and stands on its shoulders in beads
 let an=atan2(o.l.x,o.l.z);let hh=o.l.y*K.w;let wv=noise(vec2f(an*.42+K.y,o.l.y*.63)).rg-.5;let open=smoothstep(12.2,9.6,abs(o.w.x));/* on the crown all threads would meet in a star */let steep=smoothstep(.25,.75,length(G0.xz));let rn=vec2f(an*1.6+K.y*7.,o.l.y*.36+F.uTime*.035);let run=(noise(rn).b-.5+(noise(rn*vec2f(2.7,1.9)).g-.5)*.6)*steep;let cell=vec2f(an*9.,o.l.y*22.);let ci=floor(cell);let ch=hash22(ci+K.y*31.);let cf=fract(cell)-.5-(ch-.5)*.5;let bd=smoothstep(.34,.0,length(cf))*step(.62,ch.x)*open*steep;let N=normalize(G+(B.t*wv.x+B.b*wv.y)*.13+(B.t*run*.16+(B.t*cf.x+B.b*cf.y)*bd*2.6)*select(1.,.25,inner));
 let nv=max(dot(N,V),.03);let fr=.04+.96*pow(1.-nv,5.);let limb=pow(1.-max(dot(G,V),0.),2.6);let tint=o.c;/* light that was caught inside went a long way through it before it comes out: it has the colour of the glass, whatever fire it came from */let tn=tint*tint*1.05;let edge=limb*limb;/* thick at the foot, thin at the neck */let foot=smoothstep(.75,.0,hh);let rib=mix(.5,noise(vec2f(an*.75+K.y*3.,o.l.y*.09)).g,smoothstep(.12,.5,length(G0.xz)));let body=(.25+1.9*rib*rib)*(.45+.95*foot);var c=vec3f(0.);
 // what lies on it: the three mouths, whole, the sky in the open roof, the wet floor below
 let R=reflect(-V,N);let through=select(vec3f(1.),tint*tint,inner);
 for(var k=0;k<3;k++){let m=mouthSeen(k,o.w,R,.05,.10);let D=L[k].p.xyz-o.w;let d2=dot(D,D);let l=D/sqrt(d2);let E=L[k].c.rgb/(1.+d2*.028);let sh=shTap(k,o.w+G*.05,.12);
  if(m>0.){c+=L[k].c.rgb*m*sh*(fr*.62+.012)*through;}
  /* light that goes in on the far side and is gathered on this one: a warm patch low in the belly, on the side away from the fire */let bend=refract(-V,N,.80);let cau=pow(sat(dot(bend,l)),9.);let side=sat(dot(G,-l)*.6+.4);c+=mix(E,vec3f(luma(E))*vec3f(1.,.8,.42),.45)*sh*tn*(cau*(.050+.16*edge)+side*side*side*edge*.030+edge*.003+(limb*.0032+.00035)*body)*select(1.,.5,inner);}
 let up=smoothstep(.10,.55,R.y);c+=sky(R)*up*fr*open*1.6*through;c+=F.uMoonCol*moonTap(o.w+G*.06)*min(cloud(o.w),.20)*mix(1.,.25,fore(o.w))*pow(sat(dot(N,normalize(F.uMoonDir+V))),900.)*(8.+80.*fr)*mix(vec3f(1.),tint,select(.12,.9,inner));/* and the night in the glass: green even where nothing burns */c+=F.uMoonCol*mix(.45,1.,min(cloud(o.w),.20)*5.)*tn*(edge*.026+(limb*.042+.0095)*body);
 // every other lamp: a point of light, on the outside and once more on the far wall
 for(var i=3;i<i32(F.uLN);i++){let D=L[i].p.xyz-o.w;let d2=dot(D,D);let r=L[i].c.w;if(d2>r*r){continue;}let l=D/sqrt(d2);let s=shTap(i,o.w,.10);if(s<=0.){continue;}let E=L[i].c.rgb*atten(d2+.06,r)*s;c+=E*(pow(sat(dot(N,normalize(l+V))),300.)*9.*(fr+.02)*through+tint*(limb*.030+.004*abs(dot(G,l))));}
 // the rim: thick glass, in which the place behind it stands bent
 let vn=(F.uV*vec4f(G,0.)).xyz;let z=1./o.p.w;let uv=o.p.xy/F.uRes;let a=sat(edge*1.3)*select(.72,.25,inner);let off=vec2f(-vn.x,vn.y)*vec2f(F.uRes.y/F.uRes.x,1.)*(.16/max(z,1.))*F.uP[1].y*.5*(.3+limb);let bg=textureSampleLevel(tB,sCla,clamp(uv+off,vec2f(0.),vec2f(1.)),0.).rgb;let deep=exp(log(max(tint,vec3f(.02)))*(.55+1.3*limb));
 c+=min(bg,vec3f(4.))*deep*a*.85;
 return ok4(vec4f(min(c,vec3f(12.)),sat(a+fr*.45))*stays(o.p));}
