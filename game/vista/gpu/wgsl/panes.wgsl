//#use clear
// Panes that have let go of the lead and fly, or lie about: slabs of coloured glass. js/lady.js (Panes) moves them; aEdge is the colour of the broken edge, black on the faces. Through them one sees what lies behind, a little beside itself; they still hold some of the fire.
struct Now{M:mat4x4f,k:vec4f}// k: the fire inside her (which lamp), her own face (which lamp)
@bind var<uniform> A:Now;
@bind var<storage,read> S:array<f32>;
@bind var<storage,read> N0:array<f32>;
@bind var<storage,read> U:array<f32>;
@bind var<storage,read> E0:array<f32>;
@bind var tC:texture_2d<f32>;
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) n:vec3f,@location(2) u:vec2f,@location(3) e:vec3f}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{let i=v*3u;let w=A.M*vec4f(S[i],S[i+1u],S[i+2u],1.);return O(F.uVPn*w,w.xyz,(A.M*vec4f(N0[i],N0[i+1u],N0[i+2u],0.)).xyz,vec2f(U[v*2u],U[v*2u+1u]),vec3f(E0[i],E0[i+1u],E0[i+2u]));}
@fragment fn fs(o:O)->@location(0) vec4f{let mz=1./o.p.w;let c0=textureSample(tC,sRep,o.u);let nw=length(fwidth(o.n));
 var see=0.;for(var i=0;i<5;i++){let q=vec2f(f32((i&1)*2-1),f32((i>>1u)*2-1))*.5*select(1.,0.,i==4);if(linZ(textureLoad(tD,vec2i((o.p.xy+q)/F.uOut*F.uRes),0))>mz-.006){see+=.2;}}if(see<=0.){discard;}
 let V=normalize(F.uCam-o.w);var G=normalize(o.n);if(dot(G,V)<0.){G=-G;}let rim=o.e.r+o.e.g+o.e.b>.2;var c=c0.rgb;if(rim){c=o.e;}
 let w=cloud3(vec3f(o.u*vec2f(37.,11.),.4)).rg-.5;let B=basis(G);let N=normalize(G+(B.t*w.x+B.b*w.y)*.16);let nv=max(dot(N,V),.03);let f=.04+.96*pow(1.-nv,5.);let t=pow(max(c,vec3f(0.)),vec3f(mix(1.,1.6,1.-nv)*.62));let own=i32(A.k.x);
 let s=onScreen(o.w-V*.12+(N-V*dot(N,V))*.10);var back=vec3f(0.);if(all(s.xy>vec2f(.002))&&all(s.xy<vec2f(.998))){back=textureSampleLevel(tB,sCla,s.xy,0.).rgb;}
 var a=back*t*(1.-f)*.94+mirrorOf(o.w+G*.01,reflect(-V,N),.05,own)*f*1.2+gleams(o.w,N,V,max(.05,min(nw*.5,.3)),-1)*1.4;
 // lamps wake it, most when they stand behind it
 for(var i=0;i<i32(F.uLN);i++){let D=L[i].p.xyz-o.w;let d2=dot(D,D);if(d2>L[i].c.w*L[i].c.w){continue;}let l=D/sqrt(d2);a+=t*L[i].c.rgb*atten(d2+L[i].p.w+.05,L[i].c.w)*(.03+.30*pow(sat(dot(-V,l)),6.)+.05*select(0.,1.,dot(G,l)<0.));}
 a+=t*(.34+.55*pow(1.-nv,2.))*vec3f(1.,.86,.70)*select(1.,.30,F.uWater.x>-50.);/* in the dark crypt they hold less of the fire */if(rim){/* broken glass: bright where the break is clean, dull between */let g=noise(o.w.xz*.7+o.w.y*.9+o.u*3.).g;a=a*.55+(t*t*.42+.03)*(.15+1.3*g*g*g);}
 /* and flashes as it turns over */a+=(t*.5+.5)*vec3f(1.,.93,.82)*4.*pow(sat(dot(N,normalize(V+vec3f(.25,.9,.2)))),70.);
 return ok4(vec4f(min(a,vec3f(14.)),1.))*see;}
