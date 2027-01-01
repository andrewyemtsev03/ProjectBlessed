// clouds pass before the moon, and the storm swallows it over the path: 1 in the clear, less elsewhere. The same for ground, fog and flakes
fn seg(p:vec2f,s:vec4f)->f32{let b=s.zw-s.xy;let c=p-s.xy;return length(c-b*sat(dot(c,b)/max(dot(b,b),1e-4)));}
fn cloud(p:vec3f)->f32{let q=(p.xz-F.uMoonDir.xz/max(F.uMoonDir.y,.2)*p.y)*F.uCl.z+F.uCl.xy;let n=noise(q).r*.72+noise(q*2.6+.3).g*.28;var d=1.;
 if(F.uMoonF.y>0.){d=min(min(seg(p.xz,F.uMoonA0),seg(p.xz,F.uMoonA1)),seg(p.xz,F.uMoonA2));d=max(smoothstep(F.uMoonF.x,F.uMoonF.y,d),smoothstep(F.uMoonF.z,F.uMoonF.w,-p.y));d=mix(F.uPathMoon.x,1.,d);}let g=F.uMoonGap.w*smoothstep(F.uMoonGap.z,F.uMoonGap.z*.3,length(p.xz-F.uMoonGap.xy));return max(d*(1.-F.uCl.w*(1.-smoothstep(.34,.56,n))),g*(.45+.55*smoothstep(.30,.56,n)));}
// what the sky sends from a direction: a storm at night, a little less dark up where the moon stands behind it
fn sky(d:vec3f)->vec3f{let up=sat(d.y);return mix(F.uSkyH,F.uSkyZ,sqrt(up))*smoothstep(-.35,.10,d.y)*(1.+F.uHour.x*pow(sat(dot(d,F.uMoonDir)*.5+.5),6.));}
// the colour the moon has there: white under the open sky (thru-window.wgsl has a window in between)
fn moonHue(p:vec3f)->vec3f{return vec3f(1.);}
// light of small candles that are no lamps of their own: only the crypt has them
fn waxOn(p:vec3f,n:vec3f)->vec3f{return vec3f(0.);}
fn waxIn(p:vec3f)->vec3f{return vec3f(0.);}
// light that a shaft in the air sends sideways (the crypt)
fn aglow(p:vec3f,n:vec3f)->vec3f{return vec3f(0.);}
