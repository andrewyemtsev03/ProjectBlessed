//#use sprite
// The dust of the ringers' gallery: in the blades of the moon, and floating about where the lanterns are
@bind var<storage,read> S:array<vec4f>;// four random numbers each
struct O{@builtin(position) p:vec4f,@location(0) u:vec2f,@location(1) c:vec3f,@location(2) @interpolate(flat) z:f32}
@fragment fn fs(o:O)->@location(0) vec4f{let a=sat((behind(o.p)-o.z)*12.+1.);return vec4f(o.c*a*sat(1.-dot(o.u,o.u)),0.);}
fn stir(s:vec4f,k:f32)->vec3f{let t=F.uTime;return vec3f(sin(t*(.13+s.x*.2)+s.y*40.)+.5*sin(t*(.41+s.z*.3)+s.w*60.),.45*sin(t*(.25+s.w*.2)+s.x*50.),cos(t*(.11+s.y*.2)+s.z*40.)+.5*cos(t*(.37+s.x*.3)+s.y*60.))*k;}
fn lit2(p:vec3f,f:f32)->vec3f{let v=normalize(F.uCam-p);let s=cloud(p);var c=vec3f(0.);if(s>.004){let k=dot(-F.uMoonDir,v)*.5+.5;c+=F.uMoonCol*s*(.05+f*(.10*k+.50*k*k*k*k));}for(var i=0;i<i32(F.uLA);i++){let d=p-L[i].p.xyz;let d2=dot(d,d);let r=L[i].c.w;if(d2>r*r){continue;}c+=L[i].c.rgb*atten(d2+.12,r)*shTap(i,p,.02)*(.05+.5*pow(sat(dot(d/sqrt(d2),v)),6.));}return c*min(1.,.9/max(c.r,max(c.g,max(c.b,1e-4))));}
// down one blade, from the gap to the floor; they turn, and flash
@vertex fn vBlade(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let s=S[i];let q=corner(v);var o=O(OFF,q,vec3f(0.),1.);let k=i32(i%4u);let W=WINS[k];let g=SLIT[i32(W.z)*4+i32((i/4u)%4u)];let y0=mix(SILL,HEAD,s.y);let T=y0/F.uMoonDir.y;let t=fract(s.x+F.uTime*.0035*(.5+s.w))*T;var b=vec3f(W.y+g.x,y0,-WALL);if(W.x>.5){b=vec3f(-WALL,y0,W.y-g.x);}let p=b-F.uMoonDir*t+stir(s.wzyx,.05);
 let w=streak(p,p+vec3f(0.,.0004,0.),.0013+.0026*s.w*s.w,q);if(w.p.w<.6){return o;}o.p=w.p;o.z=w.p.w-.03;let fl=.45+1.5*pow(.5+.5*sin(F.uTime*(.5+s.z*1.3)+s.y*70.),6.);o.c=lit2(p,1.)*w.thin*.75*fl;return o;}
@vertex fn vDust(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let s=S[i+4000u];let q=corner(v);var o=O(OFF,q,vec3f(0.),1.);let H=4.8;let y=fract(s.z-F.uTime*(.006+.010*s.w)/H)*H;let p=vec3f((s.x*2.-1.)*10.,.05+y,(s.y*2.-1.)*10.)+stir(s.wzyx,.20);let w=streak(p,p+vec3f(0.,.0004,0.),.0012+.0020*s.w*s.w,q);if(w.p.w<.6){return o;}o.p=w.p;o.z=w.p.w-.03;o.c=lit2(p,.8)*w.thin*.60*smoothstep(0.,.3,y)*smoothstep(H,H-.8,y);return o;}
