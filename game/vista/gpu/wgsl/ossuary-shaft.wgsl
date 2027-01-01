//#use lamps
// The air of the ossuary: shafts of night through the holes in the roof, each a leaning column a look can be cut with exactly, and the haze that glows round every lamp
fn shaft(r:vec3f,len:f32,px:vec2i)->vec3f{return columns(r,len,px)+halo(r,len,px);}
fn columns(r:vec3f,len:f32,px:vec2i)->vec3f{let e=F.uMoonDir.xz/F.uMoonDir.y;let o=F.uCam.xz-e*F.uCam.y;let v=r.xz-e*r.y;let a=dot(v,v);var S=vec3f(0.);if(a<1e-6){return S;}/* from the floor to where the roots hang */let y0=(0.-F.uCam.y)/r.y;let y1=(11.5-F.uCam.y)/r.y;let ta=max(min(y0,y1),0.);let tb=min(max(y0,y1),len);let j=blue(px,41);
 for(var k=0;k<HOLES;k++){let H=HOLE[k];let R=H.z*1.12;let w=o-H.xy;let b=dot(w,v);let q=b*b-a*(dot(w,w)-R*R);if(q<=0.){continue;}let s=sqrt(q);let t0=max((-b-s)/a,ta);let t1=min((-b+s)/a,tb);if(t1<=t0){continue;}let n=select(3,5,k==0||k==1||k==4);let dt=(t1-t0)/f32(n);var c=0.;
  for(var i=0;i<n;i++){let t=t0+(f32(i)+j)*dt;let p=F.uCam+r*t;let h=hole(landing(p),k)*/* looking down on the floor, what hangs right before the eye would only be smoke in the way */mix(smoothstep(5.,17.,t),1.,smoothstep(-.40,-.12,r.y));if(h<=.004){continue;}
   /* dust sinks slowly through it, in veils drawn out along its way */let u=p+vec3f(F.uTime*.035,F.uTime*.055,-F.uTime*.02);let d=cloud3(u*vec3f(.19,.10,.19)).r*.60+cloud3(u*vec3f(.62,.34,.62)+.3).g*.40;c+=h*moonTap(p)*smoothstep(.28,.70,d)*(.40+.85*sat(p.y*.12));}
  /* the strong ones stand in the air, the weak ones hardly: those one sees on the floor */S+=vec3f(c*dt)*(.55+.75*H.w);}
 let g=dot(r,F.uMoonDir);return S*F.uMoonCol*F.uDraftV.w*1.1*(.50+1.9*pow(max(g,0.),2.));}
fn halo(r:vec3f,len:f32,px:vec2i)->vec3f{let lo=F.uWaxO.xyz;let hi=lo+1./F.uWaxS.xyz;let iv=1./(r+sign(r)*1e-6);let a=(lo-F.uCam)*iv;let b=(hi-F.uCam)*iv;let m0=min(a,b);let m1=max(a,b);let t0=max(max(m0.x,max(m0.y,m0.z)),0.);let t1=min(min(m1.x,min(m1.y,m1.z)),len);if(t1<=t0){return vec3f(0.);}
 let n=10;let dt=(t1-t0)/f32(n);let j=blue(px,43);var s=0.;for(var k=0;k<n;k++){let p=F.uCam+r*(t0+(f32(k)+j)*dt);let d=cloud3(p*vec3f(.21,.27,.21)-vec3f(0.,F.uTime*.03,0.)).r;s+=waxAt(p).w*(.35+1.1*smoothstep(.30,.70,d));}return F.uWaxC.rgb*s*dt*F.uWaxC.w;}
