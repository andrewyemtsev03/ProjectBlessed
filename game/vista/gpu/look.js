// How this version wants to be lit. place.js holds the numbers of the WebGL version; what differs here, and why, stands in this one file.
// The light is worked out differently here: bounced light is traced (no gain needed), water is a layer of its own, the film curve bends bright fire toward gold. The picture to come near is unreal/Shots.
// body: how a flame looks in a mirror: half width, half height, brightness (what gives its light over its size), 1 = picture of the brazier's fire, 2 = of the torch, middle above the lamp in half heights
// On the bridge the torch he carries has to win, or he throws no shadow there; at the graves and along the path the candles make the pools
const bridge=([x,y])=>y>0&&x>-5.6&&x<5.6;
export function look(P){const fire=[1,.40,.12],F=P.fires?.[0]?.pos||[0,0,0];const p={...P,
  /* the fight's own lamps are set by its rules */lights:P.lights.map(l=>l.fight||l.on?l:l.kind==='fire'?(l.air===false?{...l,color:[1,.40,.12]}:{...l,color:fire,power:19,range:17,body:[.816,1.36,11,1,.55]}):l.kind==='lantern'?{...l,color:[1,.41,.13],power:l.power*1.2,range:6.5}:{...l,color:[1,.37,.10],power:l.power*(bridge(l.pos)?2.4:l.pos[1]<0?13:5),range:(l.range||3)*(bridge(l.pos)?1.05:l.pos[1]<0?1.45:1.2)}),
  // the lantern on his belt throws no shadow of its own: at full strength it lights the snow just where the torch wants to lay his
  belt:P.belt&&{...P.belt,power:.35,range:1.6},
  torch:P.torch&&{...P.torch,power:38,color:[1,.40,.12],body:[.296,.518,24,2,.62],sparks:120},
  fires:(P.fires||[]).map(f=>({...f,embers:300})),
  // the moon stands where Unreal has it: left of the camera and behind it, so that the rocks facing us get a cold side and a black one
  sun:{...P.sun,dir:P.look.moonDir||[-.35,.62,.55],color:[.34,.62,1.0],power:1.0,soft:.05},clouds:{...P.clouds,dark:.60},
  fog:{...P.fog,color:[.0016,.0028,.0045],far:[.0009,.0020,.0032],bank:{...P.fog.bank,top:-5.6,soft:2.8,density:.62,size:9.5,color:[.0068,.0118,.0161],deep:[.0002,.0004,.0007],moon:.0052}},
  snow:{...P.snow,amount:.50,color:[.60,.625,.655]},
  look:{...P.look,bounce:1,near:1,mirror:1,sky:[.0013,.0026,.0044],horizon:[.0007,.0013,.0022],bloom:.085,pathMoon:.30,dust:.35,air:.22,sharp:.24,grain:.03,sat:1.10,exp:1.27,black:.030}};return p}
// How dark the night is, for the owner to choose by eye (N in the game, ?dark=1..5). 3 is the approved picture, design/approved/vista-lighting-storm-night.png. What fire lights stays as it is: moon, sky and fog are what goes
// moon: moonlight and its glow in the fog, sky: light from the sky, fog: colour of haze and cloud, exp: exposure, black: how soon the film falls to black
export const NIGHTS=[{name:'lighter',moon:2.0,sky:2.0,fog:1.9,exp:1.12,black:.6},{name:'a little lighter',moon:1.4,sky:1.4,fog:1.38,exp:1.05,black:.8},{name:'as approved',moon:1,sky:1,fog:1,exp:1,black:1},{name:'darker',moon:.62,sky:.58,fog:.62,exp:.95,black:1.25},{name:'darkest',moon:.32,sky:.28,fog:.34,exp:.88,black:1.6}];
