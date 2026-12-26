# The hero, from the painted game into the Vista

| File | |
|---|---|
| `build.mjs` | `game/hero/` to `game/vista/assets/hero/hero.glb` and `unreal/Source/hero/hero.glb` (11 s) |
| `grip.mjs`, `maps.mjs` | closes the open hands; makes the physically based textures |
| `record.mjs`, `hold.mjs` | runs the painted game's own hero without a browser and records its combos; puts the closed hands round the sword |
| `gait.mjs` | the new walk and run, both takes, made from curves: numbers for speed, length, lean and height at the top |
| `cloth.mjs` | checks the cloth: every move, lull and gust, 15 to 144 frames a second; depth in the body, stretch, cost |
| `tear.mjs` | reads back what the graphics card drew in a constant full gust and counts torn edges in hood, mantle, hem and tabard |
| `same.mjs` | compares the clips of two `hero.glb` key by key |
| `test.html` | him alone under one warm light, every clip and the live hero. `npx --yes http-server . -p 8131 -c-1` in the repository, then http://127.0.0.1:8131/tools/vista/hero/test.html |
| `feet.mjs` | checks that standing feet stand still, fails when they slide or the browser warns |
| `moves.mjs` | checks the moves: lengths, events once and in time at 22 to 144 frames a second, no jumps when chained |
| `shot.mjs`, `film.mjs` | pictures of the test page or the Vista, film of the Vista, headless |

The Vista with him, without touching its files: http://127.0.0.1:8131/game/vista/hero.html (key **T**: how he walks; on the test page key **G**; or `?gait=stalk`, `trudge`, `old`)

Packages: `npm i` in `tools/vista`, or point `HERO_MODULES` at a folder that has them.
