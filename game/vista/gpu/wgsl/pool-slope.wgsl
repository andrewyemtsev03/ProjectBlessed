//#use pool-at
// How steep the water is, for the eye: the waves between their last two steps, and the rings that somebody drew (steps, tears, blows)
@bind var<uniform> A:Pool;
@bind var tH:texture_2d<f32>;
@bind var tWet:texture_2d<f32>;
@bind var oS:texture_storage_2d<rgba16float,write>;// slope x, slope z, how strongly it bends light together, height
fn at(p:vec2i,h:f32)->f32{let c=textureLoad(tH,p,0);return select(h,mix(c.g,c.r,A.b.z),textureLoad(tWet,p,0).r>.5);}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let p=vec2i(id.xy);let N=f32(textureDimensions(tH).x);let e=A.a.z/N;let c=textureLoad(tH,p,0);let h=mix(c.g,c.r,A.b.z);let a=at(p+vec2i(1,0),h);let b=at(p-vec2i(1,0),h);let d=at(p+vec2i(0,1),h);let f=at(p-vec2i(0,1),h);
 var s=vec2f(a-b,d-f)/(2.*e);var l=(a+b+d+f-4.*h)/(e*e);let P=A.a.xy+(vec2f(p)+.5)*e;
 for(var i=0;i<i32(A.b.w);i++){let r=A.r[i*2];let w=A.r[i*2+1].x;let v=P-r.xy;let m=length(v);let q=(m-r.z)/w;if(abs(q)>2.6){continue;}let g=exp(-q*q*.8)*r.w;let k=2.6;s-=v/max(m,.05)*g*(k*sin(k*q)+1.6*q*cos(k*q))*.35;l-=g*(k*k*cos(k*q))*.35/w;}
 textureStore(oS,p,vec4f(s,l,h));}
