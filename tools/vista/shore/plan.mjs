/* THE PLAN OF THE LOST SHORE. Every measure of the place stands here, given by hand, and nowhere else. Metres, Y up, x along the shore (east +), z toward the sea (+), the sea lies at y 0.
   lay.mjs makes land.bin and anchors.json of it, map.mjs the picture of the plan. Nothing in here is drawn by chance.
   Who lives where, and what each of them needs of the ground, is design/shore/DINOSAURS.md, section 8; lay.mjs measures whether he gets it. */
export const BOUNDS={min:[-112,-60],max:[112,40]},CELL=.2;
export const CAMERA={yaw:-30};// the shore runs from the lower left of the picture to the upper right, as in the approved one: jungle above, sea below

// where the still sea meets the sand: x, z. East of the river it goes round the rock with the tide pools and into the bay before the cave
export const WATER=[[-112,-6],[-104,0],[-97,5],[-91,9.5],[-84,12],[-76,11.6],[-68,10.4],[-60,11.4],[-50,13.6],[-40,14.6],[-31,13.8],[-22,11.4],[-13,8.4],[-4,6.7],[5,6.6],[14,8],[22,10.6],[29,10.8],[35,9.8],[41,10.2],[48,10.4],[55,9.2],[61,9.0],[66.5,10.2],[71.5,12.9],[77,14.8],[82.4,13.8],[86.4,10.6],[90.6,8.5],[95.6,8.3],[99.8,10.2],[102.6,15.4],[104.8,23],[107.4,32],[112,46]];
// how far out one can wade before it gets too deep, by x
export const WADE=[[-112,2],[-104,4],[-92,6],[-80,8],[-60,8.5],[-40,8.5],[-20,8],[0,7],[14,7.5],[20,7.2],[25,6.8],[41,6.8],[48,7],[58,7],[66,5.5],[72,2.5],[83,2.2],[87.5,6.8],[100,6.8],[103,4],[112,1]];
// where the open sand ends at the jungle. In the east the cliff takes its place: it stands behind the bay and goes down into the sea beyond it
export const JUNGLE=[[-112,2],[-104,1],[-97,-1],[-92,-6],[-86,-11],[-78,-13.6],[-70,-12.6],[-62,-13.4],[-54,-14.6],[-46,-13.4],[-38,-14],[-31,-15.4],[-24,-14.6],[-19.4,-11],[-16.2,-8.4],[-12,-8.4],[-6,-8.8],[2,-9.0],[9,-8.8],[14,-8.1],[18.6,-8.2],[24.2,-10.8],[32,-14.6],[39,-13],[45,-13],[53,-14.6],[61,-14.6],[66.5,-11.5],[71.5,-11],[77.5,-12.4],[83,-10.4],[86,-4.6],[88,.4],[90.4,2.8],[95.6,3.0],[99.4,4.4],[101.8,9],[103.6,16],[105.2,24],[107.8,34],[112,48]];
// ways and clearings under the trees and beyond the water line: x, z, half the width
export const WAYS={
 glade:[[-57.5,-12,2.8],[-58.4,-17.5,1.9],[-60.4,-22.2,1.8],[-63,-26,2.8],[-65,-31.6,6.9]],
 lair:[[-27.6,-13,4.2],[-28.2,-18,4.2],[-29.4,-24.3,8.2],[-30,-31.5,13.2],[-27.6,-35.4,13.8],/* round the crown of the fallen giant */[-24.6,-46.3,4.5]],
 passage:[[-19,-32.4,2],[-15.4,-29.4,1.5],[-12.9,-24.6,1.4],[-11.9,-18.6,1.35],[-11.9,-12.6,1.6],[-12.6,-8,2.6]],
 gorge:[[30.4,-10,5.6],[30.2,-17,4.7],[29,-24,4.4],[29.8,-30,4.8],[31.4,-35,6.2],[32.2,-38.8,4.9]],
 climb:[[35.4,-32.6,1.9],[38.6,-29.8,1.5],[41,-25.8,1.5],[45,-21.8,2.2]],
 nests:[[54,-9,11.5],[54.6,-16,14.8],/* the small ones lie in bays of the wood, each strung to the middle */[41.4,-18.6,3.0],[50,-20,5],[46.3,-25.5,3.4],[54,-20,5],[63.5,-26,3.2],[60,-18,5],[67.0,-19.4,3.0]],
 behind_nests:[[56.2,-27.6,3.4],[55.3,-30.5,4.3]],
 headland:[[70.5,-5,4.4],[78,-7.5,7.4]],
 /* from the bay through its mouth into the hall, and to the sill of the passage at its back (GATEWAY) */cave:[[94.7,5,2.8],[96.6,.9,2.5],[98.1,-3.9,5.0],[94.2,-7.9,3.5],[98,-6.3,4.6],[101.3,-5.6,2.0],[100.18,-8.26,2.0]],
 bar:[[37.6,12,3.6],[41.4,16.6,3],[45.2,20,3.2],[49.6,21.7,4.6]],
 plinth:[[13.4,-4.4,2.4],[12.6,-7.6,1.5],[7.6,-8.7,1.3]],
 stair:[[-3.4,-4.8,4.7],[-2.6,-9.6,4.6]]};

