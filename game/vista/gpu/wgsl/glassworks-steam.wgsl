//#use sprite
//#use glassworks-kilns
// Steam: where the rain hits a hot dome and runs down to the mouth it goes up again. Each column is a body of its own that a look is cut through in a few steps: torn, rising, leaning with the wind, lit orange from the mouth and pale from the night
struct Col{a:vec4f,b:vec4f}// foot, how high | how wide at the foot, at the top, how thick, seed
@bind var<storage,read> C:array<Col>;
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) @interpolate(flat) i:u32}
fn axis(c:Col,h:f32)->vec2f{let t=F.uTime;let g=.6+.8*gust(c.a.xz);return c.a.xz+F.uWd.xy*h*h*c.a.w*.26*g+vec2f(noise(vec2f(c.b.w,h*.30-t*.055)).r-.5,noise(vec2f(h*.30-t*.055,c.b.w+.37)).g-.5)*(h*1.7+.15);}
fn wide(c:Col,h:f32)->f32{return mix(c.b.x,c.b.y,pow(h,.7));}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let c=C[i];let q=corner(v);let h=q.y*.5+.5;let top=axis(c,1.);let m=mix(c.a.xz,top,h);let d=normalize(F.uCam-vec3f(c.a.x,c.a.y+c.a.w*.5,c.a.z));let s=normalize(cross(vec3f(0.,1.,0.),d));let r=c.b.y*1.35+.35;let w=vec3f(m.x,c.a.y,m.y)+s*q.x*r+vec3f(0.,1.,0.)*(h*c.a.w*1.05)+d*r*.6;return O(F.uVP*vec4f(w,1.),w,i);}
@fragment fn fs(o:O)->@location(0) vec4f{let c=C[o.i];let r=normalize(o.w-F.uCam);let fw=-vec3f(F.uV[0].z,F.uV[1].z,F.uV[2].z);let zl=linZ(textureLoad(tD,vec2i(o.p.xy),0))/max(dot(r,fw),.01);let mid=c.a.xz+(axis(c,.5)-c.a.xz);let R=c.b.y*1.25+.2;
 /* the piece of the look inside the upright tube around it */let f=F.uCam.xz-mid;let a=dot(r.xz,r.xz);let b=dot(f,r.xz);let q=b*b-a*(dot(f,f)-R*R*1.9);if(q<=0.){discard;}let s=sqrt(q);var t0=max((-b-s)/a,.1);var t1=min((-b+s)/a,zl);let ya=(c.a.y-F.uCam.y)/r.y;let yb=(c.a.y+c.a.w-F.uCam.y)/r.y;t0=max(t0,min(ya,yb));t1=min(t1,max(ya,yb));if(t1<=t0){discard;}
 let sd=normalize(vec2f(-r.z,r.x));let n=9;let dt=(t1-t0)/f32(n);let j=blue(vec2i(o.p.xy),23);var T=1.;var e=vec3f(0.);let t=F.uTime;
 for(var i=0;i<n;i++){let p=F.uCam+r*(t0+(f32(i)+j)*dt);let h=sat((p.y-c.a.y)/c.a.w);let w=wide(c,h);let d=length(p.xz-axis(c,h))/w;if(d>1.){continue;}/* wisps, not fog: what curls is drawn across the look and hardly changes along it, or a look through two metres of it would even it out */let e0=p.xz-axis(c,h);let u=vec3f(dot(e0,sd)*.31+c.b.w*3.,(p.y-c.a.y)*.16-t*.085,dot(e0,r.xz)*.07+c.b.w);let cu=vec2f(cloud3(u*.9+vec3f(0.,t*.02,.4)).r,cloud3(u*.9+vec3f(.5,.2+t*.02,.1)).r)-.5;let q1=u+vec3f(cu.x,cu.y*.7,0.)*(.10+.30*h);let k=cloud3(q1).r*.46+cloud3(q1*2.3+vec3f(0.,-t*.05,.3)).g*.32+cloud3(q1*5.1+vec3f(.2,-t*.11,0.)).r*.22;
  let th=.40+.42*d*d+.10*h;let v=smoothstep(th,th+.30,k)*(1.-d*d)*smoothstep(0.,.12,h)*pow(1.-h,1.2)*c.b.z;if(v<=.004){continue;}
  var l=F.uSkyA*1.1+F.uMoonCol*(.020+.40*min(cloud(p),.25)*moonTap(p));for(var m=0;m<3;m++){let D=L[m].p.xyz-p;let d2=dot(D,D);if(d2>90.){continue;}let f0=sat(dot(-D,MOUTH[m].d)/sqrt(d2)*.75+.55);l+=L[m].c.rgb*atten(d2+1.2,12.)*f0*f0*.027*mix(.25,1.,shTap(m,p,.05));}
  let x=exp(-v*dt*1.9);e+=T*(1.-x)*l;T*=x;if(T<.04){break;}}
 return ok4(vec4f(e,1.-T));}
