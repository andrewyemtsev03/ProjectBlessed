//#use common shore-wake-at shore-waves steps-tide
// One step of the small waves at the Drowned Steps, sixty a second. What shore-wake.wgsl does for the Lost Shore (read that first), only that here the water has no one level: how high it stands at a spot just now, with tide and breath, is steps-tide.wgsl
@bind var<uniform> A:Wake;
@bind var tH:texture_2d<f32>;// height now, height one step ago, froth, how near it is to whoever stands there
@bind var tLand:texture_2d<f32>;
@bind var oH:texture_storage_2d<rgba16float,write>;
@bind var<storage,read> T:array<u32>;
fn was(w:vec2i)->vec4f{if(any(w<A.o.zw)||any(w>=A.o.zw+N)){return vec4f(0.);}return textureLoad(tH,w&vec2i(N-1),0);}
// froth and nearness between four cells
fn drift(p:vec2f)->vec2f{let b=vec2i(floor(p));let f=p-floor(p);return mix(mix(was(b).ba,was(b+vec2i(1,0)).ba,f.x),mix(was(b+vec2i(0,1)).ba,was(b+vec2i(1,1)).ba,f.x),f.y);}
// the place's own metres there, and how high the ground is that one stands on: a slab is ground as well, and so is a tread
fn at(w:vec2f)->vec2f{return (w+.5)*A.k.x-M.o.xy;}
fn floorAt(q:vec2f)->f32{let l=textureSampleLevel(tLand,sCla,(q-A.l.xy+.125)*A.l.zw,0.);return max(l.x,l.y);}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let d=(vec2i(id.xy)-A.o.xy)&vec2i(N-1);let w=A.o.xy+d;let p=at(vec2f(w));let low=floorAt(p);let still=stands(p);let deep=still-low;let S=inlandOf(p,low);if(deep<.012&&S>3.6){textureStore(oH,vec2i(id.xy),vec4f(0.));return;}
 let c=was(w);let h=c.r;let a=was(w+vec2i(1,0));let b=was(w-vec2i(1,0));let e=was(w+vec2i(0,1));let f=was(w-vec2i(0,1));let hit=f32(T[id.x+id.y*u32(N)])/255.;
 /* which way the water runs here, and how fast: with the wave in and out; in the trench toward the hole, or away from it */var q=c.ba;var more=.0015;if(hit+c.b+c.a+a.b+b.b+e.b+f.b>.01){var v=inlandWay(p.y)*streams(S,p.y,F.uTime)*RUN;let o=p-M.h.xy;let r=max(length(o),1.);v-=o/r*M.b.w*2.6/r*sm(12.,3.,r);more=.011+.017*min(length(v),1.4);q=drift(vec2f(w)-v/(60.*A.k.x));}
 let mean=(a.ba+b.ba+e.ba+f.ba)*.25;let near=max(hit,mix(q.y,mean.y,.30)*.90);
 /* the thin sheet on the sand carries froth, but no waves */if(deep<.012){textureStore(oH,vec2i(id.xy),vec4f(0.,0.,min(mix(q.x,mean.x,.05)*.970+hit*more,1.),near));return;}
 let l=((a.r+b.r+e.r+f.r)*4.+was(w+vec2i(1,1)).r+was(w+vec2i(-1,1)).r+was(w+vec2i(1,-1)).r+was(w-vec2i(1,1)).r-20.*h)/6.;
 let rim=vec2f(min(d,vec2i(N-1)-d));let out=smoothstep(0.,26.,min(rim.x,rim.y));let calm=mix(.88,.990,smoothstep(.0,.22,deep))*mix(.86,1.,out);
 /* one that stands up too steep crumbles */let steep=length(vec2f(a.r-b.r,e.r-f.r))/(2.*A.k.x);let soft=.010+.15*smoothstep(.38,1.0,steep);var n=h+(h-c.g)*calm+(A.k.y*clamp(deep*2.2,.10,1.)+soft)*l;n*=mix(.985,.9988,smoothstep(.0,.25,deep))*mix(.9,1.,out);
 let m=abs(n);if(m>.12){n=sign(n)*(.12+.11*(1.-exp(-(m-.12)/.11)));}
 if(hit>0.&&deep>.05){let k=w>>vec2u(4u);let r=die(k.x,k.y)*6.283;n=mix(n,.040*min(more*60.,1.)*(.55+.45*sin(F.uTime*.83+r*3.))*sin(F.uTime*13.+r),.30*hit);}
 let foam=mix(q.x,mean.x,.05)*.976+.035*smoothstep(.42,.95,steep)*step(0.,h)+hit*more;
 textureStore(oH,vec2i(id.xy),vec4f(n,h+soft*l,min(foam,1.2)*out,near));}
