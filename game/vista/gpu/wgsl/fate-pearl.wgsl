// The colours of Fate's pale fire (js/fate-fx.js: PALE, out of FATE in js/maw-fx.js) and how it burns: whatever of Fate is drawn asks here
@bind var<uniform> CH:array<vec4f,11>;// 0 core, 1 hot, 2 body, 3 deep, 4 edge, 5 smoke, 6 soot, 7 glow, 8 rose, 9 blue, 10 gold-green
// what a flame shows where it ends, and only there: rose, then nothing, then green, as on a soap skin. h: how thick it is there
fn skin(h:f32)->vec3f{let x=cos(h*6.2832);return mix(vec3f(1.),select(CH[10].rgb,CH[8].rgb,x>0.),smoothstep(.10,.85,abs(x)));}
// a filament: where the noise passes through its middle (.64), w wide
fn wisp(n:f32,w:f32)->f32{return sat(1.-abs(n-.64)/w);}
// the veils of the flame: silk, not dust, so no noise from a picture but a few waves, each bent by those before it. q: x the way it streams. Gives the broad veils and the fine ones, 0 between them and 1 on them, and where in the fold this is
fn fireveil(q0:vec3f)->vec4f{var q=q0;q+=vec3f(.5,1.25,1.25)*sin(q.yxx*vec3f(.50,.62,.71)+vec3f(0.,1.3,q0.y*.31+2.1));q+=vec3f(.4,.80,.80)*sin(q.zxy*vec3f(.80,1.15,1.05)+vec3f(4.,.7,3.3));q+=vec3f(.24,.46,.46)*sin(q.yzx*vec3f(1.7,1.9,2.2)+vec3f(1.9,5.,.4));q+=vec3f(.14,.25,.25)*sin(q.zxy*vec3f(3.1,3.7,3.4)+vec3f(2.7,1.1,4.4));q+=vec3f(.07,.12,.12)*sin(q.yzx*vec3f(6.3,5.9,6.8)+vec3f(.3,2.2,1.));let a=1.-abs(sin(q.y*.90+q.z*.75));let b=1.-abs(sin(q.z*1.9-q.y*1.6+q.x*.30));return vec4f(a*a*sqrt(a),b*b*b,q.y+q.z,q.x);}
// the fire itself. hot: 0 candle smoke .. 1 where it is torn out of the bore; fil: how much of a filament is here, 0..1
fn pale(hot:f32,fil:f32)->vec3f{return mix(CH[2].rgb*(.14+1.7*fil*fil),CH[1].rgb*(.06+.74*fil*fil+.92*fil*fil*fil*fil),smoothstep(.18,.85,hot+fil*.25))+CH[0].rgb*smoothstep(.66,1.25,hot);}
