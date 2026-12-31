# One camera for every place: handover (Agent 158, 31 December 2026)

The owner wants the frozen shrine's camera everywhere: `VIEW` and `WIDE` in `game/vista/js/camera.js`. A place gives only its yaw and where he begins (`js/place-*.js`). `fight-lady.js` no longer sets a distance of its own.

| Fight | Place | pitch, distance, lens before | hero upright at 1440p before | wheel before |
|---|---|---|---|---|
| Frozen Dead, Broken Wheel, Bellwraith (shrine) | shrine | 50, 17.3, 36: the reference, unchanged | 164 px | 8 to 21 |
| Serpent, Scythecrow | field, yaw -19 | 21, 14.5, 56 | 173 | 8 to 22 |
| Broken Wheels | court | 44, 14.5, 46 | 167 | 8 to 26 |
| Bellwraith | ringers | 41, 19.5, 45 | 133 | 12 to 24 |
| Last Door | glassworks | 44, 22, 46 | 110 | 12 to 27 |
| Bottled Hand | ossuary | 38, 20, 45 | 136 | 11 to 26 |
| Beast | sundial | 22, 15, 56 | 166 | 8 to 24 |
| Lady | choir | 44, 24, 48 (read from the files, not measured) | not measured | 14 to 30 |

After, all: 50, 17.3, 36, hero 164 px, wheel 8 to 30 (shrine still 21). Yaws unchanged. The hero was and is in the middle. At 164 px measured in the page: serpent only; the others were measured at 50 / 36 with the wheel out.

## Seen and measured with the new camera
- `camera-moves.mjs`, one simulated fight each, 25 to 40 s, invulnerable hero, so rough. Share of the time in which a tenth or more of the enemy was outside: Door 0 -> 23 %, Beast 0 -> 19 %, Lady 11 -> 27 %, Hand 0 -> 4 %. Mostly the top edge, when he stands above the hero in the picture. Scythecrow 8 % and Bellwraith 0 %, after only.
- Serpent: the nearer head in the picture 100 -> 93 to 96 %, both heads 71 -> 28 to 36 %. From 22 m: 63 %, from 26 m: 65 %.
- The Lady wakes 29 m away and weeps from up to 11 m, both partly or wholly above the picture.
- Wheel fully out, hero at the rim of each floor: no sky. Darkness or fog beyond the walls shows in ringers, glassworks, ossuary, choir.

## Not done
- `check.mjs` and every fight test since the change. Pack's moves. 1440p pictures after for bellwraith, door, hand, scorpion, lady.
- The baked files were not made again. `gpu/world.js` reckons from the camera which stones get the coarse shape; nothing odd was seen, nor looked for.
- Faint straight lines on the far dunes of the sundial (Low, wheel out): not known whether they are old.
- `design/VISION.md` still says the field's camera must not change.
- Speed not measured.

## Next step
Link `node_modules`, then `node tools/vista/gpu/camera.mjs <enemy> --spots n,e,mid --shots A:/ProjectBlessed/tmp/agent158/after` for bellwraith, door, hand, scorpion, lady, one at a time; compare with `../before`. Then `gpu/seen.mjs`, the camera tests in `fight/faults.mjs`, `fight/lady.mjs`, `pack/test.mjs`, `scorpion/test.mjs`, and `check.mjs`.
