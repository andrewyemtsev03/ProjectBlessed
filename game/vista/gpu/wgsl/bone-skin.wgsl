// The arms and weapons of the Giant's Bone (bone-wear.js), grown and bent on the card. A corner goes from its small place to its grown one, then turns with its bones: dual quaternions, because
// plain matrices would pinch so bent an elbow to a thread. Everything here is told from the hero's feet; the matrix of the mesh puts it into the world and makes it a tenth larger, as he is.
// A weapon is the same thing with one bone. Where a corner was in the last picture is what still stands in oP from then.
struct Now{bone:array<vec4f,42>,/* turn and way of 21 bones */ size:vec4f,/* how long it is, how thick, where along it "near" begins, 1 / how far from there to "far" */ k:vec4u/* how many corners, 1 = there was no last picture */}
@bind var<uniform> S:Now;
@bind var<storage,read> rest:array<u32>;
@bind var<storage,read_write> oP:array<vec4f>;
@bind var<storage,read_write> oN:array<vec4f>;
@bind var<storage,read_write> oW:array<vec4f>;
fn v3(i:u32)->vec3f{return vec3f(bitcast<f32>(rest[i]),bitcast<f32>(rest[i+1u]),bitcast<f32>(rest[i+2u]));}
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u){
 let i=id.x;if(i>=S.k.x){return;}let o=i*12u;let big=v3(o);let little=v3(o+3u);let n=v3(o+6u);let J=rest[o+9u];let W=vec4f(unpack2x16unorm(rest[o+10u]),unpack2x16unorm(rest[o+11u]));
 let far=clamp((big.y-S.size.z)*S.size.w,0.,1.);let t=smoothstep(0.,1.,S.size.y*1.7-.7*far);let p=mix(little,big,vec3f(t,S.size.x,t));
 var q=vec4f(0.);var d=vec4f(0.);for(var k=0u;k<4u;k++){let w=W[k];if(w>0.){let b=((J>>(8u*k))&255u)*2u;q+=S.bone[b]*w;d+=S.bone[b+1u]*w;}}let r=1./length(q);q*=r;d*=r;
 let P=p+2.*(cross(q.xyz,cross(q.xyz,p)+q.w*p)+q.w*d.xyz-d.w*q.xyz+cross(q.xyz,d.xyz));
 oW[i]=select(oP[i],vec4f(P,1.),S.k.y==1u);oP[i]=vec4f(P,1.);oN[i]=vec4f(n+2.*cross(q.xyz,cross(q.xyz,n)+q.w*n),0.);}
