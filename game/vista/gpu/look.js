// How this version wants to be lit. place.js holds the numbers of the WebGL version; what differs here, and why, stands in this one file.
// The light is worked out differently here: bounced light is traced (no gain needed), water is a layer of its own, the film curve bends bright fire toward gold. The picture to come near is unreal/Shots.
// body: how a flame looks in a mirror: half width, half height, brightness (what gives its light over its size), 1 = picture of the brazier's fire, 2 = of the torch, middle above the lamp in half heights
export function look(P){const fire=[1,.52,.225],F=P.fires?.[0]?.pos||[0,0,0];const p={...P,
  lights:P.lights.map(l=>l.kind==='fire'?(l.air===false?{...l,color:[1,.40,.12]}:{...l,color:fire,power:25,body:[.816,1.36,12,1,.55]}):l.kind==='lantern'?{...l,color:[1,.54,.23],power:l.power*1.7}:{...l,color:[1,.48,.18],power:l.power*4,range:(l.range||3)*1.5}),
  torch:P.torch&&{...P.torch,power:13,color:[1,.51,.21],body:[.296,.518,18,2,.62],sparks:120},
  fires:(P.fires||[]).map(f=>({...f,embers:300})),
  // the moon stands where Unreal has it: left of the camera and behind it, so that the rocks facing us get a cold side and a black one
  sun:{...P.sun,dir:P.look.moonDir||[-.35,.62,.55],color:[.34,.62,1.0],power:.74,soft:.05},clouds:{...P.clouds,dark:.60},
  fog:{...P.fog,color:[.0012,.0021,.0033],far:[.0007,.0015,.0024],bank:{...P.fog.bank,top:-5.6,soft:2.8,density:.62,size:9.5,color:[.0066,.0114,.0156],deep:[.0002,.0004,.0007],moon:.005}},
  look:{...P.look,bounce:1,near:1,mirror:1,sky:[.0009,.0018,.0030],horizon:[.0005,.0009,.0015],bloom:.085,pathMoon:.70,dust:.35,sharp:.24,grain:.03,exp:1.58,black:.036}};return p}