/* THE SEA CAVE, built so that a way onto the island can come up in it: the eastern one of the two (design/world/README.md: Under the Hollow Sea). Until that is built its gateway is shut. Its roof has fallen in: HALL is what is left, open to the sky, its middle and half its width.
   GATEWAY stands at its back, hewn by the carvers: at, the middle of its passage; into, which way that leads on into the rock (degrees, as rotationY: 0 the sea, 90 east); how wide, how high, how long it is as it was sculpted. A rockfall closes it (things.mjs).
   Whoever builds the tunnel takes the rockfall away, slides the stone aside (STONE) and begins there, at the height of the landing. For twelve metres on along that line, three to each side, no trunk and no sculpt stands on the hill, only what may go */
export const HALL={at:[97.6,-5.2],radius:5};
export const GATEWAY={at:[101.36,-9.88],into:144,width:4,height:3.5,long:5,free:12,shut:'rockfall'};
/* THE GREAT STAIR from the deep ends in this hall. Its head is a sculpt (things.mjs: #hall_stair): seven steps down from the sand to a landing between the pillars, and from there it goes on behind the stone. All of it in the measure of the gateway: metres to the right of whoever looks at it, metres out of it toward him; hall() says where that is on the shore
   floor: the landing over the sea. Nothing of it may lie lower than nought, or the sea's water is drawn in it     head: the sand at its top, sides: before the pillars     foot, top: the lowest riser and the last one     end: how far its stone reaches     half, wall: half its width in the clear, how thick its walls are     water: what has dripped from the lintel stands on the landing so high */
export const DESCENT={at:[101.2,-10],turn:-36,floor:.10,head:1.07,sides:.95,foot:2.6,top:5.66,end:6.83,half:2.0,wall:.62,rise:.137,steps:7,water:.155};
export const hall=([a,n])=>{const t=DESCENT.turn*Math.PI/180,c=Math.cos(t),s=Math.sin(t);return[DESCENT.at[0]+a*c+n*s,DESCENT.at[1]-a*s+n*c]};
/* THE STONE before the passage (things.mjs: #lampstone), a hand's breadth ajar. Pushed from the hall it slides to the left, `slide` metres, behind the pillar: then the passage is open. THE LAMP hangs before it (right, out, how high its flame is over the sea). drip: where a drop lets go of the lintel every few seconds, and how high */
export const STONE={at:[-.13,.42],size:[3.72,3.72,.76],slide:3.9,shut:true};
export const LAMP={at:[-.05,1.42],flame:2.72,hook:4.42,drip:[.95,1.66,4.42]};

// the river: x, z, half the width of its bed, height of its water
export const RIVER=[[32.1,-39.8,4.3,1.55],[31.5,-36.8,4.9,1.54],[31.0,-33,4.4,1.5],[30.0,-28,2.4,1.32],[29.0,-22.6,2.2,1.12],[30.2,-16.6,2.6,.92],[31.4,-10.6,3.8,.72],[31.0,-5.6,3.7,.46],[31.8,-.6,4.0,.22],[33,4.6,5.2,.06],[34,9.4,6.6,0],[34.8,14.6,9.5,0]];
/* where the river comes out of the wood it parts round an island of gravel: its middle, half its length and width, turned by so many degrees (0: along z), how high its back is over the water
   and at the beach it is turned aside by a spit of sand that grows out of its west bank: x, z, half the width, how high over the sea */
