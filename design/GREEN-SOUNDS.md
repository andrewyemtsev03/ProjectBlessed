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

**The Barn hog** has the same sounds, 1.18 times as fast: higher, and shorter by as much. `roam-hog.js` hands that number over already (`high`), and `hog-own-snd.js` takes it; the blade that meets it keeps its own pitch. Clip `barn-hogs-from-the-tusk-hogs`. If the listener wants another animal for it: folder `barn-hog`. Since 2027-01-02 it holds fifteen: short grunts and snorts (01-08, 15), short squeals (10 first, then 11, 09, 12) and lighter hooves for meadow earth (13 first, 14). 01-03, 09, 10, 11 and 14 come from the Tusk hogs' own folders.

## The Haulers

In the game since a774090, every sound borrowed (`js/hauler-snd.js`). Recordings to choose from lie in nine folders (2027-01-02, nobody has heard them; [SOUND-SOURCES.md](SOUND-SOURCES.md)). No voice, no word, nothing that holds a note. The page tells every moment already, so nothing is asked of `roam-hauler.js`: what is cut goes into a file of its own beside `hauler-snd.js`, held, with the same names.

| told as | borrowed now | folder | how it will be cut |
|---|---|---|---|
| `breath` | `club-breath` | `hauler-breath` | single breaths out, 8 or more; the two men never the same one, a few hundredths apart. Much quieter than the stamp and the rope |
| `stamp` | `club-thud` | `hauler-stamp`, weight from `hauler-steps` | ONE blow for both, always from the same few takes: with `tight` it is the warning he learns |
| `tight` | `rope_creak` | `hauler-rope-tight` | the jerk on the frame, the fibres working behind it until they run |
| `creaks` | `rope_creak` | `hauler-rope-tight` 03, 05, 07 | single creaks, never in time |
| `drag`, `coil` | `club-scrape` | `hauler-cord-on-stone` | short strokes, quiet |
| `steps` | `court/step_slab` | `hauler-steps` | bare soles, on stone and on earth, by what the ear says is under them |
| `cut` | `cloth_snap`, `rope_creak` | `hauler-rope-cut` | the crack on the frame of the blow, torn threads and slack ends behind it |
| `body`, `lands`, `wall` | `runner-body` | `hauler-fall`, `hauler-leaves` | knees, then chest; the two men never the same fall |
| `swipes`, `wounds` (the shoulder) | `club-air`, `club-thud` | `hauler-leaves`, `hauler-shoulder` | the skirt as he starts, the dull blow as he meets him |
| `struck`, `draws` | `club-breath` | `hauler-breath` 07 | the air driven out of him, without voice |

## The Rope men

In the game since a72a8b0, every sound borrowed (`js/ropeman-snd.js`). Recordings to choose from lie in seven folders (2027-01-02, nobody has heard them; [SOUND-SOURCES.md](SOUND-SOURCES.md)). `roam-ropeman.js` tells every moment already; what is cut goes into a file of its own beside `ropeman-snd.js`, held, with the same names.

| told as | borrowed now | folder | how it will be cut |
|---|---|---|---|
| `round` {rate} | `club-air` | `rope-sling` | one pass for each turn, never a loop: six slow, six quick, chosen by `rate`. It is his warning, so it stands clear of the jungle |
| `looses` | `club-air`, `club-breath` | `rope-sling` 04, 05 | one longer pass that goes away |
| `stone` {hit} | `club-thud`; `step_slab`, `club-scrape` | `rope-stone-hit` | in him: dull, with a hard front; beside him: one blow, then the stone's own small jumps |
| `drag`, `hauls` | `club-scrape` | `rope-hook-drag` | 1 s, slow and uneven; then the jerk back, .4 s |
| `throws`, `hooked` | `club-air`, `cloth_snap`, `club-thud`, `rope_creak` | `rope-cord-tight` | the cord runs, one jerk on its frame, thin creaks while he pulls |
| `shoves` | `club-thud` | `rope-shove` 01, 02 | two hands as one blow |
| `draws`, `struck` | `club-breath` | `rope-shove` 03-05 | one breath out, no voice; other takes than the Haulers' |
| `steps` | `court/step_slab` | `rope-steps` | lighter than the Haulers', another recording |
| `body`, `lands`, `wall` | `runner-body` | `rope-man-falls` | the body, the cord behind it, and two or three stones that knock once |

## The Quarry King

He is being made (card in `design/world/first-green/creatures.md`); there is no sound file of his in the project yet. Recordings to choose from lie in eleven folders (2027-01-02, nobody has heard them; [SOUND-SOURCES.md](SOUND-SOURCES.md)). The air round the block never holds a pitch; he beats his chest once, never in time; he roars once in the whole fight.

| moment of the card | folder | how it will be cut |
|---|---|---|
| he lives: breath like a bellows | `king-breath` | in and out as two sounds, six of each, 1 s and longer; the code sets their pace, slow at rest, quicker in phase 3. It is quiet: the warnings stand over it |
| a cough | `king-cough` | single, .3 s, three or four; only the burst of air |
| the block behind him | `king-block-drag` | pulls of 1 to 2 s with the jerk in front, as long as he walks; silent when he stands |
| Block round: the rope goes tight, the block lifts, one circle | `king-rope-air` 05, 06, then 01, 02 | the creak on the frame the rope goes tight: that is the warning. Then one pass as long as the circle (.45 s), placed where the block is |
| Block down: once over his head, into the floor, stuck 1.9 s | `king-rope-air`, `king-block-strikes`, `king-slab` 05 | the pass (.42 s), the blow on its frame, a few pieces after it, then nothing |
| Fists: his chest once, then both on the stone | `king-fists-and-chest`, weight from `king-block-strikes` 03 | one blow on the chest in the warning; two fists as one blow |
| Torn slab | `king-slab` 02-04, then 01 | it breaks loose in the warning, it lands on its frame |
| his steps, his run | `king-steps` | single set-downs, eight or more, in the order the figure sets them |
| the rope frays, the rope breaks | `king-rope-breaks` | torn strands at each blow into the block; the crack once, weight under it, the end that flies back |
| the one roar | `king-roar` 01 | once, slowed until it has his size, never mixed with another animal unless the listener asks for it |
| his fall | `king-fall` | knees, body, the breath out, a few stones |

What nobody has found: a cough of a large animal close by; the hum of a heavy rope that is not a tone; a slab really lifted out of a pavement; a thick rope really parting under load (what there is, is thin); steps of an ape on its knuckles.

## The waterfall in the glade

Wired in `js/shore-place-snd.js` and held (`glade-fall`). The place already says where its foot is (`place.heard.areas.fall`), so nothing is needed from Marlow. -34 LUFS at the foot, 12 dB less at 30 m, darker with every metre, gone at 64 m. 4 dB are taken out round 2 kHz, where the warnings lie. In the open country: `hear(V,{falls:[{position:[x,z],radius:3}]})`.
