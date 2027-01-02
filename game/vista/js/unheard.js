// WHAT NOBODY HAS LISTENED TO YET STAYS OUT OF THE GAME. Every name in HELD is a set of new sounds, held back: what was heard before plays in its place, as it did, at its old moments (its files lie beside the new ones, in heard/).
// To let a set in: take its name out of HELD. To hear all of them in the page: &unheard=1. To throw one out for good: leave its name here, and delete its files.
export const HELD=new Set([
 'steps-sand',      // his steps, each ground by itself: snd/steps/<ground>/ in the place of step_drift .. (sound.js: STRIDES)
 'town-lift',       // town-snd.js, the town by parts: the chains of the lift, every 41 s
 'town-water',      //   the two gutters round the lift and the five thin falls
 'town-work',       //   vats, pot and embers, pitch, the creel that drips, the bucket
 'town-wind',       //   cloth, ropes, the scale, chaff, nets, shutters, the door left ajar
 'town-gulls',      //   gulls below the Shore Arm, and their wings
 'town-squeak',     //   the iron of signs: two fragments, very quiet. She may leave them out for good
 'fordcrabs',       // fordcrab-own-snd.js is their borrowed voice until this goes
 'ape-arms',        // ape-own-snd.js: their arms through the air (ape-arm, ape-arms); without it a club's, as before
 'hermit',          // hermit-own-snd.js: the Hermit is his borrowed self (hermit-snd.js) until this goes
]);
if(/[?&]unheard=1\b/.test(globalThis.location?.search||''))HELD.clear();
export const held=n=>HELD.has(n);
// a file's way from snd/ on, or the way to the one that was there before
const WAS={};
export function heard(way){for(const n in WAS)if(HELD.has(n)&&WAS[n].test(way))return way.replace(/([^/]+)$/,'heard/$1');return way}
// the same for a sounds.json: the groups of a set that is held get the files they had ([]: there was no such group)
const GROUPS={};
export function list(L,set){if(!HELD.has(set)||!GROUPS[set])return L;const G=GROUPS[set],done=new Set();return L.flatMap(l=>{const was=G[l.group];if(!was)return[l];if(done.has(l.group))return[];done.add(l.group);return was.map(f=>({...l,...(typeof f==='string'?{file:f}:f)}))})}
