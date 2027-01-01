// What stands between the open country and its sky, in place of thru.wgsl: nothing, as on the Lost Shore (shore-thru.wgsl), only that the grid of points of light goes along with him over hill and dale: beyond it to every side, and also above and below it, a spot has the sky and the sunlit ground round about.
// uSunB: what the ground round him sends up, in its own colour (gpu/wild/wild.js)
//#use town-at
fn veil(p:vec3f)->f32{return 0.;}
fn cloud(p:vec3f)->f32{return 1.;}
fn sky(d:vec3f)->vec3f{let up=sat(d.y);let g=mix(F.uSkyH,F.uSkyZ,pow(up,.42));let s=sat(dot(d,F.uMoonDir)*.5+.5);/* a ray that leaves the light copy downward has met ground beyond it */return mix(F.uSunB.rgb*.62,g,smoothstep(-.10,.03,d.y))+F.uSunA.rgb*(pow(s,18.)*.30+pow(s,300.)*1.4)*step(0.,d.y+.05);}
fn moonHue(p:vec3f)->vec3f{return vec3f(1.);}
fn waxOn(p:vec3f,n:vec3f)->vec3f{return vec3f(0.);}
fn waxIn(p:vec3f)->vec3f{return vec3f(0.);}
// how far outside the grid: 0 in it, 1 out of it
fn outside(p:vec3f)->f32{let a=F.uGridO;let b=a+(F.uGridN.xyz-1.)*F.uGridC;let o=max(max(max(a.x-p.x,p.x-b.x),max(a.z-p.z,p.z-b.z)),max(a.y-p.y,p.y-b.y));return smoothstep(-2.4,-.3,o);}
fn aglow(p:vec3f,n:vec3f)->vec3f{let k=outside(p);if(k<=0.){return vec3f(0.);}/* in the gorge under the town less and less of it arrives, and down the shaft of the lift next to nothing (town-thru.wgsl) */let q=p-TOWN;let R=dot(q.xz,q.xz);let deep=select(1.,mix(1.,.42,smoothstep(-3.,-42.,q.y))*mix(1.,mix(.07,1.,smoothstep(7.3,8.5,sqrt(R))),smoothstep(-.4,-3.,q.y)),R<9000.);return k*deep*(mix(F.uSkyH,F.uSkyZ,.55)*(.52+.42*n.y)+F.uSunB.rgb*(.30-.20*n.y));}
