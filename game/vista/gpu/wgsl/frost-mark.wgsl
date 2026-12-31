//#use frost
// The ground under him. While he stands frozen a little hoar grows out from his feet (fs takes that much of the ground's own colour away, rime lays the hoar's in its place: so it is lit as the snow is). Where he burst it is dark and wet with a thin rime for a few seconds, and then nothing
@bind var tD:texture_depth_2d;
@bind var tG:texture_2d<f32>;// the breath's own map: how high the ground lies (frost-map)
@bindU var tN:texture_2d<f32>;
struct O{@builtin(position) p:vec4f,@location(0) @interpolate(flat) i:u32}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let f=A.f[i];if(f.d.w<.5||(f.t.w>1.5&&f.t.z>6.)){return O(vec4f(2.,2.,2.,1.),i);}let c=vec2f(select(0.,1.,v==1u||v==2u||v==4u),select(0.,1.,v==2u||v==4u||v==5u));let q=mix(f.s.xy,f.s.zw,c)/F.uOut;return O(vec4f(q.x*2.-1.,1.-q.y*2.,.5,1.),i);}
// The cold's own way: it shoots over the ground from his feet to whoever it freezes, white needles behind a hard front, and lies there for a while
fn ray(a:f32)->f32{let x=clamp((a/A.v.z*.5+.5)*31.,0.,31.);let i=i32(x);let j=min(i+1,31);return mix(A.c[i/4][i%4],A.c[j/4][j%4],fract(x));}
fn path(P:vec3f,px:vec2i)->f32{if(A.v.w<.5){return 0.;}let t=A.v.x;if(t>3.6){return 0.;}let q=P.xz-A.w.xz;let r=length(q);if(r>A.v.y+.6||r<.35){return 0.;}let a=atan2(q.x,q.y)-A.w.w;let an=atan2(sin(a),cos(a));let n=noise(P.xz*.33).r;let n2=noise(P.xz*1.3+.2).g;let e=q/max(r,.05);/* needles along the way it runs */let nd=noise(vec2f(an*2.6,r*.16)).r*.6+noise(vec2f(an*7.1+.3,r*.33)).g*.4;
 let mid=A.w.xz+vec2f(sin(A.w.w),cos(A.w.w))*3.4;let u=(P.xz-mid)/A.k.z+.5;let g=textureSampleLevel(tG,sCla,u,0.).z;if(abs(P.y-g)>.16||octD(textureLoad(tN,px,0).xy).y<.55){return 0.;}
 let front=A.v.y*(1.-pow(1.-sat(t/.34),2.3))*(.80+.42*nd);let come=smoothstep(front+.04,front-.30,r);let side=smoothstep(A.v.z+.06,A.v.z-.20,abs(an)+(nd-.5)*.30+(n-.5)*.2);let open=smoothstep(min(A.v.y,ray(an))+.25,min(A.v.y,ray(an))-.1,r)*smoothstep(.35,1.2,r)*smoothstep(A.v.y+.2,A.v.y*.62,r+(n-.5)*3.);
 let young=smoothstep(front-1.5,front-.1,r)*smoothstep(.55,.30,t);let k=n*.40+n2*.25+nd*.45;let stay=smoothstep(.36,.62,k-.30*smoothstep(.6,3.4,t));return come*side*open*max(.92*young,.80*stay)*smoothstep(3.5,2.2,t);}
struct W{@builtin(position) p:vec4f}
@vertex fn vsW(@builtin(vertex_index) v:u32)->W{return W(vec4f(f32(v&1u)*4.-1.,f32(v>>1u)*4.-1.,.5,1.));}
@fragment fn pathOn(o:W)->@location(0) vec4f{let P=worldAt(o.p.xy/F.uRes,textureLoad(tD,vec2i(o.p.xy),0));let k=path(P,vec2i(o.p.xy));if(k<.004){discard;}return vec4f(pale(vec3f(.47,.68,1.))*k,k);}
// hoar: patches and needles, thickest at the feet, never a round spot
fn hoar(f:Foe,P:vec3f)->f32{let q=P-f.at.xyz;if(abs(q.y)>.14){return 0.;}let r=length(q.xz);let e=q.xz/max(r,.05);let n=noise(P.xz*.62).r*.55+noise(P.xz*2.3).g*.45;let nd=noise(e*1.7+P.xz*.25).r;let grow=smoothstep(.02,.45,f.t.y-r*.10)*select(1.-smoothstep(0.,1.6,f.t.z),1.,f.t.z<0.);return .94*grow*smoothstep(1.,.45,r/(f.at.w+1.25)+(n-.5)*1.3+(nd-.5)*.8)*smoothstep(.26,.50,n);}
// his hoar in one, as long as he has not burst: takes and lays
@fragment fn hoarOn(o:O)->@location(0) vec4f{let P=worldAt(o.p.xy/F.uRes,textureLoad(tD,vec2i(o.p.xy),0));let h=hoar(A.f[o.i],P);if(h<=0.){discard;}return vec4f(pale(vec3f(.47,.68,1.))*h,h);}
@fragment fn rime(o:O)->@location(0) vec4f{let f=A.f[o.i];let P=worldAt(o.p.xy/F.uRes,textureLoad(tD,vec2i(o.p.xy),0));return vec4f(pale(vec3f(.47,.68,1.))*hoar(f,P),0.);}
@fragment fn fs(o:O)->@location(0) vec4f{let f=A.f[o.i];let P=worldAt(o.p.xy/F.uRes,textureLoad(tD,vec2i(o.p.xy),0));let q=P-f.at.xyz;let hr=1.-hoar(f,P);if(f.t.w<1.5||f.t.z<HOLD){return vec4f(vec3f(hr),1.);}if(abs(q.y)>.16){discard;}let e=vec2f(dot(q.xz,f.b.xy)-.25,dot(q.xz,vec2f(-f.b.y,f.b.x)));let n=noise(P.xz*.31).r*.6+noise(P.xz*1.1).g*.4;let r=length(e*vec2f(.8,1.))/(f.at.w+.75)+(n-.5)*1.1;let k=smoothstep(1.,.45,r)*smoothstep(0.,.25,f.t.z-HOLD)*(1.-smoothstep(2.4,5.2,f.t.z));return vec4f(mix(vec3f(1.),vec3f(.80,.835,.87),k)*hr,1.);}
