# The shrine on WebGPU

`game/vista/gpu.html` is the same shrine as `game/vista/index.html`, with a renderer of its own. Both stay playable, so that they can be compared. Needs a browser with WebGPU (current Chrome or Edge, Safari 26), from localhost or https; anything else gets a message in plain words. Keys as in the old version. `?tier=low|medium|high`, `?view=bridge` (names in `js/place-shrine.js`), `?shot` hides the panel, `?dpr=1`, `?live` ignores the baked file. G shows what each pass costs.

**Darkness**: N steps through five nights, from lighter (1) to darkest (5); 3 is the approved picture (`design/approved/vista-lighting-storm-night.png`) and the default. It is remembered; `?dark=4` sets it from the address. The five are one line each in `look.js` (`NIGHTS`). They change moon, sky, fog, exposure and how soon the film falls to black; what fire lights keeps its place.

## How it is put together

three.js (WebGPURenderer) loads the models and draws them once per frame into five pictures: colour, shape, movement, glow, and the film of water or ice on top. Everything after that is our own WGSL on the same device. `pipeline.js` holds the order, `frame.js` what every shader knows, `gfx.js` the thin layer below.

| File | What it does |
|---|---|
| `look.js` | **The place to tune the picture**: colours and strength of fires and moon, fog, mirrors, glare. Everything else comes from `js/place.js` |
| `material.js` | Surfaces, in three's node language: snow, frost, wet stone, ice, footprints. Same call as `js/material.js` |
| `world.js` | Takes what `place-shrine.js` describes and makes it run here. Counterpart of `js/world.js` |
| `baked/shrine.bin`, `unbake.js` | What was worked out beforehand: simpler shapes, the light copy for rays with its tree, where the bounced-light points stand. Unpacked aside, in a worker. **Bake again after changing the place** (below) |
| `stock.js` | Loading: pictures go to the card while others still arrive, instead of all at the end |
| `lod.js`, `wgsl/first.wgsl` | Which shape is drawn: full, 3.5 mm or 10 mm off, by how large that error would look (never more than 1.1 pixels). Still pieces far from the path are drawn as patches of 11 m. They are drawn as distance only first, so that nothing hidden is painted, and drifts can thin out over the stone below them |
| `stone.js`, `bvh.js`, `wgsl/rays.wgsl` | A light copy of the place that rays can be traced through |
| `probes.js`, `wgsl/probes*.wgsl`, `gi.wgsl` | Bounced light: a grid of points that look around with rays, a share of them every frame, plus near light from the screen |
| `shadows.js`, `wgsl/shadow.wgsl` | Shadow maps in all directions for every lamp; still things are drawn once, moving things every frame. A swinging lantern draws only the boxes of the place each of its six faces can see |
| `wgsl/light.wgsl` | All light on all surfaces |
| `wgsl/mirror.wgsl`, `resolve.wgsl` | Reflections: over the screen first, through the traced copy where the screen ends |
| `wgsl/medium.wgsl`, `medium-at.wgsl` | How thick haze, smoke and dust stand, worked out once per frame for a grid of 160 x 90 x 56 boxes |
| `wgsl/air.wgsl` | Fog, blowing dust and light shafts, with the shadows of every lamp |
| `fire.js`, `wgsl/fire.wgsl`, `flame*.wgsl` | Fire as a small gas simulation; the brazier and the torch |
| `snow.js`, `wgsl/snow.wgsl`, `trail.js` | The storm in the air, footprints |
| `wgsl/taa.wgsl`, `lens.wgsl`, `film.wgsl` | Clean edges, glare, film |

`gpu.html` maps `js/pipeline.js`, `js/material.js` and `js/shadows.js` to the files here. All other modules of `js/` are shared and must not use WebGL. `wgsl/skin.wgsl` does what `SKIN` in `js/hero.js` does: change both together.

## Baking

`node tools/vista/gpu/bake.mjs` (half a minute; needs `npm i meshoptimizer` in `tools/vista`) writes `baked/shrine.bin`. Do it after anything in the place has moved, been added, tinted or modelled anew, and after changing how much snow lies or its colour in `look.js`. Lamps, fires and all other numbers in `look.js` do not need it. If it is forgotten nothing breaks: the game notices, says so in the console, works everything out while loading (10 seconds instead of 5) and draws the full shapes.

## Tools (`tools/vista/gpu/`, Node; no window, no sound)

`shot.mjs` pictures, `strip.mjs` Unreal, old and new side by side, `film.mjs` a film while walking, `perf.mjs` speed, `stable.mjs` what flickers, `keys.mjs` presses every key, `quiet.mjs` frame rate per second next to what other programs draw, `storm.mjs` storm motion old against new, `soak.mjs` memory over time, `wgsl.mjs` compiles all shaders in seconds, `passes.mjs` what each pass costs whatever else the card is doing, `crowd.mjs` what one, two and three enemies cost, `bake.mjs` see above. For the fight: `fight.mjs` runs code in it and takes pictures, `beside.mjs` puts WebGL and WebGPU next to each other, `fight-perf.mjs` frame rate while a bot fights, `fight-passes.mjs` what a toll, a rush and a turn of the scythes cost pass by pass, `fight-script.mjs` where the script's time goes.

## The fight

`game/vista/gpu-fight.html` is `fight.html` with this renderer: the hero against the Bellwraith, the Broken Wheel or the Scythecrow, chosen on the page or with `?enemy=wheel`. N changes the darkness as in `gpu.html`, everything else is as in `fight.html`. Rules, enemies, sounds, bars and camera are the very same files (`js/fight*.js`, `js/bellwraith.js`, `js/brokenwheel.js`, `js/scythecrow.js`), unchanged. The page's import map hands them the files here wherever they ask for something that draws:

| They ask for | They get | What it does |
|---|---|---|
| `js/fight-fx.js` | `fight-fx.js` | Takes the original, lets it work everything out (rings, camera, lamps, every grain that is born), and draws what it worked out. `fight-shim.js` stands in for the WebGL pass the original would make |
| `js/bellwraith.js` | `foes/bellwraith.js` | The original, with cracks, glow, shiver and ash as node materials |
| `js/scythecrow-gl.js` | `foes/scythecrow-gl.js` | His cloth and its burning edge, the trails of the scythes, and the fire he ends in |
| `js/material.js`, `js/pipeline.js`, `js/shadows.js` | the ones here | as in `gpu.html`. The Broken Wheel needs nothing else |

What an effect is on this renderer:

- **Toll** (`wgsl/toll.wgsl`): the ring is a hoop of light. `light.wgsl` lets it fall on stone, snow, bodies and the wet film, `air.wgsl` on fog and torn-up dust, `sprite.wgsl` on every flake. The last two rings have shadow maps of their own (`world.tolls`, two more places behind the 32 lamps), so posts and the hero throw shadows that turn as the ring passes. The enemy it came from throws none. `blow.wgsl` lays the sharp line of the front, the bent air, the warning before the blow, the marks on the ground and the stun over the finished picture; it only runs while one of them is there.
- **Grains and clouds** (`grain-move.wgsl`, `grain.wgsl`): only births are sent, the card moves them, lets them land on the ground and stay there. Sparks light what they fly past. With every flake the rules ask for go two finer ones.
- **The bell before the blow** (`gleam.wgsl`): light wells up under the rim and stands in the driven snow, driven by the same `glow` that heats the bronze.
- **Blade** (`edge.wgsl`), **scythes** (`steel.wgsl`): triangle strips in the flames pass.
- **The hole round the hero**: `surface({see:'props'|'foe'})`, grain by grain in the G-buffer; the big flame opens too.
- **A burning body**: a third gas simulation, fed by up to 16 spots (`fires.add({points:16})`, `sim.fuel`).

**A new enemy** needs nothing here if his surfaces come from `fromGLTF`/`surface` of `./material.js`, he changes them only through `material.uniforms` (`uEmit uAlpha uSnowK uTint uSat uMetal uRough uNS`), and he comes in through his own `enter(world)`: `world.dress()` gives stiff parts, bent bodies (`userData.own`, attribute `aPrev`) and chains (InstancedMesh with `aPrevM`) their shaders and shadows. GLSL of his own needs a file in `foes/` with the same exports and a line in the import map; `surface({paint})` is where such a surface puts its marks. Things that only shine set `root.userData.shine = world => (pass, depth) => draw`, or push such a function into `world.shine`.

### What reaches into WebGL and should not

These places in the shared files work here only because `fight-fx.js` pretends to be what they expect. They are worth cleaning up on that side:

1. `fight.js`, `Arena`: reads heights with `world.r.readRenderTargetPixels(world.shadows.roof …)`. Should be `world.top(x,z)`, given by both worlds.
2. `fight-fx.js` is two files in one: what happens (rings, booms, camera, lamps, births) and GLSL. The numbers of the hole and of the cold edge (`U`, `SEE`, `SKIN`) are private; they are got out of it here by handing it three dummy materials.
3. Its constructor takes `pipe.p.haze`, `pipe.t`, `pipe.G`, `weather.scene`, `weather.u.uOut` and `world.flame` for itself.
4. Flames are pushed by writing `uLean`, `uAt`, `uPow` into `world.cards[].uniforms` and `torch.card.material.uniforms`, `torch.lv`. Should be one call, `fire.shove(x,z,k)`.
5. `bellwraith.js`, `scythecrow-gl.js`, `lastdoor-light.js`, `bottledhand-gl.js`, `lady-gl.js`: marks are patched into the shader text by replacing lines of it. The pattern of `scythecrow-gl.js` (all GLSL in one file that can be swapped) is the good one; `bellwraith.js` keeps its patch in the same file as his body.
6. `fight-cast.js` has no way to pass `material` or `gl` to an enemy, so the swap has to happen by file name.
7. `tools/vista/fight/lib.mjs` opens `vista/fight.html` by name. With `process.env.FIGHT_PAGE||'fight.html'` there, all its tests, films and stills run on this page.

### What it costs

High, 1920 x 1080, RTX 4070, a bot playing (`fight-perf.mjs`). Only the seconds in which no other program drew are counted.

| | fps | ms on the card (`fight-passes.mjs`) |
|---|---|---|
| Bellwraith, waiting | 110 to 115 | 9.2 to 9.5 |
| Bellwraith, the whole fight | 90 to 94 | |
| Bellwraith, while a toll rings | 87 to 90 | 9.8 to 10.7 (third of three tolls at once) |
| Broken Wheel, the whole fight | 90 to 95 | 9.0 waiting |
| Broken Wheel, while he rushes | 90 to 95 | 9.3 |
| Scythecrow, the whole fight | 91 to 97 | 9.3 waiting |
| Scythecrow, while the scythes turn | 83 to 98 (about a second each time) | 9.6 |

The card is the closer limit: the script takes about 6 ms of a picture. 0.75 to 1.1 ms of that is `Bend.run`, which bends the enemy's body on the processor. The hero is already bent on the card (`skin.js`); the enemies could be too, by the same way, without a change to their files. When other programs draw as well, a toll falls to 50 to 70 fps.