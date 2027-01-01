# The Lost Shore (place `shore`)

The first place to roam in: a sunlit beach of the first days of the world, 210 m from end to end, 7400 m² to walk on, after `design/approved/place-lost-shore.png` and `design/shore/DINOSAURS.md` (section 8: who lives where). Open it with `gpu-fight.html?place=shore` (nobody to fight; name in the `?demo=1` row: The Lost Shore), `gpu-fight.html?roam=shore` (the roaming rules with whoever is in `js/roam-places.js`) or `gpu.html?place=shore`.

## Where it stands

**Done:** the plan of the whole shore, its ground (heights, water, where one can walk; sand, sea-worn rock, river pebbles and forest floor), the sea with surf all along it, and dressed to the end: the arrival cove, the long beach with the great rib cage, the temple forecourt.
**Not dressed yet:** the Tyrant's lair, the river mouth, the nesting ground, the headland, the cave and the glade. There the ground is finished, and what is to stand on it is modelled (`giant` `nest` `egg` `spur` `arch` `.glb`) but not set. In `anchors.json` whatever is planned and does not stand yet says `built:false`; nothing invisible blocks the way in its place.

**It loads in about nine seconds and runs at 150 pictures a second and more** (1 January 2027, `?roam=shore`, 2560x1440, animals awake; `loading.mjs`, `spots.mjs`). What keeps it there, and has to stay so when more is built:

- **The bake has to fit.** `gpu/baked/shore.bin` counts only while what stands there is what was baked; else the page works the simpler shapes out itself, three seconds more, and says so in the console. So bake after every change to what stands, and whatever comes in with the animals and stands still (carcasses, chests) is `userData.guest` (set by `js/fight-cast.js`) and does not count.
- **What is not seen is not drawn.** Not into the picture (`gpu/shore.js`: `sight`, box against view; the great beasts by a ball round them), and not into the fine sun map if it lies outside (`gpu/shore-sun.js`: `falls`). `node spots.mjs same` draws one moment with and without: the two have to be the same picture.
- **A thing that stands by itself is `userData.shadowRoot`** (chests, carcasses): else the shadows take all that hangs under one parent for one body, as wide as the shore.
- **The long sums are done beside the page** (`js/shore-work.js` the ground, `js/smaller.js` pictures made smaller for Medium and Low, in every place), and the sounds come when it can be played.

## For whoever brings life into it

`game/vista/assets/shore/anchors.json`, also `place.anchors`. Metres, Y up, x along the shore (east +), z toward the sea, `rotationY` 0 looks toward +z. Written by `lay.mjs` out of `plan.mjs`; change them there. Everything stands in the order of DINOSAURS.md, section 8.

| | |
|---|---|
| `start` | `{position, rotationY}` |
| `pack` 7 | `{id, position, radius, kind, size, late?}`: `cove_end` 4 runners, `long_beach` 12 runners, `forecourt` 4 flyers, `river_mouth` 3 stalkers, `glade` 8 runners, `headland` 6 flyers, `cave_mouth` 5 stalkers. 24 m and more from each other |
| `lone` 3 | `{id, position, rotationY, radius, kind, warns?}`: `surf` Club-tail, `nests` Club-tail (`warns.at`: beside its clutch it warns from 9 m), `lair` Tyrant. 12 m of clear ground round each; `lone.mjs` shows their fights there |
| `chest` 6 | `{id, position, rotationY}`: `sandbar`, `plinth`, `glade`, `cave`, `nests`, `fallen_tree`. None can be seen from the open beach |
| `mouths` | where the stalkers live: the shallows, and seaward of them the `trough` (`line`, `half` its width, `depth`) |
| `perches` | for flyers: `position` (the ledge itself), `rotationY`, `on`. `seen`: he sees an animal sitting there from the sand up to so many metres before it; 0: never, by the game's camera (the top of the gate) |
| `carcasses` | the rib cage of the long beach, the fish of the cove: `position, rotationY, size`, which `pack` feeds on it. `place.meals[id of the pack]` is the same as they need it: the points of the sculpt a mouth reaches (`P`), and how much farther out than round their own ox they lie on that side (`wide`). `js/roam-runner.js` takes it for a pack of any size |
| `stops` | two rocks and a dead tree on the rim of the lair for the Tyrant to run into: `radius, height`. The rule in `fight-great.js` finds them by itself once they stand: not to be walked on, and more than .7 m high |
| `heard` | for the ear (`js/shore-heard.js`): the river, the edge of the jungle and where it stands open, the inside of the cave, the rocks where the sea slaps |
| `nests` `fallen_tree` `pools` `tracks` `temple` `water` | what they say. The nests are `solids` already |

