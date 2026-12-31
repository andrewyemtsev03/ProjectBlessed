# The Lost Shore (place `shore`)

The first place to roam in: a sunlit beach of the first days of the world, 210 m from end to end, 7400 m² to walk on, after `design/approved/place-lost-shore.png` and `design/shore/DINOSAURS.md` (section 8: who lives where). Open it with `gpu-fight.html?place=shore` (nobody to fight; name in the `?demo=1` row: The Lost Shore), `gpu-fight.html?roam=shore` (the roaming rules with whoever is in `js/roam-places.js`) or `gpu.html?place=shore`.

## Where it stands

**Done:** the plan of the whole shore, its ground (heights, water, where one can walk), the sea with surf all along it, and the sample corner, the temple forecourt, planted and dressed.
**Not built yet:** jungle, rocks, rib cage, fallen tree, nests, tide pools, cave and driftwood everywhere else. There the ground is bare. In `anchors.json` whatever is planned and does not stand yet says `built:false`; nothing invisible blocks the way in its place. The rest waits for the owner's word on the corner.

## For whoever brings life into it

`game/vista/assets/shore/anchors.json`, also `place.anchors`. Metres, Y up, x along the shore (east +), z toward the sea, `rotationY` 0 looks toward +z. Written by `lay.mjs` out of `plan.mjs`; change them there. Everything stands in the order of DINOSAURS.md, section 8.

| | |
|---|---|
| `start` | `{position, rotationY}` |
| `pack` 7 | `{id, position, radius, kind, size, late?}`: `cove_end` 4 runners, `long_beach` 12 runners, `forecourt` 4 flyers, `river_mouth` 3 stalkers, `glade` 8 runners, `headland` 6 flyers, `cave_mouth` 5 stalkers. 24 m and more from each other |
| `lone` 3 | `{id, position, rotationY, radius, kind}`: `surf` Club-tail, `nests` Club-tail, `lair` Tyrant. 12 m of clear ground round each |
| `chest` 6 | `{id, position, rotationY}`: `sandbar`, `plinth`, `glade`, `cave`, `nests`, `fallen_tree`. None can be seen from the open beach |
| `mouths` | where the stalkers live: the shallows, and seaward of them the `trough` (`line`, `half` its width, `depth`) |
| `perches` | for flyers: `position` (the ledge itself), `rotationY`, `on`. `seen`: he sees an animal sitting there from the sand up to so many metres before it; 0: never, by the game's camera (the top of the gate) |
| `carcasses` | the rib cage of the long beach, the fish of the cove: `position, rotationY, size`, which `pack` feeds on it |
| `stops` | two rocks and a dead tree on the rim of the lair for the Tyrant to run into: `radius, height`. The rule in `fight-great.js` finds them by itself once they stand: not to be walked on, and more than .7 m high |
| `nests` `fallen_tree` `pools` `tracks` `temple` `water` | what they say. The nests are `solids` already |

`place` answers (x, z in metres):

- `ground` height. `under` what a foot treads on: `sand`, `water` (deeper than 5 cm), `slab` (the temple).
- `water` metres to the edge of sea or river, below 0 in the wet: what the packs' leash counts from. `depth` how deep the still water is, 0 on dry land. `sea` how high it stands there: `js/stalker.js` asks for it and rides at the right depth by itself.
- `swim` more than 0 where a swimmer can still go: over the shallows and out into the troughs, where he cannot follow (they are 1 to 1.2 m deep). **The rules do not ask for it yet**: they keep every creature on the hero's walk map, so nobody lies in wait in the trough so far.
- `land.pick('W'|'L'|'S'|'H',x,z)` metres one can still walk; level of the water; metres inland from the sea; height without prints.

**The water follows bodies by itself.** Whoever is told to `world.own.known(root)`, as every body is, makes waves and froth from then on: the stalker by its spine from snout to tail, the others by their feet, the hero as well. Lying still or going under slowly it makes none. Only what no body does has to be called, on `world.own.sea.wake` (`gpu/shore-wake.js`): `hump(x,z,.9,.45,dt)` every picture while the water swells before a surge, `drop(x,z,r,k,f)` when something falls in, `froth(x,z,r,f)`.

## Files

