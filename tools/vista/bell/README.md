# The Bellwraith in three dimensions

`sh all.sh` makes everything from `game/bell/` (untouched) and checks it, about a minute. Needs `npm install` in `tools/vista`, and `npm install --no-save gltf-validator` for the check.

| Script | What it does |
|---|---|
| `source.mjs` `game.mjs` | read `game/bell/`, run the painted game's own Bellwraith without a screen |
| `record.mjs` | writes his moves down as clips |
| `fall.mjs` | the two moves made by hand, `teeter` and `fall` |
| `plunge.mjs` | films him going over the edge in the real fight |
| `shape.mjs` `paint.mjs` | the new bell, clapper, axle and mallet; all textures and the crack mask |
| `build.mjs web` | the glb (`unreal` still works; that file is no longer kept up and lacks `teeter` and `fall`) |
| `run.mjs` `bake.mjs` | run `game/vista/js/bellwraith.js` in Node, bake its live bell and arm into the clips |
| `check.mjs` | glTF validator, distance of face and bronze at every blow, loops |
| `shot.mjs` `strip.mjs` `sheet.mjs` | photographs, film strips, contact sheets of the test page |
| `painted.mjs` `vista.mjs` | the same moments in the painted game; him standing in the real Vista |

To look at him: `npx --yes http-server . -p 8132 -c-1` in the repo, then `/tools/vista/bell/test.html` . Clips and events: `unreal/Source/bell/README.md`. How to use him: top of `game/vista/js/bellwraith.js`.
