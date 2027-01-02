/* THE DROWNED STEPS, the whole of it in numbers, by hand. What the sheet asks for: design/world/first-green/BUILD.md (stretch 12), creatures.md (the Hermit), design/world/deep/BUILD.md (the Swallow begins at the Last Step).
   Metres from the place's own middle, which lies at AT in the plan; x to the east, out to sea, z to the south. Heights over the sea at low tide, which is the plan's 0.
   THE EYE stands in the north-west (yaw 225) and looks south-east: up the picture is where x and z grow, right is west and south, left north and east. So everything that is to be seen stands south or east of where he walks, and north of it nothing is higher than a fern.
   land.mjs makes the ground of it, things.mjs and plants.mjs say what stands and grows there, lay.mjs writes what the game reads */
export const AT=[-1610,1327.5],HALF=[90,47.5],CELL=.25,CAMERA={yaw:225};
/* the ground is worked out ten metres farther than the place reaches: there the page that shows it by itself goes on a little beyond its edge (in the open country the country does) */export const NET=[[-100,-60],[100,60]];
// the country as the plan has it there, before anybody cut a stair into it: every ten metres (tools: design/world/reckon.js without `drowned_landing`)
export const COUNTRY={x0:-100,z0:-60,c:10,nx:21,h:[
18.4,15.8,14.1,12.9,11.4,9.9,8.6,7.3,6.3,5.3,4.4,3.7,3.0,2.4,1.9,1.1,0.0,-1.3,-2.6,-3.6,-4.5,
19.5,16.7,14.9,13.6,12.1,10.5,9.1,7.8,6.7,5.7,4.8,4.0,3.3,2.7,2.1,1.5,0.5,-0.8,-2.2,-3.3,-4.2,
20.8,17.9,15.9,14.3,12.8,11.1,9.6,8.3,7.1,6.0,5.1,4.3,3.5,2.9,2.3,1.8,0.9,-0.4,-1.8,-3.0,-3.9,
22.2,19.3,17.0,15.2,13.4,11.7,10.1,8.7,7.5,6.4,5.4,4.6,3.8,3.1,2.5,1.9,1.2,0.0,-1.3,-2.6,-3.6,
23.4,20.6,18.2,16.0,14.1,12.3,10.7,9.2,7.9,6.8,5.8,4.9,4.1,3.3,2.7,2.1,1.5,0.5,-0.8,-2.2,-3.3,
24.4,21.6,19.1,16.8,14.7,12.8,11.1,9.6,8.3,7.1,6.1,5.1,4.3,3.5,2.9,2.3,1.7,0.8,-0.5,-2.0,-3.3,
24.8,22.0,19.4,17.0,14.9,13.0,11.3,9.8,8.5,7.3,6.2,5.2,4.4,3.6,3.0,2.4,1.8,0.9,-0.5,-2.0,-3.3,
24.5,21.7,19.1,16.8,14.7,12.9,11.2,9.7,8.3,7.1,6.1,5.1,4.3,3.6,2.9,2.3,1.8,0.8,-0.5,-2.0,-3.3,
23.8,21.0,18.5,16.3,14.2,12.4,10.8,9.3,8.0,6.8,5.8,4.9,4.1,3.4,2.8,2.2,1.6,0.7,-0.6,-2.1,-3.3,
22.7,20.1,17.6,15.5,13.5,11.8,10.2,8.8,7.5,6.4,5.4,4.6,3.8,3.1,2.5,2.0,1.3,0.3,-1.1,-2.4,-3.4,
21.7,19.1,16.8,14.7,12.8,11.2,9.6,8.3,7.1,6.0,5.1,4.3,3.5,2.8,2.2,1.7,0.9,-0.3,-1.6,-2.8,-3.7,
20.8,18.3,16.1,14.1,12.3,10.7,9.2,7.9,6.8,5.7,4.8,4.0,3.2,2.6,2.0,1.3,0.3,-1.0,-2.3,-3.3,-4.1,
19.9,17.6,15.6,13.7,12.0,10.4,9.0,7.8,6.6,5.5,4.6,3.8,3.0,2.4,1.8,1.0,-0.2,-1.6,-2.8,-3.7,-4.5]};
/* THE TIDE (js/steps-tide.js has the same two numbers): at rest it is out, 0; at 1 it stands so many metres higher */export const HIGH=.50;
/* THE GREAT STAIR, nine metres wide, steps of 17.5 by 42 cm. One flight is fifteen of them (props/fit.mjs: FLIGHT): 2.625 m up, 6.3 m on. From its foot on the landing three flights due west, a carved slab on the landing between two; then a floor, half way up, where the Watch has its ropes; then it turns and three more go up under the trees.
   foot: the middle of the lowest riser, to: which way it climbs, flats: how long the level pieces between its flights are */
