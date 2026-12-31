//#use shore-wake-at
// The same for the eye (shore-sea.wgsl), between their last two steps: how steep they are, how much a crest gathers the light, how high they stand
@bind var<uniform> A:Wake;
@bind var tH:texture_2d<f32>;
@bind var oS:texture_storage_2d<rgba16float,write>;
fn at(w:vec2i)->f32{if(any(w<A.o.xy)||any(w>=A.o.xy+N)){return 0.;}let c=textureLoad(tH,w&vec2i(N-1),0);return mix(c.g,c.r,A.k.z);}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let w=A.o.xy+((vec2i(id.xy)-A.o.xy)&vec2i(N-1));let h=at(w);let a=at(w+vec2i(1,0));let b=at(w-vec2i(1,0));let d=at(w+vec2i(0,1));let f=at(w-vec2i(0,1));var s=vec2f(a-b,d-f)/(2.*A.k.x);/* the light takes none for steeper than a real one gets */s/=sqrt(1.+dot(s,s)/.36);let c=(a+b+d+f-4.*h)/(A.k.x*A.k.x);textureStore(oS,vec2i(id.xy),vec4f(s,c/(1.+abs(c)/9.),h));}
