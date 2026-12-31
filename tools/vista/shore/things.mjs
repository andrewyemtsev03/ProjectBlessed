/* WHERE EVERY SCULPT OF THE SHORE STANDS, by hand. lay.mjs reads it, presses the sculpts into the ground (stamp.mjs) and writes assets/shore/things.json for js/place-shore.js. The temple stands for itself (props/fit.mjs), the boulders go with the plants (plants.mjs, R).
   A line is one thing: kind, x, z, turn (degrees; which way its front looks: 0 to the sea, 90 east along the shore, 180 to the jungle, -90 west), size (1: as props/fit.mjs made it), foot (how deep its lowest point lies in the ground there; @1.4: at that height over the sea), lean (degrees, its front goes down), tip (degrees, its left side goes down), #name
   What its front is: ribs, skull, fish the head | wrack, giant the roots | cliff the face with the fallen blocks | shelf the side down which its steps go | arch the face with the fallen blocks | nest where the beast climbs in */
export const HOW={/* stands in the way unless it says walk; close: gaps up to twice that wide do not count; knee: what is lower he steps over */
 ribs:{close:.35,knee:.35},skull:{knee:.35},fish:{knee:.35},wrack:{knee:.40},giant:{knee:.45},cliff:{},shelf:{walk:true},spur:{},arch:{},oldtree:{close:.25,knee:.40},nest:{close:.4,knee:.30},egg:{none:true}};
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
`;
const num=v=>{if(!Number.isFinite(+v))throw Error('not a number: '+v);return+v};
export const read=(list=LIST)=>{const o=[];for(const l of list.split('\n'))for(const part of l.split('|')){const q=part.trim();if(!q||q[0]==='#')continue;const w=q.split(/\s+/),id=w.at(-1)[0]==='#'?w.pop().slice(1):undefined,[kind,x,z,turn='0',size='1',foot='0',lean='0',tip='0']=w;if(!HOW[kind])throw Error('no such thing: '+q);const s=size.split(',').map(num);o.push({kind,x:num(x),z:num(z),turn:num(turn),size:s.length>1?s:[s[0],s[0],s[0]],...foot[0]==='@'?{y:num(foot.slice(1))}:{foot:num(foot)},lean:num(lean),tip:num(tip),...id?{id}:{}})}return o};
// every thing with its height: ground(x,z) is the land before anything stood on it
export const placed=ground=>read().map(t=>({...t,y:t.y??ground(t.x,t.z)-t.foot}));
