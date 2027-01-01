// WHAT NOBODY HAS LISTENED TO YET STAYS OUT OF THE GAME. Every name in HELD is a set of new sounds, held back: what was heard before plays in its place, as it did, at its old moments (its files lie beside the new ones, in heard/).
// To let a set in: take its name out of HELD. To hear all of them in the page: &unheard=1. To throw one out for good: leave its name here, and delete its files.
export const HELD=new Set([
 'steps-boards',    // his steps, each ground by itself: snd/steps/<ground>/ in the place of step_plank .. (sound.js: STRIDES)
 'steps-sand',
 'steps-paving',
 'steps-slab',
 'steps-deepsnow',
 'steps-wetstone',
 'steps-brick',
 'steps-earth',     // the wheat field
 'steps-rubble',    // the courts
 'steps-bone',      // the tombs: bone, and the old jars' glass
 'steps-glass',
 'steps-shards',    // the glassworks: the heaps of glass, and the sand
 'steps-kilnsand',
 'tile-own',        // the tombs' own tiles; till then they have the steps on stone
 'mjolnir-blows',   // the plain blow by what it meets (mjolnir/mjolnir-flesh .. bone), and the bare iron made anew (mjolnir-hit)
 'hanged-hand',     // fight/relic/hand*
 'door-warnings',   // fight/door/dr_warn_pull
 'serpent-ticks',   // fight/serpent/tick_fire
 'cave-drops',      // place/shore/cave_drop
 'hero-wound',      // fight/wound, fight/more/wound: these six are made by tools/vista/sound/body/body.py
 'runner-feet',     // fight/shore/runner-step
 'runner-throat',   // fight/shore/runner-click
 'body-burn',       // fight/more/burn
 'ui-look',         // fight/more/ui_look
 'hand-slosh',      // fight/hand/handslosh
]);
if(/[?&]unheard=1\b/.test(globalThis.location?.search||''))HELD.clear();
export const held=n=>HELD.has(n);
// a file's way from snd/ on, or the way to the one that was there before
const WAS={'mjolnir-blows':/^mjolnir\/mjolnir-hit\d/,'hero-wound':/^fight\/(more\/)?wound\d/,'runner-feet':/^fight\/shore\/runner-step\d/,'runner-throat':/^fight\/shore\/runner-click\d/,'body-burn':/^fight\/more\/burn\d/,'ui-look':/^fight\/more\/ui_look\d/,'hand-slosh':/^fight\/hand\/handslosh\d/};
export function heard(way){for(const n in WAS)if(HELD.has(n)&&WAS[n].test(way))return way.replace(/([^/]+)$/,'heard/$1');return way}
// the same for a sounds.json: the groups of a set that is held get the files they had ([]: there was no such group)
const two=n=>[0,1].map(i=>`heard/dr_warn_${n}${i}.mp3`),GROUPS={
 'door-warnings':{warn_pull:two('pull')},
 'serpent-ticks':{tick_fire:[]},
 'cave-drops':{cave_drip:Array.from({length:10},(_,i)=>({file:`heard/cave_drip_${String(i+1).padStart(2,'0')}.mp3`,lufs:-20}))}};
export function list(L,set){if(!HELD.has(set))return L;const G=GROUPS[set],done=new Set();return L.flatMap(l=>{const was=G[l.group];if(!was)return[l];if(done.has(l.group))return[];done.add(l.group);return was.map(f=>({...l,...(typeof f==='string'?{file:f}:f)}))})}
