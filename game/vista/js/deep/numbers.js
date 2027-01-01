/* THE OWNER'S NUMBERS of the grey trial, all of them, here and nowhere else. They are those of the build sheet (design/world/deep/stretches.json); what it does not say is marked (mine).
   To try another for one visit, in the address: deep-grey.html?warn=5&every=30&sink=20&lead=4 (any name below) */
export const N={
 // 1. THE WAVE
 every:50,      // seconds from one wave to the next. It sets out at the foot of the pipe and runs up it, TOWARD whoever goes in
 first:10,      // (mine) seconds after he has come until the wind stops for the first time where he stood: walking on, he meets the first wave halfway down the Swallow
 warn:6,        // seconds from the wind's stopping, where he stands, until the water is there
 speed:6,       // metres a second the front runs. He runs 4.6
 stands:7,      // seconds the bed stays full
 runs_off:5,    // seconds until it is dry again
 bed:.9,        // metres deep it stands; the front itself is higher (crest)
 crest:1.35,    // (mine)
 hit:14,        // damage, once in a wave, he has 100
 carries:6,     // metres it takes him along, back up the pipe
 wade:.55,      // (mine) what is left of his pace in it
 spent:.36,     // (mine) how much of its depth is left of it in the Swallow: a hand over the floor there, and it strikes for nothing
 rib:1.8,       // metres the ribs stand over the bed
 glow:15,       // metres its light runs ahead of it on the walls
 shine:40,      // seconds after it until the foam in the edges and the veins of the ribs is down to a third; that it keeps until the next one
 streak:12,     // metres the pale vein in the floor runs from the middle of each rib along the way, to both sides: broad where it is dry
 belt:6,        // metres he sees by the lamp at his belt, which is always on
 torch:13,      // metres he sees by the torch, if he has it in a hand (key 5)
 // 2. THE SINKING FLOOR
 sink:30,       // seconds for all the way
 drop:10,       // metres of it that go fast, until the brake bites
 drop_in:16,    // seconds for those
 deep:14.6,     // metres it sinks
 men:5,         // Rope men who swing over while it goes for the first time
 dim:.5,        // how bright the floor stays where the shadow of the weight lies, of what it is in full light
 // 3. THE TURN AND THE WAY BACK
 turn:20,       // metres of the way over which the view goes round by a quarter
 lead:3,        // metres the picture runs ahead of him when he walks toward the eye
 lead_after:2}; // seconds he has to walk that way first
if(typeof location!=='undefined')for(const [k,v] of new URLSearchParams(location.search))if(Object.hasOwn(N,k)&&v!==''&&isFinite(+v))N[k]=Math.max(0,+v);