export const FLIGHT={steps:15,rise:.175,run:.42,width:9,up:2.625,long:6.3};
export const LEGS=[{id:'lower',foot:[-26,-6],y:.42,to:[-1,0],flats:[3.9,3.9]},{id:'upper',foot:[-60.2,-7.2],y:8.295,to:[-.8,-.6],flats:[2.0,2.0]}];
export const TERRACE={y:8.295,ring:[[-52.6,-10.9],[-57.3,-10.9],[-62.9,-3.6],[-62.3,-1.1],[-52.6,-1.1]]};
/* its head under the trees, where the way from the north comes in */export const HEAD={at:[-80.6,-22.9],r:3.1,y:16.17},PATH=[[-80.4,-47.5,16.1],[-80.0,-37.5,16.2],[-80.7,-29,16.2],[-80.6,-22.9,16.17]],PATHHALF=1.85;
/* THE FLOOR at its foot and the cove: x, z, how high the rock stands straight up behind that corner (hidden behind the walls and rocks of things.mjs), how steep the bank goes on from there, and from where to where it goes up, metres behind the edge (.35 to 1.15 if nothing is said; under the stair's own wall at once). In the north a bank of earth under ferns, no steeper than one sees over */
export const FLOOR=[[-26.2,-11.4,0,.66],[-22,-15.0,0,.62],[-12,-18.0,0,.60],[2,-19.6,0,.58],[18,-20.6,0,.54],[32,-22.5,0,.50],[42,-27.5,0,.46],[52,-35.5,0,.44],[62,-44,0,.42],[74,-52,0,.4],[120,-60,0,.4],[120,60,0,.4],[74,54,0,.4],[63,46,0,.45],[55,38,0,.5],[47,31.6,0,.55],[38,27.9,1.2,.62],[27,25.4,2.2,.70],[15,23.6,2.8,.74],[5,21.2,3.0,.74],[-2.5,17.2,3.1,.74],[-8.2,12.6,3.1,.72],[-16.6,10.8,3.1,.72],[-18.9,10.0,3.1,.72],[-26.3,9.8,3.1,.72],[-27.0,10.8,3.1,.72],[-30.4,10.8,3.2,.72],[-31.3,9.9,3.2,.72],[-32.7,9.6,3.3,.75],[-33.0,12.5,3.3,.75],[-35.6,12.5,3.3,.75],[-35.9,9.5,3.3,.75],[-38.5,9.9,3.2,.80],[-40.5,5.0,3.4,.95],[-39.2,.4,3.6,1.1,[0,.30]],[-37.5,-.75,3.9,1.1,[0,.30]],[-32.0,-.75,3.7,1.1,[0,.30]],[-26.4,-.75,.5,1.1]];
// how high the sand lies, from the stair out to sea
export const SAND=[[-40,.44],[-26,.50],[-16,.50],[-8,.46],[-1,.40],[6,.31],[13,.20],[20,.07],[27,-.06],[33,-.17],[37.5,-.27],[41,-.80],[46,-1.9],[52,-3.0],[60,-3.9],[70,-4.3],[80,-3.9],[92,-2.8]];
/* over so many metres before the place's northern and southern rim the floor of the sea goes over into the country's */export const EVEN=22;
/* THE WATER THAT STAYS when the tide is out: x, z, half how wide, how deep its bed. A trench along the foot of the wall, from the niche to the Last Step; over a sill and out along the landing, through the hollow where the Hermit sleeps, to the sea. What the Last Step blows out runs down it */
export const LANE=[[[-34.6,5.7,2.5,-.36],[-30,5.0,2.7,-.34],[-26,3.8,3.4,-.34],[-21.4,3.5,5.0,-.34],[-16.6,4.4,2.0,-.20]],[[-16.6,4.4,1.6,-.14],[-12,5.0,1.55,-.13],[-6,5.2,1.6,-.15],[0,5.2,1.65,-.17],[6,4.5,2.1,-.20],[10.6,3.5,3.3,-.26],[15.6,3.5,3.3,-.26],[20.5,4.6,2.0,-.22],[26,5.3,2.1,-.24],[32,4.6,2.6,-.28],[38,3.6,3.4,-.36]]];
/* THE LAST STEP: the round black mouth beside the lowest dry step. half: of its hole at the crest, ring: of the whole rim of glass; its rim leans, lowest in the east. lip: how high the glass lies a fifth of the way out from the crest, all the way round from the east over the south (tools: the sculpt from above): up to there the sand lies against it */
export const LAST={at:[-21.6,3.3],half:[3.3,2.1],ring:[5.1,3.8],y:-.40,turn:4,tip:1.7,lip:[.04,.03,.05,-.075,-.12,-.17,-.23,-.225,-.18,-.175,-.15,-.085,.04,.08,.09,.08]};
/* THE STANDING WAVE beside it: the one claw of that glass which did close (assets/steps/standing_wave.glb; carved by tools/vista/green/steps_wave.py). It leans over a level floor of its own, between him and the eye: whoever goes in there is not seen, and there the way down begins (js/wild/under.js: the last step).
   at: the middle of the door's line on that floor, y: how high it is, turn: of the sculpt, its right hand is the way in. So far the floor is level: back metres before the line, on behind it, half to each side. shut: so many metres before the line he is stopped; farther only an open door lets him.
   solid: what of the sculpt stands in his way, from the floor to over his head: the wave itself, and what shuts its south-west end. In the door's own measure, metres in beyond its line, metres beside its middle, minus toward the eye; drawn round the sculpt by hand, for its faces stand so upright that the net of stamp.mjs lets him through */
