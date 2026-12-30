//#use frost
// What is left where he burst: the ground is dark and wet with a thin rime for a few seconds, and then nothing. Laid on the ground's own colour
@bind var tD:texture_depth_2d;
struct O{@builtin(position) p:vec4f,@location(0) @interpolate(flat) i:u32}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let f=A.f[i];if(f.d.w<.5||f.t.w<1.5||f.t.z<HOLD){return O(vec4f(2.,2.,2.,1.),i);}let c=vec2f(select(0.,1.,v==1u||v==2u||v==4u),select(0.,1.,v==2u||v==4u||v==5u));let q=mix(f.s.xy,f.s.zw,c)/F.uOut;return O(vec4f(q.x*2.-1.,1.-q.y*2.,.5,1.),i);}
@fragment fn fs(o:O)->@location(0) vec4f{let f=A.f[o.i];let P=worldAt(o.p.xy/F.uRes,textureLoad(tD,vec2i(o.p.xy),0));let q=P-f.at.xyz;if(abs(q.y)>.16){discard;}let e=vec2f(dot(q.xz,f.b.xy)-.25,dot(q.xz,vec2f(-f.b.y,f.b.x)));let n=noise(P.xz*.31).r*.6+noise(P.xz*1.1).g*.4;let r=length(e*vec2f(.8,1.))/(f.at.w+.75)+(n-.5)*1.1;let k=smoothstep(1.,.45,r)*smoothstep(0.,.25,f.t.z-HOLD)*(1.-smoothstep(2.4,5.2,f.t.z));return vec4f(mix(vec3f(1.),vec3f(.80,.835,.87),k),1.);}
