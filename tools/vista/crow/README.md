# The Scythecrow in three dimensions

`sh all.sh <folder>` makes `game/vista/assets/crow/crow.glb` from the painted game's sculpt (read out of `origin/feature/enemies-polish`, never checked out). How to use him: top of `game/vista/js/scythecrow.js`. To look at him: `game/vista/scythecrow.html` through any static server on `game/`.

| Script | What it does |
|---|---|
| `fetch.mjs` `model.py` | the sculpt and the scans; cloth, stake, scythes, rope, straw |
| `bake.py` (in Blender) `paint.py` | the light mesh with its maps; colour, normal, rough, metal, glow, and the order in which he burns |
| `assemble.py` `check.mjs` | joints, weights, loose threads, the glb; glTF validator |
| `test.mjs` | his lengths, events, reach and depth against the painted game |
| `shot.mjs` `stills.mjs` `film.mjs` `plain.mjs` | stills and films of the viewer; him in an ordinary three.js scene. Run them from `tools/vista` |

## States

Lengths and instants in seconds, the painted game's own. Events come through `onEvent(e => ..)` with `name`, `t`, `position`, and `sound` and `g` (the painted game's sound there and its loudness).

| State | Length | Events | Notes |
|---|---|---|---|
| `sleep` | loop | | stake .14 deep, eyes out, crows on his arms |
| `wake` | 1.05 | `wakes` 0, `crows_fly` 0, `pulls_free` .75 | |
| `idle` | loop | | |
| `move` | loop .54 | `hops` 0, `foot_down` .34 | the fight moves the root during the first .34, up to 2.5 m, linear |
| `hop` | .34 | `hops` 0, `foot_down` .34 | one hop, when the rest is yours (.20, below half health .13) |
| `drill` | 1.00 | `drill_in` 0, `blades_open` .22, `bites` .10 .30 .50 | .80 deep. Below half health `speed: CROW.furyDrill` |
| `drill_quick` | .72 | the same at .72 of the time, `blades_open` .12 | after a leap |
| `feint` | .58 | as `drill`, then `hat_drops` .58 | the same picture as `drill` until the hat drops. Then `leap` |
| `leap` | .62 | `leaps` 0, `lands` .62 (radius .95) | the fight moves the root, eased; he rises 2.1 m |
| `spin` | .66 | `strike_opens` 0 (safe 1.42, edge 2.85), `strike_closes` .66 | ask `over(x, z, r)` every frame. `speed: CROW.furyTurn` below half health |
| `stuck` | 1.50 | `stuck_begins` 0 (soft 1.5), `tug` .60 1.08, `stuck_ends` 1.50 | |
| `recover` | .20 | `pulls_free` 0 | cooldown after it is the fight's: .55, fury .30 |
| `die` | about 4 | `falls`, `knocks`.., `lies_still`, `burns` 1.7 later, `gone` 1.4 after that | `play('die', {x, z, away, lift})`. The length is returned |
| `hit` | .45 | | new. The painted game never stops him: `flinch(x, z, k)` is the painted answer to a blow, over any state |
| `stagger` | .72 | `reels` 0, `foot_down` .30 | new, for a fight that wants it |

One state runs into the next: when `ended` is set, `play(next, {at})` with what was left of the frame.
