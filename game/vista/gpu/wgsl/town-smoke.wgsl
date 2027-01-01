//#use sprite
// Wood smoke out of the chimneys (gpu/town-water.js): it leaves the pot narrow and quick, slows, widens, and the wind takes it along until nothing is left. W: where each mouth is, and how much comes out
@bind var<storage,read> W:array<vec4f>;
struct O{@builtin(position) p:vec4f,@location(0) u:vec2f,@location(1) k:vec4f,@location(2) sun:vec3f}
@vertex fn vWisp(@builtin(vertex_index) v:u32,@builtin(instance_index) n:u32)->O{let c=W[n/18u];let j=f32(n%18u);let s=f32(n/18u);let T=8.+1.5*hash1(s*3.7);let q=F.uTime/T+(j+.6*hash1(j*1.9+s))/18.;let b=floor(q);let u=fract(q);let h=hash22(vec2f(j*.53+s*1.31,b*1.17));
 /* the same slow sway for all that leaves one mouth, so that it hangs together as one plume */let sw=(noise(vec2f(s*.31,(F.uTime-u*T)*.045)).rg-.5)*2.;let w=normalize(F.uWd.xy);let out=u*u*(3.4+1.3*sw.x);let side=vec2f(-w.y,w.x)*(sw.y*1.7*u+(h.x-.5)*.55*u);
 let p=c.xyz+vec3f(w.x*out+side.x,(1.-pow(1.-u,1.7))*(3.6+.7*sw.y)*mix(.72,1.,c.w)+.02,w.y*out+side.y);let r=(.15+1.15*pow(u,.8))*(.8+.45*h.y);let e=corner(v);let a=h.x*6.283+(h.y-.5)*u*2.2;let d=vec2f(e.x*cos(a)-e.y*sin(a),e.x*sin(a)+e.y*cos(a))*r;let P=F.uVP*vec4f(p+right()*d.x+upw()*d.y,1.);if(P.w<.4){return O(OFF,vec2f(0.),vec4f(0.),vec3f(0.));}
 return O(P,e,vec4f(h.x*5.+j,r,.34*c.w*smoothstep(0.,.05,u)*pow(1.-u,1.5),P.w),F.uMoonCol/PI*moonTap(p));}
@fragment fn fWisp(o:O)->@location(0) vec4f{let d=length(o.u);if(d>1.){discard;}let n=cloud3(vec3f(o.u*.16+o.k.x*.3,o.k.x+F.uTime*.018)).r*.6+cloud3(vec3f(o.u*.41+o.k.x*.7,o.k.x*2.+F.uTime*.03)).g*.4;let a=o.k.z*smoothstep(.28,.72,n+(1.-d)*.42-.10)*smoothstep(1.,.25,d)*sat((linZ(textureLoad(tD,vec2i(o.p.xy),0))-o.k.w)/(o.k.y*.6+.1)+.15);if(a<.003){discard;}
 return vec4f(vec3f(.46,.48,.52)*(o.sun*.50+mix(F.uSkyH,F.uSkyZ,.35)*.80)*(.78+.4*n)*a,a);}
