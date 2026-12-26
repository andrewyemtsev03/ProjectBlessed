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

`shot.mjs` pictures, `strip.mjs` Unreal, old and new side by side, `film.mjs` a film while walking, `perf.mjs` speed, `stable.mjs` what flickers, `keys.mjs` presses every key, `quiet.mjs` frame rate per second next to what other programs draw, `storm.mjs` storm motion old against new, `soak.mjs` memory over time, `wgsl.mjs` compiles all shaders in seconds, `passes.mjs` what each pass costs whatever else the card is doing, `crowd.mjs` what one, two and three enemies cost, `bake.mjs` see above.

## Bringing the fight over (a plan, nothing of it is built except `World.join`)

Read against `js/fight*.js`, `bellwraith.js`, `brokenwheel.js` and `bottledhand.js` as they are on main after fight round two. The rules (`fight.js`), the numbers of the look (`fight-look.js`), the HUD and the sounds need no change. What ties the fight to WebGL is GLSL in three files and four private handles.

### 1. One seam: effects say what, the renderer says how

`fight-fx.js` already keeps every effect as numbers and only then writes GLSL. Cut it there. The part that thinks stays in `js/fight-fx.js`; the part that draws becomes `js/fight-gl.js` (today's shaders, moved word for word) and `gpu/fight.js` (new), both with this one shape, and the page's import map picks which:

```js
draw = createFightDraw(world, pipe)
draw.rings   // 4 x {x,y,z, r, light, left, age, seed}     the toll: r is the very radius the rules use
draw.tell    // {x,y,z, reach, wound, strength}             snow trembling before the blow
draw.eye     // {x,y, stun, dark}                           a blow to the hero's head
draw.ceil    // 0..1                                        how hard the brightest snow is held back
draw.see     // {feet:[u,v], head:[u,v], width, dist, props, foe, flame}   the hole around the hero
draw.edge    // {color, strength, dir}                      cold light on the enemy's own surface
draw.puff(x,y,z, vx,vy,vz, life, size, alpha, kind)         clouds of snow, soot
draw.bit(x,y,z, vx,vy,vz, life, size, kind, bright)         grains of snow, sparks, bronze dust
draw.blade(base, tip, speed, time)                          the way of the blade
draw.step(dt)
```

Plain numbers, no three.js objects, no uniforms. `puff` and `bit` keep the arguments they have, so the hundred or so calls in `fight-fx.js` stay as they are.

### 2. Where each effect goes in here

| Effect | Today (WebGL) | Here | Cost |
|---|---|---|---|
| **Toll ring and its light** | `BLAST`, a pass laid over the finished picture | A small uniform block `Fight`, read by `wgsl/light.wgsl`: the ring is one more light there, so it falls on stone, snow and wet film with the real normal and roughness, *before* exposure and glare. The hot line of the front is added in the same place. `wgsl/air.wgsl` adds its glow to the dust it passes. Nothing is computed while no ring runs | about .2 ms while a ring runs |
| Air bending behind the front, blow to the head | same pass | `wgsl/lens.wgsl` (`heat`), which already bends the picture over the brazier | under .05 ms |
| Snow trembling before the blow | same pass | `light.wgsl`, next to the ring | in the ring's |
| **Sparks, blown snow, clouds** | 3400 + 520 instances, moved on the processor, uploaded each frame | Two storage buffers. Only *births* are sent (16 numbers each); a compute pass moves them, with the wind the shaders already know and the height map from above (`shadows.roofG`) as the floor. Drawn like `spark.wgsl` and `snow.wgsl`: sparks add light, clouds are lit by lamps and bounced light | about .15 ms, and .3 to .6 ms of script saved |
| **Hit flash** | the lamp `hit` for a moment | The same lamp entry works unchanged (3) | none |
| Snow pressed down | `world.trail.press` | exists with the same call | none |
| Flames torn by the boom | `world.cards`, `uLean`, `uPow` | `fires.shove(x,z,k)`: a gust into the gas simulation of that fire, it answers by itself. To be written, a uniform and one line in `fire.wgsl` | none |
| Chains, ribbons, lanterns, crows | `js/life.js` | shared, works unchanged | none |
| Hole around the hero | `seeThrough` patches the shader text | a flag `see:true` in `surface()`, a `Discard` with the blue noise `material.js` already has | none |
| Way of the blade | `Edge` | one triangle strip in the flames pass | none |

### 3. Characters and lights of their own

A character is `{root, update(dt,{wind}), lamp, lampOn}`. That is what all three enemies are today, and it is enough:

- **Taking one in**: `world.join(actor)` exists. It gives every mesh (chain links too) the moving version of its surface, a shadow, a simpler shape for shadows and its place in the frame. `tools/vista/gpu/crowd.mjs` puts Bellwraith, Broken Wheel and Bottled Hand into the shrine this way, through the `material` option they already have (picture: `shots/enemies-joined.jpg`): `createBellwraith({ground, material:m=>fromGLTF(m,{ground:false})})`.
- **Lamps**: the plain entry of `place.lights` (`{pos, on, at, color, power, range, radius, kind:'steady', each:1, shadow, air}`) means the same here. `l.live`, `l.colU`, `l.up` and `l.on` have the same names, so `setLamps` runs unchanged. Lamps must be in `place.lights` before the world is made: 32 at most, the shrine uses 22, so six fighters' lamps fit. A lamp put away at y -90, as `setLamps` does it, costs nothing. Give the bell `shadow:true`, all others `false`.
- **Moving bodies**: Bellwraith, wheel and hand bend their bodies on the processor, .6 to 1.2 ms each per picture, nearly as much again to send them over. The hero is already bent on the card (`skin.js`, `wgsl/skin.wgsl`). Moving the others there is the one change that matters for more than three enemies at once.

### 4. What has to be written anew

| What | Where it is GLSL now | Size |
|---|---|---|
| Bellwraith: cracks, glow, shiver, turning to ash | `MARKS` and `vista()` in `bellwraith.js` | An option `marks:{map, glow, crack, gone, shiver}` of `surface()`, about 30 lines of node code. The .value handles stay, so `setCracks`, `setGone` and the rest work as they are |
| Broken Wheel: glowing iron, ash | `shine` and `cutoff` reach for `uniforms.uEmit` and `uAlpha` | `surface()` gets `.uniforms` with those two names. `fromGLTF` returns a node material, `plain` is the only place that must not be taken |
| Bottled Hand: glass, fluid, eye | `bottledhand-gl.js` | The largest piece: one shader of its own in the `glass` pass. Can come last; until then `crowd.mjs` shows the bottle as a solid ball, because its glass has no shader here yet |
| Arena reads the height map with `readRenderTargetPixels` | constructor in `fight.js` | `world.heights()` in both versions returns that array; here it is already read back in `World.walk` |
| `pipe.p.haze`, `pipe.t.dof`, `pipe.mark` | `FX` constructor | gone with `BLAST` |

### 5. Order

1. `fight-gl.js` split out of `fight-fx.js`, WebGL fight unchanged and proven so with its own tests. 2. `fight-gpu.html` with the import map, rules, hero, one enemy with `marks`, lamps: playable without effects. 3. Rings and tell. 4. Grains, blade, hole. 5. Second and third enemy, bottle. 6. `bake.mjs` on the fight page for simpler shapes of the enemies (`thin` in `lod.js` looks them up by shape).

### 6. What it will cost

Measured with `crowd.mjs` on the bridge, High, 1080p, RTX 4070. Each enemy also carries a lantern whose shadows are drawn anew every picture, which is more than the fight asks for.

| ms per picture | surfaces | shadows | light | all passes | script in the running game |
|---|---|---|---|---|---|
| nobody but the hero | 2.3 | .4 | 1.8 | 9.1 to 9.2 | 4.2 |
| Bellwraith | 2.3 | .7 | 1.8 | 9.3 to 9.6 | |
| and Broken Wheel | 2.5 | .8 | 1.7 | 9.6 to 9.9 | |
| and Bottled Hand (its glass shown as a solid ball for now) | 2.6 | 1.1 | 1.7 | 9.8 to 10.7 | 8.2 |

With ring and grains (section 2, estimated) three enemies should come to 10.2 to 11.2 ms on the card, about 80 to 85 pictures a second (nobody: 9.1 ms and 94 to 103). The first thing that becomes too much is the script, at five or six enemies, and moving their bodies to the card is the answer to that.
