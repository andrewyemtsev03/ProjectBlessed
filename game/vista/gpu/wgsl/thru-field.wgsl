// The burning field, under the name of thru.wgsl: a red moon in torn cloud, the smoke that passes before it, and the glow of the fire in the air. The volume over the field (smoke.wgsl) lies in tWax: r fire light, g smoke, b how fresh it is, a how much moon gets through to there
fn seg(p:vec2f,s:vec4f)->f32{let b=s.zw-s.xy;let c=p-s.xy;return length(c-b*sat(dot(c,b)/max(dot(b,b),1e-4)));}
fn field(p:vec3f)->vec4f{let u=(p-F.uWaxO.xyz)*F.uWaxS.xyz;if(any(u<vec3f(0.))||any(u>vec3f(1.))){return vec4f(0.,0.,0.,1.);}return textureSampleLevel(tWax,sCla,u,0.);}
fn cloud(p:vec3f)->f32{let q=(p.xz-F.uMoonDir.xz/max(F.uMoonDir.y,.2)*p.y)*F.uCl.z+F.uCl.xy;let n=noise(q).r*.72+noise(q*2.6+.3).g*.28;/* the land behind lies in the shade of the cloud: what is lit is the circle, and wherever he goes */return (1.-F.uCl.w*(1.-smoothstep(.34,.56,n)))*mix(1.,.10+.42*smoothstep(.42,.78,n),smoothstep(17.,40.,min(length(p.xz),length(p.xz-F.uSubj.xz))))*field(p).a;}
// how thick the cloud is in a direction: a torn deck, drawn out toward the horizon
fn deck(d:vec3f)->f32{let q=d.xz/(max(d.y,0.)+.11);let w=F.uWinB.xy;let e=noise(q*.021+w*.6).gb-.5;let n=noise(q*vec2f(.030,.034)+w+e*.05).r*.55+noise(q*.083+w*1.9+e*.08).g*.30+noise(q*.23+w*3.3).b*.15;return smoothstep(.22,.80,n);}
fn sky(d:vec3f)->vec3f{let up=sat(d.y);let c=deck(d);let a=acos(clamp(dot(normalize(d+vec3f(1e-5)),F.uWinP.xyz),-1.,1.));
 var o=mix(F.uSkyH,F.uSkyZ,smoothstep(0.,.45,up))*(.40+1.15*c);
 /* the moon behind it: the cloud nearest to it burns red, gaps stay black, thin edges are brightest */let g=exp(-a*1.9)*.42+exp(-a*7.)*.8;let rim=c*(1.-c)*4.;o+=F.uWinA.rgb*F.uWinA.w*g*(.10+.62*c+.75*rim*rim);
 return o*smoothstep(-.30,.02,d.y);}
fn moonHue(p:vec3f)->vec3f{return vec3f(1.);}
// all the fires together on something that no lamp counts for: bounced rays, flakes
fn waxOn(p:vec3f,n:vec3f)->vec3f{return F.uWaxC.rgb*field(p+n*.4).r*(.55-.25*n.y);}
fn waxIn(p:vec3f)->vec3f{return F.uWaxC.rgb*field(p).r;}
// what the ring sends into the middle, from all sides and low: it stands on whatever stands upright, not on the ground. Over the roof of the volume (10.9 m) it goes on getting weaker as it does below it, instead of ending there: a giant's arm is taller than that
fn overhead(p:vec3f)->f32{let r=F.uWaxO.y+1./F.uWaxS.y-.2;if(p.y<=r){return field(p).r;}return field(vec3f(p.x,r,p.z)).r*(144.+r*r)/(144.+p.y*p.y)*exp((r*r-p.y*p.y)*.0035);}
fn aglow(p:vec3f,n:vec3f)->vec3f{return F.uWaxC.rgb*overhead(p+n*.3)*F.uWaxC.w*(.16+.84*sqrt(sat(1.-n.y*n.y)));}
