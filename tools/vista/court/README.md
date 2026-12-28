# The red canyon court: how it is made

The fight place of the Broken Wheels, after `design/approved/place-wheel-red-canyon-court.png`: the courtyard of a ruined caravanserai at the bottom of a red canyon, one hard field of noon sun in deep shade. Nothing is baked in: no light, shadow, dust, heat or wind. Python and Node only, no Blender.

`./build.sh final` makes floor, walls, canyon and walk mesh with their textures (under two minutes; `SKIP_TEX=1` keeps the textures). `env.sh` sets the work folder `$W` and Python `$PY`. Node packages go in `$W/node`: meshoptimizer, @gltf-transform/core, /extensions and /functions, sharp, gltf-validator, playwright-core, three. The CC0 photographs go in `$W/dl` (list in `game/vista/assets/court/CREDITS.md`), the painted pictures and the sculpted models as they came in `$W/ptex` and `$W/tri`. None of these are in the repository.

| Step | Script | Does |
|---|---|---|
| 1 | `plan.py` | **the plan**: all measures, the outline of the shadow, writes `anchors.json` |
| 2 | `02_textures.py` | tiling stones, sand, rock and the carved gate relief |
| 3 | `10_build.py <part>` (uses `lib.py`, `sandfield.py`) | every stone, the sand, the canyon |
| 4 | `15_paint.py <part>` | tint, sand and shelter as vertex colours |
| 5 | `20_pack.mjs` | thins and packs |
| props | `props/clean.mjs` (settings in `props/pieces.json`) | sculpted models to game pieces with a low version |
| props | `props/textures.mjs`, `props/sewn.mjs cloth\|clay\|bits` (`NM=$W/node OUT=$W/kit`) | cloth, shards, sacks, carpets, grass, rope, boards, in code. Uses `tools/vista/field/props/kit.mjs` |
| props | `props/holder.mjs` | gives every piece in a file of several its holder, so that its real size survives the placing in the game. `sewn.mjs` calls it |
| **placing** | `props/place.mjs` | the placement tool: every piece by hand in the list at its top; sets it on the sand (`heights.py`), writes `dressing.json` and `props.json`, fails if the fight, the entry or a way in is not open |
| sound | `34_soundmap.py [write]` | reads from the built floor where the feet meet sand, slab or both, one letter for every square metre, and writes the list `COURT` in `game/vista/js/sound.js`. Run it after every change of flags or sand |

**Checks:** `32_check.mjs` (how much of the hero the game camera sees from 276 places, and holes to the sky), `33_validate.mjs` (glTF validator and the budgets), `props/place.mjs`.
**Looking, all hidden:** `31_shots.mjs <out> all 1600x900 dress=1` (one plain hard sun from the agreed direction), `props/stills.sh <out>`, `41_game.mjs` (the real WebGPU renderer; `40_place_test.js` is only a stand-in place). Stills in `shots/`.
**Walking:** serve the repo root, open `/tools/vista/court/30_view.html?dress=1&walk=1`. WASD or arrows, Shift runs.


## Quality pass: done and next
After every change of geometry: `node tools/vista/gpu/bake.mjs court` in a tree that has the renderer.

