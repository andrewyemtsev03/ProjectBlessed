//#use common
// The points of light, laid out as pictures in three dimensions for the passes that read them
@bind var<storage,read> list:array<vec4u>;
@bind var<uniform> P0:vec4f;
@bind var<storage,read> sh:array<vec4f>;
@bind var oR:texture_storage_3d<rgba16float,write>;
@bind var oG:texture_storage_3d<rgba16float,write>;
@bind var oB:texture_storage_3d<rgba16float,write>;
@bind var oD:texture_storage_3d<rgba16float,write>;
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u){if(id.x>=u32(P0.y)){return;}let q=list[id.x];let o=q.w*4u;let c=vec3i(q.xyz);textureStore(oR,c,sh[o]);textureStore(oG,c,sh[o+1]);textureStore(oB,c,sh[o+2]);textureStore(oD,c,sh[o+3]);}
