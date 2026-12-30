//#use common
// The ground where Death's scythe went: a burnt furrow that glows violet in its bottom and goes dark, and the split of the third blow (js/unique/harvester-fx.js: furrow, split). Laid on what is really seen there, before the fog, as hook-scar.wgsl does it
struct M{a:vec4f,b:vec4f,k:vec4f}// from where, when | to where, half its width | how hot, how deep, metres along it, how long it lasts
@bind var<storage,read> S:array<M>;
@bind var<uniform> CH:array<vec4f,8>;
@bind var<uniform> A:vec4f;
@bind var tD:texture_depth_2d;
struct O{@builtin(position) p:vec4f,@location(0) @interpolate(flat) i:u32,@location(1) @interpolate(flat) l:f32}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let s=S[i];let t=A.x-s.a.w;let l=1.-t/max(s.k.w,.01);if(s.k.w<=0.||l<=0.||t<0.){return O(vec4f(2.,2.,2.,1.),i,0.);}let e=s.b.xyz-s.a.xyz;let d=e/max(length(e),1e-4);let n=vec3f(-d.z,0.,d.x);let x=select(-1.,1.,v==1u||v==2u||v==4u);let y=select(0.,1.,v==2u||v==4u||v==5u);let p=s.a.xyz+e*y+d*(y*2.-1.)*.12+n*x*s.b.w*2.3+vec3f(0.,.03,0.);return O(F.uVP*vec4f(p,1.),i,l);}
struct H{x:f32,y:f32,ok:f32}
fn hit(o:O)->H{let s=S[o.i];let d=textureLoad(tD,vec2i(o.p.xy),0);if(d>=1.){return H(0.,0.,0.);}let P=worldAt(o.p.xy/F.uRes,d);let e=s.b.xz-s.a.xz;let L2=max(dot(e,e),1e-6);let u=dot(P.xz-s.a.xz,e)/L2;let gy=mix(s.a.y,s.b.y,sat(u));if(u<0.||u>=1.||abs(P.y-gy)>.50){return H(0.,0.,0.);}let n=vec2f(-e.y,e.x)/sqrt(L2);return H(dot(P.xz-s.a.xz,n)/s.b.w,s.k.z+u*sqrt(L2),1.);}
// torn edges: how far from its middle, 1 at the rim
fn torn(h:H,w:f32)->f32{return abs(h.x+(noise(vec2f(h.y*.13,.7)).b-.5)*.6)+((noise(vec2f(h.y*.21,w)).r-.5)*.9+(noise(vec2f(h.y*.9,h.x*.25)).g-.5)*.5)*.6;}
@fragment fn fMul(o:O)->@location(0) vec4f{let h=hit(o);if(h.ok<.5){discard;}let s=S[o.i];let x=torn(h,s.b.w);let pit=smoothstep(1.05,.55,x);let soot=smoothstep(2.1,.8,x);let k=min(s.k.y,1.)*smoothstep(0.,.35,o.l);let grain=.75+.5*noise(vec2f(h.y*2.1,h.x*.8)).g;return vec4f(mix(vec3f(1.),vec3f(.62,.56,.66),soot*k*.7)*mix(1.,.06*grain,pit*k),1.);}
@fragment fn fHot(o:O)->@location(0) vec4f{let s=S[o.i];let t=A.x-s.a.w;let c=1.-t/max(s.k.w*.55,.01);if(s.k.x<=0.||c<=0.){discard;}let h=hit(o);if(h.ok<.5){discard;}let n=noise(vec2f(h.y*.37,h.x*.3+.2-t*.05)).r*.6+noise(vec2f(h.y*1.3,h.x*.7+t*.09)).g*.4;let x=torn(h,s.b.w)+(n-.5)*.5;let crack=smoothstep(.62,.0,x);/* coals and splits in it, no even light: thin bright threads, dull crust between them */let web=1.-abs(noise(vec2f(h.y*.55,h.x*.55+.3)).r*2.-1.);let web2=1.-abs(noise(vec2f(h.y*1.5+.4,h.x*1.2)).b*2.-1.);let thread=pow(web,7.)*.8+pow(web2,9.)*.6;let mid=exp(-x*x*26.);let vein=crack*sat(thread+mid*smoothstep(.40,.62,n))*smoothstep(.30,.62,n+.32*c);let glow=exp(-h.x*h.x*1.4)*smoothstep(2.3,1.3,abs(h.x));let k=c*c*s.k.x;return vec4f((CH[2].rgb*(.16*vein+.012*crack*n+.018*glow)+CH[1].rgb*.050*vein*c+CH[0].rgb*.06*vein*smoothstep(.55,1.,c))*k,0.);}
