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
| water | waves and foam in 288 m, its surface in 2.3 km, the sea (height 0) everywhere | `gpu/wild/sea.js` |
| haze | near: counted from the ground under him. far: thins with the height over the sea | `gpu/wgsl/wild-haze.wgsl`, `FAR` in `gpu/wild/wild.js` |
| camera | `VIEWS.wild` in `js/views.js`; stretches with their own view: `SPOTS` in `eye.js` | `eye.js` |

**Shaders.** Where the open country needs something said another way than a shared shader says it, it has a file of its own, `gpu/wgsl/wild-*.wgsl`, and `OWN` in `gpu/wild/wild.js` gives that out under the shared one's name (`g.alias`). Its sea, sky, waves and wake are its own files too, so the shore's may change freely. Never search for a line in another topic's shader and replace it: that took the page down once.

Numbers of the page count from `NOUGHT` (`gpu/wild/main.js`), not from the plan's nought: here = plan - NOUGHT. Heights are never shifted, 0 is the sea. NOUGHT is the middle of the Lost Shore.

## What kind of ground lies where

Six materials (turf, earth, sand, rock, floor of a wood, shingle: `tools/vista/world/grounds.mjs`). `LANDS` and `COVERS` in `kinds.js` say how much of each a land of the plan has; ways, beaches, river beds and steep rock follow from the ground by themselves (`gpu/wild/ground.js`). Change a number there, and card, bounced light and footsteps follow.

After a new bake of the plan (`tools/vista/world/grey.mjs`) run `node tools/vista/world/coast.mjs`: the waves follow the line it writes.

## Setting in a place built by hand

`gpu/wild/patch.js` does it, `test-place.js` is the example to copy (it is not in the plan). A place counts from its own middle and gives:

- `at`, `half`: where it lies and how large its ground is, both on the 2.5 m net; `cell`: how fine its own ground is (0.25 m)
- `height(x,z,land,way)`: its ground. Over the last 5 m it runs into the country by itself, and along the rim it is the country's own height and slope: no step, gap or line
- `more`: what its ground has that the country has not. All else is painted as outside, so ways and grass run on through its edge
- `things(as,ground)`: its models in `surface()` materials; `solids`: what stops him; `light`: its exposure and haze, blended in over `band` metres

At 420 m it is fetched, built and its shaders are made. Then the workers learn its heights and the squares there are made anew with a hole; in the picture in which all of those are there its own ground is shown. Sun maps, bounced light, water and his feet take it from then on like the country.

### The finished places (not done yet, the way to do it)

1. **Their numbers stay as they are.** Set `NOUGHT` to the place's middle: then every position in its files holds, in shaders too. The Lost Shore lies unturned in the plan at NOUGHT already. One page can have one such place (one to a section); any other place must live with being moved as a group, as the test place is.
2. **Their ground becomes the patch.** Instead of a formula `height` reads the place's own heights (the shore: `js/shore-land.js`), at a rim where the country has been brought to it. The plan must have the country there at the place's height, or 5 m are too few.
3. **What was worked out beforehand stays useful.** `baked/<place>.bin` has the shorter lists of triangles and the light copy: to be given to `shadow` and `copy` of the patch instead of working them out on the spot (`gather`, `lighten`), which for the test place takes the page some 0.1 s at once.
4. **Its light** is a row of numbers like `light` in the test place, over a band of 12 to 40 m.
5. Its own shaders (the shore's river, jungle roof and plants) are not in this page; they come in with the place, within its bounds.