Done
- Masonry sculpted: four arcade bays, two piers, gate front, corner tower, ruined room, gable, broken walls. `10_build.py` only makes roofs, ceilings and inner walls now.
- Paving: five tones, cracked, tilted, sunken and missing stones, rubble, sand in the joints, ripples and small dunes.
- Covered wagon, stall with goods, goods heap, great red rocks, talus, two sculpted cliffs.
- Awnings and sail with painted, patched cloth, folds and torn edges (`awnings.glb`); carpets over the near and the left wall (`carpet.glb`).
- Near left corner: high broken wall with carpet and vulture, greater rocks, fallen dressed blocks (`blocks_a.glb`); blind bays on the short ends of both buildings.
- Second look at the paving: stones lie free with sand in the joints, less pink; loose stones are broken pieces, not cubes.
- High canyon: harder ledges, deeper beds, broken steps over the rim; hole above the gate closed. Heavy pieces thinned.
- Stills: `shots/quality_beside_approved.jpg`, `quality_game_camera.jpg` (before and now), `quality_near.jpg`. The other stills in `shots/` show the court before this pass.
- In the game: baked for the renderer, sound map read from the new ground, blocks of the gate pier (`gate_pier`), the blind bays (`back_blind`, `right_blind`) and `right_pier_5` fitted to what is seen.
- The fighting ground is calmer than the rest: few and narrow cracks, joints filled higher, stones nearly level, tones close to `CALM` (`10_build.py`). The small Wheels are of the same tone in the sun, and dark cracks as wide as their spokes hid them. Outside the 26 x 22 m the floor is as broken as before.
- Sacks, broken jars, dry grass and rope stood 1.5 to 3 times too big and the cloth over the ledges hung too high: `props/holder.mjs`.
- Pictures of 28 props halved (`px` in `props/pieces.json`): the game camera shows 1.6 cm per pixel at 1440p, and most held 3 to 30 times as much. The court takes 3.06 GB on the card instead of 4.07. Rule: no picture finer than about .5 cm per texel, except the ground.

Next (not begun, nothing is half built)
- Canyon over the rim is still plain when one looks straight up.
- The angle of the approved picture stands above the near-left corner, so carpet, vulture and great rocks show only from the game camera.
- Stone of the arcades could be a little warmer in the shade.

## Measures
Metres, Y up, camera looks toward -Z, screen right +X. Origin in the middle of the court, flagstones at y 0.

| | |
|---|---|
| Open fight | 26 (X) x 22 (Z). Sand covers 22 % of it, .38 high at most; no other thing over .17 |
| Left building | face at x -15.6, z -13.7 to 2.0, four arches, gallery at 5.15, upper wall set back to x -17.45, up to 9.9 high. Its bays are closed by one solid (`left_wall`): nobody goes in |
| Hero enters | (0.6, 16.8), through the breach in the near wall |
| Sun | travels (0.16, -0.866, 0.4737): 60 degrees high, from the back-left |
| Shadow | made by the rim of the canyon (up to 60 m) and a rock bridge at 45 m. **The shadow camera must cover `anchors.json` > `sun.cast_box`**, or the hard edge is gone |
| Ways in for the pack | gate, back-left; back arcade; passage on the right (`ways_in`) |
| Blocks | `anchors.json` > `solids` and `dressing.json` > `solids`: hero and rolling wheel. `low`: a wheel or hero could be lifted over it. `slows`: thorns. A box is turned like three.js `rotation.y` |

## For the renderer
- `COLOR_0`: rgb tint, a = sand (0 bare, 1 buried .12 m or more). `COLOR_1` (the attribute `color_1` in three.js): r = where sand falls and piles, g = shelter from the sky.
- Cloth, rope, grass and thorns: `TEXCOORD_1` x = how far a point can move (0 held, 1 free), y = its phase. Torn tails are nodes of their own, origin where they hang.
- `anchors.json` > `sand_falls`: where sand trickles from ledges, from, to, width. `perches`: where birds can sit.
- Low versions sit in the same file as a second scene: `gltf.scenes[1]`, node `<prop>_low`, same material. `gltf.scene` alone draws only the full one.
- One glTF file holds several props in `cloth`, `clay` and `bits`: take the node with the prop's name.

## Budgets
| | MB | triangles |
|---|---|---|
| floor.glb | 12.6 | 277,830 |
| walls.glb | 11.7 | 81,888 |
| canyon.glb | 8.5 | 160,028 |
| prop files (69 props) | 60 | 197 placed pieces: 2,291,807; all low 874,994 |

With everything full the placed place is 2.81 million triangles, with every low version 1.39 million. The renderer makes its own lighter versions when it bakes and draws those far off. All files 93 MB, 70 of them textures.