//#use lamps
// The air of the glassworks: rain and mist between the beams take the light of the night, darker where a beam stands in its way
fn shaft(r:vec3f,len:f32,px:vec2i)->vec3f{let y0=(0.-F.uCam.y)/r.y;let y1=(8.6-F.uCam.y)/r.y;let t0=max(min(y0,y1),0.);let t1=min(max(y0,y1),min(len,46.));if(t1<=t0){return vec3f(0.);}let n=7;let dt=(t1-t0)/f32(n);let j=blue(px,41);var s=0.;let w=vec3f(F.uWd.x,0.,F.uWd.y)*F.uTime*.35;
 for(var i=0;i<n;i++){let p=F.uCam+r*(t0+(f32(i)+j)*dt);if(max(abs(p.x)-13.2,0.)+max(-15.4-p.z,0.)>0.){continue;}let k=cloud(p);if(k<.01){continue;}let d=cloud3((p-w)*vec3f(.055,.085,.055)).r*.65+cloud3((p-w*1.6)*vec3f(.17,.10,.17)+.3).g*.35;s+=smoothstep(.34,.70,d)*moonTap(p)*k;}
 let g=dot(r,F.uMoonDir);return F.uMoonCol*5.*s*dt*F.uDraftV.w*(.55+1.7*pow(max(g,0.),2.));}
