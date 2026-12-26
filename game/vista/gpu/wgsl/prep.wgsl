//#use common
// The scene at half size for bounce and mirrors: distance, shape, and the layer on top (water, ice or the bare thing) that mirrors
@bind var tD:texture_depth_2d;
@bind var g1:texture_2d<f32>;
@bind var g4:texture_2d<f32>;
@bind var oZ:texture_storage_2d<r32float,write>;
@bind var oN:texture_storage_2d<rgba16float,write>;
@bind var oC:texture_storage_2d<rgba16float,write>;// normal of the mirror, how rough, how much of it there is
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let p=vec2i(id.xy);if(any(vec2f(p)>=F.uHalf)){return;}let mx=vec2i(F.uRes)-1;var b=min(p*2,mx);var d=textureLoad(tD,b,0);let far=((p.x+p.y)&1)==1;
 for(var i=1;i<4;i++){let q=min(p*2+vec2i(i&1,i>>1),mx);let e=textureLoad(tD,q,0);if(select((e<d),(e>d),far)){d=e;b=q;}}
 let n=textureLoad(g1,b,0);let c=textureLoad(g4,b,0);textureStore(oZ,p,vec4f(select(linZ(d),1e4,d>=1.),0.,0.,0.));textureStore(oN,p,n);
 let film=c.w>.04;textureStore(oC,p,select(vec4f(n.xyz,1.),vec4f(c.xy*2.-1.,c.z,c.w),film));}
