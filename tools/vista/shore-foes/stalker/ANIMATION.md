# The Surf stalker, animated: handover

The interface is written at the top of `game/vista/js/stalker.js`. This note is what was measured, how to look at it again, and what is left to others.

| File | What |
|---|---|
| `game/vista/js/stalker.js` | the body, the herd and the kind for the roaming rules (default export) |
| `game/vista/js/stalker-pose.js` | feet, trunk, neck, sail, belly, tail, water |
| `game/vista/js/stalker-clips.js` | the tables: lengths, keys, gaits, moments told |
| `game/vista/js/stalker-alive.js` | breath, restlessness, own dice, springs |

No clip is a recording. A table says what the animal wants, every part follows with its own weight, and the feet are set on the ground by how the root really goes.

## To put it in the game
In `game/vista/js/roam-places.js`, in KINDS, instead of the stand-in: `stalker:()=>import('./stalker.js')`. Not done here: that file is shared.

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

Cost (`cost.mjs`, 2560x1440, High, from the game's camera, all of them moving; card at 0 % before the test): none 6.37 ms a picture, 5 of them +0.60 ms (script 0.77), 8 of them +0.85 ms (script 1.03). Measured before the lids and the longer lunges came; a second run after them was disturbed by other work on the card and does not count.

## To look at it again
All out of sight, one at a time: `HERO_MODULES=<folder> TEST_LIMIT=90 node ..`
- `film.mjs out.mp4 --scene life|attacks --from 0 --to 8`, or `--every .5 --sheet 6` for a contact sheet. Scenes: `scenes.js`; the set with its flat water: `set.js` (a stand-in, not the shore's water).
- `roam.mjs out.jpg`: four of them under the real rules on the Court. `sketch.mjs`: poses as lines, without a browser.

## Left to others
- **Rules.** `apart` 2.2 m in `roam-trial.js` lets bodies of six metres stand in one another; about 3.5 to 4 looks right. Being seized plays `hurt`, not the clip `held`. The table's `at` (when a blow lands, seconds into the strike) comes from the body: snap .08, slap .15. `roam-trial.js` still has the first reaches (3.8, 7.5, 3.4); the kind in `stalker.js` puts the final ones over them.
- **Water, sand, sound.** Everything needed is told through `s.on(fn)`; `s.pour` and `s.at` say how much water runs off it and from where. Nothing of it is drawn or sounded here. The kind asks the place for `place.sea`.
