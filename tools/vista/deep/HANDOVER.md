# The Swallow in black glass: where it stands (Agent 194, 2 Jan 2027)

See it: `world.html?at=-1628.2,1320.6&under=1`, walk in under the standing wave. One look from a script: `swallow-look.mjs` (its head says how).

## What is there

| Piece | |
|---|---|
| `glass_bed` | the whole way in eleven pieces of 12 m: the stair the carvers cut, frozen folds, eight ribs with their veins, the lip over the drain, the fluted wall up the screen, and on the eye's side glass that runs out and down into the dark |
| `glass_funnel` | the drain, wound like a shell; where no way runs (east) it stands up as the wall of the hollow |
| `glass_foot` | the rock under the standing wave, round the grey block of `js/deep/mouth.js` |
| `glass_hewn` | the last hewn step: three pale flags with two waves cut along their edge. It took the place of the Shore's stair |
| `glass_lamp` | a lamp of the Watch: crooked post, bronze bowl, a hood against the wind |

Files: `js/deep/swallow.js` (the stretch), `swallow-line.js` (its line, shared with the carving), `glass.js` (the surfaces, for every stretch of the Breath), `tools/vista/deep/glass.py`, `glass_things.py`, `glass.mjs`.

**The colours in these files are masks**, not colours: red how lit, green how thin the glass, blue how much is rough rock, alpha where foam hangs. `glass.js` wears them. Without it they look wrong.

## To carve it again

`glass.mjs line <folder>`, `glass.py <folder> [bed] [funnel] [foot] [hewn] [lamp] [grain]`, `glass.mjs <folder> [glass_bed] ..`, then `kit.mjs`. All of it takes under a minute. It has to be done whenever a point, a rib, a width or the stair in `swallow-line.js` changes. `js/deep/breath.js` walks the line of the SHEET: change `stretches.json` with it.

## The next stretch, the Glass Throat

1. A `throat-line.js` like `swallow-line.js` (10 m wide, 12 m round the wide throat) and its name in `glass.mjs line`. `sculpt_bed` has the Swallow's own things in it: the stair (`S0,S1`), the flags (`G_TOP`), the lip over the drain (`IN_`, `far`), where the wall begins (`wallness`). Give these as settings; the folds, ribs, veins, flutes and masks stay.
2. On the eye's side it wants the channel: the bed falls off there, not the drain's lip. That is `LOW`, which already takes over in the Swallow's last 20 m.
3. At the joint both edges have to meet: the Swallow's sides end at metre 135.7 as carved. Carve the throat with the same seeds and a shared `s` (start at 135.7), then flutes and folds go on without a seam.
4. `glass_drop` (the stopped drop) is its landmark and is not made.
5. `glass({assets})`, `wears`, `sea(B,s)`, `step()` in `glass.js` are all the surface asks for.

## The torch's shade
- `swallow.js` hands the coarse copies of `glass_bed` to the torch as `InstancedMesh` of one copy each, with an unseen material (made unseen again in `enters`, the engine gives lists a new one). Instanced, not plain: `gpu/shadows.js` asks a plain mover only in the faces within 1.9 m of its middle; these pieces are some twenty metres long.
- Known, not ours: on the upper stair the torch's light ends in a hard straight edge. It is the Shore's baked stone (`Shadows.boxes`), which still lies over the stair in the torch's map. With `boxes=()=>0` the edge is gone, with our shade hidden it stays. The engine should leave out the Shore's stone while he is under.