export const ISLE={at:[31.5,-9.6],half:[1.15,3.5],turn:-5,over:.20};
export const SPIT=[[24.6,2.6,1.7,.50],[27.2,5.0,1.5,.34],[29.4,7.0,1.2,.24],[31.0,8.0,.75,.13]];
/* THE FALL: where the river comes from. At the end of its valley it drops over a wall of rock into a pool (things.mjs: #fall). at, turn: where the rock stands and how it is turned, as there     top: how high the ground behind it lies, half: half as wide as the rock     lip: where on it the water comes over, metres to its right, and how wide */
export const FALL={at:[33,-43.3],turn:-24,top:5.6,half:5.6,lip:[-.45,2.1]};
/* THE FERN GLADE. At its back a stream comes down from the hills, over a rock that is hollow under its edge (things.mjs: #glade_fall), into a clear pool. All of it is given from that rock: [metres to the right of whoever looks at its face, metres out of it toward him, ..]; glade() says where that is on the shore. at, turn: where the rock stands, as in things.mjs
   level, deep: the pool, how high it stands and how deep it is at most, no deeper than he can wade. pool: rounds of it, how far each reaches; the first lie under the rock, whose floor of flagstones is half awash. runs: the arm by which it flows off, behind the boulders in the west and under the great leaves
   lip: where on the rock the stream comes over, and how wide it is there; fill: how deep it runs in its bed up there, back: how many metres of it one sees
   HILL: behind it the island rises to its hills. [right, out, how far its top reaches, how high that is, how far it takes to come down] */
export const SPRING={at:[-57.9,-44.15],turn:-30,level:1.60,deep:.46,pool:[[0,.8,4.1],[0,3.6,3.6],[.1,6.3,3.0]],runs:[[-1.4,6.9,1.5],[-4.3,7.5,.85],[-7.1,7.2,.75],[-9.8,5.6,.7]],lip:[.05,2.2],fill:.36,back:8.4};
export const glade=([e,u])=>{const a=SPRING.turn*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return[SPRING.at[0]+e*c+u*s,SPRING.at[1]-e*s+u*c]};
export const HILL=[[0,-9.5,4.6,7.5,7],[7.4,-5.6,2.4,7.3,5.2],[-8.5,-8.5,3.6,7.4,8],[-16.5,-6.6,4,6.4,9],/* and a low one between the glade and the lair */[13.4,8.0,2.2,4.5,4.6]];
/* THE FLOODED STAIR behind the arrival cove, the western one of the two ways up from below (design/world/README.md: the Carvers' Deep; its last room is the Tide Stair). The carvers have cut a passage into the foot of the hill, its floor lies under the sea. What the highest tides leave there stands still and clear behind a sill of rock, and out of it a flight of steps climbs along the wall to the cove, straight toward the gate of their temple, ninety-six metres off.
   All of it is given from the middle of the passage's mouth: [metres to the right of whoever looks at it, metres out of it toward him, ..]; stair() says where that is on the shore. at, turn: that middle, and which way the mouth looks (degrees, 0 the sea)
   level, deep: how high the water stands over the sea and how deep it is at most, no deeper than he can wade. width, height, long: the passage in the clear, from its floor, as it was sculpted. free: so many metres on into the hill, three to each side, stand no trunk and no sculpt: there the dungeon begins. shut: what closes it until then (things.mjs)
   pool: rounds of it, how far each reaches     sill: the bar of rock between it and the sea, half its width, how high     flight: the steps, from where to where along the wall, from the wall outward, and how high their head lies     table: the bare rock at their head, how far it is flat and how far it takes to come down     hill: how high the ground lies over the passage */
export const TIDE={at:[-105.2,-1.4],turn:6.5,level:.16,deep:.50,width:3.6,height:3.4,long:4.4,free:12,shut:['tide_lintel','tide_fall'],
 pool:[[-2.3,1.5,1.7],[1.5,1.9,1.9],[-.4,2.3,2.5],[-.9,4.3,2.1],[1.6,4.9,2.2],[4.2,6.0,1.5],[6.1,6.1,.9]],sill:[[-5.3,1.4,1.2,.46],[-4.7,4.2,1.1,.34],[-2.4,7.5,1.1,.30],[.2,8.4,1.1,.30],[3.0,8.6,1.3,.46],[6.2,8.2,1.5,.72]],
 flight:{from:2.9,to:8.9,side:[-1,4.5],top:1.21},table:[9.9,1.9,1.8,4.8],hill:4.6};
