# The Broken Wheel, in full 3D

The painted game's enemy (`feature/enemies-polish`, `game/js/broken-wheel.js`) as a finished character for the browser version. His design, moves and timings are the owner's; only the model, the surfaces and the way weight carries through him are new.

- `game/vista/js/brokenwheel.js`: him. How to use him, every state and every event stand at the top of the file.
- `game/vista/brokenwheel.html`: look at him in the shrine. Keys 1 to 0 and the buttons play every state, two sliders drive heat and ash. `js/brokenwheel-stage.js` is only for this page.
- `game/vista/assets/wheel/`: the model and its credits.

| Command (after `npm install` in `tools/vista`, and `npm install --no-save gltf-validator`) | Does |
|---|---|
| `node tools/vista/wheel/build.mjs` | paints what has changed and writes the model, about 35 s. `again` paints everything |
| `node tools/vista/wheel/check.mjs` | glTF validator, every timing against the painted game's source, rolling without sliding, nothing in the ground, chains, cost. About 10 s |
| `node tools/vista/wheel/vista.mjs name:js ...` | pictures of the real page, out of sight. Its first lines say how |
| `node tools/vista/wheel/movie.mjs out.webm 30 folder prefix` | makes a film of such pictures |

`source.mjs` reads the old files through git, `shape.mjs` is the wheel, `man.mjs` cuts the man out of the old sculpt, `paint.mjs` paints. Scratch files go to `A:/ProjectBlessed/tmp/suri`.

Things to know:

- **Ash and heat need no shader.** The alpha of every base colour picture says when that spot turns to ash: raise the material's alpha cutoff from 0 to 1 and he is gone. It is not foliage. Glow is the emissive picture times the emissive colour, which `brokenwheel.js` sets every frame.
- **Five meshes stand in no scene** of the file: the chain link and the coarse bodies for shadows. `brokenwheel.js` fetches them by name.
- The man is bent on the processor (30,000 points, about 1.4 ms with everything else), because the Vista needs to know where every point was a frame ago.
