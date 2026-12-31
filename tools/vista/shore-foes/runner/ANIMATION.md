# The Carrion runner, animated

The interface is written at the top of `game/vista/js/runner.js`. Nothing in the game loads it yet.

| File in `game/vista/js/` | What |
|---|---|
| `runner.js` | the body as the rules see it: `create`, `Runner`, `travel`, `CLIPS` |
| `runner-clips.js` | the key tables, one per clip (names and lengths of DINOSAURS.md, section 3) |
| `runner-pose.js` | feet, legs, neck, tail, the limp body, the blends |
| `runner-alive.js` | breath, weight, glances, blinks; its own dice for each one |

To look and to measure (all in this folder, `HERO_MODULES=<node modules folder>`):

- `yard.mjs` films or takes stills in the real fight page (hero, sword, sand; the Beast hidden). `scenes.js` says who does what, `yard.js` leads them. This is a film set, not the pack's mind.
- `slide.mjs` how far the skin slides on the sand in a footfall. `pose.mjs [--all]` every clip, every clip after every other. `knee.mjs` knees against the back.
- `cost.mjs` none, 12 and 24 at 2560x1440.

**How big it is** stands once, in `SIZE.runner` (`game/vista/assets/shore/foes/body.js`, 1.3). The poses are made in the metres of the file; the size comes in on the way from and to the world, at the hips, in `travel()` and in the length of a stride. Change the constant and strides, footfalls and reaches follow. At the same speed a bigger one takes longer strides, not faster ones: legs k times as long swing the square root of k slower.

| At 1.3 | Stride | Time |
|---|---|---|
| walk 1.6 m/s | 1.5 m | .97 s |
| run 7 m/s | 3.5 m | .50 s |
| circle 2.4 m/s | 1.6 m | .65 s |

Measured on 31 December 2026 at 1.3: slide in walk, run and circle .03 to .19 cm a footfall (median), worst .25; .31 and .44 while turning. Cost at the FIRST size (1.0), High, 2560x1440, card idle before the test: 12 cost .60 ms a picture, 24 cost 1.34 ms (script .91 and 1.69 ms). At 1.3 the script does the same work; the picture has not been measured again, the card was busy.
