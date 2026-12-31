// What stands between the Lost Shore and its sky, in place of thru.wgsl: nothing. A clear day, a deep blue above, paler toward the sea, the light round the sun.
fn veil(p:vec3f)->f32{return 0.;}
fn cloud(p:vec3f)->f32{return 1.;}
fn sky(d:vec3f)->vec3f{let up=sat(d.y);let g=mix(F.uSkyH,F.uSkyZ,pow(up,.42))*smoothstep(-.20,.06,d.y);let s=sat(dot(d,F.uMoonDir)*.5+.5);return g+F.uSunA.rgb*(pow(s,18.)*.30+pow(s,300.)*1.4)*step(0.,d.y+.05);}
fn moonHue(p:vec3f)->vec3f{return vec3f(1.);}
fn waxOn(p:vec3f,n:vec3f)->vec3f{return vec3f(0.);}
fn waxIn(p:vec3f)->vec3f{return vec3f(0.);}
// beyond the grid of points of light round the temple: the sky, and the sunlit sand round about
fn aglow(p:vec3f,n:vec3f)->vec3f{let a=F.uGridO;let b=a+(F.uGridN.xyz-1.)*F.uGridC;let o=max(max(a.x-p.x,p.x-b.x),max(a.z-p.z,p.z-b.z));let k=smoothstep(-1.2,1.2,o);if(k<=0.){return vec3f(0.);}return k*(mix(F.uSkyH,F.uSkyZ,.55)*(.52+.42*n.y)+F.uSunB.rgb*(.30-.20*n.y));}
