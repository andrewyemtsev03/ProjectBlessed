//#use rays
//#use wax-list
// Once: how far every flame sees in each direction (as wax-see.wgsl). A single flame in a jar with a hand beside it: its light is a point, so that the hand and the bars of the cage lie as shadows on the wall
@bind var<storage,read> wx:Waxes;
@bind var oC:texture_storage_2d<rgba16float,write>;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let c=id.xy/32u;let i=c.x+c.y*16u;if(i>=u32(wx.n.x)){return;}let A=wx.l[i*2u];let far=A.w*1.1;var s=vec2f(0.);
 for(var k=0u;k<8u;k++){let j=hash22(vec2f(f32(k)*7.13+f32(id.x),f32(id.y)+f32(k)*3.7));let e=clamp((vec2f(id.xy%32u)+j-1.)/30.,vec2f(0.),vec2f(1.));let d=octD(e*2.-1.);let o=A.xyz+(vec3f(j,hash2(j*91.))-.5)*vec3f(.022,.030,.022);let h=trace(o+d*.012,d,far,false);let t=select(far,h.t+.012,h.i>=0);s+=vec2f(t,t*t);}
 textureStore(oC,vec2i(id.xy),vec4f(s/8.,0.,1.));}
