//#use common
// How much light falls on the hero, from the lit picture itself: the mean over a net of spots on him of what they give back for what they could give back. No spot counts for more than a little: a lamp behind him burns along one shoulder, and all that is seen of him is still black. And how bright it is round him: the spots of the net that are not on him. hero-rim.js
struct Dark{box:vec4f,sky:vec4f,k:vec4f,b:vec4f}// where he stands on the picture | colour of the sky, exposure | dark, lit, edge, fill | the most one spot counts, what comes back from round him: fill, edge
@bind var g0:texture_2d<f32>;
@bind var g3:texture_2d<f32>;
@bind var tNow:texture_2d<f32>;
@bind var<uniform> A:Dark;
@bind var<uniform> K:vec4f;
@bind var<storage,read_write> oM:array<f32>;// light on him, how much of the sky he needs, spots found, - | what is round him
var<workgroup> row:array<vec2f,64>;
var<workgroup> by:array<vec4f,64>;
@compute @workgroup_size(64) fn main(@builtin(local_invocation_index) i:u32){var s=vec2f(0.);var r=vec4f(0.);for(var k=0;k<32;k++){let u=mix(A.box.xy,A.box.zw,(vec2f(f32(k),f32(i))+.5)/vec2f(32.,64.));let p=vec2i(u*F.uRes); if(textureLoad(g3,p,0).w<7.){let c=max(textureLoad(tNow,p,0).rgb,vec3f(0.))*A.sky.w;/* a flame is not the ground */r+=vec4f(c*min(1.,.25/(luma(c)+1e-5)),1.);continue;}let a=textureLoad(g0,p,0).rgb;s+=vec2f(min(luma(textureLoad(tNow,p,0).rgb)*A.sky.w/(luma(a*a)+.03),A.b.x),1.);}
 row[i]=s;by[i]=r;workgroupBarrier();if(i!=0u){return;}var t=vec2f(0.);var b=vec4f(0.);for(var j=0;j<64;j++){t+=row[j];b+=by[j];}/* behind something, or not here: as it was */if(t.y>12.){oM[0]=mix(oM[0],t.x/t.y,K.x);}oM[1]=1.-smoothstep(A.k.x,A.k.y,oM[0]);oM[2]=t.y;if(b.w>12.){for(var c=0;c<3;c++){oM[4+c]=mix(oM[4+c],b[c]/b.w,K.x);}}}
