# The giant's cut with the grown Thorn-iron blade: a sample

One heavy blow with both hands, for looking at before anything of it goes into the game. Nothing in `game/` is changed, and nothing in `game/` uses this folder. No wounds, no charge, no sound of its own; the serpent sleeps.

    node tools/vista/hero/giantblade/serve.mjs        prints an address (needs no packages)

Click or Space: the cut, toward the cursor. W A S D: walk. V: from near by. T: a quarter of the speed. The camera is the game's own.

| File | What |
|---|---|
| `cut.js` | the move itself: keys, and a solver that sets his whole body for arms of the giant's length. A function of the time only |
| `hull.json`, `hull.mjs` | the blade's outline, so that it lies on the ground and not in it |
| `page.js`, `serve.mjs` | the preview: the game's fight page with `BoneWear` (thornblade, grow 1) and `cut.js` over his clips |
| `check.mjs` | `30`, `60`, `120`: grips, wrists, ground, body, feet, size, from the corners the graphics card has drawn. `same a b c`: the three rates against each other |
| `play.mjs` | walks, turns and cuts with keys and mouse |
| `measure.mjs` | the joints without a browser |
| `film.mjs`, `look.mjs` | films and stills |

The scripts except `serve.mjs` want `HERO_MODULES` (see `../modules.mjs`).

## The move (4.11 s)

| from | |
|---|---|
| 0 | the left foot goes out, stamps at .42 |
| .42 | he gets down behind the weight and pulls; the hilt comes up, the point stays on the ground |
| .98 | the point leaves the ground, over the right shoulder by 1.42, hangs to 1.60 |
| 1.60 | hips, chest, blade: down across to his left, on the ground at 1.98 |
| 2.58 | he wrenches it up, carries it back over and lets it down at 3.80 |

## Why the wrists are straight now

His own two-handed clips are made for arms of half a metre. Hung on arms of 1.3 m they left the left fist to be bent round the grip by up to 150°. Here the fists and the blade are set first, and shoulders, elbows and forearms are found from them, the hand turned about the grip to where the wrist is straightest. `BoneWear` is untouched: his bones already stand so that it has nothing to mend, and it alone applies the 1.1.
