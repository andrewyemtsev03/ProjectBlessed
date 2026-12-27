// The sun's shadows in the red canyon court (court-sun.js), in place of moon-tap. Two maps lie side by side in one picture: a fine square one over the court, and a wide coarse one over the canyon,
// whose rock sends red light down into the shade. Both look the same way and measure depth alike, so that one place needs one matrix
const FINE=.6666667;// how much of the picture's width the fine one takes; the wide one has the rest, and half the height
fn wideAt(s:vec3f)->vec3f{let u=s.xy*F.uSunF.xy+F.uSunF.zw;return vec3f(u,step(0.,min(min(u.x,u.y),min(1.-u.x,1.-u.y))));}
fn moonTap(p:vec3f)->f32{let q=F.uMoonVP*vec4f(p,1.);let s=vec3f(q.x*.5+.5,.5-q.y*.5,q.z);if(s.z>1.||s.z<0.){return 1.;}
 if(all(s.xy>vec2f(.001))&&all(s.xy<vec2f(.999))){return textureSampleCompareLevel(tMoon,sCmp,vec2f(s.x*FINE,s.y),s.z-.05/F.uMoonK.z);}
 let w=wideAt(s);if(w.z<.5){return 1.;}let e=.0007;return textureSampleCompareLevel(tMoon,sCmp,vec2f(FINE+clamp(w.x,e,1.-e)*(1.-FINE),clamp(w.y,e,1.-e)*.5),s.z-.30/F.uMoonK.z);}
