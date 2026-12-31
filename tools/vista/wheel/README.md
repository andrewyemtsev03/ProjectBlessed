# The Broken Wheel, in full 3D

The painted game's enemy (`feature/enemies-polish`, `game/js/broken-wheel.js`) as a finished character for the browser version. His design, moves and timings are the owner's; only the model, the surfaces and the way weight carries through him are new.

- `game/vista/js/brokenwheel.js`: him. How to use him, every state and every event stand at the top of the file.
- `game/vista/brokenwheel.html?big`: look at him in the shrine. Keys 1 to 0 and the buttons play every state, two sliders drive heat and ash. `js/brokenwheel-stage.js` is only for this page.
- `game/vista/js/brokenwheel-small.js`: the small ones of the pack, 1.25 m, four looks (red, chain, bent, maw). `createBrokenWheel(ctx, {size: 1.25, look: 0})`; without `size` it is the big one, unchanged. Interface, states, events and the numbers for dust stand at the top of the file.
- `game/vista/brokenwheel.html` shows four small ones round the hero in a bare sunlit yard (`js/brokenwheel-yard.js`), `?light=night` in the shrine, `?big` the big one. `?n=6`, `?size=1.1,1.2,1.3,1.4`, `?looks=2`. `js/brokenwheel-pack.js` drives them, for this page only.
- `game/vista/assets/wheel/`: the models and their credits.

| Command (after `npm install` in `tools/vista`, and `npm install --no-save gltf-validator`) | Does |
|---|---|
| `node tools/vista/wheel/build.mjs` | paints what has changed and writes the model, about 35 s. `again` paints everything |
| `node tools/vista/wheel/check.mjs` | glTF validator, every timing against the painted game's source, rolling without sliding, nothing in the ground, chains, cost. About 10 s |
| `node tools/vista/wheel/small.mjs` | writes `small.glb` out of `wheel.glb` and the same shapes, about 8 s. After `build.mjs`, if that changed the wheel |
| `node tools/vista/wheel/check-small.mjs` | the small ones: validator, every state of all four looks with seconds, way and events, nothing in the ground, a collision, cost. About 10 s |
| `node tools/vista/wheel/cost.mjs [out dir]` | six small ones against the big one on the WebGPU page, about 45 s. `SUN=1`: pictures of the sunlit yard on that renderer |
| `node tools/vista/wheel/vista.mjs [--query light=sun] name:js ...` | pictures of the real page, out of sight. Its first lines say how |
| `node tools/vista/wheel/movie.mjs out.webm 30 folder prefix` | makes a film of such pictures |
| `node tools/vista/wheel/look.mjs --out dir --who wheel\|pack [--only rush,hits] [--near 1] [--torn 1]` | the fight itself, stepped, the same moments every time. `--torn 1`: no pictures, but how hard any part of them jerks from one picture to the next |
| `node tools/vista/wheel/play.mjs --out dir --who wheel\|pack [--weapon mjolnir]` | the fight played with real keys and human reactions |
| `node tools/vista/wheel/same.mjs save\|check --who wheel\|pack` | the same dice through an older copy (`FIGHT_GAME`) and this one: rules, places and health must agree |

What was polished in December 2026, with pictures and numbers: [POLISH.md](POLISH.md).

`source.mjs` reads the old files through git, `shape.mjs` is the wheel, `man.mjs` cuts the man out of the old sculpt, `paint.mjs` paints. Scratch files go to `A:/ProjectBlessed/tmp/suri`.

Things to know:

- **Ash and heat need no shader.** The alpha of every base colour picture says when that spot turns to ash: raise the material's alpha cutoff from 0 to 1 and he is gone. It is not foliage. Glow is the emissive picture times the emissive colour, which `brokenwheel.js` sets every frame.
- **Five meshes stand in no scene** of the file: the chain link and the coarse bodies for shadows. `brokenwheel.js` fetches them by name.
- The man is bent on the processor (30,000 points, about 1.4 ms with everything else), because the Vista needs to know where every point was a frame ago.
- **The small ones** work in the measures of the big one inside a scaled group, so the bending on the card (`world.bends`) serves both. All of a look share their points, all looks their three 1024 pictures. A wreck is a second, broken pair of meshes that is switched on at .07 s of the death; when the pieces lie still he stops updating.
- Two of the four looks have the man on the other side of the wheel (`mirror`), so that from any side of the picture somebody shows his body.
- `shots/small/`: `sun_*` and `night_*` are the clips in sequence from the game's camera, 1/15 to 1/12 s from picture to picture.
