// The grid of medium.wgsl: finer near the eye
fn mediumT(s:f32)->f32{return 58.*pow(s,1.5);}
fn mediumS(t:f32)->f32{return pow(sat(t/58.),.6666667);}
fn tau(a:vec3f,r:vec3f,t:f32)->f32{let k=r.y/F.uFog.y;let e=exp(-max(a.y,0.)/F.uFog.y);var h=t;if(abs(k)>=1e-3){h=(1.-exp(-min(k*t,30.)))/k;}if(k<0.){h=min(h,t*exp(min(-k*t,8.)));}return max(F.uFog.x*e*h,0.)+F.uFog.z*t;}
