# The Last Door, in full 3D

The painted game's enemy (`feature/enemies-polish`, `game/js/door.js`) as a finished character for the browser version. His design, moves and timings are the owner's; the model, the surfaces, the light and the way weight carries through him are new.

- `game/vista/js/lastdoor.js`: him. How to use him, every state, every number and every event stand at the top of the file.
- `game/vista/js/lastdoor-light.js`: what his light does in the air, drawn for the WebGL Vista from his plain data alone: the beam, the scar it leaves, the burning seam and the blade of light it lays on the ground while he is shut (`d.spill`), sparks, dust, the ring of a stamp. Another renderer draws its own from the same data.
- `game/vista/lastdoor.html`: look at him in the shrine. Keys and buttons play every state, "hunt me" lets him loose. `js/lastdoor-stage.js` is only for this page.
- `game/vista/assets/door/`: the model and its credits.

| Command (after `npm install` in `tools/vista`, and `npm install --no-save gltf-validator`) | Does |
|---|---|
| `node tools/vista/door/build.mjs` | makes and paints what has changed and writes the model, up to 100 s. `again` paints everything |
| `node tools/vista/door/check.mjs` | glTF validator, every timing and number against the painted game's source, where blows land, feet that do not slide, nothing in the ground, cost |
| `node tools/vista/door/vista.mjs name:js ...` | pictures of the real page, out of sight. Its first lines say how |
| `node tools/vista/wheel/movie.mjs out.webm 30 folder prefix` | makes a film of such pictures |

`source.mjs` reads the old file through git, `mesh.mjs` takes the sculpt apart and rounds it, `parts.mjs` is the joinery and the smith's work, `body.mjs` keeps the finished shapes, `paint.mjs` paints. Oak and iron tiles come from `../wheel/paint.mjs`. Scratch files go to `A:/ProjectBlessed/tmp/suri/door`.

Things to know:

- **His light is a lamp, not a trick.** Put `...d.lamps` into `place.lights` before the World is made and call `d.enter(world)` once. The lamp hangs behind the leaves and throws shadows, so the thin blades of light from the seam and the flood when he opens come by themselves. Without a World pass `light: true` for a three.js light in the same place.
- **Ash and glow need no shader.** The alpha of every base colour picture says when that spot turns to ash: raise the alpha cutoff from 0 to 1 and he is gone. It is not foliage. Glow is the emissive picture times the emissive colour, set every frame.
- **Some meshes stand in no scene** of the file: the coarse bodies for shadows. `lastdoor.js` fetches them by name.
- Arms and legs are bent on the processor, because the Vista needs to know where every point was a frame ago. Everything together costs about 0.75 ms.
- He falls backward when he dies and needs about 3.5 m of free ground behind him. `play('die', {back: false})` lets him fall on his face; the ground presses his leaves shut.

## His fight

His rules are `game/vista/js/door-rules.js`: three phases (tears a hinge at .66, burns at .33), nine moves, every number and every shape on the floor. What is drawn, what hurts and what the tests ask are the same shapes. `js/fight-door.js` brings them into the fight, `gpu/foes/door-fx.js` with `gpu/wgsl/door-*.wgsl` is what oak, brick, glass and fire do, `js/door-sound.js` what is heard. He never heals while the hero lives.

| Command | Does |
|---|---|
| `node tools/vista/door/test.mjs rules` | without a browser, 3 s: every warning, whether a roll saves, phases, leash, no healing |
| `node tools/vista/door/test.mjs players` | without a browser, 35 s: a hundred fights each of a fair newcomer and a careful player, with where they lose |
| `FIGHT_PAGE=gpu-fight.html node tools/vista/fight/test.mjs door-win door-hits door-body door-rules door-hero` | the same in the real game (`ingame.mjs`). `DOOR_MOVES=kick,reap` for some moves only |
| `node tools/vista/door/play.mjs --out DIR --only clap,fall` | pictures of a move from the game's camera. `--pics`, `--cam x,y,z,tx,ty,tz,fov` |
| `node tools/vista/door/sounds.mjs --only clap` | what is played at which moment, against the rules' clock |
| `FIGHT_PAGE=gpu-fight.html node tools/vista/fight/film.mjs door-fight` (or `door-fight-close`) | the films. The hero there cannot die and strikes harder than in the game |

`moves.mjs` is the list of moves that pictures and sounds share. `DOOR_BODY=<another copy of the project>` (or `--body`) takes his body from there. His sounds are made by `../sound/door/`.
