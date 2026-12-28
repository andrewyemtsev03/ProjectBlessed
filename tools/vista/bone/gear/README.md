# BoneWear, looked at by itself

`game/vista/gpu/bone-wear.js` (with `wgsl/bone-skin.wgsl` and `bone-torch.js`) is what is seen of the Giant's Bone in the game. How it is called, what it owns and what can be read from it stands at its top. Here it runs in the serpent's field on the real hero with his own moves, without the rules.

`HERO_MODULES` = a folder with `node_modules` (playwright-core, for films mp4-muxer). His moves with the relic (`hero.blow`, `bone_grow` ...: a58967c) have to be in the project; until then `OVER=<folder>` lays files over it that lie there as `game/...`. Everything runs out of sight; one of them at a time.

| | |
|---|---|
| `serve.mjs` | the live page. V camera, Space stops, 1 to 4: sword and torch, dagger and torch, two daggers, Thorn-iron blade |
| `check.mjs [same] [back] [again] [change]` | does it do what it says (below), 20 to 40 s each |
| `time.mjs` | what it costs; with `DIRECTOR_BENCHMARK=1` the studio lets it start only while the card is quiet |
| `stills.mjs <folder> [field] [shrine]` | the pictures `../shots/gear-*`, and how bright the lit surface is |
| `film.mjs out.mp4 [--kit torch+longsword] [--run words]` | 60 pictures a second in the game camera |
| `look.mjs name:js ...` | one's own pictures; `GEAR` (page.js) is the handle |

## What came out (2026-12-29)
- **same**: every corner lies where the pattern it was made from (`../wear.js`, on the processor) has it: 10 million corners in motion, farthest off .04 mm. Where a corner was one picture ago is right to the last digit (no streaks).
- **back**: cut off at 11 moments (growing, in blows, rolling, crumbling; by `clear()`, `grow` 0 and `dispose()`): sword, torch, lamp and hands as before, his skin right in that very picture.
- **again**: worn 8 times, thrown away and made anew 5 times: nothing left in the world, no buffer left on the card, no shader built while it is worn. `make()` 1.4 s the first time (files), 0.11 s after that.
- **change**: other weapons meanwhile, empty fists, time standing still, a jump of 14 m. The grown sword begins 2.5 mm from where his own had its point. The weapons are seen from the first moment they lie in the fists.
- **Time** (RTX 4070, i7-14700KF, 1920x1080, High; card 0 % busy before the first run): `step()` .10 ms of the processor, .11 ms in blows (`../wear.js`: 2 ms). Bending all corners on the card .03 ms, the torch's path .01 ms. The whole picture: 9.11 ms without and with it in the first run, 8.5 and 9.5 ms in the second, before which another program had the card at 92 % for a moment.
- **Too bright beside the flame**: the lamp was a point 5.5 cm wide. Now it is as wide as the flame, and bone that has just come is darker. No light was added. Share of the seen corners that burn out (above 4, where the film turns white):

| | before | now |
|---|---|---|
| head of the grown torch, in the field | 1.3 %, brightest 55 | .4 %, brightest 5.8 |
| left arm in the shrine, grow .15 | 8.2 % | 1.1 % |
| left arm in the shrine, grow .30 | 9.4 % | .6 % |
| left arm in the shrine, grow .49 | 5.9 % | .5 % |

## To know
- Fires other than his torch and the serpent's tolls draw the shadow of the arms only near him: the shadow maps look for a figure within two metres.
- In the shrine the air keeps a faint coloured trail for a moment where the great torch was swung fast. That is the memory of the air (`air`), not this file.
