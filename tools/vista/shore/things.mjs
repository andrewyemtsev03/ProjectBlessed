/* WHERE EVERY SCULPT OF THE SHORE STANDS, by hand. lay.mjs reads it, presses the sculpts into the ground (stamp.mjs) and writes assets/shore/things.json for js/place-shore.js. The temple stands for itself (props/fit.mjs), the boulders go with the plants (plants.mjs, R).
   A line is one thing: kind, x, z, turn (degrees; which way its front looks: 0 to the sea, 90 east along the shore, 180 to the jungle, -90 west), size (1: as props/fit.mjs made it), foot (how deep its lowest point lies in the ground there; @1.4: at that height over the sea), lean (degrees, its front goes down), tip (degrees, its left side goes down), #name
   What its front is: ribs, skull, fish the head | wrack, giant the roots | cliff the face with the fallen blocks | shelf the side down which its steps go | arch the face with the fallen blocks | mound, torn the low side, where the beast climbs in | mother the gap between her head and her tail | thief its head; it lies on its left side | hatchling the broken side, out of which it looks | shell/cup the lower part of an empty egg, standing, shell/half the upper, on its side, its opening, shell/bits four pieces of one | gateway, hollow the face | rockfall the side to which its foot runs out | kill the head | scored the side with the marks of the claws | bones/femur, bones/blade, bones/rib, bones/jaw, bones/neck, bones/spine: one loose bone each | grotto the side on which the stream falls | table, pools the side with the steps, and with mussels and weed | rook the fallen blocks and the lowest nest | slab its broken edge, the high corner on its right | mouth the face | lintel the face with the print | flight the side from which one climbs it, the carved cheek at the right hand of whoever does | marker the face with the print | stairhead the side down which it goes | lampstone, hallman, hallbeast the face */
