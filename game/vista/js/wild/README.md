# The open country in the game's own renderer

`world.html` (code: `gpu/wild/`, `js/wild/`). The plan of the world, walked with the light, shadows, air, water and film of the Lost Shore, on ground that is fetched round him. The grey page (`grey.html`) stays the tool for planning; both read the same `assets/world/grey.*`.

    world.html?at=gate     town gate road isle shore camp, or x,z in metres of the plan
    ?patch=1               with the small test place set into the ground beside the Carved Road
    keys                   WASD Shift Space, right button or Q R turn the view, wheel, 1 to 6 jump, N hour, T quality, H hide, G times of the card

## What goes along with him

| | round him | file |
|---|---|---|
| ground | 160 m squares on a 2.5 m net, rougher and larger with the distance, to the edge of the plan | `squares.js`, `worker.js` |
| sun's shadows | fine 54 x 48 m in steps of 4 m, wide 224 m in steps of 16 m | `gpu/wild/sun.js` |
| light that comes back from the ground | 43 x 14 x 43 m, a point every 1.2 m, in steps of 4.8 m; beyond it sky and the mean colour of the ground | `gpu/wild/probes.js` |
| what stands on it | squares of 160 m: in at 575 m, out at 640 m; each model in four lengths of its list of triangles | `gpu/wild/dress.js`, `dresser.js`, `dress/` |
| leaves | drawn from 655,360 places on the card, thinned with the distance from 95 m, none beyond 560 m | `gpu/wild/leaves.js` |
| grass | tufts set by the card round him (48 m at High), where the stretch's `grass` says | `gpu/wild/grass.js` |
| water | waves and foam in 288 m, its surface in 2.3 km, the sea (height 0) everywhere | `gpu/wild/sea.js` |
| haze | near: counted from the ground under him. far: thins with the height over the sea | `gpu/wgsl/wild-haze.wgsl`, `FAR` in `gpu/wild/wild.js` |
| camera | `VIEWS.wild` in `js/views.js`; stretches with their own view: `SPOTS` in `eye.js` | `eye.js` |

**Shaders.** Where the open country needs something said another way than a shared shader says it, it has a file of its own, `gpu/wgsl/wild-*.wgsl`, and `OWN` in `gpu/wild/wild.js` gives that out under the shared one's name (`g.alias`). Its sea, sky, waves and wake are its own files too, so the shore's may change freely. Never search for a line in another topic's shader and replace it: that took the page down once.

Bounced light is one of these copies: `wild-gi.wgsl` is `gi.wgsl` plus the change at the edge of the points (without it far trunks had a pale foot). If the shared file gets better, carry it over by hand.

Numbers of the page count from `NOUGHT` (`gpu/wild/main.js`), not from the plan's nought: here = plan - NOUGHT. Heights are never shifted, 0 is the sea. NOUGHT is the middle of the Lost Shore.

## What kind of ground lies where

Six materials (turf, earth, sand, rock, floor of a wood, shingle: `tools/vista/world/grounds.mjs`). `LANDS` and `COVERS` in `kinds.js` say how much of each a land of the plan has; ways, beaches, river beds and steep rock follow from the ground by themselves (`gpu/wild/ground.js`). Change a number there, and card, bounced light and footsteps follow.

## Dressing a stretch: what stands where

`js/wild/dress/carved-road.js` is the list for the Carved Road, from the town gate to the sea. Everything large is a line in it. **To add a tree**: find `things`, write a line, reload the page. Nothing has to be baked.

    ['oak',58,24,{s:1.15}]         58 m along the road from its beginning, 24 m to the right of it, 1.15 times its size
    ['fir',372,-15]                a minus is to the left, for who walks from the gate to the sea
    ['way',16,5,{turn:-90}]        turned, in degrees; 0 lies along the road. Left out: any way round
    ['rock','at',-1210,905,{}]     after 'at': metres of the plan. This one stands wherever the road may go

