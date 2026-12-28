// And it gives way
@bind var tP:texture_3d<f32>;
@bind var tV:texture_3d<f32>;
@bind var oV:texture_storage_3d<rgba16float,write>;
fn P(p:vec3i,m:vec3i)->f32{return textureLoad(tP,clamp(p,vec3i(0),m),0).x;}
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) id:vec3u){let n=vec3i(textureDimensions(tP));let p=vec3i(id);if(any(p>=n)){return;}let m=n-1;let v=textureLoad(tV,p,0);let d=.5*vec3f(P(p+vec3i(1,0,0),m)-P(p-vec3i(1,0,0),m),P(p+vec3i(0,1,0),m)-P(p-vec3i(0,1,0),m),P(p+vec3i(0,0,1),m)-P(p-vec3i(0,0,1),m));textureStore(oV,p,vec4f(v.xyz-d,0.));}
