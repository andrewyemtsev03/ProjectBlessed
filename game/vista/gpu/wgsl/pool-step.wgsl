//#use pool-at
// One step of the waves, sixty a second. Shallow water carries them slowly; at stone they turn back
@bind var<uniform> A:Pool;
@bind var tH:texture_2d<f32>;// height now, height one step ago
@bind var tWet:texture_2d<f32>;// 1 where there is water
@bind var oH:texture_storage_2d<rgba16float,write>;
fn at(p:vec2i,o:vec2i,h:f32)->f32{let q=p+o;return select(h,textureLoad(tH,q,0).r,textureLoad(tWet,q,0).r>.5);}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let p=vec2i(id.xy);if(textureLoad(tWet,p,0).r<.5){textureStore(oH,p,vec4f(0.));return;}let c=textureLoad(tH,p,0);let h=c.r;
 let l=((at(p,vec2i(1,0),h)+at(p,vec2i(-1,0),h)+at(p,vec2i(0,1),h)+at(p,vec2i(0,-1),h))*4.+at(p,vec2i(1,1),h)+at(p,vec2i(-1,1),h)+at(p,vec2i(1,-1),h)+at(p,vec2i(-1,-1),h)-20.*h)/6.;
 let n=h+(h-c.g)*A.b.y+(A.b.x+.012)*l;textureStore(oH,p,vec4f(clamp(n*.9996,-.2,.2),h+.012*l,0.,0.));}
