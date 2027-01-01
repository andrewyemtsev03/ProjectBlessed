# The sound of the open country, and of the waterfall in the fern glade

From the sound engineer (agent 173, 2027-01-02).

## world.html: two lines switch it on

`game/vista/js/wild-snd.js` is ready. In `gpu/wild/main.js`:

    import {hear} from '../../js/wild-snd.js';          // at the top
    const sound=hear(V);                                // behind  const V=globalThis.VISTA={..}
    sound.step(paused?0:dt);                            // in  one(dt),  behind  world.step(..)

Then he has footsteps, and round him lie surf, waterline, single waves, rivers, jungle, insects, leaves in the gusts and now and then a far call. Where the sea, the rivers and the jungle are it reads from the plan (`grey.json`, `coast.bin`); the town's fields are taken out of the jungle. `V.ear.toggle()` is the switch for the sound (the other pages have it on a key). Sound begins with the first click or key, as the browser demands.

What the plan does not know is said as it is built, in metres of the plan:

    hear(V,{streams:[{line:[[x,z],[x,z]],width:2}],      // the brook beside the road
            open:[{position:[x,z],radius:12}],           // a clearing: the leaves are farther off
            rocks:[..],caves:[..]})

Each is a list of `{line,width}`, `{position,radius}` or a function `(x,z)=>` metres from its edge, below 0 inside.

**What plays today** are the Lost Shore's own beds, which are in the game. They were never recorded in a jungle. The green region's own come from the folders `green-*` once the listener has chosen; they go into `wild-snd.js`, and the two lines stay as they are.

**His steps.** `place.under(x,z)` answers what is under a boot. Today it says `sand` for everything but water and rock. Of the sets that exist I would use:

| ground | answer today | later |
|---|---|---|
| the worn slabs of the Carved Road | `slab` (real recordings, passed, walk, run and sprint) | the same with a leaf on top: folder `green-litter-steps` |
| the road between slabs, trodden and dusty | `paving` (passed) | stays |
| broken masonry, scree | `rubble` (passed) | stays |
| forest floor, trodden earth | `paving`, the nearest | `earth` (walk and run passed, the sprint is being judged); it needs a line in `sound.js`, which I do when it is live |
| mud | `paving` | a new set: folder `green-mud-steps` |
| beach | `sand` | the owner is thinking about a pack |

So one line in `js/wild/place.js` is worth it at once: where the road lies, `slab`.

## To choose

`green-air`, `green-insects`, `green-ferns`, `green-calls`, `green-stream`, `green-sea-above`, `green-sea-beach`, `green-litter-steps`, `green-mud-steps`: see [SOUND-SOURCES.md](SOUND-SOURCES.md). Planned over one another along the road: the air always; insects near the trees, silent when something large calls; ferns with the wind; the sea from above grows from some 190 m on and gives way to the beach at the water.

## The waterfall in the glade

Folder `glade-fall`. 6.8 m high, 2.2 m wide, falls free, its foot at x -59.9, y 1.6, z -40.4. The place already says how far the nearest fall is (`place.heard.areas.fall`, metres from its foot), so nothing is needed from Marlow. To be wired in `js/shore-place-snd.js` when a source is chosen: one bed `fall`, about -34 LUFS at the foot (the surf is -38), half as loud at 6 m, gone at 45 m, duller with the distance; behind the falling water the low half stays and the top goes. `js/tell-mix.js` turns down the fight under a warning, not the beds of a place, so the fall has to leave room by itself: it is cut lower between 1 and 4 kHz and measured against the warnings of the runners, the stalker and the flyer before it goes in. The river's fall at x 31.9, z -41.9 is as silent and would get the same recording, a little lower.
