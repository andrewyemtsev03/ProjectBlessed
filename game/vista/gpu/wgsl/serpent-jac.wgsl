// The pressure that answers to it, one round of many
@bind var tP:texture_3d<f32>;
@bind var tD:texture_3d<f32>;
@bind var oP:texture_storage_3d<r32float,write>;
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) id:vec3u){let n=vec3i(textureDimensions(tP));let p=vec3i(id);if(any(p>=n)){return;}let m=n-1;var s=textureLoad(tP,vec3i(max(p.x-1,0),p.yz),0).x+textureLoad(tP,vec3i(min(p.x+1,m.x),p.yz),0).x+textureLoad(tP,vec3i(p.x,max(p.y-1,0),p.z),0).x+textureLoad(tP,vec3i(p.xy,max(p.z-1,0)),0).x+textureLoad(tP,vec3i(p.xy,min(p.z+1,m.z)),0).x;/* above it is open */if(p.y<m.y){s+=textureLoad(tP,p+vec3i(0,1,0),0).x;}textureStore(oP,p,vec4f((s-textureLoad(tD,p,0).x)/6.,0.,0.,0.));}
