//#use surf
// A bottle full of fluid is a lens. Where its shadow falls, the light that went through it lies as well: green, gathered into a bright spot not far behind it, spread thin further off.
struct Now{c:vec4f,ax:vec4f,l:vec4i,sig:vec4f}// middle, radius | axis, half its height | the three lamps that count most here | what a metre of it swallows
@bind var<uniform> A:Now;
@vertex fn vs(@builtin(vertex_index) v:u32)->@builtin(position) vec4f{return vec4f(select(-1.,3.,v==1u),select(-1.,3.,v==2u),0.,1.);}
@fragment fn fs(@builtin(position) p:vec4f)->@location(0) vec4f{let px=vec2i(p.xy);let z=textureLoad(tD,px,0);if(z>=1.){discard;}let P0=worldAt((vec2f(px)+.5)/F.uRes,z);let q=P0-A.c.xyz;let R=A.c.w;if(dot(q,q)>R*R*34.){discard;}let s=surf(px);var c=vec3f(0.);
 let k=R/A.ax.w;let q1=q-A.ax.xyz*dot(q,A.ax.xyz)*(1.-k);for(var j=0;j<3;j++){let i=A.l[j];if(i<0||L[i].s.w==0u){continue;}let D=L[i].p.xyz-P0;let d2=dot(D,D);let l=D/sqrt(d2);if(dot(s.N,l)<=-.3){continue;}
  let v=l-A.ax.xyz*dot(l,A.ax.xyz)*(1.-k);let a=dot(v,v);let b=dot(q1,v);let h=b*b-a*(dot(q1,q1)-R*R);let t=-b/a;if(h<=0.||t<=0.||t*t>d2){continue;}let m=sqrt(max(1.-h/(a*R*R),0.));let far=length(q);let chord=2.*sqrt(h)/a;
  // rays that went through at m land at m times this
  let w=max(abs(1.-far/(R*2.6)),.20);let I=min(.55/(w*w),6.)*smoothstep(w*1.25,w*.45,m);if(I<=.003){continue;}let g=P0+l*(t+sqrt(h)/a+.16);c+=L[i].c.rgb*atten(d2,L[i].c.w)*shTap(i,g,.05)*exp(-A.sig.xyz*chord)*I*spread(s,l);}
 return ok4(vec4f(c*sat((34.-dot(q,q)/(R*R))*.2),0.));}
