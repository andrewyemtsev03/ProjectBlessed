// The glassworks have no roof any more: the night looks in between the beams. Clouds pass before the moon, so that its light wanders over the wet floor in patches; what the beams cut out of it stands in the moon's own map.
// Stands in for thru.wgsl (glassworks.js), so that every shader that asks for the moon, or for the sky in a puddle, gets this one
fn veil(q:vec2f)->f32{let w=F.uWd.xy*F.uTime*.012;return noise(q*.019-w).r*.62+noise(q.yx*.053-w*1.7+.3).g*.38;}
fn cloud(p:vec3f)->f32{let q=p.xz-F.uMoonDir.xz/F.uMoonDir.y*p.y;return .20*smoothstep(.43,.66,veil(q));}/* under .01 light.wgsl asks for no shadow */
fn moonHue(p:vec3f)->vec3f{return vec3f(1.);}
// a storm sky at night: torn cloud, and a pale place in it where the moon stands behind
fn sky(d:vec3f)->vec3f{let up=sat(d.y);let q=d.xz/(up+.22);let w=F.uWd.xy*F.uTime*.0035;let n=noise(q*.085-w).r*.58+noise(q*.23-w*2.1+.4).g*.30+noise(q*.61-w*3.1).b*.12;let m=sat(dot(d,F.uMoonDir));let g=mix(F.uSkyH,F.uSkyZ,sqrt(up))*smoothstep(-.30,.12,d.y);let e=smoothstep(.34,.66,n);
 return g*(.45+1.3*e)+F.uMoonCol*smoothstep(-.05,.2,d.y)*(.105*pow(m,2.)*(.22+e)+.125*pow(m,10.)*(.12+1.25*e*e)+.55*smoothstep(.9975,.9993,m)*(.3+.7*e));}
fn waxOn(p:vec3f,n:vec3f)->vec3f{return vec3f(0.);}
fn waxIn(p:vec3f)->vec3f{return vec3f(0.);}
// what falls in through the open roof from the whole sky
fn aglow(p:vec3f,n:vec3f)->vec3f{/* it comes and goes in wide patches, as cloud thins over the hall */let o=smoothstep(13.6,9.5,abs(p.x))*(.25+1.35*smoothstep(.34,.66,veil(p.zx*1.7+9.)));return F.uMoonCol*(sat(n.y*.62+.38)+.85*smoothstep(.8,3.2,p.y)*sat(dot(n,vec3f(-.24,.70,.67))*.7+.3))*(.10+.62*o)*(1.+.8*smoothstep(.8,3.2,p.y))*smoothstep(-.5,.1,p.y);}
