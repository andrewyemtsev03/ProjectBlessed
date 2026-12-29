//#use common bone-coal
@bind var volume:texture_3d<f32>;
@bind var tD:texture_depth_2d;
struct Out{@builtin(position) p:vec4f,@location(0) w:vec3f}
@vertex fn vs(@builtin(vertex_index) v:u32)->Out{
 let i=v%6u;let face=v/6u;let a=face%3u;
 let side=select(-1.,1.,face<3u);
 var e=vec3f(0.);
 e[a]=side;
 e[(a+1u)%3u]=side*select(-1.,1.,i==1u||i==2u||i==4u);
 e[(a+2u)%3u]=select(-1.,1.,i==2u||i==4u||i==5u);
 let p=A.lo.xyz+(e*.5+.5)*A.span.xyz;
 return Out(F.uVPn*vec4f(p,1.),p);
}
// The field film bleeds red into blue. Match the ring's cooler red edges.
fn coal(t:f32)->vec3f{
 let outer=mix(vec3f(.44,.017,-.013),vec3f(1.28,.13,-.036),smoothstep(.01,.33,t));
 let core=mix(vec3f(2.5,.52,-.045),vec3f(5.4,2.48,.07),smoothstep(.46,.94,t));
 return mix(outer,core,smoothstep(.16,.56,t));
}
@fragment fn fs(o:Out)->@location(0) vec4f{
 let ray=normalize(o.w-F.uCam);
 let fw=-vec3f(F.uV[0].z,F.uV[1].z,F.uV[2].z);
 let z=linZ(textureLoad(tD,vec2i(o.p.xy/F.uOut*F.uRes),0))/max(.001,dot(ray,fw));
 let inv=1./select(ray,vec3f(1e-6),abs(ray)<vec3f(1e-6));
 let a=(A.lo.xyz-F.uCam)*inv;
 let b=(A.lo.xyz+A.span.xyz-F.uCam)*inv;
 let l=min(a,b);let h=max(a,b);
 let start=max(max(l.x,l.y),max(l.z,F.uNear));
 let stop=min(min(h.x,h.y),min(h.z,z));
 if(stop<=start){discard;}
 let radius=A.lo.w;
 let ds=max(radius*.068,(stop-start)/108.);
 let j=textureLoad(tBlue,vec2i(o.p.xy)&vec2i(63),0).r;
 var tr=1.;var light=vec3f(0.);
 // Rising sheets shear into finer filaments. The noise rides with the air,
 // independent of the blade and the corners of the fitted volume.
 let wind=vec3f(A.air.x,0.,A.air.z);
 for(var d=start+j*ds;d<stop;d+=ds){
  let p=F.uCam+ray*d;
  let uv=(p-A.lo.xyz)/A.span.xyz;
  let e=textureSampleLevel(volume,sCla,uv,0.).xy;
  if(e.x<-.48){continue;}
  let n=(p-F.uTime*vec3f(0.,3.12,0.)-wind*.22*e.y)*vec3f(.32,.145,.32);
  let swirl=cloud3(n).rg-.54;
  let q=n+vec3f(swirl.x,.04*swirl.y,swirl.y)*(.06+.17*e.y);
  let fold=cloud3(q*2.1).g-.58;
  let fine=cloud3(q*5.2+vec3f(.5,0.,.3)).g-.53;
  let fluct=(swirl.x*.64+swirl.y*.67+fold*1.06+fine*.32)*(.71+1.04*e.y);
  let heat=e.x+fluct-.12-.63*e.y;
  let density=smoothstep(.01,.19,heat)*smoothstep(-.48,.05,e.x)*(1.-smoothstep(.68,.995,e.y));
  if(density<.001){continue;}
  let opacity=1.-exp(-density*ds*2.45/radius);
  light+=tr*opacity*coal(sat(heat*1.22-.22*e.y));
  tr*=1.-opacity;
  if(tr<.014){break;}
 }
 return vec4f(light,(1.-tr)*.89);
}
