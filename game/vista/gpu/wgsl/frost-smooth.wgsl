//#use frost
// The skin of ice (frost-shell) made even: ice is smooth where bones are not. Over a quarter of its thickness to every side
@bindU var tN:texture_2d<f32>;
@bind var oS:texture_storage_2d<rgba16float,write>;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let px=vec2i(id.xy)+vec2i(A.o.xy);let size=vec2i(textureDimensions(tN));if(any(px>=size)){return;}let c=textureLoad(tN,px,0);if(c.w<.5){textureStore(oS,px,vec4f(0.));return;}
 let me=i32(c.w+.5)-1;let z0=midZ(me);let m=F.uP[1].y*F.uOut.y*.5/(z0+c.x);let st=max((ceil(A.f[me].h.w*m)+9.)*.075,1.);/* three quarters of the steps in which frost-shell asks: any other share of them leaves its steps standing as fine lines */var s=vec3f(0.);var n=0.;var a=0.;for(var y=-3;y<=3;y++){for(var x=-3;x<=3;x++){let t=textureLoad(tN,clamp(px+vec2i(round(vec2f(f32(x),f32(y))*st)),vec2i(0),size-1),0);let g=exp(-f32(x*x+y*y)*.19);a+=g;s.z+=t.z*g;if(t.w>.5){var z=t.x;if(t.w!=c.w){z+=midZ(i32(t.w+.5)-1)-z0;}s=vec3f(s.xy+vec2f(z,t.y)*g,s.z);n+=g;}}}
 textureStore(oS,px,vec4f(s.xy/max(n,1e-4),s.z/a,c.w));}
