# The Bottled Hand: what was wrong with its movement, worst first (31 December 2026)

Played twice with real keys and the mouse (`keys.mjs`, a player who sees everything 230 ms late): torch and longsword, then the Thornblade. Measured without a page over eight fights of forty seconds (`rates.mjs`), at 60 pictures a second.
**Jump**: how much the speed of a part changes from one picture to the next. Animation and effects only: health, harm, the length of every tell and every place it stands in are what they were (`rates.mjs --same`: the old and the new fight, moment for moment).

| | What one saw | Measured before | Now | What was done |
|---|---|---|---|---|
| 1 | **The five taps.** It turns after you while its nails stay where they were: fingers were wound round the palm, drawn out straight, dragged over the stone. The tell was a crumpled fist | nails slide .36 m (.69 m at an uneven rate), .73 m out of reach | .21 m, .24 m | a finger that taps comes down in its own place; one that is dragged takes a short step. Palm and bottle go down with every tap |
| 2 | **It comes down without weight.** 24 m/s to nothing in one picture, nails .32 m under the floor, a few white dabs of snow a moment later | palm jumps 47 m/s, nails .32 m under | leap 12 m/s, landing 17 m/s, nails only as deep as they are driven in (.09 m) | it is late off the ground, comes down past its place and is pressed over its nails; the dust goes outward in that moment and is gone in half a second; the bottle flares |
| 3 | **Its death.** The bottle burst in the air, about 2 m over the stone, .13 s after the blow; the drops hung there like confetti; bottle and palm snapped round. Steam and light of the spill stood for nine seconds, long after the body had gone | bottle jumps up to 49 m/s | 13 to 21 m/s | it falls over backwards and the bottle breaks where it strikes the floor, .25 to .37 s after the blow. Glass and drops fall. Steam and light end with the body |
| 4 | **It threw up snow in a closed room of bone** | | none of its own | under a roof its dust is dry stone, in the ravine still snow |
| 5 | **The run.** Fingers waited for each other until they were drawn out, then folded back under their own knuckles | slides .53 m, a finger bone turns 177 degrees in one picture | .20 m, 130 degrees (once in eight fights) | a finger at the end of its reach steps at once, swings out round its knuckle, never folds under it |
| 6 | **The grab.** Palm and bottle were thrown round in one picture | bottle 62 m/s | 46 m/s | softer springs; it stays quick, it is a strike |
| 7 | **After the throw** it hung in the air flat as a board and stood | | | the fingers reach down for the stone, and it lands with dust and a step |
| 8 | **Blows** hardly moved it | the palm only tilted | shoved .14 m | the palm is shoved over standing nails |

`shots/polish-1-taps.jpg`, `-2-landing.jpg`, `-3-death.jpg`: before above, now below, all from the camera of the game.

## Left as it is

- A quick step at a run (6.6 m/s) still turns a finger by up to 130 degrees in one picture at 60: it takes .075 s, which is the painted game's number.
- When a post hides you while it taps, its mark moves to where it would land, and that can be under itself. That is a rule.
- White snow still flies in the ossuary when the *hero* is struck or falls, and under the rings of any blow: `Show.burst`, `boom` and `update` in `js/fight-show.js`, shared by all fights.
- The clips inside `hand.glb` are the old ones. The game never plays them; `bake.mjs` and `build.mjs` would renew them (they need the raw sculpt).

## Tools

- `rates.mjs [--fps 60|mix] [--js folder/] [--same folder/]`: the numbers above, offline, five seconds.
- `keys.mjs [--hands torch+longsword | --hold thornblade] [--film out.mp4]`: a fight with real keys.
- `wins.mjs [--n 30] [--old folder]`: how long it lasts and how often a human-like player wins.
