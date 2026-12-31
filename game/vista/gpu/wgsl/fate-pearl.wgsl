// The colours of Fate (js/maw-fx.js: FATE) and how mother-of-pearl takes the light: whatever of Fate is drawn asks here
@bind var<uniform> CH:array<vec4f,11>;// 0 core, 1 hot, 2 body, 3 deep, 4 edge, 5 smoke, 6 soot, 7 glow, 8 rose, 9 blue, 10 gold-green
// h: how thick the layer is there. Once round: rose, cold blue, gold-green, each into the next, never past pale
fn film(h:f32)->vec3f{let x=fract(h)*3.;let i=u32(x);let f=smoothstep(.12,.88,fract(x));return mix(CH[8u+i%3u].rgb,CH[8u+(i+1u)%3u].rgb,f)+vec3f(.02,.17,0.)*select(0.,4.*f*(1.-f),i%3u==0u)/* from rose to blue by way of white: violet belongs to Chaos */;}
fn nacre(h:f32)->vec3f{return mix(vec3f(1.),film(h),.62);}
