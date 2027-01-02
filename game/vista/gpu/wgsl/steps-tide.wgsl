// THE TIDE OF THE DROWNED STEPS and the breath of the Last Step: how high still water stands at a spot just now, and how far that is from where the sea ends. The same sums as js/steps-tide.js, which works out the numbers in here (numbers); what changes there changes here.
// Whoever draws water there uses this file and binds M: gpu/steps-sea.js, steps-wake.wgsl, and the sea of the open country when the place is set into it (gpu/steps-wild.js)
struct Tide{l:vec4f,/* how high it stands, where it ends (metres east), 0..1, how high it stood lately */b:vec4f,/* how high the water in the hole stands against that, how much lower in the trench, how high it heaps up over the hole, which way it goes: -1 out .. 1 in */h:vec4f,/* the hole: its middle, half its length and width */t:vec4f,/* the trench, the same */w:vec4f,/* the wind out of it 0..1, seconds since the last wave came up, cosine and sine of how it lies */o:vec4f}// where the place's middle lies in the page; how far the place reaches from there, nought when it is shown by itself
@bind var<uniform> M:Tide;
const RUN=1.6;// metres to one in the measure of shore-waves.wgsl: this beach is flatter, a wave runs farther up it
fn sm(a:f32,b:f32,x:f32)->f32{let t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
fn lastStep(q:vec2f)->f32{let a=q-M.h.xy;return length(vec2f(a.x*M.w.z-a.y*M.w.w,a.x*M.w.w+a.y*M.w.z)/M.h.zw);}
/* set into the open country: metres to its rim, and how much of the tide is left there. Out in the country there is none */fn rimAt(q:vec2f)->f32{return select(99.,min(M.o.z-abs(q.x),M.o.w-abs(q.y)),M.o.z>0.);}
fn levelAt(q:vec2f)->f32{return M.l.x*sm(0.,12.,rimAt(q));}
// q: in the place's own metres. lee: 1 where the standing wave shelters from what comes out of the hole
fn lee(q:vec2f)->f32{let d=q-M.h.xy;return sm(-.2,.7,dot(d,vec2f(.8017,-.598)))*sm(-.2,.7,dot(d,vec2f(-.9184,-.3957)))*sm(1.8,1.2,.7071*(q.x+q.y+23.8));}
fn stands(q:vec2f)->f32{let d=q-M.h.xy;var out=levelAt(q)-M.b.y*sm(1.16,.80,length((q-M.t.xy)/M.t.zw));if(M.b.z>.0005){out+=M.b.z*exp(-dot(d,d)/30.)*(1.-lee(q));}let k=clamp((M.l.x-.06)/.14,0.,1.);return mix(out,M.l.x+M.b.x,sm(1.05+.14*k,.98-.18*k,lastStep(q)));}
fn bent(z:f32)->f32{return 1.1*sin(z*.11+.7)+.6*sin(z*.27+2.1);}
// inland from where the sea ends, minus out to sea, in the measure of the waves. y: how high the ground is there: what stands higher than the water a wave climbs by height
// A little below the water's level the one goes over into the other: on a slab, which is even, that would be a line drawn with a ruler
fn inlandOf(q:vec2f,y:f32)->f32{let s=(M.l.y+bent(q.y)-q.x)/RUN;let u=y-levelAt(q)-.02;return mix(s,max(s,u/.07),sm(-.07,0.,u));}
// and which way that is
fn inlandWay(z:f32)->vec2f{return normalize(vec2f(-1.,.121*cos(z*.11+.7)+.162*cos(z*.27+2.1)));}
