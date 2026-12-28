//#use common
// Smooths a gathered picture without crossing edges. Two rounds, the second one wider
@bind var tNow:texture_2d<f32>;
@bindU var tZ:texture_2d<f32>;
@bind var tN:texture_2d<f32>;
@bindU var tAge:texture_2d<f32>;
@bind var oC:texture_storage_2d<rgba16float,write>;
@bind var<uniform> A:vec4f;// step, sharpness of the normals, 1: the sky as well where it has just come into sight (relic-stomp.js), -
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let p=vec2i(id.xy);let sz=vec2i(textureDimensions(tNow));if(any(p>=sz)){return;}let z=textureLoad(tZ,p,0).r;let c=textureLoad(tNow,p,0);if(z>9e3){let a0=textureLoad(tAge,p,0).g;if(A.z<.5||a0>9.){textureStore(oC,p,c);return;}/* what flew before the sky a moment ago has left a single noisy look behind it: the neighbours that have been seen longer say what stands there */var s0=c*a0;var w0=a0;for(var y=-3;y<=3;y++){for(var x=-3;x<=3;x++){let q=p+vec2i(x,y)*2;if((x==0&&y==0)||any(q<vec2i(0))||any(q>=sz)||textureLoad(tZ,q,0).r<9e3){continue;}let k=textureLoad(tAge,q,0).g*exp(-f32(x*x+y*y)*.12);s0+=textureLoad(tNow,q,0)*k;w0+=k;}}textureStore(oC,p,mix(s0/w0,c,smoothstep(4.,9.,a0)));return;}let N=octD(textureLoad(tN,p,0).xy);var s=c*.25;var w=.25;let age=textureLoad(tAge,p,0).g;let st=A.x*mix(1.8,1.,smoothstep(2.,14.,age));
 let dz=vec2f(textureLoad(tZ,min(p+vec2i(1,0),sz-1),0).r-textureLoad(tZ,max(p-vec2i(1,0),vec2i(0)),0).r,textureLoad(tZ,min(p+vec2i(0,1),sz-1),0).r-textureLoad(tZ,max(p-vec2i(0,1),vec2i(0)),0).r)*.5;let gr=clamp(dz,vec2f(-z*.02),vec2f(z*.02));
 for(var y=-1;y<=1;y++){for(var x=-1;x<=1;x++){if(x==0&&y==0){continue;}let o=vec2i(vec2f(f32(x),f32(y))*st);let q=p+o;if(any(q<vec2i(0))||any(q>=sz)){continue;}let qz=textureLoad(tZ,q,0).r;let e=abs(qz-z-dot(gr,vec2f(o)));var k=select(.125,.0625,x!=0&&y!=0)*exp(-e/(z*.004+.004));if(A.y>0.){k*=pow(sat(dot(N,octD(textureLoad(tN,q,0).xy))),A.y);}s+=textureLoad(tNow,q,0)*k;w+=k;}}
 textureStore(oC,p,s/w);}
