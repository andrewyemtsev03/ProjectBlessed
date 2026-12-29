# The Scythecrow in three dimensions

`sh all.sh <folder>` makes `game/vista/assets/crow/crow.glb` from the painted game's sculpt (read out of `origin/feature/enemies-polish`, never checked out). How to use him: top of `game/vista/js/scythecrow.js`. To look at him: `game/vista/scythecrow.html` through any static server on `game/`.

| Script | What it does |
|---|---|
| `fetch.mjs` `model.py` | the sculpt and the scans; cloth, stake, scythes, rope, straw |
| `bake.py` (in Blender) `paint.py` | the light mesh with its maps; colour, normal, rough, metal, glow, and the order in which he burns |
| `assemble.py` `check.mjs` | joints, weights, loose threads, the glb; glTF validator |
| `test.mjs` | his lengths, events, reach and depth against the painted game; the band on the ground, the scythes of the fallen, the burning, and what a frame costs |
| `play.mjs after` | what the player sees: the game camera at 17.3 m, the hero beside him, in every state, and one sheet (`shots/after/sheet.jpg`). `shots/before/` is round one, from the same places |
| `trap.mjs` | the field trap in the serpent's field, see below |
| `shot.mjs` `stills.mjs` `film.mjs` `plain.mjs` | stills and films of the viewer; him in an ordinary three.js scene. Run them from `tools/vista` |
| `planted.mjs` | the planted ones in the real fight page (`--enemy crow`: the one in the field): where they stand, that nothing but a blow sets them off, when the steel is there, that Space gets him out. `keys`: with a real mouse and keyboard while the game runs |
| `planted-film.mjs` `planted-stills.mjs` | the same blow stayed for and rolled away from, through the game camera; pictures in `shots/planted/` |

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
| `die` | about 4 | `falls`, `knocks`.., `lies_still`, `burns` 1.7 later, `gone` 1.4 after that | `play('die', {x, z, away, lift})`. The length is returned. The scythes fall out to both sides and lie flat |
| `hit` | .45 | | new. The painted game never stops him: `flinch(x, z, k)` is the painted answer to a blow, over any state |
| `stagger` | .72 | `reels` 0, `foot_down` .30 | new, for a fight that wants it |

## The field trap

`createScythecrow({assets, birds: false, fieldTrap: true, seed})`: the same body as a dead thing on a planted stake. `enter(world)` joins a running world (then `await VISTA.g.ready()` before the next picture), `leave(world)` takes it out, `update(dt, {wind})` every frame.

- `idle` and every other state is stillness. The root is yours and he never moves it. Wind moves cloth, straw and rope ends only, no joint. No lamp, no eyes, no arcs, no band on the ground.
- `spin` is one level cut: exactly 360 degrees in `CROW.turn`, `strike_opens` 0, `strike_closes` .66, `over(x, z, r)` and `sweep` as for the boss. Steel passes 1.3 to 1.65 m above the ground, tips at 2.6 to 2.7 m. `over()` answers true from the first frame for whoever stands where a blade hangs: a warning before it is the rules' business. Afterwards he runs out and hangs still by himself, whether `idle` is played or not (about 2 s, the last centimetres 4 s).
- `drill`, `drill_quick`, `feint` strain a little against the stake for their length: a creak to play before `spin`, if a warning is wanted.
- What several share: file, straw, sorted points. What each has: joints, springs, buffers. `seed` makes them hang differently; without it they count themselves.
- `node crow/trap.mjs name:js ..` (from `tools/vista`) plants five round the serpent in the real fight page, takes stills and films (`film-name:`); `--old 1` plants the boss's body instead. Pictures: `shots/trap/`.

## To be read from above

What tells him apart at the game's distance is painted into him: a black hat, pale sacking on body and arms, bleached straw, dark cool wool below the rope, and scythes whose rust stays at the spine while the bevel is ground bright. No light of his own but his eyes.

- `crow.effects` is light in the air, plain additive triangles with their colours in the points: `steel.arcs` follows the blades through `spin`; `steel.floor` is the band on the ground from 1.42 to 2.85 m, filling outward during `drill`, `drill_quick` and `feint` (the same in all three, so it does not give the feint away), whipped up where a blade has just passed. Under his hat the ground stays quiet. It adds itself beside him; with surfaces of your own (`ctx.material`) you add it, or leave it.
- `crow.burning` is how he burns, as plain numbers, renewed every frame: `k` 0..1 how far, `heat` 0..1 how fiercely just now, `x y z` the middle of it, `points` 16 of `{x, y, z, k}` in the world, from hem to hat, `k` how fiercely that spot burns. The Vista hangs six of its own fires on them and moves the lamp of his eyes there. Smoke is the fight's.
- `crow.lamp` is the fire behind his eyes: under the brim before his face, colour `[1, .20, .018]`.
- `scythecrow-gl.js` holds all that belongs to the Vista's WebGL renderer. Another renderer leaves it out.
- `update(dt, {wind, seen: false})` skips the bending of cloth and straw while he is off the screen.

One state runs into the next: when `ended` is set, `play(next, {at})` with what was left of the frame.