`place` answers (x, z in metres):

- `ground` height. `under` what a foot treads on: `sand`, `water` (deeper than 5 cm), `slab` (the temple).
- `water` metres to the edge of sea or river, below 0 in the wet: what the packs' leash counts from. `depth` how deep the still water is, 0 on dry land. `sea` how high it stands there: `js/stalker.js` asks for it and rides at the right depth by itself.
- `swim` more than 0 where a swimmer can still go: over the shallows and out into the troughs, where he cannot follow (they are 1 to 1.2 m deep). The stalkers ask for it (`js/stalker-mind.js`) and lie in wait there.
- `land.pick('W'|'L'|'S'|'H',x,z)` metres one can still walk; level of the water; metres inland from the sea; height without prints.

**The water follows bodies by itself.** Whoever is told to `world.own.known(root)`, as every body is, makes waves and froth from then on: the stalker by its spine from snout to tail, the others by their feet, the hero as well. Lying still or going under slowly it makes none. Only what no body does has to be called, on `world.own.sea.wake` (`gpu/shore-wake.js`): `swell(x,z,yaw,k,dt)` every picture while a stalker gathers itself, k from 0 to 1: the sea heaves up before its snout and breaks into a crescent of foam (`js/roam-stalker.js` does it); `hump(x,z,r,v,dt)` the bare swelling, `drop(x,z,r,k,f)` when something falls in, `froth(x,z,r,f)`.

**Wading slows him**, by the depth of the still water: nothing in the foam (up to 10 cm), 15% at his knee (50 cm), 18% at the deepest he can go (59 cm), and before the deep the sea takes his way outward softly. Every number is in one constant, `WADE` in `js/shore-wade.js`. Rolls and lunges reach as far as on sand, and no animal is held.

## Files