/* its water, as POOLS below: the middle from which it fills, how far it may run, how deep, how high, out of which rock, and how many cells round it no wave of the sea shall reach */TIDE.still=[-104.54,1.75,8.8,.50,.16,'tide_flight',8];
export const stair=([a,n])=>{const t=TIDE.turn*Math.PI/180,c=Math.cos(t),s=Math.sin(t);return[TIDE.at[0]+a*c+n*s,TIDE.at[1]-a*s+n*c]};
/* where one walks there: the passage, the pool, the steps, the rock at their head */WAYS.tide=[[0,-4,1.9],[0,-.6,1.9],[-.3,2.1,2.6],[1.4,4.7,2.0],[4.6,6.1,2.2],[4.9,1.9,2.4],[8.4,1.8,2.6],[11.4,2.2,3]].map(([a,n,r])=>[...stair([a,n]),r]);
// the sandbar in the sea before it: its middle, half its length and width, how far it is turned, how high its back is
export const BAR={at:[49.5,21.8],half:[5.4,3.1],turn:-.10,y:.42};

/* THE WIND'S WORK IN THE OPEN SAND. It comes from the sea and along the beach, everywhere the same (js/place-shore.js: wind).
   DUNES: low ones, no two in a row: x and z of the middle of the crest, half its length, how high, how far its gentle side reaches back, how far its ends run ahead of the middle, degrees it is turned out of the wind (they were built by the wind of the whole summer, from farther west: so their steep side, which lies half in the shade, looks to the right in the picture). None on the ground of a pack, under the great tracks and where the great beasts turn round */
export const WIND=[.8,-.6];
export const DUNES=[
 // the cove and the way to the ribs
 [-84.2,-4.2,4.4,.46,3.9,1.4,22],[-76.2,-8.4,3.6,.34,3.4,.9,31],[-79.2,.4,2.4,.19,2.6,.8,14],[-67.4,-8.2,5.4,.44,3.9,.9,19],[-62.6,2.8,3.2,.29,3.2,1.1,28],[-57.2,-1.6,2.4,.21,2.6,.7,13],
 // from the ribs to the lair's mouth and the temple
 [-53.2,6.0,2.6,.20,2.7,.9,25],[-36.7,-5.3,4.0,.42,3.8,.8,17],[-34.0,6.0,2.8,.24,2.9,1.0,27],[-29.8,-3.2,3.4,.30,3.3,1.2,21],[-14.4,-4.6,2.8,.24,2.7,.9,28],[-12.6,3.2,2.4,.15,2.6,.8,12],
 // beyond the temple, both banks of the river, the foot of the nests
 [16.8,-3.2,3.4,.32,3.3,1.1,16],[23.4,-7.0,3.0,.31,3.1,.7,25],[42.2,4.0,2.4,.20,2.6,.7,29],[60.0,-1.6,3.2,.29,3.2,1.0,14],[63.6,4.0,2.4,.18,2.6,.8,26]];
/* HEAPS: how the sand lies against what stands in the wind's way. drifts.mjs makes the shape of each heap from the outline of the thing itself; here only how much of it there is, for a kind or for one thing by its name. front, back: what share of the thing's height it climbs on the side of the wind, and behind it     cap: what stands higher counts as so high, metres     rise: how steep it is before it, degrees     reach: how far it goes on behind it, in times its height there     lip: 0 it runs out flat, 1 it ends in an edge down which the sand slides, as a dune does     wild: 1 here much of it and there little, 0 the same all along     even: gaps up to about twice as wide are none for the wind, metres     from: how many metres from the sea it begins */
export const HEAPS={
 rock:{front:.62,back:.80,cap:.55,reach:7,wild:.4},ribs:{front:.62,back:.62,cap:.42,reach:4.4,lip:1,even:.35,wild:.7},skull:{front:.45,back:.70,cap:.50,reach:5,lip:.5,even:.15,wild:.6},wrack:{front:.90,back:.80,cap:.42,reach:3.6,lip:1},fish:{front:.5,back:.6,cap:.40,reach:3},shelf:{front:.40,back:.50,cap:.55,rise:22,reach:2.6,lip:1},
 giant:{front:.5,back:.5,cap:.90,reach:2.4,lip:1},kill:{front:.55,back:.60,cap:.42,reach:3.4,lip:.8,even:.2,wild:.6},scored:{front:.30,back:.45,cap:.60,reach:2.8},bones:{front:.60,back:.62,cap:.34,reach:3.6,lip:.5,wild:.6},mother:{front:.50,back:.55,cap:.34,reach:3.2,lip:.5,even:.2,wild:.6},spur:{front:.35,back:.5,cap:.90,reach:3},cliff:{front:.30,back:.4,cap:.90,reach:2.5},arch:{front:.30,back:.4,cap:.90,reach:2.5}};