export const WAVE={at:[-21.8,-2.0],y:.52,turn:-135,back:2.4,on:2.2,half:1.05,shut:1.2,solid:[
 [[-3.2,-2.45],[-3.05,-1.78],[-2.45,-1.42],[-1,-1.24],[1,-1.12],[2.3,-1.2],[3.0,-1.5],[3.4,-1.8],[3.35,-2.75],[2.9,-3.15],[2.4,-3.45],[1.9,-3.5],[.5,-3.3],[-.3,-3.5],[-1.2,-3.3],[-2.2,-3.65],[-2.75,-3.45],[-3.15,-2.95]],
 [[2.8,-1.92],[2.66,-1.5],[2.68,-1],[2.9,-.2],[2.83,.5],[2.58,1.05],[1.9,1.42],[1.92,1.62],[2.55,1.86],[2.9,1.84],[3.28,1.47],[3.52,1.05],[3.76,.2],[3.76,-.2],[3.6,-1],[3.52,-1.55],[3.1,-1.94]]]};
/* THE WATCH'S ROPES: whoever comes down the stair is not to fall into the hole. Stakes, x, z, how high: a rope goes from one to the next of a line (js/steps-things.js: ropes). The first line shuts the corner between the stair, the wave's end and the water; the second runs along the far side of the wave's floor and then round the hole to the landing's edge. Between them, at the wave's north-east end, they are OPEN:
   DOWN: the stake that stood there has been pulled out and lies in the sand, from where to where, and the rope that hung on it trails to it from the second stake of the second line */
export const ROPES=[[[-27.0,2.15,1.35],[-25.55,.25,1.15],[-25.33,-.45,1.10]],[[-20.81,-.44,1.05],[-18.99,-2.52,1.12],[-18.35,-.2,1.05],[-16.95,1.15,1.10]]],DOWN={stake:[[-20.55,-6.35],[-19.72,-5.55]],from:[1,1],rope:[[-19.06,-2.72],[-19.22,-3.1],[-19.1,-3.62],[-19.5,-4.12],[-19.42,-4.72],[-19.86,-5.1],[-19.9,-5.55],[-19.82,-5.72]]};
/* THE SLABS of the landing: which (props/slabs.py), x, z, turn (degrees; 180: whoever looks from the land reads it upright), how high its top lies (in its middle), size. Laid by hand, in courses that have shifted and sunk. From the stair's foot to the hollow's edge they stay dry at any tide, the others go under, ankle to knee.
   Two of them the sea has pushed up over the next one inland, and there they lie aslant; what comes last for those is how much higher they go for each metre to the east, and to the south. Their upper ends stand .67 m over the full tide: that is where he gets to when the Hermit's wave comes, for that one runs out under whoever stands .45 over the water. The one that carries it lies so high that he can step down to it behind (place-steps.js: step) */
