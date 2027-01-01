/* WHERE EVERY SCULPT OF THE SHORE STANDS, by hand. lay.mjs reads it, presses the sculpts into the ground (stamp.mjs) and writes assets/shore/things.json for js/place-shore.js. The temple stands for itself (props/fit.mjs), the boulders go with the plants (plants.mjs, R).
   A line is one thing: kind, x, z, turn (degrees; which way its front looks: 0 to the sea, 90 east along the shore, 180 to the jungle, -90 west), size (1: as props/fit.mjs made it), foot (how deep its lowest point lies in the ground there; @1.4: at that height over the sea), lean (degrees, its front goes down), tip (degrees, its left side goes down), #name
   What its front is: ribs, skull, fish the head | wrack, giant the roots | cliff the face with the fallen blocks | shelf the side down which its steps go | arch the face with the fallen blocks | nest where the beast climbs in | kill the head | scored the side with the marks of the claws | bones/femur, bones/blade, bones/rib, bones/jaw, bones/neck, bones/spine: one loose bone each | table, pools the side with the steps, and with mussels and weed | rook the fallen blocks and the lowest nest | slab its broken edge, the high corner on its right */
export const HOW={/* stands in the way unless it says walk; hollow: it is walked on and has basins, in which no ground may show; close: gaps up to twice that wide do not count; knee: what is lower he steps over */
 ribs:{close:.35,knee:.35},skull:{knee:.35},fish:{knee:.35},wrack:{knee:.40},giant:{knee:.45},cliff:{},shelf:{walk:true},spur:{},arch:{},table:{walk:true},pools:{walk:true,hollow:true},rook:{},slab:{knee:.35},oldtree:{close:.25,knee:.40},nest:{close:.4,knee:.30},egg:{none:true},kill:{close:.35,knee:.40},scored:{close:.25,knee:.40},bones:{knee:.42}};
/* where on a sculpt a flyer can sit, in the sculpt's own metres (plan.mjs: PERCH) */export const SEAT={spur:[[.13,2.83,.18]],rook:[[1.15,3.42,2.2]],slab:[[1.36,1.66,.08]]};
const LIST=`
# THE ARRIVAL COVE. The cape in the west closes the way: a cliff from the jungle into the sea, shelves before its foot, the outer one awash
cliff -100.6 -4.4 30 1 @.10
cliff -108.2 1.6 14 .95 @-1.3
shelf -97.4 2.0 55 1 .30
shelf -102.8 5.2 14 1 @-1.02
# what the sea has brought: a whole tree, bleached, on the line of the last tide
wrack -81.6 5.6 66 1 .30 0 4
# and a fish as long as a boat, on which four small ones feed
fish -70.6 8.3 -60.6 1 .16 3 0 #dead_fish
# the old trees one sees the trunk of; their roof grows in plants.mjs
oldtree -91.4 -12.6 200 .95 .35 | oldtree -82.4 -16.7 20 1.05 .35 | oldtree -73.4 -17.4 140 .92 .35
# THE LONG BEACH. The great horned one lies on its back, half sunk, its skull a little apart
ribs -45.8 0 72.5 1 .62 -1.5 7 #great_ribs
skull -38.5 2.7 16 1 .26 7 -6 #great_ribs
oldtree -45.7 -17.2 75 1 .35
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
cliff 90.4 .5 -8 .62,.95,.8 @.2
oldtree 70.3 -18.0 60 .95 .35
spur 72.6 -11.4 -70 1 @1.13 0 0 #spur_west
spur 79.4 -14.4 24 1.08 .85 0 0 #spur_north
slab 83.3 -1.9 -20 1 @2.40 0 0 #spur_south
# a second one has come down from the corner of the cliff
slab 88.7 2.4 118 .85 .40
# two old trees on the rock east of it, for the outline
oldtree 99.6 -16.6 150 .92 .35 | oldtree 108.6 -6.4 40 .9 .35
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
