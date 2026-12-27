//#use lamps
//#use wax-list
// Once: the light of all candles at every point of a grid, by the direction it comes from. For whatever asks for light without being a surface on the screen: haze, dust, bounced rays, mirrors (waxAt in thru-window.wgsl)
@bind var<storage,read> wx:Waxes;
@bind var tSee:texture_2d<f32>;
@bind var oC:texture_storage_3d<rgba16float,write>;
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) id:vec3u){let n=vec3f(textureDimensions(oC));let P=F.uWaxO.xyz+(vec3f(id)+.5)/n/F.uWaxS.xyz;var s=vec4f(0.);
 for(var i=0u;i<u32(wx.n.x);i++){let A=wx.l[i*2u];let C=wx.l[i*2u+1u];if(C.w<=0.||C.w>1.5){continue;}let D=A.xyz-P;let d2=dot(D,D);if(d2>A.w*A.w){continue;}let r=sqrt(d2);let l=D/max(r,1e-3);let m=textureSampleLevel(tSee,sCla,waxTile(i,-l),0.).rg;let b=r-m.x-.05-.05*r;var v=1.;if(b>0.){let q=max(m.y-m.x*m.x,.0015+.0025*r);v=smoothstep(.10,1.,q/(q+b*b));}s+=vec4f(l,1.)*C.r*atten(d2+.03,A.w)*v;}
 textureStore(oC,id,s);}
