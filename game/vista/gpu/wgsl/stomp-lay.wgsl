//#use common
// lays the dust over the lit picture, from half size, with distance in mind
@bind var tS:texture_2d<f32>;
@bindU var hz:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{return vec4f(f32(i32(i&1u)*4-1),f32(i32(i>>1u)*4-1),0.,1.);}
@fragment fn fs(@builtin(position) q:vec4f)->@location(0) vec4f{let z=min(linZ(min(textureLoad(tD,vec2i(q.xy),0),.99999)),F.uFar);let u=q.xy/F.uRes*F.uHalf-.5;let b=vec2i(floor(u));let f=fract(u);let mx=vec2i(F.uHalf)-1;var c=vec4f(0.);var w=0.;for(var k=0;k<4;k++){let o=vec2i(k&1,k>>1);let t=clamp(b+o,vec2i(0),mx);let g=(select(1.-f.x,f.x,o.x==1)*select(1.-f.y,f.y,o.y==1)+.01)*exp(-abs(min(textureLoad(hz,t,0).r,F.uFar)-z)/(z*.02+.02));c+=textureLoad(tS,t,0)*g;w+=g;}c/=max(w,1e-6);if(c.a<.002){discard;}return c;}
