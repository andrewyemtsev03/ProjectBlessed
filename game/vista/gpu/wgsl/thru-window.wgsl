// The crypt has no sky. The one light from outside comes along one line through the broken window (assets/choir/props/window_light.webp is what the window lets through), and small candles light the rest.
// Stands in for thru.wgsl (crypt.js), so that every shader that asks for the moon gets the window
fn winAt(p:vec3f)->vec3f{let q=p-F.uWinP.xyz;return vec3f(.5+dot(q,F.uWinA.xyz),.5-dot(q,F.uWinB.xyz),-dot(q,F.uMoonDir));}// where on the window the light of this spot came through, and how many metres ago
fn stainAt(p:vec3f,more:f32)->vec3f{return stain4(p,more).rgb;}
// a: how much of it comes through the hole where no glass is left
fn stain4(p:vec3f,more:f32)->vec4f{let w=winAt(p);let o=p-F.uWinP.xyz;if(dot(o.xz,F.uMoonDir.xz)>.62*length(F.uMoonDir.xz)){return vec4f(select(0.,.42,all(abs(w.xy-.5)<vec2f(1.1))));}/* outside, before the window */if(any(w.xy<vec2f(0.))||any(w.xy>vec2f(1.))){return vec4f(0.);}
 let e=smoothstep(vec2f(0.),vec2f(.012+w.z*.0012),min(w.xy,1.-w.xy));return textureSampleLevel(tStain,sCla,w.xy*F.uStain.xy,log2(max(1.,(max(w.z,0.)*F.uWinB.w+more)*F.uWinA.w)))*e.x*e.y;}
// the round window that lies in the floor (it lights up when the Lady dies). e: from its middle, 1 at its rim; w: how blurred
fn roseAt(e:vec2f,w:f32)->vec3f{let l=length(e);if(l>1.){return vec3f(0.);}let u=e*.497+.5;return textureSampleLevel(tStain,sCla,vec2f(F.uStain.z+u.x*F.uStain.w,u.y),clamp(log2(max(1.,w*512.)),0.,7.)).rgb;}
fn cloud(p:vec3f)->f32{let s=stainAt(p,0.);return max(s.r,max(s.g,s.b));}
fn moonHue(p:vec3f)->vec3f{let s=stainAt(p,0.);return s/max(max(s.r,max(s.g,s.b)),1e-3);}
// what a look finds that leaves the stone: the pale of the snow behind the window, elsewhere nothing
fn sky(d:vec3f)->vec3f{return mix(F.uSkyH,F.uSkyZ,sqrt(sat(d.y)))+mix(F.uMoonCol,vec3f(luma(F.uMoonCol)),.3)*.11*smoothstep(.35,.95,dot(d,F.uMoonDir));}
// all candles together, laid out in the room: xyz light by where it comes from, w all of it (wax-room.wgsl)
fn waxAt(p:vec3f)->vec4f{let u=(p-F.uWaxO.xyz)*F.uWaxS.xyz;if(any(u<vec3f(0.))||any(u>vec3f(1.))){return vec4f(0.);}return textureSampleLevel(tWax,sCla,u,0.)*(.80+.55*noise(p.xz*.043+vec2f(F.uTime*.031,-F.uTime*.023)).r);}
fn waxOn(p:vec3f,n:vec3f)->vec3f{let q=waxAt(p+n*.12);return F.uWaxC.rgb*(max(dot(q.xyz,n),0.)+max(q.w-length(q.xyz),0.)*.25);}
fn waxIn(p:vec3f)->vec3f{return F.uWaxC.rgb*waxAt(p).w;}
// The shaft stands in the room like a pale lamp as long as itself: snow dust sends its light sideways, on vault, piers and water. The only thing that shows the stone where no candle reaches. Irradiance over pi
fn aglow(p:vec3f,n:vec3f)->vec3f{var e=0.;for(var k=0;k<4;k++){let v=F.uWinP.xyz-F.uMoonDir*(2.5+4.6*f32(k))-p;let d2=dot(v,v);e+=sat(dot(n,v)/sqrt(d2)*.72+.28)/(d2+6.);}var c=mix(F.uMoonCol,vec3f(luma(F.uMoonCol)),.35)*e*F.uGlint*2.3;
 /* the fallen stone to both sides of the stair: the night looks in where he came down, from high up behind, and dies toward the water */if(p.z>7.5){let l=normalize(vec3f(1.6,8.5,24.)-p);c+=vec3f(.50,.68,1.)*(pow(sat(dot(n,l)*.8+.2),1.6)+.10)*smoothstep(7.5,14.,p.z)*.17;}
 /* and the burning floor, from below */if(F.uSun.w>.003){let v=vec3f(F.uSun.x,F.uWater.x,F.uSun.y)-p;let R2=F.uSun.z*F.uSun.z;let d2=dot(v,v);let o=p.xz-F.uSun.xy;let k=roseAt(o/max(length(o)*1.15,11.),.22);/* whoever stands on it has it under him, not beside him; and he who put it out gets the best of it, or nobody would find him */let l=normalize(mix(vec3f(0.,-1.,0.),v/sqrt(d2),smoothstep(.55,1.05,length(o)/F.uSun.z)));let hm=p-F.uSubj.xyz;let him=smoothstep(1.3,.8,length(hm.xz))*smoothstep(.05,.35,hm.y)*step(hm.y,2.6);c+=(k*k*9.+vec3f(.20,.10,.035))*F.uSun.w*(sat(dot(n,l)*.62+.38)+him*(1.1-.5*n.y))*R2/(d2+R2)*5.5*sat(p.y*2.+.15);}return c;}