/* THE TWO GROUNDS OF THE SURF STALKERS, at the mouth of the river and before the cave. Where the sea ends there: a strip the waves keep wet, then shallows one can fight in, no deeper than forty centimetres; and where they end, a trough. In there the stalkers lie and swim, out of it nobody can wade.
   x: from the first to the second and from the last back to the third the shallows are eased into the common beach     shallows: metres out from the sea's edge     trough: its middle line, half its width, how deep     */
export const MOUTHS=[
 {id:'river_mouth',pack:'river_mouth',x:[17,22,38,42],shallows:6.6,trough:{line:[[21.8,21.7],[27.6,21.7],[33.6,20.9]],half:3.4,depth:1.15}},
 {id:'cave_mouth',pack:'cave_mouth',x:[84.5,88,100.5,103],shallows:6.6,trough:{line:[[88.4,21.5],[94.2,20.3],[100,21.6]],half:3.4,depth:1.15}}];

// over the glade's pool he wades up to the fall, and behind it in under the rock (land.mjs: the line goes on from the clearing)
WAYS.glade.push([...glade([0,7]),3.9],[...glade([0,3.2]),3.9],[...glade([0,-.6]),3.6]);

// where the cliff in the east stands in deep water: there the way ends, out at sea
export const EAST={from:90,z:24};

// THE HEADLAND: its flat top (a line, how far round it, how high), and how the rock comes down from it in low steps to the pools: from z to z, down to y, a step
/* edge: what one walks on is a sculpt (things.mjs: table). Under it the ground goes from the height of its top, behind it and to its right, down to its foot, before it and to its left: a point of that line, which way it is up, and how high the sand lies at its foot. The wind comes from just there and has blown sand up over its steps in two places, and there one walks up: how far along that line (toward the sea +), half as wide, how far before the line the top begins */
export const HEAD={top:[[74.5,-7.5],[80,-7.5]],round:5.2,y:2.46,down:[-3.4,6.2],foot:.36,step:.34,ramp:[63.5,72.5],edge:{at:[77.2,-5.2],up:[.914,-.404],low:1.30,blown:[[-4.9,2.1,-4.5],[2.5,2.0,-3.1]]}};

// THE TEMPLE. steps: risers, the last one leads onto the landing (the numbers are those of the sculpt, props/fit.mjs). foot: the middle of the lowest step, turn: the whole of it is turned that far to the west, toward whoever comes along the beach
export const TEMPLE={foot:[-3.5,-4.5],turn:-12,steps:15,rise:.17333,run:.3529,width:8.6,flank:.8,landing:2.3,gate:[10.4,7.3,4.8],door:[2.6,4.0],plinth:{at:[9.75,2.1],size:[7.26,1.29,3.29]}};
export const local=([e,u])=>{const a=TEMPLE.turn*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return[TEMPLE.foot[0]+e*c-u*s,TEMPLE.foot[1]-e*s-u*c]};// e: to the right of whoever looks at the gate, u: toward the gate

