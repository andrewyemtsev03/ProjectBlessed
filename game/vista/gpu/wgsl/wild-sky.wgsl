// THE SKY OVER THE OPEN COUNTRY, and the sea as far as the eye goes: drawn by the water's own pass (wild-sea.wgsl), so only where nothing stands before it. The clouds are the picture of the whole horizon that gpu/shore-sky.js makes, its colours that file's for the hour; gpu/wild/sea.js writes them into Heaven
struct Heaven{top:vec4f,low:vec4f,sun:vec4f}// the blue overhead | the sky at the horizon | sunlight on a cloud; how far the clouds have drifted (turns), and how light their shade is, stand in the fourth numbers of the first two
@bind var<uniform> Y:Heaven;
@bind var tCloud:texture_2d<f32>;// what of the sun reaches it, what of the sky, how thick it is, how much of it the haze leaves
fn blueAt(y:f32)->vec3f{return mix(Y.top.rgb,Y.low.rgb,.30*exp(-max(y,0.)*3.)+.70*exp(-max(y,0.)*13.));}
fn cloudAt(r:vec3f,l:f32)->vec4f{let el=asin(clamp(r.y,0.,1.));return textureSampleLevel(tCloud,sRep,vec2f(atan2(r.x,-r.z)/(2.*PI)+Y.top.w,clamp(sqrt(el/1.3),.004,.996)),l);}
fn heaven(r:vec3f,l:f32)->vec3f{let s=sat(dot(r,F.uMoonDir)*.5+.5);var c=blueAt(r.y)+F.uSunA.rgb*(pow(s,18.)*.30+pow(s,300.)*1.4);let q=cloudAt(r,l);if(q.b>.002){let lit=(Y.sun.rgb*q.r+mix(Y.low.rgb,Y.top.rgb,.35)*q.g*Y.low.w)/max(q.b,.02);c=mix(c,mix(blueAt(r.y),lit,q.a),q.b);}return c;}
