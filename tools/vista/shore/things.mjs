/* WHERE EVERY SCULPT OF THE SHORE STANDS, by hand. lay.mjs reads it, presses the sculpts into the ground (stamp.mjs) and writes assets/shore/things.json for js/place-shore.js. The temple stands for itself (props/fit.mjs), the boulders go with the plants (plants.mjs, R).
   A line is one thing: kind, x, z, turn (degrees; which way its front looks: 0 to the sea, 90 east along the shore, 180 to the jungle, -90 west), size (1: as props/fit.mjs made it), foot (how deep its lowest point lies in the ground there; @1.4: at that height over the sea), lean (degrees, its front goes down), tip (degrees, its left side goes down), #name
   What its front is: ribs, skull, fish the head | wrack, giant the roots | cliff the face with the fallen blocks | shelf the side down which its steps go | arch the face with the fallen blocks | nest where the beast climbs in | shell/cup the lower part of an empty egg, standing, shell/half the upper, on its side, its opening, shell/bits four pieces of one | gateway, hollow the face | rockfall the side to which its foot runs out | kill the head | scored the side with the marks of the claws | bones/femur, bones/blade, bones/rib, bones/jaw, bones/neck, bones/spine: one loose bone each | grotto the side on which the stream falls | table, pools the side with the steps, and with mussels and weed | rook the fallen blocks and the lowest nest | slab its broken edge, the high corner on its right | mouth the face | lintel the face with the print | flight the side from which one climbs it, the carved cheek at the right hand of whoever does | marker the face with the print */
export const HOW={/* stands in the way unless it says walk; hollow: it is walked on and has basins, in which no ground may show; close: gaps up to twice that wide do not count; knee: what is lower he steps over; floor: it is hollow, and in there one walks on what lies lower than `under` (x, z: from and to, in its own metres) */
 ribs:{close:.35,knee:.35},skull:{knee:.35},fish:{knee:.35},wrack:{knee:.40},giant:{knee:.45},cliff:{},shelf:{walk:true},/* the steps alone are walked on, not the cheek beside them nor the rough rock */flight:{floor:{under:9,x:[-1.80,1.80],z:[-6.1,.12]}},mouth:{},lintel:{close:.35,knee:.35},marker:{close:.25,knee:.35},spur:{},arch:{},table:{walk:true},pools:{walk:true,hollow:true},rook:{},slab:{knee:.35},oldtree:{close:.25,knee:.40},nest:{close:.4,knee:.30},egg:{none:true},shell:{none:true},gateway:{},hollow:{},rockfall:{knee:.30},kill:{close:.35,knee:.40},scored:{close:.25,knee:.40},bones:{knee:.42},grotto:{floor:{under:1.25,x:[-3.7,3.5],z:[-3.5,4.8]}}};
