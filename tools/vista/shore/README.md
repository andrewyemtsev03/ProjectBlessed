# The Lost Shore (place `shore`)

The first place to roam in: a sunlit beach of the first days of the world, 190 m long, after `design/approved/place-lost-shore.png`. Open it with `gpu-fight.html?place=shore` (nobody to fight yet; name in the `?demo=1` row: The Lost Shore) or `gpu.html?place=shore`.

## Where it stands

**Done: the plan of the whole shore and the sample corner, the temple forecourt.** The land (heights, water, where one can walk) is laid out for all of it, and `lay.mjs` finds a way on foot to every anchor. Planted, dressed, looked at and walked with keys is only the forecourt. **Not built yet:** jungle, rocks, fallen tree, nests, tide pools, cave, driftwood everywhere else. The rest waits for the owner's word on the corner. **Open:** no baked file yet (`gpu/baked/shore.bin`), so the place loads slowly and draws every triangle; how fast it runs has not been measured.

## For whoever brings life into it

`game/vista/assets/shore/anchors.json`, also `place.anchors`. Metres, Y up, x along the shore (east +), z toward the sea. Written by `lay.mjs` out of `plan.mjs`; change them there.

- `start` `{position, rotationY}`
- `pack` 7, each `{id, position, radius}`
- `lone` 3, each `{id, position, radius}`: room for a big beast to fight
- `chest` 6, each `{id, position, rotationY}`: hidden, never seen from the open beach

`place.ground(x,z)` is the height of the ground, `place.under(x,z)` what a foot treads on: `sand`, `water` (deeper than 5 cm) or `slab` (the temple). `place.land.pick('W',x,z)` is how many metres one can still walk before thicket or deep water, `pick('L',..)` the height of the still water, `pick('S',..)` metres inland from the sea.

## Files

| | |
|---|---|
| `js/place-shore.js` | the place: what stands where, walking, views, camera |
| `js/shore-land.js` `js/shore-plants.js` | the ground as numbers and meshes; every plant, leaf by leaf |
| `gpu/shore.js` | the day: sun, sky, shadows, wind, sea and air put together |
| `gpu/shore-sun.js` | two shadow maps, the fine one goes along with the hero |
| `gpu/shore-sea.js` `wgsl/shore-sea.wgsl` | sea, surf, river: depth colour, refraction, foam that runs up and falls apart. Writes its own motion, so that the smoothing over time does not smear it |
| `gpu/shore-paint.js` | sand (dry, damp, wet, ripples, tracks) and weathered stone |
| `gpu/shore-plants.js` `wgsl/shore-cull` `shore-frond` `shore-leaf` `shore-leaf-shade` | leaves: sorted out on the card, bent by the wind, light through them |
| `gpu/shore-dust.js` `wgsl/shore-dust.wgsl` | what his feet throw up: dust, damp crumbs, drops |
| `gpu/wgsl/shore-thru` `shore-fill` | light and shade between the leaves; light from the bright sand |
| `js/fight-shore.js` | nobody: the fight page needs somebody to wait for |
| `assets/shore/` | written by the tools below |

## Tools

All wait for `HERO_MODULES=<folder with node_modules>` (sharp, gltf-transform, meshoptimizer) unless it says otherwise.

- `plan.mjs`: **every measure, by hand.** `land.mjs` works the ground out of it. `node lay.mjs` writes `land.bin` and `anchors.json` and checks that every anchor can be reached; `node plants.mjs` writes `plants.json` (neither needs modules). `node map.mjs <out.jpg>` draws the plan.
- `water.mjs`, `sand.mjs <photographs>`, `leaves.mjs`: the small pictures of sea, sand and leaves.
- `props/`: from a Tripo sculpt to the game's model (`raw`, `fit`, `thin`), a look at it without a window (`look.py`). `TRIPO.md`: every generation. `art/`: the painted pictures they were made from.
- `node play.mjs <pictures> open|temple|sea|round|act|dash`: he goes about with real keys, one part per call. `node strip.mjs <out.jpg> <view> x y w h`: the surf in motion.
- Pictures: `QUERY="place=shore" TIER=Medium SIZE=1920x1080 FRAMES=60 WAIT=80000 TEST_LIMIT=90 node tools/vista/gpu/shot.mjs <folder> entry landing surf ..`, views in `js/place-shore.js`. Baked light: `NODE_PATH=<folder with node_modules>/node_modules node tools/vista/gpu/bake.mjs shore` (it wants `meshoptimizer`; without it the script dies and leaves the studio's browser lock behind), after anything that stands there has changed.
- `DIRECTOR_BENCHMARK=1 TIER=High SIZE=2560x1440 PACK=8 node measure.mjs entry surf`: what a picture costs, alone and with eight frozen dead walking round him in place of a pack. Written, not run yet.
