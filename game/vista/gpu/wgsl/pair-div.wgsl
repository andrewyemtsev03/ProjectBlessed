// Where the gas is crowded and where it is drawn apart. The ground is closed
@bind var tV:texture_3d<f32>;
@bind var oD:texture_storage_3d<r32float,write>;
fn at(p:vec3i,m:vec3i,me:vec3f)->vec3f{if(p.y<0){return vec3f(me.x,-me.y,me.z);}return textureLoad(tV,clamp(p,vec3i(0),m),0).xyz;}
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) id:vec3u){let n=vec3i(textureDimensions(tV));let p=vec3i(id);if(any(p>=n)){return;}let i=n-1;let m=textureLoad(tV,p,0);let d=.5*(at(p+vec3i(1,0,0),i,m.xyz).x-at(p-vec3i(1,0,0),i,m.xyz).x+at(p+vec3i(0,1,0),i,m.xyz).y-at(p-vec3i(0,1,0),i,m.xyz).y+at(p+vec3i(0,0,1),i,m.xyz).z-at(p-vec3i(0,0,1),i,m.xyz).z);textureStore(oD,p,vec4f(d-m.w*.35,0.,0.,0.));}
