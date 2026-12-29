# The giant's cut with the grown Thorn-iron blade: a sample

One blow with both hands, at three speeds to choose from, for looking at before anything of it goes into the game. Nothing in `game/` is changed, and nothing in `game/` uses this folder. No wounds, no charge, no sound of its own; the serpent sleeps.

    node tools/vista/hero/giantblade/serve.mjs        prints an address (needs no packages)

| Key | |
|---|---|
| 1, 2, 3 | Quick, Middle (on load), Heavy. The line at the bottom says which, and its times. In the middle of a cut the choice is kept for the next one |
| click, Space | the cut, toward the cursor. Once he carries the blade home, another one follows this cut without a pause; a click before that does nothing |
| W A S D | walk. From the same moment on he may walk away from the cut |
| V, T | from near by; a quarter of the speed |

The camera is the game's own.

| File | What |
|---|---|
| `cut.js` | the move itself: keys, the three time tables (`BEATS`), and a solver that sets his whole body for arms of the giant's length. A function of the time only |
| `hull.json`, `hull.mjs` | the blade's outline, so that it lies on the ground and not in it |
| `page.js`, `serve.mjs` | the preview: the game's fight page with `BoneWear` (thornblade, grow 1) and `cut.js` over his clips |
| `check.mjs` | `30\|60\|120 quick\|middle\|heavy [out.json]`: times, grips, wrists, ground, body, feet, size, from the corners the graphics card has drawn, for a whole cut and for one he walks out of. `same a.json b.json c.json`: the three rates against each other |
| `play.mjs` | plays it with keys and mouse on the clock of the wall: all three speeds, clicks too early, walking off, the next cut, T, V |
| `measure.mjs` | `rig.json [quick\|middle\|heavy]`: the joints without a browser |
| `film.mjs`, `look.mjs` | films (`--beat quick\|middle\|heavy`) and stills |

The scripts except `serve.mjs` want `HERO_MODULES` (see `../modules.mjs`).

## The three speeds (seconds after the click)

| | 1 Quick | 2 Middle | 3 Heavy | |
|---|---|---|---|---|
| `grip` | .10 | .17 | .26 | the left foot is down, he has turned to the aim |
| `free` | .17 | .28 | .42 | the point leaves the ground |
| `top` | .31 | .49 | .73 | over the right shoulder |
| `drive` | .44 | .70 | 1.02 | the blade comes down |
| `hit` | **.55** | **.85** | **1.20** | on the ground, and stops dead; the fight stands still for .05 |
| `loose` | .76 | 1.06 | 1.48 | he may walk off, or click for the next cut |
| `end` + .05 | **1.30** | **1.80** | **2.50** | the whole move |
| walks off at once | 1.15 | 1.58 | 2.20 | the blade home |

The poses are the same in all three; each has its own times, they are not one another stretched. The way down from over his head is .11, .15 and .18, so the blow is hard in all three. To make another speed, add a row to `BEATS`.

When he walks off, his legs go at once and the arms bring the blade home on the way it was going, half as fast again (`HURRY` in `page.js`).

## Why the wrists are straight

His own two-handed clips are made for arms of half a metre. Hung on arms of 1.3 m they left the left fist to be bent round the grip by up to 150°. Here the fists and the blade are set first, and shoulders, elbows and forearms are found from them, the hand turned about the grip to where the wrist is straightest. `BoneWear` is untouched: his bones already stand so that it has nothing to mend, and it alone applies the 1.1.