| | |
|---|---|
| `js/place-shore.js` | the place: what stands where, walking, views, camera |
| `js/shore-land.js` `js/shore-plants.js` | the ground as numbers and meshes; every plant, leaf by leaf. The great prints are seven steps made by hand (`STEPS`), taken in turn, left and right. The tiles of sand are `userData.whole`: the bake leaves them alone, for thinned out they show a crease where two of them meet |
| `gpu/shore.js` | the day: sun, sky, shadows, wind, sea and air put together. **The sun stays at 45° or higher**, for the shadow of a flyer is the warning before it dives and has to lie inside the picture: it begins at 51° (14:36), sinks to 46° within fifty minutes of play and stays there (`LAST`; the key N still turns the hours). `soft` .018, half the light's width: the shadow of one who hangs high is soft and grows sharp as he comes down |
| `gpu/shore-sun.js` | two shadow maps, the fine one goes along with the hero |
| `gpu/shore-sea.js` `wgsl/shore-sea.wgsl` | sea, surf, river: depth colour, refraction, foam that runs up and falls apart. Writes its own motion, so that the smoothing over time (`wgsl/taa.wgsl`) does not smear it. That pass keeps the dark of a body in the threads of foam it has gone over, so where somebody stood a frame ago (`tWas`) the foam says that it stands still, and stirred water begins afresh every eighth frame. Where a body stirs it the sun's glint falls on fine ripples: on the bare slope of a swell it would be one white patch. The surf comes in along the layer `S`, which takes the sandbar for a shore of its own and is rounded off farther out (`lay.mjs`) |
| `gpu/shore-wake.js` `wgsl/shore-wake` `shore-wake-at` `shore-stir` `shore-lean` | the small waves of whoever moves in the water: a square of 32 m that goes along with the hero, 6 cm a cell, 60 steps a second; asleep when nobody touches the water |
| `gpu/shore-paint.js` | sand (dry, damp, wet, ripples, tracks) and weathered stone. The sea bed that no wave ever bares is rough (.66): as shining as wet sand it asked for a mirror ray at every point under water (2.5 ms on High) and showed the sun a second time on the bottom |
| `gpu/shore-plants.js` `wgsl/shore-cull` `shore-frond` `shore-leaf` `shore-leaf-shade` | leaves: sorted out on the card, bent by the wind, light through them |
| `gpu/shore-dust.js` `wgsl/shore-dust.wgsl` | what his feet throw up: dust, damp crumbs, drops |
| `gpu/wgsl/shore-thru` `shore-fill` | light and shade between the leaves; light from the bright sand |
| `js/fight-shore.js` | nobody: the fight page needs somebody to wait for |
| `assets/shore/`, `gpu/baked/shore.bin` | written by the tools below. `assets/shore/foes/` is the animals' and not ours |

`land.bin`, on a grid of 20 cm: `H` height, `L` level of the still water, `S` metres inland from the sea (minus: out to sea), `W` metres one can still walk, `X` the same for a swimmer, `R` rock, `J` forest floor, `P` pebble.

## Tools

All wait for `HERO_MODULES=<folder with node_modules>` (sharp, gltf-transform, meshoptimizer) unless it says otherwise.

- `plan.mjs`: **every measure, by hand.** `land.mjs` works the ground out of it. `node lay.mjs` writes `land.bin` and `anchors.json` and says for every wish of DINOSAURS.md whether it is met (`needs.mjs`: distances, room, depth and width of the shallows and troughs, a way on foot to everything); `node plants.mjs` writes `plants.json` (neither needs modules). `node map.mjs <out.jpg>` draws the plan with the animals in their true size.
- `node foes.mjs <folder> name:js ..`: animals in the place through the game's camera, posed (`standing.json`) or alive, on land and in the water. `node stamps.mjs`: their poses and their look from above anew, when a body has changed.
- `water.mjs`, `sand.mjs <photographs>`, `leaves.mjs`: the small pictures of sea, sand and leaves.
- `props/`: from a Tripo sculpt to the game's model (`raw`, `fit`, `thin`), a look at it without a window (`look.py`); `heights.mjs`, `perch.mjs`: how high the temple stands where, and where on it a flyer finds a ledge. `TRIPO.md`: every generation. `art/`: the painted pictures they were made from.
- `node play.mjs <pictures> open|temple|sea|round|act|dash`: he goes about with real keys, one part per call. `node strip.mjs <out.jpg> <view> x y w h`: the surf in motion.
- Pictures: `QUERY="place=shore" TIER=Medium SIZE=1920x1080 FRAMES=60 WAIT=80000 TEST_LIMIT=90 node tools/vista/gpu/shot.mjs <folder> entry landing surf ..`, views in `js/place-shore.js`. Baked light and simpler shapes: `NODE_PATH=<folder with node_modules>/node_modules node tools/vista/gpu/bake.mjs shore` (it wants `meshoptimizer`; without it the script dies and leaves the studio's browser lock behind), after anything that stands there has changed.
- `DIRECTOR_BENCHMARK=1 TIER=High SIZE=2560x1440 PACK=runner:12 node measure.mjs entry surf`: what a picture costs, alone and with the living pack going round him.
