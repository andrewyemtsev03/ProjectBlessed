// What stands between the court and the sky, in place of thru.wgsl. No cloud ever takes the sun, but the wind drives sand over the walls: long torn veils of it run across the court, and on the ground each draws a shadow without an edge.
// The same veils hang in the air as light (veils in court-medium.wgsl), along the way of the sun above their shadow
fn veil(p:vec3f)->f32{let q=p.xz-F.uMoonDir.xz/max(F.uMoonDir.y,.30)*p.y;let w=F.uWd.xy;let a=vec2f(dot(q,w)-F.uWo.x*1.15,dot(q,vec2f(-w.y,w.x))+sin(F.uWo.x*.021)*6.);let n=noise(a*vec2f(.0125,.031)).r*.62+noise(a*vec2f(.041,.083)+.37).g*.38;return smoothstep(.44,.70,n);}
fn cloud(p:vec3f)->f32{return 1.-min(F.uSand.x*.62,.62)*veil(p)*smoothstep(-1.,.1,p.y);}
// the sky as it fills the shade: deep above, pale and dusty low down, and a wide glow round the sun
fn sky(d:vec3f)->vec3f{let up=sat(d.y);let m=sat(dot(d,F.uMoonDir)*.5+.5);return mix(F.uSkyH,F.uSkyZ,pow(up,.45))*smoothstep(-.20,.06,d.y)+F.uSunA.rgb*(pow(m,10.)*.30+pow(m,90.))*step(0.,d.y+.05);}
fn moonHue(p:vec3f)->vec3f{return vec3f(1.);}
fn waxOn(p:vec3f,n:vec3f)->vec3f{return vec3f(0.);}
fn waxIn(p:vec3f)->vec3f{return vec3f(0.);}
// high up on the rock and behind the walls, where no point of light stands: what the sky and the sunlit side across send there. Deep in the gap between wall and rock little of it arrives
fn aglow(p:vec3f,n:vec3f)->vec3f{let a=F.uGridO;let b=a+(F.uGridN.xyz-1.)*F.uGridC;let o=max(max(a.x-p.x,p.x-b.x),max(a.z-p.z,p.z-b.z));let k=max(smoothstep(8.,22.,p.y),smoothstep(.2,3.5,o)*(.22+.38*smoothstep(0.,9.,p.y)));if(k<=0.){return vec3f(0.);}return k*(mix(F.uSkyH,F.uSkyZ,.5)*(.35+.35*n.y)+F.uSunB.rgb*(.55-.25*n.y));}
