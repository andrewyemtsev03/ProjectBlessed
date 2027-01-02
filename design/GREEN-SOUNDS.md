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

**In the game (2027-01-02, fifth round):** `js/ape-own-snd.js`, `tools/vista/sound/green/apes.py`. Two hoots. Their arms and the throw are cut and held (`ape-arms`); so long those are a club's. What follows is the plan from before.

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

## The town

Wanted (list of Agent 189, 2027-01-02). Recordings lie in the media folder, `sources/<folder>`. Distances are metres out from the lift. Nothing musical. What moves and where: `gpu/town-stir.js`, `js/town-life.js`.

**Cut and HELD (2027-01-02):** `snd/place/town/`, by `tools/vista/sound/green/town.py` from the seconds the listener gave ([SOUND-REVIEW.md](SOUND-REVIEW.md): sixth round); played by `js/town-snd.js`, which `js/wild-snd.js` loads when he comes within 190 m of the lift and drops beyond 260 m (on the town's own page `js/more-snd.js` does). No other file had to change. Six names in `js/unheard.js`, each goes in by itself: `town-lift`, `town-water`, `town-work`, `town-wind`, `town-gulls`, `town-squeak`; `&unheard=1` plays them all.

- Each sound stands where the thing stands (LOOPS and STIRS at the top of `town-snd.js`: arm, metres out, metres to the right, height). Whoever moves a thing in `town-life.js` moves it there as well.
- The lift jerks with the picture, by the clock of `TAUT`. The loose shutters, the door and the gulls on the parapets are found by their names in the scene (`loose shutter`, `door ajar`, `gull on the parapet`) and asked how they move: a shutter knocks when it has come back to its wall, as hard as it came; the door creaks as it turns; wings are heard the moment a gull goes.
- Cloth, ropes, scale, chaff, nets and signs ask the wind for their own place. In still air they are all but silent.
- NOT in it: the potter's wheel (nobody has a whole runout; the wheel in the picture never stops anyway), the Smithy and the Crane House (their sources have not been heard yet), and the river and the great falls of the gorge, which nobody has asked for: inside the town they are silent.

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

**Two workplaces on the square** (recordings laid out 2027-01-02, third hand-over: folders `smithy-*` and `crane-*`). What moves: `gpu/town-works.js`; both halls have a `step(t)` that says when. The last column is the folder in the media folder under `sources\`; `design/SOUND-SOURCES.md` has every recording. Nothing is cut.

| where | sound | when | folder |
|---|---|---|---|
| the Smithy | bellows: a great leather bag that fills and empties, air and a soft creak, no wheeze on a note | every 5.6 s, on the breath of the bag (`breath(t)`, `gpu/town-stir.js`) | `smithy-bellows` |
| | the coals roar up with each breath and sink back | the same beat, a little behind it | `smithy-coals` |
| | the hammer beam creaks: big dry timber on iron | as the beam tips, twice in a breath | `smithy-beam` |
| | quench hiss: iron goes into the trough; here the water only simmers on, nobody is at work | rare, quiet | `smithy-quench` |
| | great links that hang over the trough knock together: heavy, dull, never a bell | in gusts | `smithy-links` |
| the Crane House | the tread wheel and its axle groan under the load: wood, low, slow | as the wheel turns back, some 14 s apart and never even | `crane-wheel` |
| | the rope strains | between the groans | `crane-rope` |
| | drips off the green wheel of the river | now and then, down the shaft, not heard landing | `crane-drips` |
| | the falls far below, up through the shaft | always, only over the gaps | `crane-falls` |
| | his steps: hollow, on planks with a drop under them | a GROUND of its own, `planks over a drop` (the floor: `gpu/town-bridge.js`, FLOORS) | `crane-planks` |
| the gutters | quiet running water in a stone channel | two rings, 11.0 and 19.2 m from the middle of the lift | `town-gutter` |

**The Ford crabs: cut and HELD (2027-01-02)** (`fordcrabs`): `snd/fight/shore/fc-*`, by `tools/vista/sound/green/crabs.py`; `js/fordcrab-own-snd.js` hears the same words as `fordcrab-snd.js`. One line in `roam-fordcrab.js` switches it on: `import {Sound,hears} from './fordcrab-own-snd.js'`. The warning out of the sand is .9 s long, as `NUMBERS.sand.warns`; whoever changes that number has to have it cut anew. Her verdict was REDO (the table is in SOUND-REVIEW.md): the warning and the claws are cut anew, the froth is gone, claws and blows send nothing into the echo. The Palm thieves and the Shell divers keep voices of their own.

**The Hermit: cut and HELD (2027-01-02)** (`hermit`): `snd/fight/shore/hm-*`, by `tools/vista/sound/green/hermit.py`; `js/hermit-own-snd.js` hears the same words as `hermit-snd.js`. One line in `fight-hermit.js` switches it on: `import {HermitSound} from './hermit-own-snd.js'`. He has no froth at his mouth yet (`bubbles()` is silent). The claw gives way 1.72 s after it has jammed, for a `HERMIT.jam` of 2.2 s; the legs fail for .73 s, as long as he takes to come down.

The Ford crabs are `crab-*` and the Hermit `hermit-*`; `shell-joints` and `shell-froth` serve both, and so do `crab-shell-hit`, `crab-claws-air` and `crab-feet-in-water`.

## The gate roads

Recordings laid out 2027-01-02 (third hand-over), nothing cut. Places and times come from Agent 189's files when the sounds are made.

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
| | cloth lets its dye fall; the baths drain into the black well | `south-dye-drips`, `south-well-drains` |
| | dyed cloth on lines and on the earth; the strips on the wheel | `south-cloth-lines`, `south-wheel-strips` |
| | the potters' kiln | `south-kiln-fire` (a real pottery kiln) |
| | dry wind over red earth | `south-dust-wind` |

West and South: folders of the fourth hand-over (2027-01-02), nothing cut. The list is made from what stands along the two roads (`js/town-beyond-west.js`, `js/town-beyond-south.js`) and Agent 189's five additions. Not looked for, because the game or another road has them: the causeway's stones (`steps/slab`, `steps/wetstone`), the Ark's stage of planks (`crane-planks`), the bank of broken pots (`steps/shards`), the red road itself (`steps/earth`). Marsh birds are left out: nearly all of them whistle notes.

Chalk, straw, bark, cold gravel, logs, planks over a drop, a shallow creek, soaked turf, cracked mud and wet clay are ten GROUNDS that the game does not have yet.

## The Palm thieves and the Shell divers

What is wanted stands beside each line in `js/palmthief-snd.js` and `js/shelldiver-snd.js` (Agent 190). Recordings laid out 2027-01-02, nothing cut.

| who | folders |
|---|---|
| Palm thieves | `thief-tapping` (the feet 01, the one knock 02), `thief-feet-in-water`, `thief-claw-shuts`, `thief-shell-rocks`, `thief-shell-hit`, `thief-shell-cracks`, `thief-claw-air`, `thief-shell-falls`, `thief-claw-creaks` |
| Shell divers | `diver-surfaces`, `diver-bubbles` (the warning of the rise), `diver-shell-runs-out`, `diver-breath`, `diver-rim-grinds` (the warning of the push), `diver-shell-hit`, `diver-shell-breaks`, `diver-pieces-fall`, `diver-blade-air`, `diver-shell-into-man`, `diver-wades`, `diver-body-falls`, `diver-wet-feet` |
| searched again | the Hermit's own drag `hermit-drag-again`; the Foreman's chain `foreman-chain-third`; the apes' grunt `ape-grunt` |

## Handover: sources for the Slow Water (stopped half way, 2027-01-02)

**Done.** The West and South gate roads have all their source folders, with Agent 189's additions in them: wading in a shallow creek `west-creek-wade`, a slow trickle `west-trickle`, cracked mud `south-dry-mud-steps`, wet clay steps `south-clay-steps`, a drip in the pit `south-pit-drip`. They wait for the listener's picks.

**Half done.** The Slow Water has no folder yet; nothing is in `candidates.json`. First candidates, seen as pictures only (keys are folders in `A:/ProjectBlessed/tmp/odile/dl`):

| wanted | downloaded already | found by name, not downloaded (freesound, CC0) |
|---|---|---|
| wind in tall dry reeds, a hiss in waves, never rain | `west-reeds-wind` has four; also `fs_454363`, `fs_666175` (in `meadow-grass`) | 465442, 808211, 361915, 169128, 724599, 513736 |
| reeds brushed by a body | `fs_521418` 3 to 25 s (steps on dry reeds, the best; after 40 s it is waves), `fs_542690` (straw bush; something at 300 to 600 Hz in it), `fs_559082` (in `meadow-touch`) | 525268, 387338, 734643, 611146, 400705 |
| still water lapping a stilt post | `fs_501323` 6 to 32 s (small, quiet), `fs_464799`, `fs_843246` (in `wet-water`); `fs_568819` comes in time every 2 s, too regular | 838025, 438839, 758708 |
| insects in heat, no note that holds | `green-insects` and `meadow-insects` and what failed there | 827357, 376831, 101741, 348570 |
| his steps, ankle deep, still water over mud | `west-creek-wade` (no mud in it) | 733590, 376809, 638843, 543775, 508160 |
| planks of a stilt house | `fs_855027`, `fs_863016`, `fs_451142`, `fs_403600` (barefoot), `fs_397670` | 455066, 253090, 740803, 740802, 648337 |

**Next step.** Repeat the searches that the site refused or that were cut off (wind in dry grass, lapping at a dock or pier, marsh insects, wading, wooden deck), ONE after the other with a pause: six at once brought "too many requests". Download, look at the pictures, add six folders `slow-*` to `tools/vista/sound/candidates/candidates.json` and the credits to `sources.json`, run `candidates.py`, run the check.
