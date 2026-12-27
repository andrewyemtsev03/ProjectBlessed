//#use common
// Hot ground: the air over sand that has lain in the sun all day trembles, the more of it one looks through. Nothing within a dozen steps round the hero, where he fights: there the picture stays still.
// The tremor hangs in the court, not on the glass: it rises where it is while the camera moves past. Over a flame the air shakes as it does in lens.wgsl
@bind var tNow:texture_2d<f32>;
@bind var oC:texture_storage_2d<rgba16float,write>;
@bind var tD:texture_depth_2d;
@bind var tBase:texture_2d<f32>;
struct L0{a:vec4f,hz:array<vec4f,4>}
@bind var<uniform> A:L0;
fn zAt(uv:vec2f)->f32{return min(linZ(textureLoad(tD,clamp(vec2i(uv*F.uRes+F.uJit),vec2i(0),vec2i(F.uRes)-1),0)),F.uFar);}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let p=vec2i(id.xy);if(any(vec2f(p)>=F.uOut)){return;}let v=(vec2f(p)+.5)/F.uOut;var u=v;let hot=F.uSand.y;var z=0.;
 if(hot>.01){z=zAt(v);let k=hot*smoothstep(F.uFocus+7.,F.uFocus+34.,z);if(k>.004){/* where the look goes through a sheet of air that stands behind him */let s=F.uFocus+10.;let R=vec3f(F.uV[0].x,F.uV[1].x,F.uV[2].x);let U=vec3f(F.uV[0].y,F.uV[1].y,F.uV[2].y);let n=ndc(v);let q=vec2f(dot(F.uCam,R)+n.x/F.uP[0].x*s,dot(F.uCam,U)+n.y/F.uP[1].y*s);let t=F.uTime;
  let a=noise(vec2f(q.x*.085+.02*t,q.y*.036-t*.075)).rg-.5;let b=noise(vec2f(q.x*.21-.03*t+.4,q.y*.080-t*.150)).gb-.5;u+=(a*vec2f(1.,.7)+b*.6)*k*vec2f(.0042,.0042*F.uOut.x/F.uOut.y);}}
 for(var i=0;i<i32(A.a.x);i++){let q=(v-A.hz[i].xy)/A.hz[i].zw;let k=smoothstep(1.,.1,length(q));if(k<=0.){continue;}u+=(vec2f(noise(vec2f(q.x*.33,-q.y*.42-F.uTime*.62)+f32(i)*.3).b,noise(vec2f(q.x*.37+.5,-q.y*.36-F.uTime*.55)).b)-.5)*k*A.hz[i].zw*.05;}
 if(all(u==v)){textureStore(oC,p,vec4f(textureLoad(tNow,p,0).rgb,1.));return;}
 u=1.-abs(1.-abs(u));/* who stands before the hot air is not drawn into it */if(z>0.&&zAt(u)<z*.86){u=v;}textureStore(oC,p,vec4f(textureSampleLevel(tNow,sCla,u,0.).rgb,1.));}
