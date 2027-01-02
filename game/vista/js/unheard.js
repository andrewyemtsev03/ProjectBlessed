// WHAT NOBODY HAS LISTENED TO YET STAYS OUT OF THE GAME. Every name in HELD is a set of new sounds, held back: what was heard before plays in its place, as it did, at its old moments (its files lie beside the new ones, in heard/).
// To let a set in: take its name out of HELD. To hear all of them in the page: &unheard=1. To throw one out for good: leave its name here, and delete its files.
export const HELD=new Set([
 'steps-sand',      // his steps, each ground by itself: snd/steps/<ground>/ in the place of step_drift .. (sound.js: STRIDES)
 'white-falls',     // falls-snd.js: the White Falls from far, at their lip and near
 'slow-water',      // road-snd.js: the Slow Water: water at the edge and under the boards
 'slow-steps',      //   his boots on old planks, and through a hand or two of water
 'slow-rows',       //   its rows: linen on the poles, nets and floats, keels, his boots on the plank way. Cut from sources she has not heard yet
 'house-small',     //   the Watcher's House: plumb line, masks on their pegs, the trunks of the seat. Likewise
 'west-road',       //   the City Road: the Ark, the boats, reeds, a creek that runs over, his steps in turf and creek
 'south-road',      //   the Caravan Road: cloth on lines, the kiln, the dyers' drips, the pits, his steps on dry mud and clay
 'long-gold',       //   the Harvest Road: the mill's sails, the corn, his steps on chalk and straw
 'north-road',      //   the Lantern Road: firs, the wood ring, lamps, his steps on gravel, bark and logs
 'crane-house',     // town-snd.js: the Crane House: wheel, rope and the falls below its shaft, his steps on its boards
 'palm-thieves',    // palmthief-own-snd.js: is palmthief-snd.js until this goes
 'shell-divers',    // shelldiver-own-snd.js: is shelldiver-snd.js until this goes
 'hermit',          // hermit-own-snd.js: the Hermit is his borrowed self (hermit-snd.js) until this goes
 'mason',           // mason-own-snd.js: likewise mason-snd.js
 'night-hunter',    // hunter-own-snd.js: hunter-snd.js
 'watchmen',        // watchman-own-snd.js: watchman-snd.js
 'glass-wings',     // glasswing-own-snd.js: glasswing-snd.js
 'mantis',          // mantis-own-snd.js: mantis-snd.js
]);
if(/[?&]unheard=1\b/.test(globalThis.location?.search||''))HELD.clear();
export const held=n=>HELD.has(n);
// a file's way from snd/ on, or the way to the one that was there before
const WAS={};
export function heard(way){for(const n in WAS)if(HELD.has(n)&&WAS[n].test(way))return way.replace(/([^/]+)$/,'heard/$1');return way}
// the same for a sounds.json: the groups of a set that is held get the files they had ([]: there was no such group)
const GROUPS={};
export function list(L,set){if(!HELD.has(set)||!GROUPS[set])return L;const G=GROUPS[set],done=new Set();return L.flatMap(l=>{const was=G[l.group];if(!was)return[l];if(done.has(l.group))return[];done.add(l.group);return was.map(f=>({...l,...(typeof f==='string'?{file:f}:f)}))})}
