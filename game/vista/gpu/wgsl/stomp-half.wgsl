// half the size, for the mip levels of what stomp-take.wgsl wrote
@bind var tA:texture_2d<f32>;@bind var oA:texture_storage_2d<rgba8unorm,write>;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let p=vec2i(id.xy)*2;textureStore(oA,vec2i(id.xy),(textureLoad(tA,p,0)+textureLoad(tA,p+vec2i(1,0),0)+textureLoad(tA,p+vec2i(0,1),0)+textureLoad(tA,p+vec2i(1,1),0))*.25);}
