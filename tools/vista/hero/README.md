# The hero, from the painted game into the Vista

| File | |
|---|---|
| `build.mjs` | `game/hero/` to `game/vista/assets/hero/hero.glb` and `unreal/Source/hero/hero.glb` (11 s) |
| `grip.mjs`, `maps.mjs` | closes the open hands; makes the physically based textures |
| `test.html` | him alone under one warm light, every clip and the live hero. `npx --yes http-server . -p 8131 -c-1` in the repository, then http://127.0.0.1:8131/tools/vista/hero/test.html |
| `feet.mjs` | checks that standing feet stand still, fails when they slide or the browser warns |
| `shot.mjs`, `film.mjs` | pictures of the test page or the Vista, film of the Vista, headless |

The Vista with him, without touching its files: http://127.0.0.1:8131/game/vista/hero.html

Packages: `npm i` in `tools/vista`, or point `HERO_MODULES` at a folder that has them.
