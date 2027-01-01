// What stands between the town and its sky, in place of thru.wgsl: nothing. A clear morning, a deep blue above, paler low down, the light round the sun (as on the Lost Shore). Down in the gorge less and less of it arrives.
fn veil(p:vec3f)->f32{return 0.;}
fn cloud(p:vec3f)->f32{return 1.;}
fn sky(d:vec3f)->vec3f{let up=sat(d.y);let g=mix(F.uSkyH,F.uSkyZ,pow(up,.42))*smoothstep(-.20,.06,d.y);let s=sat(dot(d,F.uMoonDir)*.5+.5);return g+F.uSunA.rgb*(pow(s,18.)*.30+pow(s,300.)*1.4)*step(0.,d.y+.05);}
fn moonHue(p:vec3f)->vec3f{return vec3f(1.);}
fn waxOn(p:vec3f,n:vec3f)->vec3f{return vec3f(0.);}
fn waxIn(p:vec3f)->vec3f{return vec3f(0.);}
// beyond the grid of points of light round the lift: the sky, and the sunlit stone round about. The deeper in the gorge, the less of either
fn aglow(p:vec3f,n:vec3f)->vec3f{let a=F.uGridO;let b=a+(F.uGridN.xyz-1.)*F.uGridC;let o=max(max(a.x-p.x,p.x-b.x),max(a.z-p.z,p.z-b.z));/* below the paving none of those points stands either; down the shaft there is next to nothing */let low=smoothstep(-.4,-3.,p.y)*mix(.06,.85,smoothstep(7.3,8.5,length(p.xz)));/* nor above them, where the chains of the lift go up */let high=2.2*smoothstep(b.y-.2,b.y+2.2,p.y);let k=max(max(smoothstep(-1.2,1.2,o),low),high);if(k<=0.){return vec3f(0.);}let deep=mix(1.,.42,smoothstep(-3.,-42.,p.y));return k*deep*(mix(F.uSkyH,F.uSkyZ,.55)*(.52+.42*n.y)+F.uSunB.rgb*(.30-.20*n.y));}