// the great tracks: whoever follows them stands in the lair. From the sea in the cove, past the picked bones, and from the river past the temple: x, z of the way, and how fresh (1) or worn (0) it is there. gone: so many of the first steps the river has taken
export const TRAIL=[{id:'west',step:4.3,way:[[-82,13,0],[-77,7.6,.25],[-70,1.2,.45],[-61,-4.2,.6],[-52,-7.8,.75],[-43,-9,.85],[-35.4,-10.6,.95],[-30,-15.4,1],[-28.6,-21.6,1],[-28.8,-27,1]]},{id:'east',step:4.3,gone:1,way:[[27.2,4.6,.2],[19.4,2.6,.6],[11.4,1.3,.85],[3.6,.6,1],[-4.6,.9,1],[-12.4,-.8,.95],[-19.6,-5,.95],[-24.6,-10.4,1],[-27.6,-17.6,1]]}];

/* THE AGREED INTERFACE for whoever brings life into it: start, pack, lone, chest. The order is that of DINOSAURS.md, section 8: the way he comes. kind, size: who lives there and how many, words of js/roam-places.js. radius: of a pack its ground, of a lone beast the clear ground round it */
export const START={position:[-89,1.8],face:[1,-.1],area:'cove'};
export const PACK=[
 {id:'cove_end',position:[-70,4.6],radius:4.5,kind:'runner',size:4,area:'cove',note:'on a great dead fish the tide has left'},
 {id:'long_beach',position:[-45.8,0],radius:6.5,kind:'runner',size:12,late:[-51.6,-12.2],area:'beach',note:'on the great rib cage'},
 {id:'forecourt',position:[4.5,2.2],radius:4.5,kind:'flyer',size:4,area:'temple',note:'they sit on the gate and on the statue: perches'},
 {id:'river_mouth',position:[32,11.6],radius:5,kind:'stalker',size:3,area:'river',note:'he has to cross the shallows; seaward of them lies their trough: mouths'},
 {id:'glade',position:[-65,-31.6],radius:5,kind:'runner',size:8,area:'pocket',note:'asleep, trees all round'},
 {id:'headland',position:[78,-7.5],radius:5,kind:'flyer',size:6,area:'headland',note:'their home, on the flat top of the rock. It comes down in low steps, nowhere is there a drop'},
 {id:'cave_mouth',position:[94.2,10.4],radius:5.2,kind:'stalker',size:5,area:'cave',note:'in the bay before the sea cave'}];
export const LONE=[
 {id:'surf',position:[-21.7,2.4],face:[-.35,.94],radius:12,kind:'clubtail',area:'beach',note:'grazes along the jungle or drinks at the surf; seen from the temple'},
 {id:'nests',position:[54.5,-14],face:[-.3,.95],radius:12,kind:'clubtail',/* beside its clutch it warns from farther off than elsewhere (js/roam-lone.js) */warns:{at:9},area:'nests',note:'before its clutch, the great nest right behind it, in which the first egg has opened'},
 {id:'lair',position:[-29,-33],face:[.05,1],radius:12,kind:'tyrant',area:'lair',note:'its bed. The great tracks are its own'}];
export const CHEST=[
 {id:'sandbar',position:[49.6,21.8],face:[-.9,-.3],area:'river',hidden:'on the sandbar, reached through the shallows of the river mouth, past the trough of the stalkers'},
 {id:'plinth',position:[8.1,-8.6],face:[.9,.3],area:'temple',hidden:'behind the plinth of the horned statue, in the gap to the jungle; one gets in from its east end'},
 {id:'glade',position:[-68.2,-36.3],face:[.62,.78],area:'pocket',hidden:'at the back of the fern glade, between the fallen trunk and the pool'},
 {id:'cave',position:[95.2,-8.9],face:[0,1],area:'cave',hidden:'in the sea cave, to one side of the gateway, under the overhang where the dripstone hangs; from the beach one does not see it'},
 {id:'nests',position:[55.06,-31.15],face:[-.34,.94],area:'nests',hidden:'in the arms of the old mother, whose bones lie round her last nest in a bay of the wood: one gets there only across the whole of the nesting ground, past the one who stands guard'},
 {id:'fallen_tree',position:[-28.5,-48.9],face:[1,.12],area:'lair',hidden:'under the fallen giant, behind the bed of the Tyrant; one gets in round its crown'}];

/* THE TYRANT'S BED: a hollow it has dug for itself and lies in, half as wide and half as long, how deep, how high the sand is pushed up round it; low before it, where it steps in
   SCRAPES: where it has raked the sand with three claws, beside the bed and where it turns: x, z, which way it raked (degrees; 0 the sea, 90 east), how long next to the longest, how fresh */
