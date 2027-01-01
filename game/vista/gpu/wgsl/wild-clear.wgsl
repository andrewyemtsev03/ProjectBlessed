// The grid of points of light has gone on with him: what the cells held before belongs to other places now (gpu/wild/probes.js). Empties them all; the points that are left write themselves in again in the same picture
@bind var oR:texture_storage_3d<rgba16float,write>;
@bind var oG:texture_storage_3d<rgba16float,write>;
@bind var oB:texture_storage_3d<rgba16float,write>;
@bind var oD:texture_storage_3d<rgba16float,write>;
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) c:vec3u){if(any(c>=textureDimensions(oR))){return;}let n=vec4f(0.);textureStore(oR,c,n);textureStore(oG,c,n);textureStore(oB,c,n);textureStore(oD,c,n);}
