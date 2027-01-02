# The sound of the open country, and of the waterfall in the fern glade

From the sound engineer (agent 173, 2027-01-02).

## world.html: two lines switch it on

`game/vista/js/wild-snd.js` is switched on since 2027-01-02. In `gpu/wild/main.js`:

    import {hear} from '../../js/wild-snd.js';          // at the top
    const sound=hear(V);                                // behind the line that makes V.ear (hear takes that one and does not step it)
    sound.step(paused?0:dt);                            // in  one(dt),  behind  ear.step(..)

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

**What plays** are the green region's own beds (`js/green-snd.js`, `snd/place/green/`); the listener has passed them (2027-01-02). Far calls: `calls:true`, for the island alone.

**His steps.** `js/wild/place.js` says `hear:{place:'green'` since 2027-01-02 (the shore's grounds, and with them earth, wet leaves and mud). Still asked for: `under(x,z)` there says what lies under him. It answers `sand` almost everywhere today.

| ground | `under` answers | state |
|---|---|---|
| the worn slabs of the Carved Road, clean | `slab` | in the game |
| slabs and floor under wet leaves | `litter` | in the game since the second trial |
| forest floor, trodden earth | `earth` | in the game, but only with `place:'green'` |
| mud, the wet ground | `mud` | in the game, all three gaits (third trial) |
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

Its own sounds are released (2027-01-02), and **in the game**. `js/hog-own-snd.js` answers the same names as `js/hog-snd.js`. In `js/roam-hog.js`:

    import {Sound,hears} from './hog-own-snd.js';        // was './hog-snd.js'

Hooves are stone or mud by what the ear says is under them (`place.under`). Only the whoosh of the toss is still borrowed (`club-air`).

**The Barn hog's own** (held, `barn-hogs`): `barn-feed`, `barn-grunt`, `barn-pain`, at their own pitch; cut by `tools/vista/sound/green/barn.py`. **The Barn hog** has the same sounds, 1.18 times as fast: higher, and shorter by as much. `roam-hog.js` hands that number over already (`high`), and `hog-own-snd.js` takes it; the blade that meets it keeps its own pitch. Clip `barn-hogs-from-the-tusk-hogs`. If the listener wants another animal for it: folder `barn-hog`. Since 2027-01-02 it holds fifteen: short grunts and snorts (01-08, 15), short squeals (10 first, then 11, 09, 12) and lighter hooves for meadow earth (13 first, 14). 01-03, 09, 10, 11 and 14 come from the Tusk hogs' own folders.

## The first field outside the Shore Gate

Open grass, kept land going wild. Cut from her picks by `tools/vista/sound/green/ground.py` and HELD (`meadow`, `unheard.js`) until she has heard it. He comes out of the town's stone into width: this place is quieter than the jungle, and nothing in it is close but the grass. No tone, no bell, no choir of insects, nothing that calls in time.

| what | folder | how it will be cut |
|---|---|---|
| the grass | `meadow-grass` | a bed of about 30 s that loops, louder and brighter with the same wind that moves the blades; the gusts as single swells on top |
| the open air | `meadow-air` | a second bed, lower and darker, that stays when the grass is still |
| what stirs beside him | `meadow-touch` | single strokes, 5 to 20 s apart, where there is tall grass; the same takes when he goes through it, if the page says so |
| insects | `meadow-insects` | single grasshoppers, far apart and never twice from the same side; seldom a fly that passes, half a second, so short that its hum is no note |
| the falls behind him | `meadow-far` 01-04 | a dark breath from where they are, without a single drop; louder the nearer he is to the gate. Close by, the falls have sounds of their own |
| the town behind him | `meadow-far` 05-07 | under the falls, hardly there, gone after some 60 m: that there are people, no word |

**As it is built.** The field is the plan's `farm` land from 108 m off the town's middle on, and of that for now only the home fields on the Shore Gate's side, to the Nine Arches (`GROUNDS.meadow` in `js/wild-snd.js`; `null` there gives the fields all round the town); `hear(V,{meadow:[{ring:[..]}]})` says it otherwise. Beds, LUFS in the page: grass -49 (to -45 in a gust), air -48, which fades in between 90 and 300 m from the gorge, the falls -38 at the gorge, about -44 at the gate, gone at 520 m; they come from where the gorge opens (`GROUNDS.gorge`) and go round him as he turns. Single: a swell every 15 to 50 s, a stir every 5 to 20 s, one tick every 10 to 40 s. In tall grass (the clumps set by hand, `tallIn`) about every other step takes some stalks with it, never two within .9 s. No flies, no town, no bed of insects: her verdict.

## The Haulers

In the game since a774090, every sound borrowed (`js/hauler-snd.js`). Recordings to choose from lie in nine folders (the listener has picked from them; [SOUND-SOURCES.md](SOUND-SOURCES.md)). No voice, no word, nothing that holds a note. The page tells every moment already, so nothing is asked of `roam-hauler.js`: what is cut goes into a file of its own beside `hauler-snd.js`, held, with the same names.

**In the game (2027-01-02, passed by the listener):** `snd/fight/shore/hl-*`, by `tools/vista/sound/green/watch.py` from the listener's picks ([SOUND-REVIEW.md](SOUND-REVIEW.md)). `js/hauler-own-snd.js`, loaded by `roam-hauler.js`, plays them; were `haulers` put back into `HELD` (`js/unheard.js`), it would be the borrowed voice again.

- Both men tell the stamp; the second telling is dropped, so it is one. The rope's jerk begins .07 s after `tight` is told (told .04 s before the heels come down, while the rope is still rising), which is .03 s behind the stamp.
- Each man has his own breaths and his own falls (even and odd takes). The dry skirt under a fall is a set of its own (`hl-dry`), half as loud for the second of two who fall together; their bodies are never less than .09 s apart. On earth one fall in three is the heavy one, `hl-down6`.
- Stone or earth under their soles by what the ear says is there, as with the hogs.

| told as | borrowed now | folder | how it is cut |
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

In the game since a72a8b0, every sound borrowed (`js/ropeman-snd.js`). Recordings to choose from lie in seven folders (the listener has picked from them; [SOUND-SOURCES.md](SOUND-SOURCES.md)). `roam-ropeman.js` tells every moment already; what is cut goes into a file of its own beside `ropeman-snd.js`, held, with the same names.

**In the game (2027-01-02, fifth round, the third drag in the sixth):** `snd/fight/shore/rm-*`, by `tools/vista/sound/green/watch.py` from the listener's picks ([SOUND-REVIEW.md](SOUND-REVIEW.md)). `js/ropeman-own-snd.js`, loaded by `roam-ropeman.js`, answers the same words; were `ropemen` put back into `HELD`, it would be the borrowed voice again.

- One crossing for each turn told, `rm-slow` below two turns a second and `rm-quick` above.
- The cord jumps tight .25 s after `throws`, when the hook has flown (`NUMBERS.hook.flies`; if that changes, `FLIES` in the sound file goes with it). Has the hook caught him before, that jerk is the only one.
- Going away from him they go backward: a short scuff 10 dB under the foot, .09 s before the next foot is due by the last two. Never reversed.

| told as | borrowed now | folder | how it is cut |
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

**In the game (2027-01-02, sixth round):** `js/quarryking-own-snd.js`, `tools/vista/sound/green/king.py`; `quarryking` in `HELD` would take it out again. Only the rope that goes round is still borrowed; on top of them his own catch, the rope leaving the ground, and one rush as the block crosses the hero. Before the roar all strands fall silent for a quarter of a second. What follows is the plan from before.

He is in the project since 6094a0a (card in `design/world/first-green/creatures.md`), every sound borrowed. Which names he needs, and how many of each, stands beside each line in `js/quarryking-snd.js` (`king-breath` 8, `king-sleep` 2, `king-cough` 6, `king-roar` 1 and so on): what is cut gets those names. Two are loops, `king-rope-air` and `king-block-drag`: there above all no tone and no hum that holds a pitch. Recordings to choose from lie in eleven folders (2027-01-02, nobody has heard them; [SOUND-SOURCES.md](SOUND-SOURCES.md)). The air round the block never holds a pitch; he beats his chest once, never in time; he roars once in the whole fight.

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

## The Bough apes

**In the game (2027-01-02, fifth round):** `js/ape-own-snd.js`, `tools/vista/sound/green/apes.py`. Two hoots. Their arms and the throw are their own too since her seventh round. What follows is the plan from before.

They are in the project since e5119d2 (card in `design/world/first-green/creatures.md`), every sound borrowed; the wanted ones stand beside each line in `js/ape-snd.js`. Recordings to choose from lie in eight folders (2027-01-02, nobody has heard them; [SOUND-SOURCES.md](SOUND-SOURCES.md)). Never a laugh, never a tune: so one hoot for each warning, never the same height twice running, and never two apes' hoots so close that they make a row.

| moment (name in `ape-snd.js`) | folder | how it will be cut |
|---|---|---|
| THE WARNING, `draws` | `ape-hoot` 01-05 | six single hoots, .3 to .5 s; the rise is the one the animal made, it is not bent upward by machine. It breaks off as the arms reach the top; then the silence of the lock |
| `coughs`; `bark`, `struck` | `ape-cough` 01-04; 06, 07 | eight low coughs, .2 to .3 s, seldom; four hurt barks, shorter than the hoot and never rising, so that nobody takes one for a warning |
| `slaps`, `palms`, `steps` | `ape-palms` 01, 02; 03, 07 | twelve hard slaps, of earth and of stone; lighter ones for the knuckle run. Slaps stand under the hoot |
| `climbs` | `ape-climb` 01, 02 | single strokes set to the figure's hands and feet, a crumb of 05 now and then |
| `leaves` (the only sign before the drop) | `ape-leaves` 01, then 03 | the jolt in front, the fall of leaves as long as the sign (.9 s), thinner to the end |
| `swings`, `looses`, the drop | `ape-air` 04 for the push-off; **not the boards** (01, 02: reserved for the twin blades) | the drop needs no long rush: branch, departure, landing |
| `slams` | `ape-stone` 07 over `ape-palms` 01 | two fists a few hundredths apart, light: an ape of 1.6 m, not the King |
| `stone`, `falls` | `ape-stone` 01, 02; 04; 06 | into earth, on stone, into him: three sets, each on its frame |
| `lands`, `body`, `wall` | `ape-lands` 01-06; 09, 10 | hands first, then feet; the dead one falls once and lies still |

What nobody has found: a cough of an ape close by and alone; palms on real earth; a tree fern shaken; a hoot of a big ape that is not a song. The voices of 01-05 are baboons, all from one recording with the troop round them: six clean hoots will take care, perhaps only four are in it.

`js/ape-snd.js` has one set for earth and stone alike, and one for hurt bark and cough; the cuts will want a name for each.

## The Foreman

**In the game (2027-01-02, fifth round, the chain in the sixth):** `snd/fight/shore/fm-*`, by `tools/vista/sound/green/foreman.py` from the listener's picks ([SOUND-REVIEW.md](SOUND-REVIEW.md): fourth round). `js/foreman-own-snd.js` answers the same words as `foreman-snd.js`; were `foreman` put back into `HELD`, it would be the borrowed voice again. Its numbers, how often a piece of grinding, a link, a step comes, stand in `drags()`, `chain()` and `foot()`. The knock's approach is begun ahead by the times of `foreman-clips.js` (`wake` .52, `run_wind` .22): if those change, `s:wake` and `s:wind` go with them. The table below is the plan it was cut from.

He is in the project since 8556df3 (card in `design/world/first-green/creatures.md`), every sound borrowed, and nothing at all fits his chain. The wanted names and numbers stand beside each line in `js/foreman-snd.js`. Recordings to choose from lie in ten folders (2027-01-02, nobody has heard them; [SOUND-SOURCES.md](SOUND-SOURCES.md)). He has no voice; nothing of his rings.

| moment (wanted name) | folder | how it will be cut |
|---|---|---|
| THE WARNING: the knock (`foreman-knock` 4) | `foreman-knock` 01 under 02 | the weight of 01, a dry front of 02 whose note is taken out; gone after .2 s. Nothing else sounds in that moment but the breath |
| eight men breathe in (`watch-inhale` 4) | `foreman-men-breathe` 01-03 | the real group, cleaned of its hall, three or four single men of 04 a few hundredths apart over it, dulled as behind wooden masks. The single hard breaths of the pullers are the Haulers' own `hl-breath`, which she kept |
| both ropes jump tight (`tow-ropes` 3) | `foreman-ropes` 01, then 02 | two jerks .02 s apart, then a creak. The Haulers' `hl-tight` is the same thing small |
| the sledge moves (`sledge-grind`, a loop, 3 starts, 3 stops) | `foreman-sledge` 01; 02-04; 06, 07 for chips | no loop that repeats: pieces of several seconds laid over one another, louder and a little brighter with the speed, as the twin blades' passes are |
| it runs into the rock (`sledge-rock` 3); it is swung into it (`sledge-swing-rock` 2) | `foreman-sledge-strikes` 01, 03, then 05, 08 | blow, groan of the beams, chips: the blow on its frame, the rest after it |
| the sledge swung round (`sledge-swing` 2) | `foreman-sledge` 08 | one sweep of .9 s |
| THE CHAIN drags (`chain-drag`, a loop) | `foreman-chain` 01, 02; single links of 04 | as the sledge: pieces over one another. Whatever line still stands out is taken out before it goes in; louder with the speed, silent when he stands |
| it jumps tight (`chain-tight` 2); a link breaks (`chain-part` 2) | `foreman-chain-breaks` 01; 02, then 01, 03 | the clash of many links at once; the dull crack, a breath of nothing, both ends down |
| staff, cloak, shells | the staff: another source than `foreman-air-and-leaves` 01 (the board is reserved for the twin blades); 02, 03; 06 | the cloak in the warning, the pole after it |
| stone foot into the chips (`foreman-foot` 3), his steps (6) | `foreman-foot` 01 over 02, 05 after; 03, 06 | on its frame, chips after it |
| eight men walk in step (`watch-steps` 8) | `foreman-steps` 01 | one set-down for all eight, a little spread; fewer men alive, a thinner set |
| a Hauler stamps, falls, is cut loose | none needed | `hl-stamp`, `hl-down`, `hl-dry`, `hl-cut` are in the game and hers; they can be used as they are |
| his own fall; a blade into him | `king-fall`, and what the Rope men have | nothing new looked for; leaves of `foreman-air-and-leaves` 03 settle over it |

The chain was measured before it was offered: how far the strongest steady line stands over its surroundings, in 35 recordings. 01 and 02 of `foreman-chain` have 6 dB, what was thrown out 12 to 20. Bronze itself nobody has recorded as a chain; what there is, is iron and steel, and cast bronze would be duller: so the top comes down.

What nobody has found: a sledge under load on chips; a link that breaks; eight men through masks.

## The waterfall in the glade

Wired in `js/shore-place-snd.js` and in the game (the listener: KEEP, do not raise it). The place already says where its foot is (`place.heard.areas.fall`), so nothing is needed from Marlow. -34 LUFS at the foot, 12 dB less at 30 m, darker with every metre, gone at 64 m. 4 dB are taken out round 2 kHz, where the warnings lie. In the open country: `hear(V,{falls:[{position:[x,z],radius:3}]})`.

## The falls of the open country: the Fern Steps and the White Falls

`js/falls-snd.js`, files in `snd/place/falls/`, cut by `tools/vista/sound/green/falls.py`. The Fern Steps and the wet stones are IN THE GAME (ninth round); the White Falls are cut again and **held** (`white-falls`). Nothing has to be called: where a fall is and how high is read from what is drawn (`FALLS`, `STEPS` in `js/wild/dress/falls.js` and `fern-steps.js`), so a fall that is moved takes its sound along, and a fall more than 20 m high at the White Falls is a big one.

| sound | where | how loud, LUFS |
|---|---|---|
| `fern_fall` | the green pool, 5.6 m. From the path through the fern, full at the shore, gone after 75 m; on the side it lies on | -39 at the shore, -42 on the path, -35 at the sheet |
| `fern_behind` | in the hollow under its edge: dull, close, on all sides, nothing above 2 kHz. The jungle outside is let down by 15 dB and comes back as he steps out | -33 |
| `fern_ledge` | the two ledges of a metre and a half, one at a time, within 32 m | -39 beside it |
| `big_fall` | 42 m into the sea: the distant mass, `falls-great` 01; first heard some 250 m off, darker the farther | -34 at the edge, -41 on the terrace, -44 at 150 m |
| `big_fall_lip` | the broad break as he comes to the edge, `falls-great` 02; nothing beyond some 70 m | -37 |
| `big_fall_near` | the steps above it and the second arm: water on rock, within 80 m | -40 |
| his boots | on every stone that stands in water (the four of the Fern Steps, the nine of the White Falls, the brook of the Carved Road, the Ford) and behind the sheet: `steps/wetstone`, which has passed for the shrine | as on slabs |

Cut only from water the listener has passed (`glade-fall` 06, `town-thin-falls` 01, `green-stream` 01, `meadow-far` 01) and from her reserve `glade-fall` 03, at other seconds than what is in the game. Only the near spray of the White Falls is still of that; the two others are real great falls from her choice of `falls-great`. `falls-behind` is not needed: the hollow works as it is.

**Not held, a mistake put right:** wherever somebody had drawn the banks of a brook by hand, the brook was silent, for those stretches are taken out of the plan's rivers. `drawn()` in `js/wild-snd.js` gives them back: the Fern Beck, the lower beck, the last of the Honeywater and its second arm, the brook of the wet ledge, the brook under the fern. They play the stream that has passed, as loud as before. Pools and the still lanes of the Slow Water stay silent.

## Under the ground: the Black Breath (wanted; recordings laid out 2027-01-02, nothing cut, nothing wired)

Numbers: `js/deep/numbers.js`. Where: `js/deep/swallow.js`, a stair round a drain, from .5 m down to -18.6 m, black glass and rock, wet. First rule: **what is above falls silent.** Sea, wind, birds, insects and leaves go in the picture in which he crosses the line, over some .4 s and not at once, or it sounds like a fault; of the sea only a pressure is left.

| | what is wanted | when, how loud | what there is |
|---|---|---|---|
| 1 | **The draught, and its stopping**: the most important sound of the place. Air that comes up the pipe without a pause, broad and dull, 100 to 900 Hz, slow uneven swells, a little rougher at each bend. Moving air through stone: never a whistle, never an "oo", no two swells alike | always, -42. **It stops 6 s before the wave is where he stands**: over .5 s down to nothing. Nothing else stops it, and while it is still nothing else may begin: the drips hold their breath too | `snd/place/shore/cave_air_loop`, which plays in the sea cave, as a stand-in. **Folder `under-draught`** |
| 2 | the wave from afar: a pressure first, hardly a sound, below 150 Hz; it grows by weight and not by pitch | from 3.5 s before it, -46 up to -36 | **`under-far`**, before it the lowest of `big_fall` |
| 3 | **the Breath itself**: a wall of foul air, thick, with grit and wet in it, pushed past him. A front in .15 s, a body of 1.2 to 1.6 s, a tail that is drawn on up the stair behind him. Never a roar with a throat, never a word, never a note; no fire, no explosion | every 50 s, as it reaches him; -27, the loudest thing there. On a rib 5 dB less and duller: it goes by under him | **`under-breath`**: 01 is the air a train pushes before it, which strikes the microphone |
| 4 | what it does to him: his cloak torn back, once | with 3, if it strikes him | `foreman-air-and-leaves` (the cloak), `cloth_snap` |
| 5 | what it leaves: it drains away down the stair, grit settles, thin foam goes out on the glass; then the draught begins again, slowly, over 3 s | 7 to 12 s after it | **`under-settles`**, then `shallows`, `lap`; the draught returns from `under-draught` |
| 6 | drips in a great pipe: single drops, seconds apart and never in step; half of them fall into standing water, half on glass. Each has a place, and a dull answer long after it from below. Never a tock that could be a note, never two of the same | 2 to 9 s apart, -44 to -38, from above and from the drain | `cave-drops` (fourteen passed), here with a longer, darker answer; **`under-drips`** |
| 7 | the sea heard through 18 m of rock: no water any more, only weight: a slow heave every 7 to 11 s below 120 Hz, and now and then grit that answers it | always, -48; stronger toward the top of the stair | **`under-sea`**; `sea_above`, cut off at 150 Hz |
| 8 | the drain in the middle: water far down that turns. Dull, without a gurgle | nearer than 14 m to its edge, -46 | **`under-drain`**; `town-gutter` 02, slowed down and dark |
| 9 | his steps on wet carved stone: the stair's treads, then black glass in folds | `under` answers `rock` there today. Treads `wetstone`, passed. Glass: a wet sole on something perfectly smooth, no crunch, a short smack | `steps/wetstone` for the treads; **`under-glass-steps`** for the glass. `glass-fast` is broken glass and wrong here |
| 10 | the place answers: a long round pipe of glass, 1.5 to 2 s, dull, no flutter of separate knocks, no ring | on his steps, drips, blows | made in the page like the other echoes. The gorge's and the court's knock back one by one and may not be used |

What the sound needs to know from the page, each picture: whether he is down and in which stretch; seconds until the wave reaches the spot where he stands (below 0: since it was there) and whether he stands on a rib; what is under his boot (`rock`, `glass`); how far the mouth is, for 1 and 7. Where the drips fall is written down by hand here.

Agent 154's hook is ready (`js/wild/under-snd.js`: `VOICES`; the country falls silent by itself below). It gives all that 1 to 8 need: `at.breath.since` (-6 to 0: the stillness before the front, then the seconds after it), `.wind` (1 blows up the pipe, 0 still, less: drawn down), `.front` (metres), `.depth` (water he stands in), `at.runs` (the nearest water that runs down) and `at.door`. Not told: whether he stands on a rib, and glass: the Swallow answers `rock` everywhere, though it is black glass now. Nothing is cut and no voice is written: first the listener chooses from the eight `under-*` folders.

**Settled (the Director, 2027-01-02): the wave is foul AIR,** with its six seconds of warning, and the warning is that the draught stops. The pictures of the grey trial (`js/deep/wave.js`) still draw glowing water .9 m deep for 7 s; if that stays, 3 gets a second layer (the `hermit-wave` she picked) and 5 the wading.

**No free recording was found of:** air in a pipe of GLASS (a shut chimney stands in); a sole on whole wet glass (wet tile stands in: every recording of steps on glass is of broken glass); single drops close by that do not climb (three, and ticks on a plate); the sea through rock (a sea cave, darkened). 10, the answer of the place, is made in the page and needs none.

## The town

Wanted (list of Agent 189, 2027-01-02). Recordings lie in the media folder, `sources/<folder>`. Distances are metres out from the lift. Nothing musical. What moves and where: `gpu/town-stir.js`, `js/town-life.js`.

**IN THE GAME, all five parts (2027-01-02, eighth round):** `snd/place/town/`, by `tools/vista/sound/green/town.py` from the seconds the listener gave ([SOUND-REVIEW.md](SOUND-REVIEW.md): sixth round); played by `js/town-snd.js`, which `js/wild-snd.js` loads when he comes within 190 m of the lift and drops beyond 260 m (on the town's own page `js/more-snd.js` does). No other file had to change. `town-water`, `town-work`, `town-wind` and `town-gulls` are released (the squeaking iron is out for good). The Smithy and the Crane House use the same file and are still HELD: `smithy`, `crane-house`.

- Each sound stands where the thing stands (LOOPS and STIRS at the top of `town-snd.js`: arm, metres out, metres to the right, height). Whoever moves a thing in `town-life.js` moves it there as well.
- The lift jerks with the picture, by the clock of `TAUT`. The loose shutters, the door and the gulls on the parapets are found by their names in the scene (`loose shutter`, `door ajar`, `gull on the parapet`) and asked how they move: a shutter knocks when it has come back to its wall, as hard as it came; the door creaks as it turns; wings are heard the moment a gull goes.
- Cloth, ropes, scale, chaff, nets and signs ask the wind for their own place. In still air they are all but silent.
- NOT in it: the potter's wheel (nobody has a whole runout; the wheel in the picture never stops anyway), and the river and the great falls of the gorge, which nobody has asked for: inside the town they are silent.

| where | sound | at | folder |
|---|---|---|---|
| the lift | its chains: a deep iron jerk, then a rattle that dies in 3 to 4 s | first at 15.6 s on the page clock (`uTime`), then every 41 s | `town-lift-chain` |
| square | a trickle in the gutters | 11.0 and 19.2 m, rings round the middle of the lift | `town-gutter` |
| | thin falls | bearings 34, 50, 96.8, 168.9, 312.6 | `town-thin-falls` |
| south | a potter's wheel running out (nobody at it) | 38 m | `town-potter-wheel` |
| | vats simmering | 49 and 75 m | `town-vats` |
| | heavy wet cloth flapping | 55-64 m | `town-wet-cloth` |
| | rope creak | 60.6 m | `town-rope-creak` |
| east | scale creak | 60.7 m | `town-scale-creak` |
| | dry chaff | 62 m | `town-chaff` |
| north | door creak | 38 m | `town-door-creak` |
| | shutters knocking | 38-73 m | `town-shutters` |
| | embers, and a bubbling pot | 61 m | `town-embers` (pot: `town-vats`) |
| shore | gull calls from below | 50-70 m | `town-gulls` |
| | wings | when a gull flies up | `town-wings` |
| | ropes and nets | 55-64 m | `town-nets` (rope: `town-rope-creak`) |
| | well bucket | 60 m | `town-well-bucket` |
| west | pitch bubbling | 51.8 m | `town-pitch` |
| | a creel dripping, and rope | 61.4 m | `town-creel-drip` (rope: `town-rope-creak`) |
| all arms | a small iron squeak of lanterns and signs | in gusts | `town-iron-squeak` |

**Two workplaces on the square** (recordings laid out 2027-01-02, third hand-over: folders `smithy-*` and `crane-*`). What moves: `gpu/town-works.js`; both halls have a `step(t)` that says when. The last column is the folder in the media folder under `sources\`; `design/SOUND-SOURCES.md` has every recording. Cut by `town.py` and wired in `js/town-snd.js`, the Smithy IN THE GAME (ninth round), the Crane House HELD as `crane-house`: the bellows follow `BREATH` of `gpu/town-stir.js`, one breath in four at most and never two in a row; the wheel groans when its load turns back; his steps on the hall's boards replace the borrowed ones. The water falls are heard over the shaft only.

| where | sound | when | folder |
|---|---|---|---|
| the Smithy | bellows: a great leather bag that fills and empties, air and a soft creak, no wheeze on a note | every 5.6 s, on the breath of the bag (`breath(t)`, `gpu/town-stir.js`) | `smithy-bellows` |
| | the coals roar up with each breath and sink back | the same beat, a little behind it | `smithy-coals` |
| | the hammer beam creaks: big dry timber on iron | as the beam tips, twice in a breath | `smithy-beam` |
| | quench hiss: iron goes into the trough; here the water only simmers on, nobody is at work | rare, quiet | `smithy-quench` |
| | great links that hang over the trough knock together: heavy, dull, never a bell | in gusts | `smithy-links` |
| the Crane House | the tread wheel and its axle groan under the load: wood, low, slow | as the wheel turns back, some 14 s apart and never even | `crane-wheel` |
| | the rope strains | between the groans | `crane-rope` |
| | drips off the green wheel of the river | NOT in it: no recording she has heard will do (ninth round) | `crane-drips` |
| | the falls far below, up through the shaft | always, only over the gaps | `crane-falls` |
| | his steps: hollow, on planks with a drop under them | a GROUND of its own, `planks over a drop` (the floor: `gpu/town-bridge.js`, FLOORS) | `crane-planks` |
| the gutters | quiet running water in a stone channel | two rings, 11.0 and 19.2 m from the middle of the lift | `town-gutter` |

**The Ford crabs: IN THE GAME (her seventh round)**: `snd/fight/shore/fc-*`, by `tools/vista/sound/green/crabs.py`; `js/fordcrab-own-snd.js` hears the same words as `fordcrab-snd.js`. One line in `roam-fordcrab.js` switches it on: `import {Sound,hears} from './fordcrab-own-snd.js'`. The warning out of the sand is .9 s long, as `NUMBERS.sand.warns`; whoever changes that number has to have it cut anew. Her first verdict was REDO (the table is in SOUND-REVIEW.md): the warning and the claws are cut anew, the froth is gone, claws and blows send nothing into the echo. The Palm thieves and the Shell divers keep voices of their own.

**The Hermit: cut and HELD (2027-01-02)** (`hermit`): `snd/fight/shore/hm-*`, by `tools/vista/sound/green/hermit.py`; `js/hermit-own-snd.js` hears the same words as `hermit-snd.js`. One line in `fight-hermit.js` switches it on: `import {HermitSound} from './hermit-own-snd.js'`. He has no froth at his mouth yet (`bubbles()` is silent). The claw gives way 1.72 s after it has jammed, for a `HERMIT.jam` of 2.2 s; the legs fail for .73 s, as long as he takes to come down.

The Ford crabs are `crab-*` and the Hermit `hermit-*`; `shell-joints` and `shell-froth` serve both, and so do `crab-shell-hit`, `crab-claws-air` and `crab-feet-in-water`.

## The gate roads

Cut 2027-01-02 by `tools/vista/sound/green/roads.py` into `snd/place/road/`, played by `js/road-snd.js` (loaded by `js/wild-snd.js`; a road is made when he comes within 85 m and let go beyond 150 m). HELD, each by its own name: `long-gold`, `north-road`, and below `west-road`, `south-road`, `slow-water`, `slow-steps`. `slow-reeds` and `slow-house` are IN THE GAME (ninth round); the others were cut again after it. The places are read from Agent 189's files where those export them; the others stand in road metres in `road-snd.js` and must be moved there if something on the road is moved.

| road | sound | folder |
|---|---|---|
| East, the Long Gold | the mill: cloth of the four sails, old wood behind it | `gold-mill-sails` (the wood 01, the cloth 02) |
| | wind in the dry corn, in waves | `gold-corn-wind` |
| | his steps on the chalk road | `gold-chalk-steps` (no recording names chalk: hard dry earth with grit) |
| | his steps on straw and stubble | `gold-straw-steps` |
| North | his steps on bark and splinters | `north-bark-steps` |
| | his steps on cold gravel | `north-gravel-steps` |
| | his steps on logs laid across the road, one hollow knock each | `north-log-steps` |
| | the wind drops behind the wall of stacked wood | `north-stack-wind` |
| | the wood ticks in the sun; a log slides now and then | `north-wood-ticks`, `north-log-slides` |
| | ropes creak on their pegs | `north-rope-pegs` |
| | the small steady flame of a lamp | `north-lamp-flame` |
| | wind in the firs | `north-fir-wind` |
| West, the City Road | his steps through the creek over the road, ankle deep | `west-creek-wade` |
| | his steps on soaked turf | `west-turf-steps` |
| | a slow trickle where a pool runs over | `west-trickle` |
| | wind in the reeds | `west-reeds-wind` |
| | the Ark: thick timber gives; strips of sailcloth on its old ribs | `west-ark-timbers`, `west-ark-cloth` |
| | the boat that waits in its pool | `west-boat-knocks` |
| South, the Caravan Road | his steps on cracked mud | `south-dry-mud-steps` (no recording names it: dirt with grit) |
| | his steps on the wet clay stair of the pits | `south-clay-steps` |
| | a drip in the pit | `south-pit-drip` |
| | cloth lets its dye fall (the baths draining into the black well are left out: ninth round) | `south-dye-drips` |
| | dyed cloth on lines and on the earth; the strips on the wheel | `south-cloth-lines`, `south-wheel-strips` |
| | the potters' kiln | `south-kiln-fire` (a real pottery kiln) |
| | dry wind over red earth | `south-dust-wind` |

West and South: folders of the fourth hand-over (2027-01-02), cut and HELD as said above. The list is made from what stands along the two roads (`js/town-beyond-west.js`, `js/town-beyond-south.js`) and Agent 189's five additions. Not looked for, because the game or another road has them: the causeway's stones (`steps/slab`, `steps/wetstone`), the Ark's stage of planks (`crane-planks`), the bank of broken pots (`steps/shards`), the red road itself (`steps/earth`). Marsh birds are left out: nearly all of them whistle notes.

Chalk, straw, bark, cold gravel, logs, planks over a drop, a shallow creek, soaked turf, cracked mud and wet clay are ten GROUNDS; each now has its own steps in `road-snd.js` (`slow_planks`, `slow_wade`, `west_turf`, `west_creek`, `south_drymud`, `south_clay`, `gold_chalk`, `gold_straw`, `north_gravel`, `north_bark`, `north_logs`), in the game when their place is released.

## The Palm thieves and the Shell divers

What is wanted stands beside each line in `js/palmthief-snd.js` and `js/shelldiver-snd.js` (Agent 190). Cut 2027-01-02 by `tools/vista/sound/green/shellfolk.py` (`snd/fight/shore/pt-*`, `sd-*`); their own voices are `js/palmthief-own-snd.js` and `js/shelldiver-own-snd.js`, HELD as `palm-thieves` and `shell-divers`. While held they play exactly the borrowed sounds of today.

Both are hooked up since 2027-01-02 (one path each in `js/roam-palmthief.js` and `js/roam-shelldiver.js`); taking the name out of `js/unheard.js` releases them. Still borrowed: the divers' wet bare foot (`court/step_slab`, with real water over it).

| who | folders |
|---|---|
| Palm thieves | `thief-tapping` (the feet 01, the one knock 02), `thief-feet-in-water`, `thief-claw-shuts`, `thief-shell-rocks`, `thief-shell-hit`, `thief-shell-cracks`, `thief-claw-air`, `thief-shell-falls`, `thief-claw-creaks` |
| Shell divers | `diver-surfaces`, `diver-bubbles` (the warning of the rise), `diver-shell-runs-out`, `diver-breath`, `diver-rim-grinds` (the warning of the push), `diver-shell-hit`, `diver-shell-breaks`, `diver-pieces-fall`, `diver-blade-air`, `diver-shell-into-man`, `diver-wades`, `diver-body-falls`, `diver-wet-feet` |
| searched again | the Hermit's own drag `hermit-drag-again`; the Foreman's chain `foreman-chain-third`; the apes' grunt `ape-grunt` |

## The Mason, the Night Hunter, the Drowned watchmen, the Glass wings, the Green Mantis

Cut 2027-01-02 from the listener's ninth round by `tools/vista/sound/green/lostfolk.py` (`snd/fight/shore/ms-*`, `nh-*`, `wm-*`, `gw-*`, `mt-*`), HELD as `mason`, `night-hunter`, `watchmen`, `glass-wings`, `mantis`; nobody has heard the cuts. Their voices: `js/mason-own-snd.js`, `hunter-own-snd.js`, `watchman-own-snd.js`, `glasswing-own-snd.js`, `mantis-own-snd.js`. NOT hooked up: each needs its path changed once in `fight-mason.js`, `fight-hunter.js`, `roam-watchman.js`, `roam-glasswing.js`, `fight-mantis.js`. Still borrowed: the Mason's maul in the air, breath, feet, knees, a blow on a man, fall; the Night Hunter's hand on the shaft, feet, breath, a blow on a man, fall; the watchmen's pole (butt and air), wading, feet, a blow on a man, fall; the Glass wings' body on the water; the mantis's arm in the air and a blow on a man. What is wanted stands beside each line of their `-snd.js` (Agent 190). Folders in *italics* were laid out earlier for somebody else and serve here as they are.

| who | wanted | folders |
|---|---|---|
| The Mason, `js/mason-snd.js` | `mason-work` (the warning of the place), `mason-ground`, `mason-third` | `mason-maul` |
| | `mason-breaks`, `mason-splits`, `mason-chips` | `mason-splits` |
| | `mason-drag`, `mason-stuck`, grit of `mason-lift` | `mason-drag` |
| | `mason-shaft` | `mason-shaft` |
| | `mason-swing`, `mason-sweep` | *`foreman-pole-again`* |
| | `mason-breath` (behind wood) | *`hauler-breath`* 04, 05 |
| | `mason-step`, `mason-knees`, `mason-falls` | *`hauler-steps`*, *`hauler-fall`* |
| | his chisel, if he ever has one | *`works-chisel`* |
| The Night Hunter, `js/hunter-snd.js` | `hunter-leaf` (the only warning), `hunter-turn` (the warning of the throw) | `hunter-leaf` |
| | `hunter-throw`, `hunter-thrust` | `hunter-shaft-leaves` |
| | `hunter-sticks`, `hunter-plucks` | `hunter-sticks` |
| | `hunter-through`, `hunter-chaff`, `hunter-fells` | `hunter-through` |
| | `hunter-shaft` (the hand slides on the shaft) | *`hauler-cord-on-stone`*: skin on wood was not found |
| | `hunter-breath`, `hunter-step`, `hunter-falls` | *`hauler-breath`* 07, *`green-litter-steps`*, *`hauler-fall`* 06 |
| The Drowned watchmen, `js/watchman-snd.js` | gets up out of the water | *`diver-surfaces`* |
| | the water runs out of his sleeves | `watchman-runs-off` |
| | the spike over wet stone (the warning of the thrust) | `watchman-hook` |
| | the pole swung; the butt set down | *`foreman-pole-again`*; *`foreman-knock`* 02, 05 |
| | wading, wet bare feet, the blow, the fall | *`diver-wades`*, *`diver-wet-feet`*, *`diver-shell-into-man`*, *`diver-body-falls`* |
| The Glass wings, `js/glasswing-snd.js` | `gw-rattle` (the warning of the dart) | `wing-rattle` |
| | `gw-jump`, `gw-beat` | `wing-stroke` |
| | `gw-pass` | `wing-dart` |
| | `gw-break`, `gw-pane` | `wing-breaks` |
| | `gw-crawl` | `wing-crawls` |
| | `gw-falls` | *`diver-body-falls`* 04 |
| The Green Mantis, `js/mantis-snd.js` | `mantis-rustle` (it STOPS before the cut) | `mantis-reeds` |
| | `mantis-click` | `mantis-click` |
| | `mantis-cut` | `hunter-shaft-leaves` 01, with a leaf of `mantis-leaves-beat` 03 |
| | `mantis-arm`, `mantis-hit` | `mantis-arm` |
| | `mantis-rattle` (the warning of the leaf fall) | `mantis-leaves-beat` |
| | `mantis-step`, `mantis-land`, `mantis-stamp` | `mantis-stilts` |

**The Night Hunter's silence is no recording.** Round him the insects and the leaves should fall silent before the leaf is heard. The beds of the open country can do that (they already give way behind a waterfall), but it tells the player that he is there, so it is a rule of the fight and waits for a decision. Nothing is built.

**The mantis's silence** is only a warning if nothing of the rustle is left: a loop cut so that it may stop at any moment within .1 s, and the reeds of the place (`slow-reeds-wind`) must not be louder than she is at 10 m.

Two warnings have to get quicker and louder but not higher: the Glass wings' rattle and the leaf fall. They are set from single strokes, closer and closer, each at its own pitch; a recording simply played faster would climb and begin to sing.

## The Moss Sloth: sources to choose from (2027-01-02, nobody has heard them)

`js/sloth-snd.js` (Agent 190) says beside each line what is wanted; all of it is borrowed today. Ten folders. Nothing is cut.

| wanted | when | folder |
|---|---|---|
| `sloth-breath` 6, `sloth-holds` 2 | asleep, in and out, 2.2 s each; at 8 m the breath is HELD: the first warning | `sloth-breath` |
| `sloth-snuff` 6 | awake, between what it does | `sloth-snuff` |
| `sloth-inhale` 3 | the warning of the pull, 1.4 s | `sloth-inhale` |
| `sloth-groan` 5, `sloth-hurt` 6 | it gets up, 2 s; it is struck hard | `sloth-groan` |
| `sloth-claws` 5, `sloth-stuck` 3 | the mow goes through the earth; the claws sit fast, 1.8 s | `sloth-claws` |
| `sloth-mow` 3 | the arm goes by, .3 s | `sloth-mow` |
| `sloth-hand` 6, `sloth-foot` 6, `sloth-pull` 3, `sloth-sits` 3, `sloth-falls` 1 | everything with its weight in it | `sloth-weight` |
| `sloth-moss` 6 | a cushion comes off for every fourteenth of its life | `sloth-moss` |
| `sloth-hair` 4 | the warning of the sit: the hind part lifts | `sloth-hair` |
| `sloth-hit` 6 | a blade through hair into hide | `sloth-hit` |

A breath that is held is only a warning if the breath before it was noticed: the sleeping breath has to be heard from 12 m, before he is at 8, and it must stop within a tenth of a second, at the end of a breath in.

**No free recording was found of:** a sleeping animal of this size (a dog slowed down, or a dying cow, stand in); an arm with long hair through the air (a blanket); wet moss torn off as one piece (moss handled, with the weight of something else); a blade into a hairy hide (one blow of a stick on matted hair); three claws pulled at that sit fast (roots).

## The Sun Cat: sources to choose from (2027-01-02, nobody has heard them)

`js/suncat-snd.js` (Agent 190) says beside each line what is wanted; all of it is borrowed today. Eleven folders, 64 clips. Nothing is cut.

| wanted | when | folder |
|---|---|---|
| `suncat-cough` 3 | THE MOST IMPORTANT: from far off, .9 s, two strokes: the first thing anybody knows of it | `suncat-cough` |
| `suncat-breath` 6, `suncat-pants` 6 | asleep in the sun, 2.5 s, in and out by themselves; blown after a run, .35 s | `suncat-breath` |
| `suncat-leap` 3 | the breath it throws out as it leaps, .4 s | `suncat-leap` |
| `suncat-hiss` 3, `suncat-snarl` 4 | ears flat, .6 s, the warning that it turns away; with each paw | `suncat-hiss` |
| `suncat-hurt` 5, `suncat-dies` 1 | it is struck; the last breath | `suncat-hurt` |
| `suncat-grass` 6, `suncat-flat` 2 | a low body goes through dry grass, .5 s; it presses itself flat, 1 s, and then nothing | `suncat-grass` |
| `suncat-foot` 8, `suncat-run` 8 | its paws on turf, hardly to be heard; at nine metres a second | `suncat-foot` |
| `suncat-air` 3, `suncat-paw` 4 | it goes by through the air, .4 s; a paw, .12 s | `suncat-air` |
| `suncat-lands` 3, `suncat-down` 2 | on turf with its whole weight, and slides, .7 s; off its stone, light | `suncat-lands` |
| `suncat-claws` 4 | through turf; on stone as it climbs back | `suncat-claws` |
| `suncat-hit` 5 | a blade in short fur over hard muscle | `suncat-hit` |

**The cough has to be built.** A leopard saws out and in. No free recording of it was found. The throat would come from a wild lion's last grunts (`suncat-cough` 01), the stroke inward from a donkey's hoarse breath (02) or as a grain from a real saw (03), and the distance from one filter and one short answer of the open ground, so that nobody hears three animals. "Jaguar saw" on Wikimedia Commons is the real call, 1.4 s, but CC BY 4.0. **Decided by the Director, 2027-01-02: CC0 only, no CC BY jaguar. The cough is built from the lion's grunts, once the listener has judged them; no cat sound is cut before that.**

**It becomes a pack (Agent 190, `?enemy=suncats`): six to ten smaller cats that rush and die fast.** What that asks of the voices when they are cut:

- One cough for the pack, not one for each: whoever sees him first coughs, perhaps one other answers from elsewhere, 1 to 2 s later and softer, and then none for 20 s. Ten coughs at once are a kennel.
- Smaller and lighter: throats drawn up by some 10 to 20 %, never by more, or the house cat comes through. Each cat keeps one speed of its own (.92 to 1.10) for its whole life, so that one can tell them apart.
- Limits for the whole pack, not for each cat: two breaths, three pairs of paws, one snarl, two blows, one death at a time. Who is nearest or strikes next goes first; the rest is one quiet layer of paws and grass, from the pack's middle and as wide as the pack.
- A warning always gets through: the hiss, the leap's breath and the cough take the place of a sound that runs, and are never turned down because others sound. Two leaps at once: both are heard, .06 s apart at least, each from its own side.
- Dying comes often and has to be short (.5 s) and low, six takes instead of one; no cry each time.
- So more takes of the small ones are needed than the table says: `suncat-hit` 8, `suncat-dies` 6, `suncat-leap` 5, `suncat-paw` 6, `suncat-hurt` 6; `suncat-breath` (asleep) 2 are enough.

**No free recording was found of:** a leopard's or jaguar's cough (see above); a big cat asleep (a house cat, slowed down); the paws of a big cat on turf (a house cat indoors, a large dog, a pillow); short dry grass parted by a body (strokes of a hand through grass); claws on stone (a cat on its post, and stone on rock); a blade or a blow in fur (a carpet, a heavy bag).

## The Watcher's House, the small sounds (2027-01-02, nobody has heard them)

Asked for by Agent 189. The house has one plank creak and one tap on a cord (`slow-house`, in the game) and its water (`slow-water`, held). Three more, each seldom and never in a beat, and a second laying out for the Glass wings round it. **Cut and wired the same day from the first choice of each folder, HELD as `house-small`** (`roads.py`: `house_*`; `road-snd.js`: small): never two within three seconds; she has not heard the folders. `wing-rattle-2` is not cut.

| what | where (`js/slow-house.js`, metres from the middle of the face: right, toward the eye) | how often, LUFS | folder |
|---|---|---|---|
| the plumb line ticks against a trunk of the seat | [0, 3.7] before the deck | one tick, sometimes a softer second, every 12 to 40 s, more in a gust; -46 | `watcher-plumb` |
| a mask knocks on its peg | the back wall, seven pegs | only as a gust goes by, one mask of the seven, then 15 s and more of nothing; -44. The masks on poles in the water: farther, duller | `watcher-masks` |
| the trunks of the seat creak | the seat at the front edge of the deck | one creak every 40 to 90 s, and once as he steps to the edge; -43 | `watcher-seat` |
| the wings' rattle | `gw-rattle`, the warning of the dart | with the blow | `wing-rattle-2`, beside `wing-rattle` of the fifth hand-over |

**No free recording was found of:** a plumb line (a small block on wood stands in), a mask on a peg (a loose shutter in the wind). Every clock and pendulum is a beat and was left out; bamboo and wooden chimes hold notes.

## The new rows on the Slow Water: sources to choose from (2027-01-02, nobody has heard them)

Asked for by Agent 189 (`js/slow-rows.js`). **Cut and wired the same day from the first choice of each folder, HELD as `slow-rows`** (`roads.py`: `rows_*`; `road-snd.js`). Where the rows stand is read from `wild/dress/slow-water.js` (NETS, KEELS, COMING, PLANKS). In still air next to nothing of them is heard; the plank way sounds wherever he walks on `PLANKS`, and now and then the water answers under it.

| what | where | folder |
|---|---|---|
| strips of linen tick on a taut rope | metre 839, the coming of the water | `rows-linen` |
| dry nets shift, their small wooden floats knock | metre 645, the hung nets | `rows-nets` |
| hollow boards over shallow water, under his boots (they report `wood`) | metre 904, the plank way | `rows-boards` |
| a faint hollow knock from upturned keels in wind | metre 778, the keels | `rows-keels` |

**No free recording was found of:** strips or ribbons of linen on a rope (flags and cloths stand in), wooden net floats (a wooden chain, blinds, beads), wind on an upturned boat (one struck with an axe, thumps on hollow wood).

## The Slow Water (cut 2027-01-02; reeds and house in the game, water and steps HELD)

Nine folders, 38 passages, in the media folder under `sources/` and in [SOUND-SOURCES.md](SOUND-SOURCES.md). Cut by `roads.py`, played by `js/road-snd.js`, in four parts: `slow-reeds` and `slow-house` are IN THE GAME (ninth round), `slow-water` and `slow-steps` are cut again and HELD. The folders: `slow-reeds-wind` (a bed that follows the gust), `slow-reeds-touch` (he, or something else, goes through a stand), `slow-lapping` (one lap, a pause of seconds, where water meets a post or a boat), `slow-insects` (a second bed, silent near him), `slow-mud-wade` (his steps in a hand of still water over mud), and for the house on stilts `slow-under-floor`, `slow-planks` (his steps), `slow-plank-creak`, `slow-cord-knock`.

Weakest when they were laid out (her answers: SOUND-REVIEW.md, eighth round): `slow-cord-knock` (nobody has recorded a cord on wood; taps of wood and of a finger stand in) and `slow-insects` (every recording of many insects has some line in it that runs on). Does any of `slow-reeds-wind` hiss like rain?
