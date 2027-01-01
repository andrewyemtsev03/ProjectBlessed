//#use sprite
// A THRUST of Vesper Halo (js/unique/twinblade-fx.js, line): the blade goes by too fast to be seen, what is seen is where it went: a spear of fire as long as its way and a little longer. Its point runs ahead, white and thin; behind it the fire swells, streams back along the shaft and is torn off it; the core goes out first, then the fire opens, lifts and is gone. A volume, marched in its own box. On half the pixels each way
struct Line{a:vec4f,d:vec4f,t:vec4f,k:vec4f}// where it begins, how long it is | which way, how thick | seconds since it began, seconds since it was fed last, how long it takes to go, seed | 1 = gold, 1 = by day, how much of the light here gets to it, how strong
@bind var<uniform> A:Line;
@bind var<uniform> CH:array<vec4f,8>;// core hot body deep edge smoke soot glow
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f}
const SMALL=.5;
fn side()->vec3f{return normalize(cross(vec3f(0.,1.,0.),A.d.xyz)+vec3f(1e-4,0.,0.));}
fn half()->vec3f{return vec3f(A.d.w*2.3,A.d.w*2.3,A.a.w*.5+.12);}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{let f=v/6u;let q=corner(v%6u);let s=select(-1.,1.,f<3u);let a=f%3u;var e=vec3f(0.);e[a]=s;e[(a+1u)%3u]=q.x*s;e[(a+2u)%3u]=q.y;let b=e*half();let X=side();let Y=cross(A.d.xyz,X);let w=A.a.xyz+A.d.xyz*(A.a.w*.5+b.z)+X*b.x+Y*b.y;return O(F.uVPn*vec4f(w,1.),w);}
fn ramp(t:f32)->vec3f{return mix(mix(CH[3].rgb,CH[2].rgb,smoothstep(.08,.40,t)),mix(CH[1].rgb,CH[0].rgb,smoothstep(.66,1.,t)),smoothstep(.36,.72,t));}
@fragment fn fs(o:O)->@location(0) vec4f{let Z=A.d.xyz;let X=side();let Y=cross(Z,X);let m=A.a.xyz+Z*A.a.w*.5;let e0=F.uCam-m;let r0=normalize(o.w-F.uCam);let eye=vec3f(dot(e0,X),dot(e0,Y),dot(e0,Z));let r=vec3f(dot(r0,X),dot(r0,Y),dot(r0,Z));let far=linZ(textureLoad(tD,vec2i(o.p.xy/ceil(F.uOut*SMALL)*F.uRes),0))/max(dot(r0,fwd()),1e-3);
 let iv=1./select(r,vec3f(1e-5),abs(r)<vec3f(1e-5));let h=half();let u0=(-h-eye)*iv;let u1=(h-eye)*iv;let mn=min(u0,u1);let mx=max(u0,u1);let t0=max(max(mn.x,max(mn.y,mn.z)),.2);let t1=min(min(mx.x,min(mx.y,mx.z)),far);if(t1<=t0){discard;}
 let L=A.a.w;let R=A.d.w;let off=A.t.y;let g=sat(off/A.t.z);let gold=A.k.x>.5;let smoke=select(vec3f(.026,.012,.042)*A.k.z+vec3f(.011,.0015,.028),vec3f(.40,.135,.026)*A.k.z+vec3f(.16,.040,.003)*(.4+.6*A.k.y),gold);let ds=clamp((t1-t0)/40.,.016,.06);var t=t0+ds*blue(vec2i(o.p.xy),47);var tr=1.;var C=vec3f(0.);
 for(var i=0;i<64;i++){if(t>=t1||tr<.03){break;}let p=eye+r*t;t+=ds;let u=L*.5-p.z;/* metres behind the point */if(u<0.){continue;}let w=sat(u/L);
  /* it opens as it goes, and lifts */let q=vec2f(p.x,p.y*select(-1.,1.,Y.y>0.)-g*g*R*.9*w);let rho=length(q)/R;
  /* threads along the shaft, running back from the point */let run=A.t.x*2.6;let n1=cloud3(vec3f(q*.55/R*.35,(u+run)*.07)+A.t.w).r-.64;let n2=cloud3(vec3f(q/R*.42+n1*.16,(u+run*1.3)*.12)+A.t.w*1.7).g-.64;let n3=cloud3(vec3f(q/R*1.1+n2*.2,(u+run*1.6)*.22)+A.t.w*.6).r-.64;
  /* thin at the point, full a third of the way back, drawn out to nothing where it began */let full=mix(.07,1.,pow(sat(w/.62),.85))*smoothstep(.97,.52,w+abs(n1)*.5+n2*.12*(1.-w))*smoothstep(1.,.9,w)*(1.+g*.75);let x=rho/max(full,.03);
  let f=1.15-x*x*.95+n1*1.9+n2*1.9+n3*.9-g*1.9*(1.+n1)-.10;let core=exp(-rho*rho*mix(420.,60.,smoothstep(0.,.5,w)))*(1.-smoothstep(.0,.30,g))*smoothstep(.95,.60,w);
  let d=smoothstep(0.,.45,f);if(d<=0.&&core<.02){continue;}
  let hot=.60-x*.42+(n2*1.9+n3*1.7)+.26*smoothstep(.45,.0,w)-g*.85;/* in the sun a bright gold is as pale as the sand: there the body is a deep one, and only the core is bright */let fire=ramp(sat(hot-.02*A.k.y))*mix(.35,1.,smoothstep(.30,.75,hot))*vec3f(1.,mix(.82,.70,A.k.y),mix(.62,.6,A.k.y))*mix(1.,.72,A.k.y);let sm=smoke*mix(.45,1.7,sat(.5+n1*2.+n2*1.4));let c=mix(sm,fire,smoothstep(.22,.55,hot));let al=1.-exp(-d*ds*mix(9.,20.,smoothstep(.2,.6,hot))*(.22/R));C+=tr*al*c;tr*=1.-al;
  if(core>.02){let b=1.-exp(-core*ds*60.);C+=tr*b*CH[0].rgb*vec3f(1.15,.88,.55);tr*=1.-b;}}
 let al=1.-tr;if(al<.004){discard;}return vec4f(C,al)*A.k.w;}
