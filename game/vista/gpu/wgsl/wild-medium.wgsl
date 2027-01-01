//#use lamps
//#use medium-at
// What stands in the air of the open country, in the place of medium.wgsl: r fine dust close over the ground under him, a how much of the light from there reaches the eye
@bind var oM:texture_storage_3d<rgba16float,write>;
fn drift(p:vec3f)->f32{let w=F.uWd.xy*F.uWo.x*F.uFog.w;let q=vec3f(p.x-w.x*.35,p.y*1.2-F.uTime*.05,p.z-w.y*.35);let n=cloud3(q*.085).r*.6+cloud3(q*.27+.3).g*.4;return .35+1.6*smoothstep(.34,.70,n);}
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) id:vec3u){let n=vec3f(textureDimensions(oM));let u=(vec3f(id)+.5)/n;if(any(u>vec3f(1.))){return;}let r=normalize(worldAt(u.xy,.9)-F.uCam);let t=mediumT(u.z);let p=F.uCam+r*t;
 textureStore(oM,id,vec4f((F.uFog.x*exp(-max(p.y-F.uBank.x,0.)/F.uFog.y)+F.uFog.z)*drift(p),0.,1.,exp(-tau(F.uCam,r,t))));}