- **Kinds that grow** (`dress/grow.js`): oak, poplar, fir, jungle, young, dead; cycad, treefern, fern, sago, umbrella, broad, reeds, dry; guardian (stone beast on its plinth). **Models** (`dress/kit.js`): rock, rockfall, slab, spur, giant, way, kerb_a b c, fence_a b, wattle, cart, hay, sheaf, wall_a b, stub, drum.
- `s` how large, `turn` which way, `y` metres higher or lower, `h` and `r` height and width of a tree's or bush's leaves. Trunks, rocks, walls and fences stop him by themselves (`solid` in the kit); bushes and ferns do not.
- **Areas** are drawn by hand in one of three ways: `band:[from,to,left,right]` along the road, `spot:[along,beside,radius]`, or `ring:[[x,z],...]` in metres of the plan. `grass` (how thick, high, dry, how many flowers; the later line lies over the earlier), `ground` (another cover from `kinds.js`), `paving` (how whole the flags are, from metre to metre).
- **`spread`** is the only rule that sets plants by itself: ferns and low bushes, `every` so many metres inside such an area, a `share` of them, never on a way, never inside `not`. Nothing large goes in there.
- **Another stretch**: copy the file, give it its own `id`, `way` (a name in `grey.json`) and `long`, and put it into `STRETCHES` in `dress/plan.js`.
- **Another model**: a line in `kit.js` with a file that is already under `assets/`, then `kit.mjs` (below).

## What is baked, and when to run it again

| after | run, from the project's folder | writes to `assets/world/` | takes |
|---|---|---|---|
| a new plan | `node tools/vista/world/grey.mjs`, then `coast.mjs` (waves follow its line), then `place.mjs` | `grey.*`, `coast.bin`, `places/*.bin` | |
| a changed hand-built place | `place.mjs` | `places/<id>.bin` | 15 s |
| a changed model, `file`, `base` or `cut` in the kit | `kit.mjs` | `kit.json`, `kit.bin` | 4 s |
| a changed dressing list | nothing | | |

`place.mjs` opens the page unseen (`?bake`), so it needs Playwright and http-server: `NODE_PATH` the `node_modules` they are in, `HERO_MODULES` the folder above it. `kit.mjs` needs `HERO_MODULES` only.

## Setting in a place built by hand

`gpu/wild/patch.js` does it, `test-place.js` is the example to copy (it is not in the plan). A place counts from its own middle and gives:

- `at`, `half`: where it lies and how large its ground is, both on the 2.5 m net; `cell`: how fine its own ground is (0.25 m)
- `height(x,z,land,way)`: its ground. Over the last 5 m it runs into the country by itself, and along the rim it is the country's own height and slope: no step, gap or line
- `more`: what its ground has that the country has not. All else is painted as outside, so ways and grass run on through its edge
- `things(as,ground)`: its models in `surface()` materials; `solids`: what stops him; `light`: its exposure and haze, blended in over `band` metres

Its models and shaders are made before the first picture (`early()`), its heights, corners, sun triangles and light copy come ready from `assets/world/places/<id>.bin`. At 420 m these are fetched. If the country under it has changed since the bake, the file no longer fits: the page says so in the console and works it out on the spot as before, which can be felt. Run `place.mjs` then. Then the workers learn its heights and the squares there are made anew with a hole; in the picture in which all of those are there its own ground is shown. Sun maps, bounced light, water and his feet take it from then on like the country.

### The finished places (not done yet, the way to do it)

1. **Their numbers stay as they are.** Set `NOUGHT` to the place's middle: then every position in its files holds, in shaders too. The Lost Shore lies unturned in the plan at NOUGHT already. One page can have one such place (one to a section); any other place must live with being moved as a group, as the test place is.
2. **Their ground becomes the patch.** Instead of a formula `height` reads the place's own heights (the shore: `js/shore-land.js`), at a rim where the country has been brought to it. The plan must have the country there at the place's height, or 5 m are too few.
3. **What was worked out beforehand stays useful.** `baked/<place>.bin` has the shorter lists of triangles and the light copy: to be given to `shadow` and `copy` of the patch, or let `place.mjs` bake it like the test place.
4. **Its light** is a row of numbers like `light` in the test place, over a band of 12 to 40 m.
5. Its own shaders (the shore's river, jungle roof and plants) are not in this page; they come in with the place, within its bounds.
