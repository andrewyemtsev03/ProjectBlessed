//#use frost
// The icicles that hang from him: each is looked for on the undersides of what is seen of him (arms, hands, ribs, jaw), where there is air below, keeps its place from then on and grows down out of his ice. Where they are on the screen is worked out here once for each picture; frost-shell joins them to the rest
struct I{p:vec4f,a:vec4f,b:vec4f}// where it hangs, counted from where he stands; how long | the root on the screen, how far off, how thick there in pixels (0: none) | the same of its tip
@bindU var tM:texture_2d<f32>;
@bind var<storage,read_write> C:array<I>;
fn seen(P:vec3f)->vec3f{let q=F.uVPn*vec4f(P,1.);return vec3f((q.x/q.w*.5+.5)*F.uOut.x,(.5-q.y/q.w*.5)*F.uOut.y,q.w);}
@compute @workgroup_size(48) fn main(@builtin(global_invocation_id) id:vec3u){let i=i32(id.x/HANG);if(i>15){return;}let f=A.f[i];var c=C[id.x];c.a=vec4f(0.);if(f.d.w<.5||(f.t.z>HOLD&&f.t.w>1.5)){C[id.x]=c;return;}
 let j=f32(id.x%HANG);let hj=h4(j*5.31+f32(i)*17.7+3.);let size=f.h.w/.058;
 if(c.p.w<=0.&&f.t.z<0.&&f.t.y>.05){let m=F.uP[1].y*F.uOut.y*.5/midZ(i);for(var k=0;k<16;k++){let h=h4(f32(id.x)*1.93+f32(k)*37.1+F.uFrame*7.3);let p=mix(f.s.xy,f.s.zw,h.xy);let t=textureLoad(tM,vec2i(p),0);if(t.x<.5||A.f[i32(t.x+.5)-1].d.z!=f.d.z){continue;}
   /* down to where he ends, or, every other one, out to his side: a limb that hangs straight has them along it; then there must be air */let side=select(0.,select(-1.,1.,h.z>.5),(id.x&1u)==1u);let step=max(1,i32(m*.012));let go=select(vec2i(0,step),vec2i(i32(side)*step,0),side!=0.);var q=vec2i(p);var z=t.y;var ends=false;for(var s=0;s<14;s++){let n=q+go;let u=textureLoad(tM,n,0);if(u.x<.5||u.y>z+.05){ends=true;break;}q=n;z=u.y;}if(!ends){continue;}
   let P=spotAt(vec2f(q)+.5+vec2f(side*f.h.w*.62*m,0.),z+.012);let high=P.y-f.at.y;var len=(.09+.27*pow(hj.x,1.4))*mix(1.,size,.7);len=min(len,high-.06);if(len<.04||high>f.t.x+.5){continue;}var free=true;for(var s=1;s<=2;s++){let e=seen(P-vec3f(0.,len*f32(s)*.2+.03*size,0.));let u=textureLoad(tM,vec2i(e.xy),0);if(u.x>.5&&u.y<z+.02){free=false;}}if(!free){continue;}
   c.p=vec4f(P-f.at.xyz,len*select(1.,.8,side!=0.));break;}}
 if(c.p.w>0.){var g=smoothstep(.12+.2*hj.y,.5+.45*hj.z,f.t.y);if(f.t.z>=0.&&f.t.w<1.5){g*=1.-smoothstep(0.,.3,f.t.z);}if(g>0.){let P=f.at.xyz+c.p.xyz;let a=seen(P);let b=seen(P-vec3f((hj.z-.5)*.10*c.p.w,c.p.w*g+f.h.w*.75,(hj.w-.5)*.10*c.p.w));let m=F.uP[1].y*F.uOut.y*.5/a.z;c.a=vec4f(a,max((.014+.007*hj.w+.040*c.p.w)*mix(.5,1.,g)*mix(1.,size,.7)*m,1.8));c.b=vec4f(b,0.);}}
 C[id.x]=c;}
