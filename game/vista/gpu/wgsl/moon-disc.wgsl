//#use sprite
// The moon itself: huge, low and red, with its seas, laid on the lit picture before the haze (sky() only knows its glow, so that no ray that looks for light finds it by chance)
struct O{@builtin(position) p:vec4f,@location(0) u:vec2f}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{let q=corner(v);let m=F.uWinP.xyz;let x=normalize(cross(vec3f(0.,1.,0.),m));let y=cross(m,x);let R=F.uWinP.w*1.06;/* a wide lens pulls whatever is near its edge into an egg: the moon stays round */let c=F.uVP*vec4f(F.uCam+m*300.,1.);if(c.w<=0.){return O(vec4f(2.,2.,2.,1.),q);}return O(vec4f(c.xy+q*R*F.uP[1].y*vec2f(F.uOut.y/F.uOut.x,1.)*c.w,c.zw),q*1.06);}
@fragment fn fs(o:O)->@location(0) vec4f{let r=length(o.u);let w=fwidth(r);let k=1.-smoothstep(1.-w*1.2,1.+w*.4,r);if(k<=0.||textureLoad(tD,vec2i(o.p.xy),0)<1.){discard;}let z=sqrt(max(1.-r*r,0.));let q=o.u*(1.+.32*(1.-z));
 /* seas, craters, and the rays they threw */let a=noise(q*.115+vec2f(.31,.62)).r;let b=noise(q*.26+vec2f(.12,.47)).g;let c=noise(q*.62+.2).b;let sea=smoothstep(.42,.72,a*.62+b*.42)*(.75+.5*c);let spot=smoothstep(.70,.95,c*.6+b*.5);
 let d=normalize(F.uWinP.xyz+vec3f(0.,0.,0.));let dr=normalize(d+(normalize(cross(vec3f(0.,1.,0.),d))*-o.u.x+cross(d,normalize(cross(vec3f(0.,1.,0.),d)))*o.u.y)*F.uWinP.w);let cl=deck(dr);
 var col=F.uWinA.rgb*vec3f(1.95,1.12,.30)*(1.-.62*sea+.30*spot)*(.62+.38*pow(z,.6));/* rags of cloud before it */let veil=1.-.62*smoothstep(.30,.95,cl)*F.uWinB.z;return vec4f(col*veil*F.uWinB.w,1.)*k;}
