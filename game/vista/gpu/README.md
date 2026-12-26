# The shrine on WebGPU

`game/vista/gpu.html` is the same shrine as `game/vista/index.html`, with a renderer of its own. Both stay playable, so that they can be compared. Needs a browser with WebGPU (current Chrome or Edge, Safari 26), from localhost or https; anything else gets a message in plain words. Keys as in the old version. `?tier=low|medium|high`, `?view=bridge` (names in `js/place-shrine.js`), `?shot` hides the panel, `?dpr=1`. G shows what each pass costs.

## How it is put together

three.js (WebGPURenderer) loads the models and draws them once per frame into five pictures: colour, shape, movement, glow, and the film of water or ice on top. Everything after that is our own WGSL on the same device. `pipeline.js` holds the order, `frame.js` what every shader knows, `gfx.js` the thin layer below.

| File | What it does |
|---|---|
| `look.js` | **The place to tune the picture**: colours and strength of fires and moon, fog, mirrors, glare. Everything else comes from `js/place.js` |
| `material.js` | Surfaces, in three's node language: snow, frost, wet stone, ice, footprints. Same call as `js/material.js` |
| `world.js` | Takes what `place-shrine.js` describes and makes it run here. Counterpart of `js/world.js` |
| `stone.js`, `bvh.js`, `wgsl/rays.wgsl` | A light copy of the place that rays can be traced through |
| `probes.js`, `wgsl/probes*.wgsl`, `gi.wgsl` | Bounced light: a grid of points that look around with rays, a share of them every frame, plus near light from the screen |
| `shadows.js`, `wgsl/shadow.wgsl` | Shadow maps in all directions for every lamp; still things are drawn once, moving things every frame |
| `wgsl/light.wgsl` | All light on all surfaces |
| `wgsl/mirror.wgsl`, `resolve.wgsl` | Reflections: over the screen first, through the traced copy where the screen ends |
| `wgsl/air.wgsl` | Fog, blowing dust and light shafts, with the shadows of every lamp |
| `fire.js`, `wgsl/fire.wgsl`, `flame*.wgsl` | Fire as a small gas simulation; the brazier and the torch |
| `snow.js`, `wgsl/snow.wgsl`, `trail.js` | The storm in the air, footprints |
| `wgsl/taa.wgsl`, `lens.wgsl`, `film.wgsl` | Clean edges, glare, film |

`gpu.html` maps `js/pipeline.js`, `js/material.js` and `js/shadows.js` to the files here. All other modules of `js/` are shared and must not use WebGL. `wgsl/skin.wgsl` does what `SKIN` in `js/hero.js` does: change both together.

## Tools (`tools/vista/gpu/`, Node; no window, no sound)

`shot.mjs` pictures, `strip.mjs` Unreal, old and new side by side, `film.mjs` a film while walking, `perf.mjs` speed, `stable.mjs` what flickers, `keys.mjs` presses every key, `quiet.mjs` frame rate per second next to what other programs draw, `storm.mjs` storm motion old against new, `soak.mjs` memory over time, `wgsl.mjs` compiles all shaders in seconds.