export const HOW={/* stands in the way unless it says walk; hollow: it is walked on and has basins, in which no ground may show; close: gaps up to twice that wide do not count; knee: what is lower he steps over; floor: it is hollow, and in there one walks on what lies lower than `under` (x, z: from and to, in its own metres) */
 ribs:{close:.35,knee:.35},skull:{knee:.35},fish:{knee:.35},wrack:{knee:.40},giant:{knee:.45},cliff:{},shelf:{walk:true},/* the steps alone are walked on, not the cheek beside them nor the rough rock */flight:{floor:{under:9,x:[-1.80,1.80],z:[-6.1,.12]}},stairhead:{floor:{under:9,x:[-1.94,1.94],z:[-4.4,2.7]}},lampstone:{},hallman:{},hallbeast:{},mouth:{},lintel:{close:.35,knee:.35},marker:{close:.25,knee:.35},spur:{},arch:{},table:{walk:true},pools:{walk:true,hollow:true},rook:{},slab:{knee:.35},oldtree:{close:.25,knee:.40},mound:{close:.4,knee:.24},torn:{close:.4,knee:.24},mother:{close:.4,knee:.30},thief:{close:.25,knee:.26},hatchling:{none:true},egg:{none:true},shell:{none:true},gateway:{},hollow:{},rockfall:{knee:.30},kill:{close:.35,knee:.40},scored:{close:.25,knee:.40},bones:{knee:.42},grotto:{floor:{under:1.25,x:[-3.7,3.5],z:[-3.5,4.8]}}};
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
# THE MOTHERS' GROUND (plan.mjs: NESTS). Rings of scraped sand and rotting fern, each on its mound. The low side of each, where the beast steps in, looks to whoever comes up from the beach. The great one first
mound 57.4 -21.6 -111 1 .07 #nest_great
mound 45.9 -25.9 -128 .64 .04 #nest_high
mound 67.85 -19.7 -150 .60 .04 #nest_east
torn 63.9 -26.5 -96 .98 .04 #nest_hatched
torn 40.65 -18.6 -62 1 .04 #nest_robbed
# THE GREAT NEST. Its eggs stand on their ends, a quarter of them in the warm fern, leaning out from the middle. The first has opened: the young one sleeps with its chin on the edge of the shell
hatchling 56.70 -20.58 -28 1.1 .06 -20 4 #first_born
egg 57.95 -20.72 32 1.76,1.44,1.76 .07 13 0 | egg 58.52 -21.55 92 1.70,1.50,1.70 .05 17 0 | egg 58.18 -22.48 148 1.80,1.46,1.80 .08 12 0 | egg 57.22 -22.80 196 1.72,1.52,1.72 .06 16 0 | egg 56.34 -22.22 246 1.78,1.42,1.78 .09 14 0 | egg 57.28 -21.66 300 1.84,1.54,1.84 .04 6 0
# the high one and the one under the old tree: smaller, and from a younger mother
egg 45.55 -25.35 335 1.44,1.18,1.44 .10 15 0 | egg 46.30 -25.42 38 1.40,1.22,1.40 .08 12 0 | egg 46.52 -26.16 104 1.46,1.17,1.46 .11 18 0 | egg 45.92 -26.50 176 1.41,1.20,1.41 .09 13 0 | egg 45.32 -26.02 262 1.44,1.16,1.44 .10 17 0
egg 67.57 -19.12 340 1.42,1.17,1.42 .10 16 0 | egg 68.23 -19.38 62 1.45,1.20,1.45 .08 12 0 | egg 68.07 -20.12 150 1.40,1.18,1.40 .11 17 0 | egg 67.39 -19.90 250 1.44,1.21,1.44 .09 11 0
# out of this one they have crept: empty shells, a few of them carried over its rim
shell/cup 63.56 -26.12 200 1.42 .10 10 6 | shell/cup 64.34 -26.34 90 1.36 .12 12 0 | shell/cup 64.04 -27.02 20 1.44 .11 8 -8 | shell/half 63.42 -26.80 -60 1.40 -.02 0 8 | shell/half 62.62 -25.02 -30 1.38 .05 0 12 | shell/bits 63.95 -26.55 40 1.3 -.05 0 0 | shell/bits 62.1 -23.9 160 1.3 .01 0 0
# and this one has been robbed: one side raked out, one egg broken, two left. What was taken lies with the thief in the dent her club has made (plan.mjs: BLOWS, LOOT)
egg 40.32 -19.04 224 1.44,1.18,1.44 .08 16 0 | egg 41.04 -19.20 150 1.41,1.20,1.41 .09 12 0 | shell/half 41.00 -18.18 120 1.36 -.01 0 8 | shell/bits 41.50 -16.60 -70 1.3 .01 0 0
thief 44.2 -4.7 27 1 .04 0 0 #egg_thief
# THE OLD MOTHER. She has died lying round her last clutch; her head and the club of her tail still close the ring but for one gap. In it stands the chest
mother 55.4 -31.4 -20 1 .06 #old_mother
shell/half 54.15 -32.05 35 1.34 .07 0 10 | shell/cup 56.30 -31.95 -75 1.30 .16 20 8 | shell/bits 56.15 -30.75 110 1.2 .0 0 0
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
arch 96.5 .75 -19 1.25,1.22,.64 @.28 #cave_mouth
gateway 101.2 -10.0 -36 1 @.64 #gateway
rockfall 102.85 -11.95 -36 1 @.10 #rockfall
# THE HEAD OF THE GREAT STAIR (plan.mjs: DESCENT): seven steps down to the landing between the pillars, the stone that shuts the passage, a hand's breadth ajar, and the two who stand before the pillars, each turned a little toward the lamp: the carvers' own guardian, and the beast they found here
stairhead 99.67 -7.90 144 1 @0 #hall_stair
lampstone 100.85 -9.74 -31 1 @.06 #lampstone
hallman 97.0 -9.55 -29 1 .07 #hall_man
hallbeast 102.27 -5.74 -45 1 .07 #hall_beast
# the wall the waves have hollowed when the sea still came in here, and the east wall
hollow 93.4 -9.9 25 1 @.58 #hollow
cliff 103.0 -2.0 -122 .86,1.25,.9 @.2
# what came down with the roof, along the west wall
slab 92.4 -3.6 64 1.15 .45
# an old tree on the rock west of it, tall and slender: from noon on it keeps the sun from the landing, the stone and the man with the shell, and the lamp counts by day as well. The beast, the east wall and the sand before them stay in the sun, and the print over the lintel half of it. Three boughs of it reach out over the hall (plants.mjs), higher than the eye that looks in there
oldtree 87.9 -7.0 205 1.05,1.5,1.05 @5.80 #shade_tree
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
