//#use common
// The flames themselves, as a mirror or a glass shows them
@bind var tFlame:texture_2d<f32>;
// a flame in a mirror. The big ones show the picture of the fire as it burns (flame-look.wgsl), the small ones a soft drop
fn body(i:i32,P:vec3f,r:vec3f,ro:f32)->vec3f{let b=L[i].b;if(b.z<=0.){return vec3f(0.);}let D=L[i].p.xyz+L[i].m.xyz-P;let f=normalize(vec3f(D.x,0.,D.z)+vec3f(1e-5));let k=dot(r,f);if(k<.02){return vec3f(0.);}let t=dot(D,f)/k;let q=r*t-D;var u=vec2f(dot(q,vec3f(f.z,0.,-f.x)),q.y)/b.xy;let bl=vec2f(ro*ro*t*1.5+.004)/b.xy;
 if(b.w>.5){u.y-=L[i].n.w;if(any(abs(u)>1.+bl)){return vec3f(0.);}let c0=(b.w-1.)*.5;var h=vec3f(0.);for(var k2=0;k2<5;k2++){var o=vec2f(0.);if(k2>0){o=vec2f(select(-1.,1.,(k2&1)==1),select(-1.,1.,k2<3))*(bl*.6+.008);}let e=u+o;let y=clamp(.5-.5*e.y,.02,.98);let x=clamp(.5+.5*e.x*sign(f.z),.02,.98);let z=clamp(.5-.5*e.x*sign(f.x),.02,.98);
  h+=mix(textureSampleLevel(tFlame,sCla,vec2f((z+1.)*.25+c0,y),0.).rgb,textureSampleLevel(tFlame,sCla,vec2f(x*.25+c0,y),0.).rgb,f.z*f.z);}return h*.2*b.z;}
 let w=1.+bl;let e=smoothstep(w,w*.35,abs(u));return L[i].c.rgb/max(luma(L[i].c.rgb),1e-3)*e.x*e.y/(w.x*w.y)*b.z;}
