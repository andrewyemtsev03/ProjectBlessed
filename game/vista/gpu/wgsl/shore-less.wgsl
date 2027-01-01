@bind var tT:texture_2d<f32>;
@bind var oT:texture_storage_2d<rgba8unorm,write>;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let p=vec2i(id.xy)*2;textureStore(oT,vec2i(id.xy),(textureLoad(tT,p,0)+textureLoad(tT,p+vec2i(1,0),0)+textureLoad(tT,p+vec2i(0,1),0)+textureLoad(tT,p+vec2i(1,1),0))*.25);}
