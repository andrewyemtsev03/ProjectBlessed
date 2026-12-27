//#use window
// The window as the fire inside her sees it: over all directions the colour the glass gives, and how far off it stands. Upper half: sharp, lower half: as a wide flame would draw it far behind. Every surface and every bit of haze then needs one look only (lady.wgsl)
@bind var oM:texture_storage_2d<rgba16float,write>;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let soft=id.y>=256u;let u=(vec2f(f32(id.x),f32(id.y&255u))+.5)/vec2f(1024.,256.);let a=(u.x-.5)*2.*PI;let e=(u.y-.5)*PI;let d=vec3f(sin(a)*cos(e),sin(e),cos(a)*cos(e));let b=wIn(W.h.xyz);
 var lo=0.;var hi=3.6;for(var i=0;i<11;i++){let m=(lo+hi)*.5;if(wAt(b+d*m).w>0.){hi=m;}else{lo=m;}}let x=b+d*lo;let h=wAt(x);var c=vec3f(0.);if(h.z>0.&&x.y<3.78){c=wTint(h.xyz,select(.005,.045,soft))*smoothstep(0.,.03,h.z)*smoothstep(3.78,3.66,x.y);}textureStore(oM,id.xy,vec4f(c,lo));}
