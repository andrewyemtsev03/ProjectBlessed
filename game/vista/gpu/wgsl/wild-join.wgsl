//#use common
// The air laid over the picture, as join.wgsl does it, for a country where hills stand two kilometres off: that one takes everything beyond 400 m for one distance, hills and sky
@bind var tNow:texture_2d<f32>;
@bind var tVol:texture_2d<f32>;
@bindU var tZ:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@bind var oC:texture_storage_2d<rgba16float,write>;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let p=vec2i(id.xy);if(any(vec2f(p)>=F.uRes)){return;}let c=textureLoad(tNow,p,0).rgb;let z=min(linZ(textureLoad(tD,p,0)),9000.);let q=(vec2f(p)+.5)/F.uRes*F.uAirR-.5;let b=vec2i(floor(q));let f=fract(q);let mx=vec2i(F.uAirR)-1;var v=vec4f(0.);var w=0.;
 for(var k=0;k<4;k++){let o=vec2i(k&1,k>>1);let t=clamp(b+o,vec2i(0),mx);var g=select(1.-f.x,f.x,o.x==1)*select(1.-f.y,f.y,o.y==1)+.002;g/=.02+abs(min(textureLoad(tZ,t,0).r,9000.)-z)/z;v+=textureLoad(tVol,t,0)*g;w+=g;}v/=w;textureStore(oC,p,vec4f(c*v.a+v.rgb,1.));}