export const BED={at:[-29,-33],half:[3.5,4.3],turn:8,deep:.27,rim:.27};
export const SCRAPES=[[-34.9,-29.6,-58,1,1],[-35.9,-31.5,-74,.86,.8],[-24.2,-39.0,152,1,.95],[-23.0,-29.4,64,.92,.7],[-33.6,-39.6,-143,.9,.6],/* and where the mothers have dug the sand for the great nest */[54.1,-18.7,131,.62,.9],[60.4,-17.7,-141,.66,.8],[61.9,-21.9,-84,.58,.55]];

// what the runners feed on: x, z, which way it lies (from tail to head), length, width, height. Eight metres round the ribs the sand stays clear
export const CARCASS=[{id:'great_ribs',pack:'long_beach',at:[-45.8,0],face:[.95,.3],size:[9,3.2,2.9],clear:8},{id:'dead_fish',pack:'cove_end',at:[-70.6,8.3],face:[-.8,.45],size:[3.6,1.1,.9],clear:0}];
/* what a great body can run into in the lair: x, z, how thick, how high. They stand at its edge, twelve metres from the bed: so there is room for its run, and he can wait before one of them */
export const STOPS=[{id:'west_rock',what:'rock',at:[-42.15,-33.2],round:1.35,high:2.1},{id:'dead_giant',what:'tree',at:[-16.9,-40.3],round:1.15,high:7},{id:'gate_rock',what:'rock',at:[-18.9,-26.2],round:1.2,high:1.7,/* a boulder of plants.mjs */boulder:true}];
/* where a flyer can sit on the headland: three spurs of rock at the edge of its top, and the lowest nest on the stack. x, z, how high over the ground, which way it looks; on, seat: on which thing, and on which of its places (things.mjs: SEAT). Those on the temple are measured on the sculpts (props/perch.mjs) */
export const PERCH=[
 {id:'spur_west',area:'headland',at:[72.6,-11.4],over:1.5,face:[-.5,.86]},{id:'spur_north',area:'headland',at:[79.4,-14.2],over:2.2,face:[-.2,1]},{id:'spur_east',area:'headland',at:[85,-8.8],over:1.7,face:[-.5,.86],on:'rook',says:'the lowest nest on the stack'},{id:'spur_south',area:'headland',at:[84.6,-1.3],over:1.4,face:[-.3,1],says:'the high corner of a heaved-up slab'}];

/* THE MOTHERS' GROUND. Summer after summer the Club-tails come up from the sea to this place. They scrape the sand together and heap rotting fern on it, whose warmth hatches the eggs.
   NESTS: x, z, half the width of the ring, eggs (things.mjs sets each of them). The first is the great one, before which the last of the mothers stands guard: today the first egg in it has opened. The others lie in a wreath round it, twelve metres and more from where she stands: in the west one that has been robbed, two full ones, and in the north-east one out of which they have crept
   BLOWS: where her club has come down: x, z, half the width of the dent, how deep, how fresh. The thief lies in it with what it had taken
   TRODDEN: the ways they tread, and the yard before the great nest: rounds of x, z, half the width, how much, strung together. There the sand is darker, without ripples and full of old steps
   HERD: steps one can still make out: along x, z (and how fresh there), how far to each side of it the feet go, how long a step is    LOOT: those of the thief, from the nest it robbed to where it was struck */