/* where on a sculpt a flyer can sit, in the sculpt's own metres (plan.mjs: PERCH) */export const SEAT={spur:[[.13,2.83,.18]],rook:[[1.15,3.42,2.2]],slab:[[1.36,1.66,.08]]};
const LIST=`
# THE ARRIVAL COVE. The cape in the west closes the way: cliffs from the jungle into the sea, a shelf beside the sand
cliff -96.6 -7.0 18 .8 @.10
cliff -112.6 -5.0 -58 1 @-.9
cliff -120.2 -9.4 172 1.05 @-.9
shelf -96.2 4.7 70 .8 @.08
# the sill between the pool and the sea: a rock with two small pools of its own, mussels on its outer side; a cracked ledge in the west
pools -102.91 8.35 16.5 .9 @-.34 #tide_sill
table -107.8 6.9 -10 .5 @-.27
# THE FLOODED STAIR in it (plan.mjs: TIDE). The mouth; behind it, as its passage, the gateway of the cave once again; the lintel, which has slipped out of its bed at the left and hangs across the way; the rubble behind it; the steps; the stone at their head, its face to whoever climbs them
mouth -105.2 -1.4 6.5 1 @-.62 #tide_mouth
gateway -105.62 -5.13 6.5 .95 @-.55 #tide_passage
lintel -104.82 -1.69 6.5 1 @.89 -8 41 #tide_lintel
rockfall -104.52 -3.39 6.5 .55 @-.50 #tide_fall
flight -102.10 .16 -83.5 1 @-.34 #tide_flight
marker -95.72 -2.98 -55 1 .12 #tide_stone
# what the sea has brought: a whole tree, bleached, on the line of the last tide
wrack -81.6 5.6 66 1 .30 0 4
# and a fish as long as a boat, on which four small ones feed
fish -70.6 8.3 -60.6 1 .16 3 0 #dead_fish
# the old trees one sees the trunk of; their roof grows in plants.mjs
oldtree -91.4 -12.6 200 .95 .35 | oldtree -82.4 -16.7 20 1.05 .35
# THE LONG BEACH. The great horned one lies on its back, half sunk, its skull a little apart
ribs -45.8 0 72.5 1 .62 -1.5 7 #great_ribs
skull -38.5 2.7 16 1 .26 7 -6 #great_ribs
oldtree -45.7 -17.2 75 1 .35
# THE FERN GLADE. The rock at its back, over which the stream comes down into the pool (plan.mjs: SPRING). One can walk in under it, behind the fall
grotto -57.9 -44.15 -30 1 @1.10 #glade_fall
# a tree that fell long ago, before the chest, and the old ones on the hill behind it all
giant -72.21 -36.36 -134 .62 .22 0 24 #glade_trunk
oldtree -74.64 -39.96 110 .95 .35 | oldtree -58.82 -55.76 20 1.05 .35 | oldtree -47.34 -48.44 -75 1 .35
# THE LAIR. Everything great stands at its rim, twelve metres and more from the bed. Behind it a fallen giant walls it off, its roots in the west
giant -31.4 -46.35 -80.8 1 .25 0 18 #fallen_tree
# the dead tree it scores with its claws: the marks look to the bed and to whoever comes in
scored -16.9 -40.3 -46 1 .30 #dead_giant
spur -42.15 -33.2 64 1.05 .85 -4 5 #west_rock
# its last meal, dragged in by the neck and left where the wood begins, the open flank to the sand
kill -21.6 -19.2 146 1 .18 0 3
# and what older ones have left: a few bones, two and two, half in the sand
bones/blade -39.0 -40.0 -35 1 .20 6 -9 | bones/rib -37.3 -41.9 112 1 .12 0 10
bones/femur -24.2 -44.4 62 1 .26 0 4 | bones/spine -22.0 -43.2 -20 1 .22 12 -14
bones/jaw -16.9 -35.3 -98 1 .18 5 0
bones/neck -36.4 -22.8 24 1 .16 0 -8
oldtree -35.6 -52.0 20 1.05 .35 | oldtree -24.6 -53.7 155 1 .35 | oldtree -14.0 -45.4 250 .95 .35
# THE RIVER. A tree the flood has left on the island, its roots upstream
wrack 31.5 -9.5 168 .92 .14 0 -6
# and where it comes from: a wall of rock at the end of its valley, over which it falls (plan.mjs: FALL). Old trees close the valley on both sides
cliff 33 -43.3 -24 1 @1.18 #fall
oldtree 22.5 -46.5 40 1.05 .3 | oldtree 40.4 -42.4 200 1 .35 | oldtree 41.75 -34.6 120 .95 .35
# THE NESTS. Six rings of sand, dead fronds and sticks, each on its mound (plan.mjs: NESTS). The first is that of the Club-tail. The low side of each, where the beast steps in, looks to whoever comes up from the beach
nest 57.4 -19.6 -30 1 .07 #nest_first
nest 41.05 -18.5 -8 0.66 .07 #nest_west
nest 46.3 -25.6 -44 0.7 .07 #nest_high
nest 54.4 -27.95 -18 0.73 .07 #nest_back
nest 63.15 -24.85 -52 0.68 .07 #nest_hatched
nest 68.25 -16.4 -64 0.64 .07 #nest_old
# the eggs stand on their ends, a third of them in the sand, leaning out from the middle
egg 57.50 -18.87 8 1.40,1.15,1.40 .02 26 0 | egg 58.12 -19.25 64 1.33,1.09,1.33 .05 20 0 | egg 58.01 -19.98 122 1.43,1.17,1.43 .00 30 0 | egg 57.39 -20.39 181 1.36,1.11,1.36 .04 22 0 | egg 56.74 -19.94 243 1.40,1.15,1.40 .03 27 0 | egg 56.73 -19.15 304 1.31,1.08,1.31 .06 18 0 | egg 57.46 -19.60 90 1.45,1.19,1.45 .00 7 0
egg 41.22 -18.03 20 1.01,0.83,1.01 .05 28 0 | egg 41.51 -18.56 98 1.05,0.86,1.05 .03 20 0 | egg 41.14 -19.01 170 0.98,0.81,0.98 .06 31 0 | egg 40.63 -18.74 240 1.03,0.84,1.03 .04 24 0 | egg 40.68 -18.17 312 1.01,0.83,1.01 .06 17 0
egg 46.21 -25.09 350 1.05,0.86,1.05 .04 22 0 | egg 46.76 -25.4 66 1.01,0.83,1.01 .06 30 0 | egg 46.64 -26.01 140 1.05,0.86,1.05 .05 18 0 | egg 46.03 -26.01 214 0.98,0.81,0.98 .05 27 0 | egg 45.8 -25.47 284 1.03,0.84,1.03 .03 24 0
egg 54.56 -27.37 15 1.03,0.84,1.03 .05 25 0 | egg 54.97 -27.82 77 0.98,0.81,0.98 .06 18 0 | egg 54.78 -28.42 141 1.05,0.86,1.05 .04 29 0 | egg 54.18 -28.47 203 1.01,0.83,1.01 .05 22 0 | egg 53.81 -28.03 262 1.03,0.84,1.03 .05 32 0 | egg 54.04 -27.49 322 1.01,0.83,1.01 .06 16 0
# out of this one they have crept: empty shells, a few of them carried over its rim
shell/cup 63.4 -24.42 140 0.92 .06 12 0 | shell/cup 63.38 -25.25 20 0.88 .05 16 6 | shell/cup 62.64 -24.92 250 0.94 .07 9 -8 | shell/half 63.1 -24.55 -50 0.92 -.05 0 8 | shell/half 62.85 -25.5 80 0.86 -.06 0 -10 | shell/bits 63.35 -24.82 40 1.0 -.10 0 0 | shell/half 61.85 -23.4 -20 0.94 .03 0 12 | shell/bits 60.9 -23.55 160 1.0 .01 0 0
# and this one is from another summer, the wind has half filled it
shell/cup 68.13 -16.72 70 0.9 .10 30 14 | shell/bits 68.39 -16.02 -60 0.96 -.07 0 0
# the old tree at the head of the bay, over the chest, and two that stand back in the wood
oldtree 57.2 -37.6 24 1.08 .35 | oldtree 50.4 -40.6 150 .96 .35 | oldtree 66.2 -37.4 -70 1 .35
# THE HEADLAND. Its flat top lies there cracked into slabs, and by its own steps one comes up from the sand, in the west and from the sea. Behind it the cliff goes on up, and at its corner stands the stack on which the flyers breed
table 77 -6.8 -30 1,.9,1 @1.30 #headland
# more slabs lie against it: one in the east, on its floor, toward the sea one that is lower by a step
shelf 84.4 -1.9 30 1,.9,1 @1.64
shelf 84.6 .2 -16 1 @.98
rook 86.4 -13.2 -30 1 @2.05 #rook
cliff 75.0 -19.0 -26 1 @1.35
cliff 84.2 -21.4 -6 1 @2.3
cliff 89.0 -4.6 -79 .95,1,.9 @1.5
# and round the corner, toward the sea
cliff 90.4 .5 -8 .62,.86,.8 @.2
oldtree 70.3 -18.0 60 .95 .35
spur 72.6 -11.4 -70 1 @1.13 0 0 #spur_west
spur 79.4 -14.4 24 1.08 .85 0 0 #spur_north
slab 83.3 -1.9 -20 1 @2.40 0 0 #spur_south
# a second one has come down from the corner of the cliff
slab 88.7 2.4 118 .85 .40
# THE SEA CAVE, built as a way onto the island. Its roof has come down long ago: what is left of it is an arch over its mouth and a hall open to the sky. At its back stands the gateway of the carvers, its passage leads on into the rock (plan.mjs: GATEWAY) and is closed by what has fallen in
arch 96.5 1.0 -19 1.25,1.12,1 @.28 #cave_mouth
gateway 101.2 -10.0 -36 1 @.64 #gateway
rockfall 101.85 -10.5 -36 1 @.80 #rockfall
# the wall the waves have hollowed when the sea still came in here, and the east wall
hollow 93.4 -9.9 25 1 @.58 #hollow
cliff 103.0 -2.0 -122 .86,1.25,.9 @.2
# what came down with the roof, along the west wall
slab 92.4 -3.6 64 1.15 .45
# two old trees on the rock east of it, for the outline
oldtree 99.6 -16.6 150 .92 .35 | oldtree 108.6 -6.4 40 .9 .35
# the rock round the bay, from the mouth of the cave out into the sea: four walls of it, the second and the last show their other side
cliff 102.4 7.3 -61 1.02,1.26,1 @-.10
cliff 106.6 16.9 101 1.05,1.24,1 @-.35
cliff 107.0 27.2 -76 1.08,1.30,1.1 @-1.0
cliff 111.0 36.4 108 1.1,1.32,1.1 @-1.2
# and at its foot the rocks the sea has worn, with its pools in them
pools 78.6 8.2 -30 1 @-.22 #tide_rock
shelf 71.0 8.8 -64 .78 @-.30
shelf 85.4 7.2 18 .82 @-.10 #tide_shelf
# where the waves of the bay end at the rock
shelf 87.2 13.0 64 .95 @-.42 #surf_shelf
shelf 74.8 14.6 -12 .9 @-.86
`;
const num=v=>{if(!Number.isFinite(+v))throw Error('not a number: '+v);return+v};
export const read=(list=LIST)=>{const o=[];for(const l of list.split('\n'))for(const part of l.split('|')){const q=part.trim();if(!q||q[0]==='#')continue;const w=q.split(/\s+/),id=w.at(-1)[0]==='#'?w.pop().slice(1):undefined,[kind,x,z,turn='0',size='1',foot='0',lean='0',tip='0']=w;if(!HOW[kind.split('/')[0]])throw Error('no such thing: '+q);const s=size.split(',').map(num);o.push({kind,x:num(x),z:num(z),turn:num(turn),size:s.length>1?s:[s[0],s[0],s[0]],...foot[0]==='@'?{y:num(foot.slice(1))}:{foot:num(foot)},lean:num(lean),tip:num(tip),...id?{id}:{}})}return o};
// every thing with its height: ground(x,z) is the land before anything stood on it
export const placed=ground=>read().map(t=>({...t,y:t.y??ground(t.x,t.z)-t.foot}));
