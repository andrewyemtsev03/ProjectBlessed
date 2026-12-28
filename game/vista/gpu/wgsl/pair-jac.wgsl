// The pressure that answers to it, one round of many. Only the ground is closed: the throw may run out of its box on every other side (serpent-jac.wgsl, but her box is so wide that nothing reaches its walls)
@bind var tP:texture_3d<f32>;
@bind var tD:texture_3d<f32>;
@bind var oP:texture_storage_3d<r32float,write>;
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) id:vec3u){let n=vec3i(textureDimensions(tP));let p=vec3i(id);if(any(p>=n)){return;}var s=0.;if(p.x<n.x-1){s+=textureLoad(tP,p+vec3i(1,0,0),0).x;}if(p.y<n.y-1){s+=textureLoad(tP,p+vec3i(0,1,0),0).x;}if(p.z<n.z-1){s+=textureLoad(tP,p+vec3i(0,0,1),0).x;}if(p.x>0){s+=textureLoad(tP,p-vec3i(1,0,0),0).x;}if(p.z>0){s+=textureLoad(tP,p-vec3i(0,0,1),0).x;}s+=textureLoad(tP,vec3i(p.x,max(p.y-1,0),p.z),0).x;textureStore(oP,p,vec4f((s-textureLoad(tD,p,0).x)/6.,0.,0.,0.));}
