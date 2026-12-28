//#use lamps
//#use medium-at
// What stands in the air of the court, in the place of medium.wgsl: r fine dust, g sand the gusts tear along close to the ground, b nothing takes the sun, a how much of the light from there reaches the eye
@bind var oM:texture_storage_3d<rgba16float,write>;
@bind var<uniform> Q:array<vec4f,16>;// where sand falls: two to a place, top and how wide, foot and how much
fn dens(p:vec3f)->f32{return F.uFog.x*exp(-max(p.y,0.)/F.uFog.y)+F.uFog.z;}
fn drift(p:vec3f)->f32{let w=F.uWd.xy*F.uWo.x*F.uFog.w;let q=vec3f(p.x-w.x*.35,p.y*1.2-F.uTime*.05,p.z-w.y*.35);let n=cloud3(q*.085).r*.6+cloud3(q*.27+.3).g*.4;return .35+1.6*smoothstep(.34,.70,n);}
// long low rags of sand that race with the wind
fn rags(p:vec3f,gu:f32)->f32{let w=F.uWd.xy;let q=vec3f(dot(p.xz,w)-F.uWo.x*F.uVeil.w,p.y*2.4+F.uTime*.25,dot(p.xz,vec2f(-w.y,w.x)))/F.uVeil.z;let a=cloud3(q*vec3f(.40,1.,1.)).r*cloud3(q*vec3f(1.1,2.5,2.5)+.37).g;return smoothstep(.20,.60,a)*exp(-max(p.y,0.)/F.uVeil.y)*(.10+1.9*gu*gu);}
fn falls(p:vec3f)->f32{var s=0.;for(var i=0;i<8;i++){let a=Q[i*2];let b=Q[i*2+1];if(b.w<=0.){continue;}let h=sat((p.y-b.y)/max(a.y-b.y,.1));let c=mix(b.xyz,a.xyz,h);let d=length(p.xz-c.xz);let r=a.w*(1.+1.4*(1.-h)*(1.-h))+.25;s+=b.w*exp(-d*d/(r*r))*step(p.y,a.y+.3)*(.35+2.2*exp(-max(p.y-b.y,0.)/.7));}return s;}
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) id:vec3u){let n=vec3f(textureDimensions(oM));let u=(vec3f(id)+.5)/n;if(any(u>vec3f(1.))){return;}let r=normalize(worldAt(u.xy,.9999)-F.uCam);let t=mediumT(u.z);let p=F.uCam+r*t;let nn=drift(p);let ve=veil(p);
 textureStore(oM,id,vec4f(dens(p)*nn*(.6+1.6*ve)+ve*F.uSand.x*F.uSand.x*.011*exp(-max(p.y,0.)/2.6)*nn+falls(p)*.016*nn,rags(p,gust(p.xz))*F.uVeil.x,1.,exp(-tau(F.uCam,r,t))));}
