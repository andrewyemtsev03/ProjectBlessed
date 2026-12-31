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

Measured on 31 December 2026: slide in walk, run and circle .10 to .19 cm a footfall, worst .31 (.39 while turning). High, 2560x1440: 12 cost .60 ms a picture, 24 cost 1.34 ms (script .91 and 1.69 ms); card idle before the test.
