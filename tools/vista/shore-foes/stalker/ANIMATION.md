# The Surf stalker, animated: handover

The interface is written at the top of `game/vista/js/stalker.js`. This note is what was measured, how to look at it again, and what is left to others.

| File | What |
|---|---|
| `game/vista/js/stalker.js` | the body |
| `game/vista/js/stalker-pose.js` | feet, trunk, neck, sail, belly, tail, water |
| `game/vista/js/stalker-clips.js` | the tables: lengths, keys, gaits, moments told |
| `game/vista/js/stalker-alive.js` | breath, restlessness, own dice, springs |
| `game/vista/js/roam-stalker.js` | the kind for the roaming rules (default export): the words of the rules as clips, the herd, spray, blood, ice, Fate, sounds |
| `game/vista/js/stalker-mind.js` | the table (`TABLE`) and what an animal of the water means to do (`Mind`); no three.js, runs in Node |
| `game/vista/js/stalker-pool.js` | a flat stand-in water on the Court, only where the place has none of its own |

No clip is a recording. A table says what the animal wants, every part follows with its own weight, and the feet are set on the ground by how the root really goes.

## In a fight: `js/roam-stalker.js`

`gpu-fight.html?roam=1&kind=stalker&many=4&packs=1&lone=0`. The skeleton is still there as `stalker_trial`.

- **What it does** the rules decide by the table: snap at .08 s into its strike, the surge along its lane, slap at .15. The surge only from the wet.
- **What is added** (`Mind`, through `own.held` and `own.step`): who may come in surges about every third time, from 6 m in the wet; with him behind it, it leaves him there every other time and the tail comes; of those who come, as many go up to him as may strike at once and the next holds off to the side; who waits lies off the shore, seaward of him; after a surge it goes back into the water; each goes round another's trunk on its way.
- **Water.** `W.water(x,z)` (metres from the edge) comes from the rules. How deep: `place.depth(x,z)`, how high: `place.sea`, and where a swimmer may go beyond the hero: `place.swim(x,z)` (metres). A place that has none of them gets the stand-in (`stalker-pool.js`: edge at z -3 of the Court, 1.6 m deep at the most). It needs 1 m of water to go under.
- **Hidden** never longer than 4.6 s while he is within 10 m (`LOW`). One hidden can be struck.
- **Hit bodies**, two, follow the bones Spine3 and Hips. Trunks keep 1.5 m apart, measured along them.
- **Before the hero** it opens round him: `see:1` in the table (roam.js, `bulk`: chest and hips are told instead of one circle in the middle) and `see:'foe'` on the skin. `node hides.mjs --go walk|wade|behind`: five of them round him in the shallows cover some of him 27 to 31 % of the time, half of him 1 to 2 %, never longer than .3 s; it was open by .09 then, now by .97.
- **Let go** along the shore or inland it hisses once and goes home.

How often each blow is begun, and meets a hero who does not dodge (`node turns.mjs real 3|4|5`, 12 fights of 30 s for each of six ways of moving; the trial table alone: `turns.mjs trial`):

| | snap | surge | slap |
|---|---|---|---|
| 3 stalkers | 55 % of all, meets 67 % | 25 %, 56 % | 21 %, 81 % |
| 4 | 55 %, 72 % | 22 %, 53 % | 22 %, 73 % |
| 5 (two at once) | 52 %, 74 % | 16 %, 53 % | 32 %, 64 % |
| 4, the trial table without `Mind` | 43 %, 77 % | 31 %, 36 % | 27 %, 75 % |