| | |
|---|---|
| `js/place-shore.js` | the place: what stands where, walking, views, camera |
| `js/shore-ground.js` `js/shore-work.js` | the ground as numbers, without three.js, and the worker that does the long part of it |
| `js/shore-bits.js` | **what lies on the sand**: shells, ammonites, pebbles, weed, driftwood, each made of numbers, where `assets/shore/bits.json` says. They are worn by the ground's own surface (their corners say by `uv.x` that they are no sand) and go into its patches of eleven metres, so they cost no draw call, no shader and no picture; round each lies a little heap of sand in its shade. `EDGE` is where the last waves and the last tide have been: the same line in the paint of the damp sand, and the weed lies on it. `boulder`: how each boulder is turned and sunk |
| `js/shore-heaps.js` | **the sand the wind has heaped up** against bones, driftwood and boulders (`assets/shore/drifts.bin`): pieces of the ground as fine as ten centimetres that lie on its tiles and dip under them all round. `H` and `V` rise by them, `F` says by how much; what the heaps lean on stands on `bare(x,z)`, the ground before them |
| `js/shore-land.js` `js/shore-plants.js` | the ground as meshes and pictures; every plant, leaf by leaf, and the crowns of the old trees (`crown`; their trunks are sculpts). The great prints are seven steps made by hand (`STEPS`), taken in turn, left and right. The tiles of sand are `userData.whole`: the bake leaves them alone, for thinned out they show a crease where two of them meet |
| `gpu/shore.js` | the day: sun, sky, shadows, wind, sea and air put together. **The sun stays at 45° or higher**, for the shadow of a flyer is the warning before it dives and has to lie inside the picture: it begins at 51° (14:36), sinks to 46° within fifty minutes of play and stays there (`LAST`; the key N still turns the hours). `soft` .018, half the light's width: the shadow of one who hangs high is soft and grows sharp as he comes down. **Animals more than 45 m from him rest** (`FAR`, `rests`): no picture of the game reaches farther than 33 m, so their joints are not worked out again until he comes nearer; their minds go on |
| `gpu/shore-sun.js` | two shadow maps, the fine one goes along with the hero |
| `gpu/shore-sea.js` `wgsl/shore-sea.wgsl` | sea, surf, river: depth colour, refraction, foam that runs up and falls apart. Writes its own motion, so that the smoothing over time (`wgsl/taa.wgsl`) does not smear it. That pass keeps the dark of a body in the threads of foam it has gone over, so where somebody stood a frame ago (`tWas`) the foam says that it stands still, and stirred water begins afresh every eighth frame. Where a body stirs it the sun's glint falls on fine ripples: on the bare slope of a swell it would be one white patch. The surf comes in along the layer `S`, which takes the sandbar for a shore of its own and is rounded off farther out (`lay.mjs`) |
| `gpu/shore-wake.js` `wgsl/shore-wake` `shore-wake-at` `shore-stir` `shore-lean` | the small waves of whoever moves in the water: a square of 32 m that goes along with the hero, 6 cm a cell, 60 steps a second; asleep when nobody touches the water |
| `gpu/shore-paint.js` | `sand`: the whole ground, sand (dry; damp up to where the last waves and the last tide have been, in tongues with a sharp edge; ripples, one picture for those of wind and tide, bent in bows so that they swing round and never repeat; smooth sand between them and on the slip face behind the crest of a dune; tracks) and what comes out of it or lies on it, rock, pebbles, forest floor; where two meet the higher one stays on top, so their border is cracks, stones and leaves. What a corner of the ground is, its `uv` says: a tile of sand x = metres behind (+) or before (-) the crest of the nearest dune, y = how high that is there (0: no dune); x 950 to 955 heaped sand, the ripples under it covered up more and more, y = its shade; x from 1000 a shell, a stone, weed or wood, the rest how rough, y = how high over the sand, and its colour is the corner's own. `stone`: the temple. `thing`: one text for all other sculpts, rock, wood and bone, told apart by numbers (`ABOUT` in `js/place-shore.js`), so that the card needs one shader for them. **The ground binds 15 pictures that the card evens out, and 16 is the most it can: the next one breaks it.** So `land` and `kind` are fetched point by point (`even`). The sea bed that no wave ever bares is rough (.66): as shining as wet sand it asked for a mirror ray at every point under water (2.5 ms on High) and showed the sun a second time on the bottom |
| `gpu/shore-trail.js` `wgsl/shore-trail.wgsl` | footprints, his and the animals', on the whole shore: the map of `gpu/trail.js` as a square of 50 m that goes along with him and is wiped where it comes to lie anew. `world.trail.foot` and `press` as everywhere |
| `gpu/shore-plants.js` `wgsl/shore-cull` `shore-frond` `shore-leaf` `shore-leaf-shade` | leaves: sorted out on the card, bent by the wind, light through them |
| `gpu/shore-dust.js` `wgsl/shore-dust.wgsl` | what his feet throw up: dust, damp crumbs, drops |
| `gpu/wgsl/shore-thru` `shore-fill` | light and shade between the leaves; light from the bright sand |
| `js/shore-wade.js` | wading slows him: the rule and its numbers |
| `js/shore-heard.js` | what the ear cannot know: how far the sea, the river, the jungle and the cave are, how deep he stands (`place.heard`), and when a wave comes: the one that is heard is the one that is seen. The voice itself is made once, by `js/more-snd.js`, out of `js/shore-place-snd.js`, `snd/place/shore/`, `design/shore/SOUNDS.md`; it is `place.snd` too. `play.mjs heard` writes down every sound that begins and says if one begins twice |
| `js/fight-shore.js` | nobody: the fight page needs somebody to wait for |
| `assets/shore/`, `gpu/baked/shore.bin` | written by the tools below. `assets/shore/foes/` is the animals' and not ours |

`land.bin`, on a grid of 20 cm: `H` height, `L` level of the still water, `S` metres inland from the sea (minus: out to sea), `W` metres one can still walk, `X` the same for a swimmer, `R` rock, `J` forest floor, `P` pebble, `D` how much lower than `H` the sand lies where a sculpted shelf of rock is walked on.

