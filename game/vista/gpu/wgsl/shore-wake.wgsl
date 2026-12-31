//#use common shore-wake-at
// One step of the small waves, sixty a second. Shallow water carries them slowly and wears them out; on the sand they end, and at the rim of the square they are let go
@bind var<uniform> A:Wake;
@bind var tH:texture_2d<f32>;// height now, height one step ago, froth
@bind var tLand:texture_2d<f32>;
@bind var oH:texture_storage_2d<rgba16float,write>;
fn was(w:vec2i)->vec4f{if(any(w<A.o.zw)||any(w>=A.o.zw+N)){return vec4f(0.);}return textureLoad(tH,w&vec2i(N-1),0);}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let d=(vec2i(id.xy)-A.o.xy)&vec2i(N-1);let w=A.o.xy+d;let g=textureSampleLevel(tLand,sCla,((vec2f(w)+.5)*A.k.x-A.l.xy+.1)*A.l.zw,0.);let deep=max(g.y,0.)-g.x;if(deep<.012){textureStore(oH,vec2i(id.xy),vec4f(0.));return;}
 let c=was(w);let h=c.r;let a=was(w+vec2i(1,0));let b=was(w-vec2i(1,0));let e=was(w+vec2i(0,1));let f=was(w-vec2i(0,1));let l=((a.r+b.r+e.r+f.r)*4.+was(w+vec2i(1,1)).r+was(w+vec2i(-1,1)).r+was(w+vec2i(1,-1)).r+was(w-vec2i(1,1)).r-20.*h)/6.;
 let rim=vec2f(min(d,vec2i(N-1)-d));let out=smoothstep(0.,26.,min(rim.x,rim.y));let calm=mix(.88,.990,smoothstep(.0,.22,deep))*mix(.86,1.,out);
 /* one that stands up too steep crumbles */let steep=length(vec2f(a.r-b.r,e.r-f.r))/(2.*A.k.x);let soft=.010+.15*smoothstep(.38,1.0,steep);var n=h+(h-c.g)*calm+(A.k.y*clamp(deep*2.2,.10,1.)+soft)*l;n*=mix(.985,.9988,smoothstep(.0,.25,deep))*mix(.9,1.,out);
 /* and none gets higher than a hand and a half, however great the body that heaves itself out: the taller, the sooner it is worn down, never cut off flat */let m=abs(n);if(m>.12){n=sign(n)*(.12+.11*(1.-exp(-(m-.12)/.11)));}
 let foam=mix(c.b,(a.b+b.b+e.b+f.b)*.25,.05)*.976+.035*smoothstep(.42,.95,steep)*step(0.,h);
 textureStore(oH,vec2i(id.xy),vec4f(n,h+soft*l,min(foam,1.2)*out,0.));}