## Measured
Feet (`node slide.mjs feet`, 60 pictures a second, a foot counts from when it is set down until it is lifted; the claws' own rolling at the end of a step is in "most"):

| | a picture, mean | a picture, most | in one stance | stride | cycle |
|---|---|---|---|---|---|
| walk 2.2 m/s | 0.30 mm | 8.9 mm | 14 mm | 2.62 m | 1.19 s |
| walk 1.2 m/s | 0.19 mm | 8.9 mm | 12 mm | 1.95 m | 1.63 s |
| rush_sand 3.4 m/s | 0.50 mm | 8.9 mm | 13 mm | 2.92 m | 0.86 s |
| wade 1.6 m/s, 0.4 m of water | 0.23 mm | 8.9 mm | 13 mm | 2.16 m | 1.35 s |
| swim's speed 5.5 m/s, 0.4 m of water | 0.80 mm | 8.9 mm | 13 mm | 3.30 m | 0.60 s |
| walk 1.8 m/s, turning 0.9 rad/s | 0.42 mm | 8.9 mm | 12 mm | 1.43 m | 0.73 s |
| rush 3.0 m/s, turning 1.4 rad/s | 0.69 mm | 8.9 mm | 12 mm | 1.82 m | 0.57 s |

Any clip into any other (`node slide.mjs jumps`): every number finite, no joint changes its speed by more than 24 m/s in a picture (being killed in the water while lying on its back; most are far below). Left out, since the game never asks for it: a dead one that stands up again, a toppled one that goes on without get_up, get_up without having been toppled.

Reach (`node reach.mjs`), from the root standing still: jaws in the snap to 4.07 m, nose in the surge 3.3, tail in the slap to 3.68. With the hero's own half width: the 4.4, 3.3 and 3.9 of DINOSAURS.md, section 4. For it the body throws itself after the blow; the planted feet move at most 19 mm in one picture of the snap, 9 of the slap.

Eyes: `b.blink` and `b.lid` in `Stalker.eyes`. It blinks awake, stares while it winds up, shuts them as the jaws close and when it is struck, narrows them in the sun, and they stay shut in death. No clip turns or moves a lid.

Through itself (`node through.mjs`, share of the skin's corners of a part that lie inside another part at the worst of nine moments): walk none, wade 6 %, rush_sand 7 %. The rest is limbs pressed under a lying belly: surge_rest 29 %, get_up 28 %, die 24 %, die_water 22 %, sink 19 %, surge 18 %, surge_wind 16 %, swim 13 %, bask and float 10 %. The others none.

Cost of the bodies alone (`cost.mjs`, 2560x1440, High, from the game's camera, all of them moving; card at 0 % before the test): none 6.37 ms a picture, 5 of them +0.60 ms (script 0.77), 8 of them +0.85 ms (script 1.03). Measured before the lids and the longer lunges came; a second run after them was disturbed by other work on the card and does not count.

A pack hunting him by the rules (`rate.mjs`, 2560x1440, the Court with the stand-in water, card at most 6 % before the test, 31 December 2026): Medium none 8.8 ms a picture (114 a second), 5 of them 11.1 (90), 8 of them 11.7 (86); script 1.3, 2.7, 3.6 ms. High none 10.3 ms, 5 of them 11.0 (91 a second), 8 of them 10.4 (96); script 1.2, 2.5, 2.9 ms. One run each, and the turns differ by up to 4 ms: High's difference is lost in that.

## To look at it again
All out of sight, one at a time: `HERO_MODULES=<folder> TEST_LIMIT=90 node ..`
- `film.mjs out.mp4 --scene life|attacks --from 0 --to 8`, or `--every .5 --sheet 6` for a contact sheet. Scenes: `scenes.js`; the set with its flat water: `set.js` (a stand-in, not the shore's water).
- `pack.mjs calm|hunt|inland|ends out.jpg`: four of them under the real rules, with pictures and what has to hold (hiding, trunks, jumps, home again, ice, Fate, the Hand, death in water and on sand).
- `fight.mjs shore|one|two|three|four out.mp4`: played with keys and mouse, stepped and encoded picture by picture.
- `turns.mjs`: how often each blow comes, in Node. `rate.mjs [--tier High]`: what a hunting pack costs. `sketch.mjs`: poses as lines, without a browser.

## The polish (1 January 2027): what looked wrong, the worst first, and what was done
Looks only: no number of the rules, no wind-up and no moment of a hit changed; the reach is the same to the centimetre (4.08, 3.31, 3.68 m).
1. **It stood on the sea.** In half a metre of water its belly hung .46 m over the bed, clear of the water. Now it goes down into what it wades in (`WADES`, ramp in `want()`): belly .11 to .19 m over the bed in .3 to .5 m of water.
2. **Every dead one lay belly up on top of the water.** Three deaths on sand, three in the water, three after being thrown, and one that settles (`die_down`), chosen by the blow's direction and never the same twice running (`ENDS`, `BEFORE`). In the shallows they sink up to .19 m into the sand that is washed out from under them; afloat they rock on the swell.
3. **One thrown turned to face him in a single picture**, and one thrown again while on its back stood upright for a moment. It keeps the heading it has and spins out; the second throw goes on from how it lies.
4. **Heads went through neighbours**: `Herd.clears` bends the neck beside another's body or up over it, never while it strikes. Inside another, share of bodies x pictures: a hunt 5.3 to 1.4 %, by the cave mouth 17.2 to 2.6 % (single runs, `over.mjs`).
5. **All reeled alike.** From before the chest goes up and it sits, from behind the rump is driven under, from the side it bows round the blow (`shoved(s,f,b)`).
6. **Neighbours did not care.** A hit or a death near by makes them start, each after its own moment (`Stalker.shock`, `startles`).
7. **Out of the ice as if nothing had been**: it shakes and shivers (`thaws`).
8. **Same stance, same wait.** Six stances, five ways to lie in the sun, a carriage of its own for each (`STANCES`, `LIES`, `own`).
9. Lying on its flank its legs went through it; each is laid its own way now.
10. Lying still it trembled by 4 mm from one picture to the next (the ground let go and caught it again); now eased, under 1 mm (`still.mjs`).
11. Water ran off it only when it was all out: now also from belly, jaws and tail when it is half risen.

Measured after it: feet slide at most 14 mm a stance (28 mm turning on the spot), no joint changes its speed by more than 19.7 m/s in a picture. Through itself: die 23, 24, 18 %, die_water 26, 19, 13 %, get_up 22 %, toppled 5 %, bask 11 %, shoved none.
Cost. In Node, turn by turn against the old pose, five bodies: 0.09 to 0.11 ms a picture less; `clears` adds 0.01. In the game (`price.mjs`, Medium, rules and bodies, what the stalkers add to an empty place; card at 0 to 7 % before each): five +0.87 and +0.86 ms before, +0.83 now; ten +1.85 and +1.88 before, +1.62 now. Two further runs of now, made while the computer was busier (the empty place itself took 1.13 and 1.37 ms), gave +1.00 and +1.36 for five.

The sea: `own.sea.level(x,z)`, the water's height with its waves, is used as soon as the place has it (`Herd.rides`): whoever floats, living or dead, takes the mean of three points along itself, breast and hips each for itself, slowly. Without it the dead afloat rock by a made-up swell. Tint, collar and wake read the joints, so their names and the group's name `stalker` have to stay.

New here: `still.mjs` (does what lies still tremble), `over.mjs a.json ..` (heads in neighbours, from watch.mjs --data), `heights.mjs`, `all.mjs` (weapon cases), `price.mjs` (the pack's cost in the game, needs a quiet card), `cost2.mjs <old stalker-pose.js>` and `cost3.mjs` (cost in Node); `through.mjs` takes `clip:form:x,z,k`.

## Left to others
- **The real sea.** All the kind asks a place for is above. `own.water` and the foam rings are the stand-in's.
- **What the rules lack.** Depth and height of water (only the distance from its edge); ground that swimmers have and he has not (the kind wraps the pack's world for it); a word for hidden; the waiting ones' ring is drawn round him and towards the pack's ground instead of along the shore; neighbours are only seen within 2.4 m, too little for six metres of body; who strikes always turns to him first, so a blow with the tail needs a plan of its own.