export const NESTS=[[57.4,-21.6,2.85,7],[40.65,-18.6,1.9,2],[45.9,-25.9,1.85,5],[63.9,-26.5,1.9,0],[67.85,-19.7,1.75,4]];
/* what is left of the last nest of the old mother, between her bones: leaves and dark earth; no ring, nothing that stands in the way */export const OLD=[55.25,-31.1,1.3];
export const BLOWS=[[44.2,-4.7,2.45,.28,.29]];
export const TRODDEN=[[[55.0,-12.6,5.4,.85],[56.2,-17.0,6.3,1],[57.4,-21.6,6.3,1]],[[49.4,5.4,1.2,.40],[50.6,1,1.5,.65],[52.2,-4,1.9,.85],[54.0,-9.4,3,.95]],[[52.0,-14.6,2.2,.85],[46.6,-16.9,1.5,.70],[42.8,-17.9,2.4,.75]],[[53.6,-19.6,2.2,.9],[49.6,-23.4,1.5,.75],[47.0,-25.1,2.5,.75]],[[50.6,-21.8,1.4,.7],[46.6,-21.4,1.1,.5],[44.0,-22.6,1.0,.35]],[[60.8,-19.2,2.0,.85],[62.8,-23,1.5,.7],[63.5,-25.6,2.3,.65]],[[60.6,-16.8,1.8,.8],[64.4,-18.5,1.4,.65],[66.6,-19.4,2.2,.65]],[[53.7,-22.6,1.5,.75],[53.9,-26.4,1.3,.5],[54.7,-29.2,1.6,.35]]];
export const HERD=[{wide:.66,step:1.34,way:[[49.0,7.2,.25],[50.2,2.4,.5],[51.9,-3.2,.8],[53.9,-9.4,1]]},{wide:.66,step:1.3,from:.5,way:[[52.6,-18.6,.95],[50.6,-22.0,.75],[48.2,-24.2,.6]]},{wide:.62,step:1.28,first:-1,way:[[50.6,-14.7,.8],[46.8,-16.7,.65],[44.0,-17.6,.5]]},{wide:.64,step:1.3,way:[[59.9,-15.4,.9],[62.4,-17.5,.7],[64.9,-18.7,.55]]},{wide:.62,step:1.3,first:-1,way:[[61.4,-19.2,.8],[62.6,-22.0,.6],[62.9,-23.9,.45]]},{wide:.64,step:1.36,way:[[53.3,-23.4,.5],[54.2,-27.4,.2]]}];
export const LOOT={step:1.15,way:[[42.3,-16.0,.7],[42.8,-11.8,.85],[43.6,-7.9,1]]};
// the fallen giant at the back of the lair: from its roots to its crown, how thick
export const TREE={from:[-38.9,-44.65],to:[-24.2,-47.05],thick:1.5};
// tide pools in the rock of the headland: x, z, half the width, how deep, height of the water; and the name of the sculpt in whose hollow it lies (things.mjs), then lay.mjs fills that up to its height
export const POOLS=[[76.4,7.62,3.4,.35,.66,'tide_rock'],[79.12,10.0,1.4,.35,.66,'tide_rock'],[81.05,8.35,1.2,.07,.66,'tide_rock'],[83.95,6.9,1.1,.25,.72,'tide_shelf'],[85.8,14.2,1.1,.25,.50,'surf_shelf'],/* and two in the sill of the flooded stair */[-104.36,8.22,2.2,.25,.44,'tide_sill'],[-101.57,9.08,1.0,.25,.44,'tide_sill']];

export const AREAS=[
 {id:'cove',name:'Arrival cove',at:[-84,-4.6],text:'he comes up the flooded stair'},
 {id:'beach',name:'The long beach',at:[-58.6,-13.2],text:'open sand'},
 {id:'pocket',name:'Fern glade',at:[-64.6,-42.4],text:'a stream falls into its pool'},
 {id:'lair',name:'The lair',at:[-28.4,-54.4],text:'the great tracks lead here'},
 {id:'temple',name:'Temple forecourt',at:[-1,-23],text:'gate stays shut for now'},
 {id:'river',name:'River mouth',at:[31.5,-46.5],text:'clear shallow water'},
 {id:'nests',name:'Nesting ground',at:[55,-39.4],text:'five nests, and bones'},
 {id:'headland',name:'Rocky headland',at:[78,-22],text:'flat top, tide pools'},
 {id:'cave',name:'Sea cave',at:[98,-17.4],text:'open to the bay'}];

/* WHAT IS HEARD WHERE (js/shore-heard.js): x, z, how far round it, strung together. The river; the edge of the jungle, that is behind it all of it but the open place of the nests; the inside of the cave, from its mouth on; the rocks round the tide pools, where the sea slaps */
export const HEARD={river:RIVER.map(q=>q.slice(0,3)),jungle:JUNGLE.filter(q=>q[0]<66),open:WAYS.nests,cave:WAYS.cave.slice(1),rocks:[/* and the sill of the flooded stair */[-103.6,6.2,3.6],[72.6,8.8,2.1],[78.2,7.8,3],[83,8.6,1.9],[81.8,12.2,1.6],[76.4,12.4,1.7]]};
