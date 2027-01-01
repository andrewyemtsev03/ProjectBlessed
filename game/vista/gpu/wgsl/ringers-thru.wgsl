// The ringers' gallery is shut. The moon stands north-west of the tower and finds its way in only where the boards of the shutters no longer meet: upright gaps, a finger or two wide. Each of them throws a blade across the room.
// Stands in for thru.wgsl (ringers.js). Where the windows and gaps are: tools/vista/ringers/layout.py (WIN, SLITS); tools/vista/ringers/25_check.py compares
const WALL=10.5;const SILL=1.75;const HEAD=4.45;const HALF=.58;
const WINS=array<vec3f,4>(vec3f(0.,-5.095,0.),vec3f(0.,-3.575,1.),vec3f(1.,-3.575,0.),vec3f(1.,-5.095,1.));// 0: in the north wall, 1: in the west wall | its middle along the wall | which set of gaps
const SLIT=array<vec2f,8>(vec2f(-.575,.018),vec2f(-.20,.022),vec2f(0.,.052),vec2f(.385,.030),vec2f(-.385,.016),vec2f(0.,.040),vec2f(.19,.026),vec2f(.575,.022));
// seen from a point t metres behind a gap the moon has a width of its own, and the scraped horn before the gaps and the dust of the room spread it more: the farther, the softer
fn blur(t:f32)->f32{return .012+.019*t;}
// along the wall from the middle of the window (to the right, seen from inside), height, and how far off
fn winOf(k:i32,p:vec3f)->vec3f{let W=WINS[k];let d=F.uMoonDir;if(W.x<.5){let t=(-WALL-p.z)/d.z;return vec3f(p.x+d.x*t-W.y,p.y+d.y*t,t);}let t=(-WALL-p.x)/d.x;return vec3f(W.y-(p.z+d.z*t),p.y+d.y*t,t);}
// no two gaps are alike, and none is as wide above as below: old boards warp. y: how high
fn gaps(which:i32,u:f32,s:f32,y:f32)->f32{var c=0.;for(var i=0;i<4;i++){let g=SLIT[which*4+i];let e=.5*g.y*(.25+1.5*smoothstep(.30,.68,noise(vec2f(y*.23+f32(i)*.37,g.x*1.7+f32(which)*.31)).r));c+=clamp(min(u+s,g.x+e)-max(u-s,g.x-e),0.,2.*s);}return c/(2.*s);}
// the two battens the boards are nailed to
fn batten(y:f32,s:f32)->f32{return 1.-.85*(smoothstep(.07+s,.07-s,abs(y-2.42))+smoothstep(.07+s,.07-s,abs(y-3.72)));}
fn cloud(p:vec3f)->f32{if(max(abs(p.x),abs(p.z))>WALL+.2){return 0.;}var c=0.;for(var k=0;k<4;k++){let w=winOf(k,p);if(w.z<0.||abs(w.x)>HALF+.4){continue;}let s=blur(w.z);let v=smoothstep(SILL-s,SILL+s,w.y)*smoothstep(HEAD+s,HEAD-s,w.y);if(v>0.){/* and a breath of it through the horn itself: the shape of the window */c+=v*(2.3*gaps(i32(WINS[k].z),w.x,s,w.y)*batten(w.y,s)+.15*smoothstep(HALF+.05+s*3.,HALF+.05-s*3.,abs(w.x)));}}return min(c,1.);}
fn moonHue(p:vec3f)->vec3f{return vec3f(1.);}
fn sky(d:vec3f)->vec3f{return mix(F.uSkyH,F.uSkyZ,sat(d.y));}
fn waxOn(p:vec3f,n:vec3f)->vec3f{return vec3f(0.);}
fn waxIn(p:vec3f)->vec3f{return vec3f(0.);}
// nothing is lit by what one cannot see
fn aglow(p:vec3f,n:vec3f)->vec3f{return vec3f(0.);}
