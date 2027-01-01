// WHAT NOBODY HAS LISTENED TO YET STAYS OUT OF THE GAME. Every name in HELD is a set of new sounds, held back: what was heard before plays in its place, as it did, at its old moments (its files lie beside the new ones, in heard/).
// To let a set in: take its name out of HELD. To hear all of them in the page: &unheard=1. To throw one out for good: leave its name here, and delete its files.
export const HELD=new Set([
 'steps-sand',      // his steps, each ground by itself: snd/steps/<ground>/ in the place of step_drift .. (sound.js: STRIDES)
 'steps-tile-walk',     // or one gait of a ground. The tombs' own tiles; till then they have the steps on stone
 'steps-tile-run',
 'steps-shards-run',    // the glassworks' heaps: the walk is in the game; till these are passed he runs and sprints there on the old sounds
 'steps-shards-sprint',
 'runner-feet',     // fight/shore/runner-step: made by tools/vista/sound/body/body.py
]);
if(/[?&]unheard=1\b/.test(globalThis.location?.search||''))HELD.clear();
export const held=n=>HELD.has(n);
// a file's way from snd/ on, or the way to the one that was there before
const WAS={'runner-feet':/^fight\/shore\/runner-step\d/};
export function heard(way){for(const n in WAS)if(HELD.has(n)&&WAS[n].test(way))return way.replace(/([^/]+)$/,'heard/$1');return way}
// the same for a sounds.json: the groups of a set that is held get the files they had ([]: there was no such group)
const GROUPS={};
export function list(L,set){if(!HELD.has(set)||!GROUPS[set])return L;const G=GROUPS[set],done=new Set();return L.flatMap(l=>{const was=G[l.group];if(!was)return[l];if(done.has(l.group))return[];done.add(l.group);return was.map(f=>({...l,...(typeof f==='string'?{file:f}:f)}))})}
