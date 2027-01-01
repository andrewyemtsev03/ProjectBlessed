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
| forest floor, trodden earth | `paving`, the nearest | `earth` (live, all three gaits) |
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

In the game since 2 January (`?enemy=hogs`), every sound borrowed from the shore's animals. `js/hog-snd.js` says at each line what it wants. The body tells all of these already. Its `steps` carry only `run`, not the ground; the ear can ask the place (`place.under(x,z)`), as it does for his boots, once the place answers with more than sand.

| told as | borrowed now | folder | how it will be cut |
|---|---|---|---|
| `calls`: one has found him | `club-grunt` | `hog-snort`, `hog-squeal` | ONE hard snort on `calls`, always from the same few takes, so that he learns it; the squeal stands on the clip's own moment, .26 s into `notice` |
| `alert`, `gives_up`, `snorts`, `grunts` | `club-grunt` | `hog-feeding` | short single grunts, 8 or more, no take twice running |
| `snuffs`, `digs` | `club-breath`, `club-scrape` | `hog-feeding` 02, 04, 05 | sniffing and smacking, under everything |
| `draws` (charge .75 s, toss .60 s), `paws` | `club-grunt`, `club-scrape` | `hog-hooves-mud` 01; a short snort for the toss | each rake of the forefoot on its own `paws`: those are the charge's warning, the snort before it stays below them |
| `steps` walking and running | `runner-step` | `hog-hooves-stone`, `hog-hooves-mud` | one contact a foot, by the ground; the nearest hog whole, the others far less, as the listener passed it for the runners |
| `skids` | `club-furrow` | `hog-hooves-stone` 04, `hog-hooves-mud` 01 | several hooves that brake at once |
| `swipes`, `struck` | `runner-yelp` | `hog-squeal` | rough, cut off after .2 to .4 s |
| `crash` with `hog` or `stone` | `club-thud`, `runner-body`, `club-horn` | `hog-collide` | the knock on the frame, the weight .02 s behind it; on stone only the knock is harder. Then the breath of `hog-feeding` 01 while it lies dazed |
| `dies` | `club-die` | `hog-squeal` 01, 03, 04 | one long squeal that breaks off |

## The waterfall in the glade

Folder `glade-fall`. 6.8 m high, 2.2 m wide, falls free, its foot at x -59.9, y 1.6, z -40.4. The place already says how far the nearest fall is (`place.heard.areas.fall`, metres from its foot), so nothing is needed from Marlow. To be wired in `js/shore-place-snd.js` when a source is chosen: one bed `fall`, about -34 LUFS at the foot (the surf is -38), half as loud at 6 m, gone at 45 m, duller with the distance; behind the falling water the low half stays and the top goes. `js/tell-mix.js` turns down the fight under a warning, not the beds of a place, so the fall has to leave room by itself: it is cut lower between 1 and 4 kHz and measured against the warnings of the runners, the stalker and the flyer before it goes in. The river's fall at x 31.9, z -41.9 is as silent and would get the same recording, a little lower.
