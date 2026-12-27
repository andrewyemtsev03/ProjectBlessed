// The mirrored picture, half as large every time, for the parts of the water that are rough
@bind var tNow:texture_2d<f32>;
@bind var oC:texture_storage_2d<rgba16float,write>;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let n=vec2i(textureDimensions(tNow))-1;let p=vec2i(id.xy)*2;var c=vec4f(0.);for(var y=-1;y<3;y++){for(var x=-1;x<3;x++){let w=select(1.,3.,x==0||x==1)*select(1.,3.,y==0||y==1);c+=textureLoad(tNow,clamp(p+vec2i(x,y),vec2i(0),n),0)*w;}}textureStore(oC,vec2i(id.xy),c/64.);}
