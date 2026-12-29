// What stands between the sundial and the sky, in place of thru.wgsl: the dust that dims the sun in slow veils, the storm that comes up behind the dunes (a painted plate, bound where the crypt keeps its window), and the sun low in it.
fn veil(p:vec3f)->f32{let q=p.xz-F.uMoonDir.xz/max(F.uMoonDir.y,.30)*p.y;let w=F.uWd.xy;let a=vec2f(dot(q,w)-F.uWo.x*1.15,dot(q,vec2f(-w.y,w.x))+sin(F.uWo.x*.021)*6.);let n=noise(a*vec2f(.0125,.031)).r*.62+noise(a*vec2f(.041,.083)+.37).g*.38;return smoothstep(.44,.70,n);}
fn cloud(p:vec3f)->f32{return 1.-min(F.uSand.x*.34,.34)*veil(p)*smoothstep(-1.,.1,p.y);}
// uWinA: how bright the plate is. uWinB: how wide it is to the side of the middle and how high, radians. It is folded at its edges, behind the camera nobody looks
fn plate(d:vec3f)->vec4f{let az=atan2(d.x,-d.z);var u=az/F.uWinB.x*.5+.5;u=1.-abs(1.-abs(fract(u*.5+1.)*2.));let t=F.uTime*.00022;let e=max(asin(clamp(d.y,-1.,1.)),0.)/F.uWinB.y;/* the billows roll: two noises push the picture about, slowly */let n=noise(vec2f(u*1.1-t*3.,e*.5+t*2.)).rg-.5;let q=vec2f(clamp(u+n.x*.012,.002,.998),clamp(e+n.y*.028,.004,.996));return vec4f(textureSampleLevel(tStain,sCla,q,0.).rgb*F.uWinA.rgb,smoothstep(1.,.62,e));}
fn sky(d:vec3f)->vec3f{let up=sat(d.y);let g=mix(F.uSkyH,F.uSkyZ,pow(up,.5))*smoothstep(-.20,.06,d.y);let p=plate(d);let m=clamp(dot(d,F.uWinP.xyz),-1.,1.);let s=sat(m*.5+.5);
 var c=mix(g,p.rgb,p.a*F.uWinA.w)+F.uSunA.rgb*(pow(s,26.)*.22+pow(s,420.)*.9)*step(0.,d.y+.05);/* the disc burns through the dust, whiter in its middle */let r=acos(m);return c+F.uWinB.z*vec3f(1.,.80,.46)*(smoothstep(F.uWinP.w*1.25,F.uWinP.w*.70,r)*7.+exp(-r*r/(F.uWinP.w*F.uWinP.w*9.))*1.3)*step(-.02,d.y);}
fn moonHue(p:vec3f)->vec3f{return vec3f(1.);}
fn waxOn(p:vec3f,n:vec3f)->vec3f{return vec3f(0.);}
fn waxIn(p:vec3f)->vec3f{return vec3f(0.);}
// out on the dunes, beyond the grid of points of light: the sky, and the sunlit sand round about
fn aglow(p:vec3f,n:vec3f)->vec3f{let a=F.uGridO;let b=a+(F.uGridN.xyz-1.)*F.uGridC;let o=max(max(a.x-p.x,p.x-b.x),max(a.z-p.z,p.z-b.z));let k=smoothstep(-1.,2.5,o);if(k<=0.){return vec3f(0.);}return k*(mix(F.uSkyH,F.uSkyZ,.55)*(.52+.42*n.y)+F.uSunB.rgb*(.30-.20*n.y));}
