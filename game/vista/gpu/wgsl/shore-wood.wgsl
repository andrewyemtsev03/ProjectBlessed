// The roof of a wood from above, as a picture that repeats: crowns of many sizes, each a dome of smaller heads, and leaves on them. r height, g tone of the crown, b leaves, a how far it is from a gap. Worked out once (shore-sky.js); `less` makes the smaller ones of it
@bind var oT:texture_storage_2d<rgba8unorm,write>;
fn h22(p:vec2f)->vec4f{var q=fract(p.xyxy*vec4f(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}
fn wrap(c:vec2f,n:f32)->vec2f{return c-floor(c/n)*n;}
/* rounded heads, n to a side. x height, y which one */fn heads(u:vec2f,n:f32,lo:f32,seed:f32)->vec2f{let p=u*n;let c=floor(p);var b=vec2f(0.);for(var y=-2;y<=2;y++){for(var x=-2;x<=2;x++){let g=c+vec2f(f32(x),f32(y));let k=h22(wrap(g,n)+seed);let d=distance(p,g+.15+.7*k.xy);let R=mix(lo,1.18,k.z);let q=1.-d*d/(R*R);if(q>0.){let h=sqrt(q)*mix(.62,1.,k.z*k.w+.3*k.w);if(h>b.x){b=vec2f(h,k.w);}}}}return b;}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let S=vec2f(textureDimensions(oT));let u=(vec2f(id.xy)+.5)/S;
 let w=heads(u+.006*vec2f(sin(u.y*75.398),cos(u.x*62.832)),11.,.62,3.);let m=heads(u,34.,.55,17.);let f=heads(u,128.,.6,41.);let l=heads(u,340.,.5,71.);
 let h=w.x*.70+m.x*.20*smoothstep(0.,.3,w.x)+f.x*.075+l.x*.03;textureStore(oT,vec2i(id.xy),vec4f(h,w.y*.7+m.y*.3,f.x*.42+l.x*.34+l.y*.24,smoothstep(.05,.75,w.x)*(.55+.45*m.x)));}
