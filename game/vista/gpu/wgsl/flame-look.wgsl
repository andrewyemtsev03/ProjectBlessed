//#use flame
// The fire from the front and from the side, as pictures, for the mirrors (light.wgsl)
@bind var oC:texture_storage_2d<rgba16float,write>;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){if(id.x>=256u||id.y>=128u){return;}let side=id.x>=128u;let u=(f32(id.x&127u)+.5)/128.;let y=1.-(f32(id.y)+.5)/128.;let S=A.n.x*A.n.w;var e=vec4f(0.);for(var i=0;i<24;i++){let k=(f32(i)+.5)/24.;let q=select(vec3f(u,y,k),vec3f(k,y,u),side);let h=hot(q);e=burnt(e,h,q.y,S/24./A.s.x);}
 textureStore(oC,vec2i(i32(id.x)+i32(A.k.z)*256,i32(id.y)),vec4f(e.rgb*A.k.y,1.));}
