//#use lamps
// The blades themselves, in the dust. Each is a thin upright sheet of light between its gap and the floor, and a look goes through a sheet at one place only, which can be worked out: no steps, no noise. How bright: how long the look stays inside (it grows as one looks along the sheet) times what dust hangs just there
fn shaft(r:vec3f,len:f32,px:vec2i)->vec3f{let d=F.uMoonDir;let n=normalize(vec3f(d.z,0.,-d.x));let q=dot(r,n);var S=0.;let a=max(abs(q),.10);
 for(var k=0;k<4;k++){let W=WINS[k];for(var i=0;i<4;i++){let g=SLIT[i32(W.z)*4+i];var o=vec3f(W.y+g.x,3.,-WALL);if(W.x>.5){o=vec3f(-WALL,3.,W.y-g.x);}let t=dot(o-F.uCam,n)/select(-max(-q,1e-4),max(q,1e-4),q>0.);if(t<.3||t>len){continue;}let p=F.uCam+r*t;let w=winOf(k,p);if(w.z<0.||p.y<0.){continue;}let v=smoothstep(SILL-.05,SILL+.09,w.y)*smoothstep(HEAD+.05,HEAD-.09,w.y);if(v<=0.){continue;}
   let u=p+vec3f(F.uTime*.030,F.uTime*.018,-F.uTime*.024);let m=cloud3(u*vec3f(.23,.17,.23)).r*.6+cloud3(u*vec3f(.8,.55,.8)+.3).g*.4;/* where the air of the room thins the light out */S+=g.y/a*v*smoothstep(.26,.72,m)*exp(-w.z*.075)*moonTap(p);}}
 let f=dot(r,d);return S*F.uMoonCol*F.uDraftV.w*(.40+2.0*pow(max(f,0.),3.));}
