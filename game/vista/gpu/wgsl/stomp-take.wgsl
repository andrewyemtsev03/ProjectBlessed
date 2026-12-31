//#use common
// The ground round his foot, painted from straight above by the place's own materials, folded into three pictures and a map of heights: what the slabs carry on their backs.
@bind var g0:texture_2d<f32>;@bind var g1:texture_2d<f32>;@bind var g4:texture_2d<f32>;@bind var tD:texture_depth_2d;
@bind var<uniform> A:vec4f;// from where down it was seen (over his foot), how far down
@bind var oC:texture_storage_2d<rgba8unorm,write>;@bind var oN:texture_storage_2d<rgba8unorm,write>;@bind var oH:texture_storage_2d<r32float,write>;@bind var oF:texture_storage_2d<rgba8unorm,write>;/* the wet film on it */
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let p=vec2i(id.xy);let a=textureLoad(g0,p,0);let b=textureLoad(g1,p,0);let d=textureLoad(tD,p,0);let no=d>=1.;textureStore(oF,p,select(textureLoad(g4,p,0),vec4f(.5,.5,.2,0.),no));
 textureStore(oC,p,select(vec4f(a.rgb,b.z),vec4f(.28,.24,.21,.95),no));textureStore(oN,p,select(vec4f(octD(b.xy).xz*.5+.5,b.w/8.,a.a),vec4f(.5,.5,0.,0.),no));textureStore(oH,p,vec4f(select(A.x-d*A.y,0.,no),0.,0.,0.));}
