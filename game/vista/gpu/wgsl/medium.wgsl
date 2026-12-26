//#use lamps
//#use medium-at
// What stands in the air just now, worked out once for a grid of small boxes that fan out from the eye. Every fire then looks it up instead of folding the same noise again:
// r: haze and smoke, g: snow dust the gusts tear along, b: how much moon the clouds let through, a: how much of the light from there reaches the eye
@bind var oM:texture_storage_3d<rgba16float,write>;
fn dens(p:vec3f)->f32{return F.uFog.x*exp(-max(p.y,0.)/F.uFog.y)+F.uFog.z;}
// the torn dust: long rags that run with the wind, thicker in a gust. 0 .. about 3
fn dust(p:vec3f,gu:f32)->f32{let w=F.uWd.xy;let q=vec3f(dot(p.xz,w)-F.uWo.x*F.uVeil.w,p.y*1.9+F.uTime*.35,dot(p.xz,vec2f(-w.y,w.x)))/F.uVeil.z;let a=cloud3(q*vec3f(.45,1.,1.)).r*cloud3(q*vec3f(1.1,2.3,2.3)+.37).g;return smoothstep(.16,.62,a)*exp(-abs(p.y-.4)/F.uVeil.y)*(.30+2.1*gu);}
fn smoke(p:vec3f)->f32{let w=F.uWd.xy*F.uWo.x*F.uFog.w;let q=vec3f(p.x-w.x*.55,p.y*1.3-F.uTime*.12,p.z-w.y*.55);let n=cloud3(q*.16).r*.62+cloud3(q*.47+.3).g*.38;return .28+1.5*smoothstep(.32,.72,n);}
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) id:vec3u){let n=vec3f(textureDimensions(oM));let u=(vec3f(id)+.5)/n;if(any(u>vec3f(1.))){return;}let r=normalize(worldAt(u.xy,.9999)-F.uCam);let t=mediumT(u.z);let p=F.uCam+r*t;
 textureStore(oM,id,vec4f(dens(p)*smoke(p),dust(p,gust(p.xz))*F.uVeil.x,cloud(p),exp(-tau(F.uCam,r,t))));}
