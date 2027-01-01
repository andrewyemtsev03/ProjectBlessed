# The sound of the open country, and of the waterfall in the fern glade

From the sound engineer (agent 173, 2027-01-02).

## world.html: two lines switch it on

`game/vista/js/wild-snd.js` is ready. In `gpu/wild/main.js`:

    import {hear} from '../../js/wild-snd.js';          // at the top
    const sound=hear(V);                                // behind  const V=globalThis.VISTA={..}
    sound.step(paused?0:dt);                            // in  one(dt),  behind  world.step(..)

Then he has footsteps, and round him lie surf, waterline, single waves, rivers, jungle, insects and leaves in the gusts. No far calls: they are the island's (`design/world/first-green/`). Where the sea, the rivers and the jungle are it reads from the plan (`grey.json`, `coast.bin`); the town's fields are taken out of the jungle. `V.ear.toggle()` is the switch for the sound (the other pages have it on a key). Sound begins with the first click or key, as the browser demands.

What the plan does not know is said as it is built, in metres of the plan:

    hear(V,{streams:[{line:[[x,z],[x,z]],width:2}],      // the brook beside the road
            open:[{position:[x,z],radius:12}],           // a clearing: the leaves are farther off. Also each place of the carvers' works, as wide as it is swept: there it goes quiet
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

## The three grounds (design/world/first-green/, "In his ears")

| ground | what he hears | folders |
|---|---|---|
| the jungle | loud: air, insects, ferns, all at once; hogs in it | `green-air`, `green-insects`, `green-ferns`, `hog-feeding` |
| the works | quiet. Give each place of them to `open` (above): leaves and insects draw back. Then only a rope, single creaks 6 to 20 s apart, and one chisel far off in the direction of the yard, one to five uneven blows, then nothing for 10 to 30 s; it stops for good when he is within some 30 m | `works-rope`, `works-chisel` |
| the wet ground | water a hand deep, and a dry clicking all round him, 2 to 10 m away. It stops within .3 s when he stands still and begins again, one click at a time, a second or two after he walks on. So it is never a loop: single clicks, set by the page | `wet-water`, `wet-clicking` |

`green-calls` is for the island alone: the mainland has no dinosaurs, and `wild-snd.js` plays no far calls there.

## The Tusk hog

| moment (`creatures.md`) | folder | how it will be cut |
|---|---|---|
| feeds, circles | `hog-feeding` | single grunts, 8 or more, one throat at a time in the pack, as with the runners |
| one looks up, all stand | `hog-snort`, then `hog-squeal` | one snort from the one that saw him, one squeal; the others stay silent |
| charge: two scrapes of the forefoot in .75 s | `hog-hooves-mud` 01 | each scrape on the frame of its stroke; that is the warning, nothing louder over it |
| toss, .60 s | `hog-snort` | short, higher than the one that wakes them |
| trot, charge | `hog-hooves-stone`, `hog-hooves-mud` | one contact for each foot the body sets down; the nearest animal is heard whole, the others far less, as with the runners |
| two collide, or one hits a trunk or a stone | `hog-collide` | the knock on the frame of the meeting, the weight .02 s behind it, then a breath while it lies dazed |
| dies | `hog-squeal` | cut short within .4 s |

What the body has to tell me, whoever makes it: `steps` with the place, `run` and the ground under the foot; `scrapes` at each of the two strokes; `snorts`; `meets` with the place and what it met (`hog`, `wood`, `stone`); `struck`, `dies`.

## The waterfall in the glade

Folder `glade-fall`. 6.8 m high, 2.2 m wide, falls free, its foot at x -59.9, y 1.6, z -40.4. The place already says how far the nearest fall is (`place.heard.areas.fall`, metres from its foot), so nothing is needed from Marlow. To be wired in `js/shore-place-snd.js` when a source is chosen: one bed `fall`, about -34 LUFS at the foot (the surf is -38), half as loud at 6 m, gone at 45 m, duller with the distance; behind the falling water the low half stays and the top goes. `js/tell-mix.js` turns down the fight under a warning, not the beds of a place, so the fall has to leave room by itself: it is cut lower between 1 and 4 kHz and measured against the warnings of the runners, the stalker and the flyer before it goes in. The river's fall at x 31.9, z -41.9 is as silent and would get the same recording, a little lower.
