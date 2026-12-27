//#use surf
//#use window
// What stands higher than the fires. The place keeps the moon off everything near its path, so the shoulders of a lady of six metres and the top of a pillar had hardly any light. The moon finds them: nothing at the ground, all of it three and a half metres up. And the skirt is a bell of burning glass:
// what stands over it or beside it catches that from below. Drawn with her own meshes over the finished surface.
struct Obj{m:mat4x4f,k:vec4u}
struct How{k:vec4f}// how high her feet stand, how much moon, 1 = herself
@bind var<uniform> O0:Obj;
@bind var<uniform> A:How;
@bind var<storage,read> S:array<f32>;
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{let i=v*O0.k.x;let w=O0.m*vec4f(S[i],S[i+1u],S[i+2u],1.);return O(F.uVP*w,w.xyz);}
@fragment fn fs(o:O)->@location(0) vec4f{let px=vec2i(o.p.xy);let mz=1./o.p.w;if(abs(linZ(textureLoad(tD,px,0))-mz)>.02+.002*mz){discard;}let s=surf(px);var c=vec3f(0.);let P=o.w;let heart=i32(W.h.w);
 let k=smoothstep(.6,3.6,P.y-A.k.x)*A.k.y;if(k>.001){let l=F.uMoonDir;let E=F.uMoonCol*k;c+=E*moonTap(P+s.N*.06+l*.06)*(spread(s,l)+mirrored(s,l,.05)*.6);/* the sky round the moon */c+=E*(s.df*(.05+.06*s.N.y)+s.f0*.14*pow(sat(dot(reflect(-s.V,s.N),l)*.5+.5),4.));}
 if(A.k.z>.5&&heart>=0&&W.s.w>.01){let q=wIn(P);let r=q.xz-W.a.xy;let hi=min(q.y-.5,2.9);let rr=length(r);/* the nearest part of the bell */let on=r/max(rr,.05)*min(rr,mix(1.5,.45,hi/2.9));let d0=vec3f(W.a.x+on.x,hi,W.a.y+on.y)-q;let sn=sin(W.o.w);let cs=cos(W.o.w);let d=vec3f(cs*d0.x+sn*d0.z,d0.y,-sn*d0.x+cs*d0.z);let d2=dot(d,d);let l=d/sqrt(max(d2,1e-4));
  var T=textureSampleLevel(tC,sRep,vec2f(atan2(on.x,on.y)*.15915494+.5,(3.86-hi)/3.86),5.5).rgb;T=mix(T,vec3f(1.,.62,.32),.30);let E=L[heart].c.rgb*T/(d2+.55)*smoothstep(4.4,1.,sqrt(d2));c+=E*(s.df*sat((dot(s.N,l)+.35)/1.35)/PI*.8+mirrored(s,l,.45)*.6);}
 return ok4(vec4f(min(c,vec3f(12.)),0.));}
