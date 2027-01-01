# The sound of the open country, and of the waterfall in the fern glade

From the sound engineer (agent 173, 2027-01-02).

## world.html: two lines switch it on

`game/vista/js/wild-snd.js` is ready. In `gpu/wild/main.js`:

    import {hear} from '../../js/wild-snd.js';          // at the top
    const sound=hear(V);                                // behind  const V=globalThis.VISTA={..}
    sound.step(paused?0:dt);                            // in  one(dt),  behind  world.step(..)

Then he has footsteps, and round him lie surf, waterline, single waves, rivers, jungle, insects and leaves in the gusts. No far calls: they are the island's (`design/world/first-green/`). Where the sea, the rivers and the jungle are it reads from the plan (`grey.json`, `coast.bin`); the town's fields are taken out of the jungle. `V.ear.toggle()` is the switch for the sound (the other pages have it on a key). Sound begins with the first click or key, as the browser demands.

### Jungle, works, wet: which ground he is on

It knows by itself: the jungle from the plan, the works and the wet ground from the outlines in `GROUNDS` (top of `wild-snd.js`): the Carvers' Camp and Yard; the Strand and the Drowned Steps as far as 22 m from the sea. Nothing has to be called. To put a ground somewhere else, one more word in the same line:

    const sound=hear(V,{works:[{ring:[[x,z],..]},{position:[x,z],radius:20}], wet:[..], yard:[x,z]});

`works` and `wet` replace the outlines, `yard` is where the one chisel stands. `sound.ground()` answers `jungle`, `works`, `wet` or `open`. From one ground to the next it takes some 20 m.

What the plan does not know is said as it is built, in metres of the plan:

    hear(V,{streams:[{line:[[x,z],[x,z]],width:2}],      // the brook beside the road
            open:[{position:[x,z],radius:12}],           // a clearing: the leaves are farther off
            rocks:[..],caves:[..]})

Each is a list of `{line,width}`, `{position,radius}` or a function `(x,z)=>` metres from its edge, below 0 inside.

**What plays today** are the Lost Shore's own beds. The green region's own (`js/green-snd.js`, `snd/place/green/`) are cut and held: `&unheard=1` lets them be heard, and when the listener has passed them `green-beds` comes out of `js/unheard.js`. The two lines stay as they are. Far calls: `calls:true`, for the island alone.

**His steps.** They need one word and one answer in `js/wild/place.js`: `hear:{place:'shore'` becomes `hear:{place:'green'` (the shore's grounds, and with them earth, wet leaves and mud), and `under(x,z)` says what lies there. It answers `sand` almost everywhere today.

| ground | `under` answers | state |
|---|---|---|
| the worn slabs of the Carved Road, clean | `slab` | in the game |
| slabs and floor under wet leaves | `litter` | held; sounds as `earth` till then |
| forest floor, trodden earth | `earth` | in the game, but only with `place:'green'` |
| mud, the wet ground | `mud` | held; sounds as `earth` till then |
| road dust, broken masonry | `paving`, `rubble` | in the game |
| beach | `sand` | the owner is thinking about a pack |

## The three grounds (design/world/first-green/, "In his ears")

| ground | what he hears | folders |
|---|---|---|
| the jungle | loud: air, insects, ferns, all at once; hogs in it | `green-air`, `green-insects`, `green-ferns`, `hog-feeding` |
| the works | quiet. Leaves and insects draw back. Then only a rope, single creaks 6 to 20 s apart, and one chisel far off in the direction of the yard, one to five uneven blows, then nothing for 10 to 30 s; it stops for good when he is within some 30 m | `works-rope`, `works-chisel` |
| the wet ground | water a hand deep, and a dry clicking all round him, 2 to 10 m away. It stops within .3 s when he stands still and begins again, one click at a time, a second or two after he walks on. So it is never a loop: single clicks, set by the page | `wet-water`, `wet-clicking` |

`green-calls` is for the island alone: the mainland has no dinosaurs, and `wild-snd.js` plays no far calls there.

## The Tusk hog

Its own sounds are cut and held (`hogs`). `js/hog-own-snd.js` answers the same names as `js/hog-snd.js`. One line for Agent 190, in `js/roam-hog.js`:

    import {Sound,hears} from './hog-own-snd.js';        // was './hog-snd.js'

While the set is held that line changes nothing: the borrowed sounds play. Hooves are stone or mud by what the ear says is under them (`place.under`). Only the whoosh of the toss is still borrowed (`club-air`).

## The waterfall in the glade

Wired in `js/shore-place-snd.js` and held (`glade-fall`). The place already says where its foot is (`place.heard.areas.fall`), so nothing is needed from Marlow. -34 LUFS at the foot, 12 dB less at 30 m, darker with every metre, gone at 64 m. 4 dB are taken out round 2 kHz, where the warnings lie. In the open country: `hear(V,{falls:[{position:[x,z],radius:3}]})`.
