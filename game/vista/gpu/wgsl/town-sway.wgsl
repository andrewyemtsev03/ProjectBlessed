// The shadow of whatever goes in the town's wind, into the map of the sun (gpu/town-sway.js; shore-sun.js draws it anew over the still picture every time). The same movement as gpu/town-stir.js gives the thing itself, CLOTH and HUNG: who changes one changes the other.
// It knows nothing of common.wgsl: that one reads the very map this one writes
struct Wind{w:vec4f,t:vec4f}// w: where the wind goes x z, metres the gusts have rolled | t: seconds, how far from the sun, -, - 
@bind var<uniform> M:mat4x4f;
@bind var<uniform> W:Wind;
@bind var<uniform> S:vec4f;// where the sun is
@bind var tGust:texture_2d<f32>;
@bind var tM:texture_2d<f32>;
@bind var sRep:sampler;
fn puff(p:vec2f)->f32{let w=W.w.xy;return smoothstep(.40,.80,textureSampleLevel(tGust,sRep,vec2f((dot(p,w)-W.w.z)*.0125,dot(p,vec2f(-w.y,w.x))*.0085+W.w.z*.0011),0.).r);}
fn cloth(a:vec3f,n:vec3f,g:f32)->vec3f{let t=W.t.x;let h=dot(a,vec3f(.31,0.,.23));let lean=g*.20+.02+(g*.09+.030)*sin(t*1.9+h);let w=vec3f(W.w.x,0.,W.w.y);return(n*dot(w,n)*.8+w*.2)*lean+n*((g*.050+.010)*sin(t*5.3+dot(a,vec3f(1.9,3.1,1.4))))+vec3f(0.,lean*lean*-.45,0.);}
fn hung(a:vec3f,g:f32)->vec3f{let t=W.t.x;let h=dot(a,vec3f(.13,0.,.11));let l=g*.075+(g*.075+.022)*sin(t*2.5+h);let b=(g*.045+.018)*sin(t*2.05+h*1.7+1.);let w=W.w.xy;return vec3f(w.x*l-w.y*b,0.,w.y*l+w.x*b);}
struct O{@builtin(position) p:vec4f,@location(0) uv:vec2f,@location(1) @interpolate(flat) flag:f32}
// a: the corner in the world, and how loose it is. n: the way it looks; 0 cloth, 1 hung, 2 a banner cut out of its picture
@vertex fn vs(@location(0) a:vec4f,@location(1) n:vec4f,@location(2) uv:vec2f)->O{let g=puff(a.xz);let d=select(cloth(a.xyz,n.xyz,g),hung(a.xyz,g),n.w>.5&&n.w<1.5);var o:O;o.p=M*vec4f(a.xyz+d*a.w-S.xyz*W.t.y,1.);o.uv=uv;o.flag=n.w;return o;}
@fragment fn fs(o:O){let c=textureSampleLevel(tM,sRep,o.uv,0.).a;if(o.flag>1.5&&c<.4){discard;}}
