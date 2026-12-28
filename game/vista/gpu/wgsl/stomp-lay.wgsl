//#use common
// lays the dust over the lit picture, from half size: nine neighbours each, so that the grain of the walk does not show, and only those that are as far away as what is seen here
@bind var tS:texture_2d<f32>;
@bindU var hz:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{return vec4f(f32(i32(i&1u)*4-1),f32(i32(i>>1u)*4-1),0.,1.);}
@fragment fn fs(@builtin(position) q:vec4f)->@location(0) vec4f{let v=q.xy/F.uOut;let z=min(linZ(min(textureLoad(tD,vec2i(v*F.uRes),0),.99999)),F.uFar);let u=v*F.uHalf-.5;let b=vec2i(round(u));let f=u-vec2f(b);let mx=vec2i(F.uHalf)-1;var c=vec4f(0.);var w=0.;for(var y=-1;y<2;y++){for(var x=-1;x<2;x++){let t=clamp(b+vec2i(x,y),vec2i(0),mx);let e=abs(vec2f(f32(x),f32(y))-f);let g=(max(1.55-e.x,0.)*max(1.55-e.y,0.)+.002)*exp(-abs(min(textureLoad(hz,t,0).r,F.uFar)-z)/(z*.02+.02));c+=textureLoad(tS,t,0)*g;w+=g;}}c/=max(w,1e-6);if(c.a<.002){discard;}return c;}