export const SLABS=`
# the axis of the stair: the first lies across it like a threshold, shoved aside by the standing wave, whose foot stands on its edge
wave -23.2 -7.7 266 .68 1.06 | knot -16.1 -6.0 183 .67 1.10 | walkers -9.0 -6.3 268 .645 1.09 | knot -2.1 -5.8 272 .76 1.07 | walkers 2.6 -6.2 176 .79 1 -.125,.012 | wave 12.3 -5.9 184 .40 | walkers 20.1 -6.5 177 .27 | knot 27.6 -5.7 266 .13 | broken 34.6 -7.2 186 -.005 .96
# north of it, along the bank
piece -18.6 -12.2 12 .60 .95 | wave -11.9 -12.7 177 .625 1.08 | walkers -4.1 -12.7 186 .585 1.06 | piece 2.1 -13.6 205 .50 | knot 8.6 -13.0 174 .40 | broken 16.4 -13.7 95 .26 | wave 23.3 -13.0 263 .16 | piece 28.9 -13.9 160 .05 | walkers 34.2 -14.4 190 .005 .92
# south of it, down to the water that stays
wave -12.7 .3 183 .60 1.05 | piece -6.0 .4 186 .545 | wave .6 .1 178 .50 | piece 22.4 -.3 70 .20 1.05 | broken 28.6 .85 94 .06 .97 | wave 35.0 -.2 272 -.03
# across that water, under the wall
piece -11.6 9.0 20 .55 .8 | knot -4.5 10.3 187 .76 | wave .9 10.7 4 .79 1 -.104,-.010 | piece 7.4 14.4 190 .40 1.05 | knot 14.6 11.6 268 .29 | wave 22.0 10.5 275 .17 | walkers 28.8 10.2 184 .045 | piece 35.0 11.2 150 -.05
broken 13.6 18.2 178 .30 .86 | wave 20.6 17.9 186 .15 .92 | piece 27.3 17.0 30 .03 | knot 34.0 18.3 172 -.06 .9`;
/* where the sand has run up over an edge: x, z, how wide, how high over what lies there */export const DRIFTS=[/* over both ends of the lowest steps */[-26.5,-9.9,1.5,.30],[-26.3,-2.0,1.15,.22],[-19.6,-9.4,1.9,.20],[-13.3,-8.9,1.5,.18],[-6.1,-9.3,1.7,.17],[-5.7,-2.8,1.4,.16],[1.5,-9.3,1.8,.24],[1.3,-3.1,1.5,.22],[8.2,-9.2,1.6,.19],[-8.2,-15.4,1.6,.18],[-8.0,7.8,1.3,.16],[-.7,13.0,1.8,.22],[-.6,8.4,1.5,.21],[5.3,8.0,1.2,.16],[10.9,14.7,1.6,.16],[17.3,-9.6,1.7,.17],[24.0,-3.3,1.4,.13],[-9.0,2.2,1.2,.15],[-16.6,-2.6,1.4,.16],[18.6,8.3,1.3,.14],[11.9,-16.6,1.6,.17]];
/* WHERE THE STAIR GOES ON under the sea, toward the island: one flight of it, half again as wide, each step a metre and a third deep */export const SUNK={at:[57.9,1.5],to:[-1,0],y:-4.45,size:[1.62,1.66,3.12]};
/* how far he can wade, to the sea and to the west end of the trench. And there not too near to the flank of the stair, for it stands between him and the eye: so many metres from it where it begins, and more the higher the stair is beside him */export const REACH={x:38.2,west:-37.9,flank:[[-26.4,-.9],[-29,.1],[-33,1.0],[-38,2.3]]};
/* THE HERMIT sleeps in the hollow: a stone face five metres long, looking at the sky. clear: nobody and nothing stands within so many metres of it. face: where its broken neck looks, out of which he comes: toward whoever comes down the stair, so that in the picture the face lies upright. His own rules (js/hermit-rules.js) count from a spot `neck` metres before the middle of the stone */
export const HERMIT={at:[13,3.5],face:[-.82,-.57],neck:1.65,radius:15,clear:12,head:{long:5,wide:4.2,high:4.5}};
/* and the chest in its niche, dry only when the Last Step draws the sea in */export const NICHE={at:[-34.3,9.7],turn:180,size:.52};
export const START={at:[-80.5,-25.4],face:[.35,1]};
/* the plan has four of the Glass wings at [-1656, 1215]: sixty-five metres north of this place's edge */
export const PACK={id:'glass_wings',plan:[-1656,1215],radius:6,size:4};
