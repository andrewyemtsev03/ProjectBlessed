//#use lamps
// What a furrow in the ground does to the light that is on it. Nothing is painted: the slope of its two sides is turned toward or away from the sun and the lamps, so that a rut has a bright side and a dark one, and the grit thrown out of it stands up
fn hum(x:f32)->f32{return exp(-x*x);}
// how the light on this spot changes if its ground were tilted so: rgb to add, a to take away. al its own colour, shine how much of the sun is on it, dn the slope (metres up for each metre, on the ground), deep 0..1 how much of the sky the furrow hides
fn tilt(P:vec3f,N:vec3f,al:vec3f,shine:f32,dn:vec2f,deep:f32)->vec4f{let M=normalize(N-vec3f(dn.x,0.,dn.y));var old=(F.uSkyA+mix(F.uSkyH,F.uSkyZ,.5)*.5)*.6+vec3f(.004);var now=old*(1.-deep);let s=F.uMoonCol*shine;old+=s*max(dot(N,F.uMoonDir),0.);now+=s*max(dot(M,F.uMoonDir),0.)*(1.-.75*deep);
 for(var i=0;i<i32(F.uLA);i++){let D=L[i].p.xyz-P;let d2=dot(D,D);let rg=L[i].c.w;if(d2>rg*rg){continue;}let l=D/sqrt(d2);let a=max(dot(N,l),0.);let b=max(dot(M,l),0.);let E=L[i].c.rgb*atten(d2+.06,rg);if(luma(E)*max(a,b)<.004){continue;}let t=E*shTap(i,P,.03);old+=t*a;now+=t*b*(1.-.7*deep);}
 let k=luma(now)/max(luma(old),1e-4);return vec4f(al/PI*max(now-old,vec3f(0.)),sat(1.-k));}
// all the light that falls on a face there, for what has a colour of its own (foam)
fn lit(P:vec3f,N:vec3f,shine:f32)->vec3f{var s=(F.uSkyA+mix(F.uSkyH,F.uSkyZ,.5)*.5)*.6+F.uMoonCol*shine*max(dot(N,F.uMoonDir),0.);for(var i=0;i<i32(F.uLA);i++){let D=L[i].p.xyz-P;let d2=dot(D,D);let rg=L[i].c.w;if(d2>rg*rg){continue;}s+=L[i].c.rgb*atten(d2+.06,rg)*max(dot(N,D/sqrt(d2)),0.)*shTap(i,P,.03);}return s/PI;}
