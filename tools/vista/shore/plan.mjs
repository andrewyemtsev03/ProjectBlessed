/* THE PLAN OF THE LOST SHORE. Every measure of the place stands here, given by hand, and nowhere else. Metres, Y up, x along the shore (east +), z toward the sea (+), the sea lies at y 0.
   lay.mjs makes land.bin and anchors.json of it, map.mjs the picture of the plan. Nothing in here is drawn by chance. */
export const BOUNDS={min:[-104,-56],max:[104,40]},CELL=.2;
export const CAMERA={yaw:-30};// the shore runs from the lower left of the picture to the upper right, as in the approved one: jungle above, sea below

// where the still sea meets the sand: x, z
export const WATER=[[-112,-6],[-104,0],[-97,5],[-91,9.5],[-84,12],[-76,11.6],[-68,10.4],[-60,11.4],[-50,13.6],[-40,14.6],[-31,13.8],[-22,11.4],[-13,8.4],[-4,6.7],[5,6.6],[14,8],[22,10.6],[29,13.4],[36,13.6],[43,11.6],[51,9.4],[59,8.8],[67,10.4],[74,13.4],[82,16.2],[90,16.8],[97,12.5],[104,4],[112,-6]];
// how far out one can wade before it gets too deep, by x
export const WADE=[[-104,4],[-92,6],[-80,8],[-60,8.5],[-40,8.5],[-20,8],[0,7],[14,7.5],[28,8],[44,8],[58,7],[70,4.5],[84,2.5],[104,1]];
// where the open sand ends at the jungle
export const JUNGLE=[[-112,2],[-104,1],[-97,-1],[-92,-6],[-86,-11],[-78,-13.6],[-70,-12.6],[-62,-13.4],[-54,-14.6],[-46,-13.4],[-38,-14],[-31,-15.4],[-24,-14.6],[-19.4,-11],[-16.2,-8.4],[-12,-8.4],[-6,-8.8],[2,-9.0],[9,-8.8],[14,-8.1],[18.6,-8.2],[24.2,-10.8],[32,-14.6],[39,-13],[46,-13.4],[54,-15],[62,-15],[69,-12.4],[75,-10],[82,-8.4],[89,-7.2],[95,-3],[101,2],[112,8]];
// ways and clearings under the trees and beyond the water line: x, z, half the width
export const WAYS={
 glade:[[-57.5,-12,2.8],[-58.4,-17.5,1.8],[-60.4,-22.6,1.6],[-62.8,-27,1.9],[-64.4,-32,4.7]],
 lair:[[-27.6,-13,4.2],[-28.2,-18.6,3.5],[-29.2,-24.6,5.8],[-30.6,-32.6,10.4],[-26.6,-34.4,10.6]],
 passage:[[-19,-32.4,2],[-15.4,-29.4,1.5],[-12.9,-24.6,1.4],[-11.9,-18.6,1.35],[-11.9,-12.6,1.6],[-12.6,-8,2.6]],
 gorge:[[30.4,-10,5.6],[30.2,-17,4.7],[29,-24,4.4],[29.8,-30,4.8],[31.4,-35,6.2]],
 climb:[[35.4,-32.6,1.9],[40.4,-29.8,1.5],[45.4,-27,1.5],[50.6,-23.2,2.4]],
 nests:[[55.6,-12,8],[57,-18.6,9.4],[58.6,-20.8,8.6]],
 behind_nests:[[62,-27.4,2.2],[59.4,-29.6,1.9]],
 headland:[[77,0,9],[86,3,10],[90.6,1,8]],
 cave:[[86.6,-7,3],[87.2,-11.6,2.9],[88.4,-16.4,3.6]],
 bar:[[36.5,15,4.2],[40.4,20,3.2],[46,24,4.4],[52.4,24.4,2.8]],
 plinth:[[13.4,-4.4,2.4],[12.6,-7.6,1.5],[7.6,-8.7,1.3]],
 stair:[[-3.4,-4.8,4.7],[-2.6,-9.6,4.6]]};

// the river: x, z, half the width of its bed, height of its water
export const RIVER=[[31.6,-37.4,5.0,1.55],[31.0,-33,4.4,1.5],[30.0,-28,2.4,1.32],[29.0,-22.6,2.2,1.12],[30.2,-16.6,2.6,.92],[31.6,-10.6,2.8,.72],[31.0,-4.6,3.2,.50],[32.2,1.4,3.8,.28],[33.6,7.4,4.8,.10],[34.4,13.4,6.4,0]];

// THE TEMPLE. steps: risers, the last one leads onto the landing (the numbers are those of the sculpt, props/fit.mjs). foot: the middle of the lowest step, turn: the whole of it is turned that far to the west, toward whoever comes along the beach
export const TEMPLE={foot:[-3.5,-4.5],turn:-12,steps:15,rise:.17333,run:.3529,width:8.6,flank:.8,landing:2.3,gate:[10.4,7.3,4.8],door:[2.6,4.0],plinth:{at:[9.75,2.1],size:[7.26,1.29,3.29]}};
export const local=([e,u])=>{const a=TEMPLE.turn*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return[TEMPLE.foot[0]+e*c-u*s,TEMPLE.foot[1]-e*s-u*c]};// e: to the right of whoever looks at the gate, u: toward the gate

