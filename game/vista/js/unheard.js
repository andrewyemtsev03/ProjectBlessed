// WHAT NOBODY HAS LISTENED TO YET STAYS OUT OF THE GAME. Every name in HELD is a set of new sounds, held back: what was heard before plays in its place, as it did, at its old moments (its files lie beside the new ones, in heard/).
// To let a set in: take its name out of HELD. To hear all of them in the page: &unheard=1. To throw one out for good: leave its name here, and delete its files.
export const HELD=new Set([
 'steps-sand',      // his steps, each ground by itself: snd/steps/<ground>/ in the place of step_drift .. (sound.js: STRIDES)
 'steps-deepsnow-run',   // or one gait of a ground
 'steps-deepsnow-sprint',
 'steps-tile-walk', // the tombs' own tiles; till then they have the steps on stone
 'steps-tile-run',
 'steps-earth',     // the wheat field
 'steps-rubble',    // the courts
 'steps-bone',      // the tombs: bone, and the old jars' glass
 'steps-glass',
 'steps-shards',    // the glassworks: the heaps of glass, and the sand
 'steps-kilnsand',
 'mjolnir-hide',    // the plain blow on hide; till then he has the one on flesh (blade-snd.js: into)
 'mjolnir-iron',    // the bare iron made anew (mjolnir/mjolnir-hit)
 'hand-breaks',     // fight/relic/handbreaks: silent till then, as it was
 'hand-lets',       // fight/relic/handlets: the same
 'door-warnings',   // fight/door/dr_warn_pull
 'serpent-ticks',   // fight/serpent/tick_fire
 'cave-drops',      // place/shore/cave_drop
 'runner-feet',     // fight/shore/runner-step: these three are made by tools/vista/sound/body/body.py
 'runner-throat',   // fight/shore/runner-click
 'body-burn',       // fight/more/burn
]);
if(/[?&]unheard=1\b/.test(globalThis.location?.search||''))HELD.clear();
export const held=n=>HELD.has(n);
// a file's way from snd/ on, or the way to the one that was there before
const WAS={'mjolnir-iron':/^mjolnir\/mjolnir-hit\d/,'runner-feet':/^fight\/shore\/runner-step\d/,'runner-throat':/^fight\/shore\/runner-click\d/,'body-burn':/^fight\/more\/burn\d/};
export function heard(way){for(const n in WAS)if(HELD.has(n)&&WAS[n].test(way))return way.replace(/([^/]+)$/,'heard/$1');return way}
// the same for a sounds.json: the groups of a set that is held get the files they had ([]: there was no such group)
const two=n=>[0,1].map(i=>`heard/dr_warn_${n}${i}.mp3`),GROUPS={
 'door-warnings':{warn_pull:two('pull')},
 'serpent-ticks':{tick_fire:[]},
 'cave-drops':{cave_drip:Array.from({length:10},(_,i)=>({file:`heard/cave_drip_${String(i+1).padStart(2,'0')}.mp3`,lufs:-20}))}};
export function list(L,set){if(!HELD.has(set))return L;const G=GROUPS[set],done=new Set();return L.flatMap(l=>{const was=G[l.group];if(!was)return[l];if(done.has(l.group))return[];done.add(l.group);return was.map(f=>({...l,...(typeof f==='string'?{file:f}:f)}))})}
