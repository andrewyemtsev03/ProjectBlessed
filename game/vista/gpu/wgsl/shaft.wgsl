//#use lamps
// The window's light in the air of the crypt. It keeps the shape of the window all the way, so where a look enters and leaves it can be worked out exactly: every sample falls inside
fn shaft(r:vec3f,len:f32,px:vec2i)->vec3f{return beam(r,len,px)+risen(r,len,px);}
// the light that stands over the round window in the floor
fn risen(r:vec3f,len:f32,px:vec2i)->vec3f{if(F.uSun.w<.003){return vec3f(0.);}let R=F.uSun.z;let o=F.uCam.xz-F.uSun.xy;let a=dot(r.xz,r.xz);let b=dot(o,r.xz);let q=b*b-a*(dot(o,o)-R*R);if(q<=0.){return vec3f(0.);}let t0=max((-b-sqrt(q))/a,0.);let t1=min((-b+sqrt(q))/a,len);if(t1<=t0){return vec3f(0.);}let n=9;let dt=(t1-t0)/f32(n);let j=blue(px,43);var s=vec3f(0.);
 for(var k=0;k<n;k++){let p=F.uCam+r*(t0+(f32(k)+j)*dt);let h=max(p.y-F.uWater.x,0.);let d=cloud3(p*vec3f(.24,.10,.24)-vec3f(0.,F.uTime*.05,0.)).r;s+=roseAt((p.xz-F.uSun.xy)/11.,.05+h*.012)*exp(-h*.34)*smoothstep(.28,.70,d);}return s*s*dt*F.uSun.w*.055;}
fn beam(r:vec3f,len:f32,px:vec2i)->vec3f{let a=winAt(F.uCam);let b=winAt(F.uCam+r)-a;var t0=0.;var t1=len;
 for(var k=0;k<2;k++){let s=select(b.x,b.y,k==1);let o=select(a.x,a.y,k==1);if(abs(s)<1e-5){if(o<0.||o>1.){return vec3f(0.);}continue;}let u=-o/s;let v=(1.-o)/s;t0=max(t0,min(u,v));t1=min(t1,max(u,v));}
 if(b.z>1e-5){t0=max(t0,-a.z/b.z);}else if(b.z<-1e-5){t1=min(t1,-a.z/b.z);}if(t1<=t0){return vec3f(0.);}
 let n=14;let dt=(t1-t0)/f32(n);let j=blue(px,41);var s=vec3f(0.);for(var k=0;k<n;k++){let p=F.uCam+r*(t0+(f32(k)+j)*dt);let c4=stain4(p,.10);let c=c4.rgb*.5+vec3f(c4.a);if(max(c.r,max(c.g,c.b))<.004){continue;}let w=winAt(p).z;
  /* snow dust sinks slowly through it and is drawn out along its way */let q=p+vec3f(-.10,.16,-.07)*F.uTime;let d=cloud3(q*vec3f(.16,.21,.16)).r*.62+cloud3(q*vec3f(.55,.60,.55)+.3).g*.38;s+=c*moonTap(p)*smoothstep(.30,.72,d)*(.55+1.1*exp(-w*.16));}
 let g=dot(r,F.uMoonDir);return s*dt*F.uMoonCol*F.uDraftV.w*(.55+1.6*pow(max(g,0.),3.));}
