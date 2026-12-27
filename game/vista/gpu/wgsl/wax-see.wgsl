//#use rays
//#use wax-list
// Once: how far every group of candles sees in each direction, 32 by 32 looks laid out on a square, each the mean of eight rays: distance, and its square for a soft edge
@bind var<storage,read> wx:Waxes;
@bind var oC:texture_storage_2d<rgba16float,write>;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let c=id.xy/32u;let i=c.x+c.y*16u;if(i>=u32(wx.n.x)){return;}let A=wx.l[i*2u];let far=A.w*1.1;var s=vec2f(0.);
 for(var k=0u;k<8u;k++){let j=hash22(vec2f(f32(k)*7.13+f32(id.x),f32(id.y)+f32(k)*3.7));let e=clamp((vec2f(id.xy%32u)+j-1.)/30.,vec2f(0.),vec2f(1.));let d=octD(e*2.-1.);let o=A.xyz+(vec3f(j,hash2(j*91.))-.5)*vec3f(.16,.02,.16)*A.w*.25;let h=trace(o,d,far,false);let t=select(far,h.t,h.i>=0);s+=vec2f(t,t*t);}
 textureStore(oC,vec2i(id.xy),vec4f(s/8.,0.,1.));}
