# The Drowned Steps in the open world: where the work stands (2 January 2027)

## Done, and seen running in world.html without the town (`?town=0`), High, 14.6 h
- `gpu/steps-wild.js` is the set in pieces; `js/steps-patch.js` is only its door: `steps(as, land, world, env)`. It no longer uses `gpu/wild/patch.js`, so nobody asks for `assets/world/places/drowned-steps.bin` any more: that file is not needed.
- It gives: `id` 'drowned steps', `at` [-1610,1327.5], `half` [90,47.5], `box`, `what`, `state` far > comes > waits > stands (or broken), `step(p)`, `early()`, `closed(x,z,pad)`, `away(p)` (metres from its rim), `parts`, `copies(x,z)`. Once it stands `land.ground` carries him, and `world.place` has `slab(x,z)`, `depth(x,z)` in metres, `setTide(0..1)`, `tides`.
- Asked for at 560 m (places.js, FETCH). One after the other: files, models, leaves, ground, lighter copies, shaders, sea, set in. Two workers do the heavy part (`js/steps-worker.js`, `gpu/unbake.js`); the rest waits for the next picture after 4 to 24 ms.
- New: `assets/steps/wild.bin` (written by `lay.mjs`), `js/steps-net.js`. `gpu/baked/steps.bin` is baked anew and fits Agent 188's Last Step and walls.

## Half done
- WHO WADES: in here only bodies told through `world.own.known` stir this sea. The Hermit's feet, humps and splashes go to the country's wake and are not seen. The change is written but was never run: `git show ac7ee53d:game/vista/gpu/steps-wild.js` (`stirs`, `met`, `place.sea`). Take that version, then look at him.
- `place.reach(p)`, which Agent 186 names, is not there: `away(p)` is the distance this set has.

## Not begun
- The hint of the island: white sea birds that fly out to it and come back along the sunken road, with real shadows. Only thought out.
- High tide: bare sand behind the far rim of the Last Step (`gpu/steps-paint.js`, the last lines of `stone`: sand from 1.17 of the crest outward).
- Light on the wave scroll under the haulers, and on the three people under the waves.
- `props/frieze.py` must be retired (with `thin.mjs` it would bring the old walls back). `README.md` and `assets/steps/CREDITS.md` still name the old sources; they are now `tools/vista/green/steps.py`, `steps_mouth.py`, `steps.mjs`. Comments in `place-steps.js`, `steps-tide.js`, `steps-sea.js`, `steps-paint.js`, `land.mjs` still call `steps-patch.js` the join.

## Next step
Take the `stirs` version, open world.html WITH the town, walk down the stair, wake the Hermit, and see his wave in this sea. The head of the Hermit needs no file of its own: `body.enter` joins it to `world.solid`, so `packs.js` warms and hides it with him.
