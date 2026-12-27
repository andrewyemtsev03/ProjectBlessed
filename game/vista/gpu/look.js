// How this version wants to be lit. place.js holds the numbers of the WebGL version; what differs here, and why, stands in this one file.
// The light is worked out differently here: bounced light is traced (no gain needed), water is a layer of its own, the film curve bends bright fire toward gold. The picture to come near is unreal/Shots.
// body: how a flame looks in a mirror: half width, half height, brightness (what gives its light over its size), 1 = picture of the brazier's fire, 2 = of the torch, middle above the lamp in half heights
// On the bridge the torch he carries has to win, or he throws no shadow there; at the graves and along the path the candles make the pools
const bridge=([x,y])=>y>0&&x>-5.6&&x<5.6;
export function look(P){if(P.own)return{...P};const fire=[1,.40,.12],F=P.fires?.[0]?.pos||[0,0,0];const p={...P,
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
// How it looks at certain hours of the night; hours.js runs smoothly from one to the next. All numbers are times what stands above, and what stands above is the picture the owner approved (design/approved/vista-lighting-storm-night.png): half past ten, where the clock starts on a first visit. It is always this storm; the sun is never seen.
//  moon   moonlight and its glow in the fog      sky   light from the sky, on everything the fires do not reach (and .62 of it on the flakes)      fog   how bright haze and cloud are
//  grey   0 as cold and blue as at night, 1 without colour      dens   how thick the haze lies      snow   how much driven snow and how many drift sheets hang in the air
//  exp    exposure      black   how soon the film falls to black      fire   strength of every fire, lantern, candle and of the torch      reach   how far their glow carries in the air
//  rim    the cold edge on an enemy      soft   how soft the moon's shadows are      dark   0..1, what world.clock.dark says
export const HOURS=[
 {h:.75, name:'the dead of night',  moon:.62,sky:.58,fog:.62,grey:0,  dens:1,   snow:1,   exp:.97,black:1.22,fire:1.06,reach:1.12,rim:1.08,soft:1,  dark:.85},
 {h:3,   name:'the deepest hour',   moon:.30,sky:.32,fog:.38,grey:0,  dens:1,   snow:1,   exp:.94,black:1.5, fire:1.14,reach:1.3, rim:1.2, soft:1,  dark:1},
 {h:5,   name:'before dawn',        moon:.55,sky:0.9,fog:.70,grey:.12,dens:1.12,snow:1.15,exp:.98,black:1.2, fire:1.06,reach:1.1, rim:1.08,soft:1.3,dark:.8},
 {h:6.4, name:'the sky turns grey', moon:.50,sky:9,fog:1.9,grey:.5, dens:1.4, snow:1.45, exp:.98,black:.8,  fire:.92, reach:.9,  rim:.95, soft:2.2,dark:.5},
 {h:7.6, name:'first light',        moon:.10,sky:52,fog:3.4,grey:.8, dens:1.75,snow:1.75, exp:.90,black:.5,  fire:0.76,  reach:.7,  rim:.8,  soft:4,  dark:.2},
 {h:9,   name:'storm, by day',      moon:0,  sky:62,  fog:4.2,  grey:.85,dens:1.8, snow:1.7, exp:.84,black:.42, fire:0.7, reach:.6,  rim:.75, soft:5,  dark:.05},
 {h:15.4,name:'storm, by day',      moon:0,  sky:56,fog:4,grey:.75,dens:1.8, snow:1.7,   exp:.84,black:.42, fire:.76, reach:.6,  rim:.75, soft:5,  dark:.08},
 {h:17,  name:'dusk',               moon:.5, sky:22,  fog:3,grey:.4, dens:1.65,snow:1.6, exp:.92,black:.5,  fire:.86, reach:.75, rim:.85, soft:3,  dark:.25},
 {h:19,  name:'nightfall',          moon:1.7,sky:4.2,fog:2,grey:.08,dens:1.3, snow:1.35,exp:1.06,black:.65,fire:.95, reach:.9,  rim:.95, soft:1.5,dark:.45},
 {h:20.8,name:'night',              moon:1.4,sky:1.4,fog:1.4,grey:0,  dens:1.08,snow:1.1, exp:1.04,black:.82,fire:1,   reach:.97, rim:1,   soft:1.1,dark:.6},
 {h:22.5,name:'night',              moon:1,  sky:1,  fog:1,  grey:0,  dens:1,   snow:1,   exp:1,   black:1,  fire:1,   reach:1,   rim:1,   soft:1,  dark:.7}];
// The moon's way: when it comes up and goes, how many degrees it wanders round the place in that time, how low it stands at both ends; where it stood in the approved picture; its shadows are drawn anew after so many degrees
export const MOON={hours:[16,8.6],sweep:112,low:17,approved:22.5,step:.1};
