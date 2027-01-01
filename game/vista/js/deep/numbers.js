/* THE OWNER'S NUMBERS of the grey trial, all of them, here and nowhere else. They are those of the build sheet (design/world/deep/stretches.json); what it does not say is marked (mine).
   To try another for one visit, in the address: deep-grey.html?warn=5&every=30&sink=20&lead=4 (any name below) */
export const N={
 // 1. THE WAVE
 every:50,      // seconds from one wave to the next
 first:14,      // (mine) seconds after he has come until the wind stops for the first time
 warn:6,        // seconds from the wind's stopping, where he stands, until the water is there
 speed:6,       // metres a second the front runs. He runs 4.6
 stands:7,      // seconds the bed stays full
 runs_off:5,    // seconds until it is dry again
 bed:.9,        // metres deep it stands; the front itself is higher (crest)
 crest:1.35,    // (mine)
 hit:14,        // damage, once in a wave, he has 100
 carries:6,     // metres it takes him along
 wade:.55,      // (mine) what is left of his pace in it
 rib:1.8,       // metres the ribs stand over the bed
 // 2. THE SINKING FLOOR
 sink:30,       // seconds for all the way
 deep:14.6,     // metres it sinks
 men:5,         // Rope men who swing over while it goes for the first time
 // the eye sinks with the landing, so that the guardian is in the picture at all (mine)
 low_pitch:30,low_fov:50,low_dist:20,
 // 3. THE TURN AND THE WAY BACK
 turn:20,       // metres of the way over which the view goes round by a quarter
 lead:3,        // metres the picture runs ahead of him when he walks toward the eye
 lead_after:2}; // seconds he has to walk that way first
if(typeof location!=='undefined')for(const [k,v] of new URLSearchParams(location.search))if(Object.hasOwn(N,k)&&v!==''&&isFinite(+v))N[k]=Math.max(0,+v);