## Tools

All wait for `HERO_MODULES=<folder with node_modules>` (sharp, gltf-transform, meshoptimizer) unless it says otherwise.

- `plan.mjs`: **every measure, by hand.** `land.mjs` works the ground out of it. `node lay.mjs` writes `land.bin`, `anchors.json` and `things.json` and says for every wish of DINOSAURS.md whether it is met (`needs.mjs`: distances, room, depth and width of the shallows and troughs, a way on foot to everything); `node plants.mjs` writes `plants.json` (it needs no modules) and says which plant stands in the walk and which would hide him from the camera. `node map.mjs <out.jpg>` draws the plan with the animals in their true size.
- `node foes.mjs <folder> name:js ..`: animals in the place through the game's camera, posed (`standing.json`) or alive, on land and in the water. `node stamps.mjs`: their poses and their look from above anew, when a body has changed.
- `plan.mjs` also has the wind's work: `WIND`, `DUNES` (eighteen low ones, each set by hand) and `HEAPS` (how much sand lies against each kind of thing). `drifts.mjs` shapes those heaps by the outline of what they lean on: before it the sand climbs, behind it a ridge runs out into a point or ends in an edge (`drifts.bin`). `ripples.mjs` blows the ripples (a minute; `ripple.avif`). `bits.mjs`: **what lies on the sand and where, by hand**, line by line (`bits.json`); it asks the ground of `land.mjs`, so it comes after `lay.mjs`. **The order: `plants.mjs`, `lay.mjs`, `drifts.mjs`, `bits.mjs`, then the bake.**
- `things.mjs`: **where every sculpt stands, by hand**, one to a line. `stamp.mjs` lays their triangles over the ground for `lay.mjs`: a shelf of rock is walked on, all else stands in the way as far as it really reaches. `plants.mjs`: every plant, by hand, along the jungle in groups that were put together by hand (`GROUPS`). After changing any of them: the order above, from where the change is.
- `water.mjs`, `sand.mjs <photographs>`, `ripples.mjs`, `leaves.mjs`, `ground.mjs <photographs>`: the small pictures of sea, sand, leaves, and of rock, forest floor and pebbles.
- `props/`: from a Tripo sculpt to the game's model (`raw`, `fit`, `thin`), a look at it without a window (`look.py`); `heights.mjs`, `perch.mjs`: how high the temple stands where, and where on it a flyer finds a ledge. `TRIPO.md`: every generation. `art/`: the painted pictures they were made from.
- `node play.mjs <pictures> open|temple|sea|round|act|dash|wade|heard|beach`: he goes about with real keys, one part per call; `WALK` holds the walks through the dressed parts, straight at whatever stands there. `node strip.mjs <out.jpg> <view> x y w h`: the surf in motion.
- Pictures: `QUERY="place=shore" TIER=Medium SIZE=1920x1080 FRAMES=60 WAIT=80000 TEST_LIMIT=90 node tools/vista/gpu/shot.mjs <folder> entry landing surf ..`, views in `js/place-shore.js`. Baked light and simpler shapes: `NODE_PATH=<folder with node_modules>/node_modules node tools/vista/gpu/bake.mjs shore` (it wants `meshoptimizer`; without it the script dies and leaves the studio's browser lock behind), after anything that stands there has changed.
- **As it is played** (`?roam=shore`): `node lone.mjs <pictures> surf|nests|lair`: a lone beast's fight at its home, and what of it is right. `node film.mjs <out.mp4>`: wading, and a stalker's surge. `node loading.mjs roam=shore [--tier Medium]`: what the time until it can be played is made of. `node spots.mjs count|speed|same [spot ..]`: triangles, pictures a second at five places with their animals, and whether what is left out shows. For times and speeds hold the measuring flag, `DIRECTOR_BENCHMARK=1`, and nobody else on the card.
- `DIRECTOR_BENCHMARK=1 TIER=High SIZE=2560x1440 PACK=runner:12 node measure.mjs entry surf`: what a picture costs, alone and with the living pack going round him.
