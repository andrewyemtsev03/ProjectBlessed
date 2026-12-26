# The hero, from the painted game into the Vista

| File | |
|---|---|
| `build.mjs` | `game/hero/` to `game/vista/assets/hero/hero.glb` and `unreal/Source/hero/hero.glb` (11 s) |
| `grip.mjs`, `maps.mjs` | closes the open hands; makes the physically based textures |
| `record.mjs`, `hold.mjs` | runs the painted game's own hero without a browser and records its combos; puts the closed hands round the sword |
| `gait.mjs` | the new walk and run, both takes, made from curves: numbers for speed, length, lean and height at the top |
| `grabbed.mjs` | seized, held, thrown, knocked_flying, land_hard, rise, pulled, crushed: set by hand, moment by moment |
| `taken.mjs` | films him with the real Bottled Hand, Last Door and Broken Wheel in the Vista |
| `cloth.mjs` | checks the cloth: every move, lull and gust, 15 to 144 frames a second; depth in the body, stretch, cost |
| `tear.mjs` | reads back what the graphics card drew in a constant full gust and counts torn edges in hood, mantle, hem and tabard |
| `same.mjs` | compares the clips of two `hero.glb` key by key |
| `test.html` | him alone under one warm light, every clip and the live hero. `npx --yes http-server . -p 8131 -c-1` in the repository, then http://127.0.0.1:8131/tools/vista/hero/test.html |
| `feet.mjs` | checks that standing feet stand still, fails when they slide or the browser warns |
| `moves.mjs` | checks the moves: lengths, events once and in time at 22 to 144 frames a second, no jumps when chained |
| `shot.mjs`, `film.mjs` | pictures of the test page or the Vista, film of the Vista, headless |

The Vista with him, without touching its files: http://127.0.0.1:8131/game/vista/hero.html (key **T**: how he walks; on the test page key **G**; or `?gait=stalk`, `trudge`, `old`)

Packages: `npm i` in `tools/vista`, or point `HERO_MODULES` at a folder that has them.

## When something stronger has him

| Clip | Seconds | What | Events |
|---|---|---|---|
| `seized` | 0.42 | snatched off his feet; goes on as `held` | `gripped` 0, `lift_off` 0.12 |
| `held` | 1.24 | fights a grip round his trunk; repeats until something else is played | - |
| `thrown` | 0.64 | let go, once round over his heels; goes on as `land_hard` | `released` 0 |
| `knocked_flying` | 0.6 | struck by something massive, flat through the air; goes on as `land_hard` | `struck` 0, `lift_off` 0.04 |
| `land_hard` | 1.1 | shoulders, hips, slides on his back; goes on as `rise` | `body_down` 0, `body_down` 0.24, `slides` 0.3, `stops` 0.95 |
| `rise` | 1.7 | elbow, knee, stands; ends in his idle | `hand_down` 0.34, `foot_down` 0.62, `foot_down` 1.24 |
| `pulled` | 0.8 | dragged towards something, heels dug in; repeats | `skids` 0, `foot_down` 0.22, `foot_down` 0.62 |
| `crushed` | 1.6 | pressed together, let go, down on a knee, up; ends in his idle | `crushes` 0.04, `released` 0.36, `knee_down` 0.56, `foot_down` 1.16 |

```js
hero.play('seized'); hero.carry = hand.sockets.grip;      // held by itself afterwards; his sockets.grip hangs at that object. Update the holder before the hero
hero.carry = null;   hero.play('thrown');                 // land_hard, rise and standing follow by themselves
hero.drive = {x: vx, z: vz, yaw: Math.atan2(-vx, -vz)};   // the way over the ground is the game's: he flies backwards. 7 m/s for the hand, 12 for the wheel
hero.play('thrown', {speed: 1.2, then: ['land_hard', {speed: 1.1}]});   // then: null stops the chain
```

- No way over the ground is in the clips, but the height is: he rises, flies and falls by himself. Keep `p` on the ground. At the end of `land_hard` his hips lie .42 m behind his point; `rise` brings him back over it.
- While he slides, let the speed die within .95 s of `land_hard` (event `stops`). From `timing.free` on (`rise` 1.35, `crushed` 1.15) he can be given back to the player.
- `pulled`: he faces what draws him, `drive` goes the way he faces.
- He keeps the torch, held away from him. Its light goes with him.
- The clips have no recorded cape in the file: his cloth is simulated anyway. `test.html` shows the bare clip in the list with a stiff cape.