// the great tracks: whoever follows them stands in the lair. From the sea in the cove, and from the river past the temple: x, z of the way, and how fresh (1) or worn (0) it is there
export const TRAIL=[{id:'west',step:4.3,way:[[-82,13,0],[-76.4,6.6,.25],[-68,2.4,.45],[-58,1.8,.6],[-48,.2,.75],[-39.4,-3.6,.9],[-32,-9.4,1],[-28.4,-17,1],[-28.8,-26,1]]},{id:'east',step:4.3,way:[[27.2,4.6,.2],[19.4,2.6,.6],[11.4,1.3,.85],[3.6,.6,1],[-4.6,.9,1],[-12.4,-.8,.95],[-19.6,-5,.95],[-24.6,-10.4,1],[-27.6,-17.6,1]]}];

// THE AGREED INTERFACE for whoever brings life into it: start, pack, lone, chest
export const START={position:[-84.5,3.6],face:[1,-.12],area:'cove'};
export const PACK=[
 {id:'cove_end',position:[-64,-1.5],radius:5.5,area:'beach'},
 {id:'long_beach',position:[-43,4.5],radius:6,area:'beach'},
 {id:'lair_mouth',position:[-19,1.5],radius:5.5,area:'beach'},
 {id:'forecourt',position:[1.5,2],radius:4.5,area:'temple'},
 {id:'far_bank',position:[44,-1.5],radius:5.5,area:'river'},
 {id:'nests',position:[56.5,-16.5],radius:5.5,area:'nests'},
 {id:'pools',position:[74.5,4],radius:5.5,area:'headland'}];
export const LONE=[
 {id:'lair',position:[-28.6,-33.6],radius:9.5,area:'lair',note:'the one the great tracks belong to'},
 {id:'surf',position:[21.4,5.4],radius:8,area:'temple',note:'at the edge of the water, seen from the stair'},
 {id:'headland',position:[89.5,2.5],radius:7.5,area:'headland',note:'between the pools and the cave'}];
export const CHEST=[
 {id:'plinth',position:[8.1,-8.6],face:[.9,.3],area:'temple',hidden:'behind the plinth of the horned statue, in the gap to the jungle; one gets in from its east end'},
 {id:'fallen_tree',position:[-35.4,-9.8],face:[.8,.6],area:'beach',hidden:'under the fallen giant, on the side turned away from the beach'},
 {id:'glade',position:[-66.4,-34],face:[.6,.8],area:'pocket',hidden:'at the end of the path that bends away under the tree ferns'},
 {id:'sandbar',position:[48.6,24.4],face:[-.9,-.3],area:'river',hidden:'on the sandbar, reached through the shallows of the river mouth'},
 {id:'nests',position:[59.6,-29.4],face:[.1,1],area:'nests',hidden:'behind the greatest nest, where the bank folds in'},
 {id:'cave',position:[89.4,-17.4],face:[-.4,.9],area:'headland',hidden:'at the back of the sea cave, under the hole in its roof'}];

// great nests: x, z, half the width of the ring, eggs
export const NESTS=[[51.6,-13.2,1.5,5],[60.4,-12.6,1.35,4],[63.8,-18.6,1.6,6],[52.2,-21.6,1.45,5],[58.4,-25.2,2.1,7]];
// the fallen giant: from its roots to its crown, half as thick as given here
export const TREE={from:[-39.6,-14.6],to:[-34.0,-1.6],thick:1.25};
// tide pools in the rock of the headland: x, z, half the width, how deep, height of the water
export const POOLS=[[74.6,10.6,2.3,.42,.34],[80.4,7.6,3.0,.55,.46],[86.6,10.4,2.1,.4,.42],[83.2,1.4,1.8,.32,.62],[92.6,8.4,1.6,.35,.5],[78.4,13.6,1.5,.35,.2]];

export const AREAS=[
 {id:'cove',name:'Arrival cove',at:[-82,-3],text:'the hero wakes here'},
 {id:'beach',name:'The long beach',at:[-50,-7.5],text:'open sand, pack fights'},
 {id:'pocket',name:'Fern glade',at:[-64.4,-41],text:'dead end under the trees'},
 {id:'lair',name:'The lair',at:[-29,-49.5],text:'the great tracks lead here'},
 {id:'temple',name:'Temple forecourt',at:[-1,-22],text:'gate stays shut for now'},
 {id:'river',name:'River mouth',at:[31.5,-45.5],text:'clear shallow water'},
 {id:'nests',name:'Nesting ground',at:[57,-37],text:'great sand nests, eggs'},
 {id:'headland',name:'Rocky headland',at:[90,-25],text:'tide pools, sea cave'}];
