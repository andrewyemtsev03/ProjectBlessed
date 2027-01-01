// THE WAVES OF THE LOST SHORE: where each of them is, worked out from the time alone. shore-sea.wgsl draws them, shore-wake.wgsl lets froth drift with them; js/shore-waves.js has the same numbers for whoever asks without a shader (tools/vista/shore/level.mjs lays them side by side)
// S is always metres inland from where the still sea ends (minus: out to sea), a the way along the shore, t seconds since a wave came to the sea's edge
const EVERY=6.8;// seconds between two waves
const COMES=1.75;// metres a second they come in at
const STAYS=5.6;// seconds one is up on the sand, from the sea's edge and back to it
// Metres inland, as far as a wave cares: above the water it climbs by height. The beach rises a hand's breadth on a metre; up a rock it comes no higher than there, and it does not run over the shelf before the pools
fn inland(l:vec4f)->f32{let h=l.x-.04;return max(l.z,h/select(.05,.105,h>0.));}
// a number between 0 and 1 for a wave, or for a place along it. In whole numbers and not by a sine, for the card rounds what goes into that one way here and another way there, and the front of a wave would have a jog at each such place
fn die(a:i32,b:i32)->f32{var h=bitcast<u32>(a)*374761393u+bitcast<u32>(b)*668265263u;h=(h^(h>>13u))*1274126177u;h=h^(h>>16u);return f32(h&0xffffffu)/16777215.;}
// a wave is not everywhere at the same time, does not run up equally far, and none has the line of another. All in long bends: its front nowhere turns more than a few steps in ten out of the line of the shore
fn lag(a:f32)->f32{return 2.3*sin(a*.053+1.3)+.65*sin(a*.151+.4)+.22*sin(a*.41+2.);}
fn runs(n:f32,a:f32)->f32{return 1.25+1.1*die(i32(n),1)+.50*sin(a*.31+n*1.9);}
fn reach(n:f32,a:f32)->f32{return runs(n,a)+.30*sin(a*.83+n*3.7)+.12*sin(a*1.9+n*5.3);}
fn bends(n:f32,a:f32)->f32{return .38*sin(a*.23+n*2.4)+.18*sin(a*.57+n*4.1);}
// out at sea its line is uneven, and it does not begin to break everywhere at once: here three metres farther out, there not before it is nearly in
fn uneven(n:f32,u:f32)->f32{return .27*sin(u*.83+n*1.9+1.4*sin(u*.29+n))+.12*sin(u*2.1+n*4.7+.8*sin(u*.71))+.05*sin(u*4.9+n*2.3+.7*sin(u*1.7));}
fn begins(n:f32,a:f32)->f32{return 1.6*sin(a*.17+n*2.1)+.9*sin(a*.43+n*5.2)+.6*sin(a*1.07+n*3.3+.8*sin(a*.37));}
// the front of a thin sheet of water is made of tongues: round toward the land, with a notch where two of them meet. u: along the shore, one to a tongue; r: another number, another row of them
fn tongues(u:f32,r:i32)->f32{let c=i32(floor(u));var m=0.;for(var i=-1;i<2;i++){let k=c+i;let h=die(k,r);let p=(u-f32(k)-.5-(die(k,r+1)-.5)*.7)/(.74+.5*h);let q=max(1.-p*p,0.);m=max(m,q*(1.55-.55*q)*(.55+.55*h));}return m;}
// where the front is, t seconds after it came to the sea's edge
fn front(t:f32,R:f32)->f32{if(t<=0.){return -1.+COMES*t;}let u=min(t/STAYS,1.);return -1.+(R+1.)*4.*u*(1.-u);}
// how far the foam at a place has gone along with it: with the front where that is near, not at all far behind; before the wave breaks, slower than it
fn gone(S:f32,t:f32,R:f32)->f32{if(t<0.){return COMES*t*.55;}let x=front(t,R);return (x+1.)*sat((S+8.)/max(x+8.,.3));}
struct Wave{x:f32,far:f32,age:f32,dry:f32}// where its front is now; how far it has ever been; seconds since it came over this place (minus: not yet), and since it left it
fn wave(S:f32,t:f32,R:f32)->Wave{let U=R+1.;if(t<=0.){let x=-1.+COMES*t;return Wave(x,x,select(-1.,t-(S+1.)/COMES,S<-1.),-1.);}let u=min(t/STAYS,1.);let x=-1.+U*4.*u*(1.-u);let far=select(R,x,u<.5);if(S<-1.){return Wave(x,far,t-(S+1.)/COMES,-1.);}
 let q=.5*sqrt(max(1.-(S+1.)/U,0.));return Wave(x,far,t-(.5-q)*STAYS,t-(.5+q)*STAYS);}
// how fast the water runs inland there, metres a second (minus: back to the sea): with the wave that lies over the place just now, the last one that came
fn streams(S:f32,a:f32,T:f32)->f32{let time=T+40.-lag(a);let n0=floor(time/EVERY);var v=0.;for(var i=-1;i<2;i++){let n=n0+f32(i);let t=time-n*EVERY;let R=runs(n,a);if(S+bends(n,a)>front(t,R)){continue;}v=(gone(S,t+.03,R)-gone(S,t-.03,R))/.06;}return v;}
// between two big waves the sea is not still at its edge: a hand's breadth up, a hand's breadth down, here sooner and there later. Metres inland
fn laps(a:f32,T:f32)->f32{return .13*sin(T*1.43+a*1.27)+.09*sin(T*2.17-a*2.61+1.)+.05*sin(a*5.3+T*.6+2.*sin(a*1.1));}
