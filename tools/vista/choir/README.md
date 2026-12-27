# The Sunken Crypt Choir: how it is made

The bare stone of the Lady's arena, after `design/approved/choir-sunken-crypt.png`. Every stone is its own shape; nothing is a repeated tile. Python and Node only, no Blender.

`./build.sh` makes everything (about two minutes). `env.sh` sets the work folder `$W` and Python `$PY` (numpy, scipy, shapely, trimesh, embreex, Pillow). Node packages go in `$W/node`: meshoptimizer, @gltf-transform/core, /extensions and /functions, sharp, gltf-validator, playwright-core, three.

| Step | Script | Does |
|---|---|---|
| once | `01_download.py "" rock_2:4k,concrete_wall_003:4k,worn_rock_natural_01:4k,rock_surface:4k,worn_mossy_plasterwall:4k,cracked_concrete_wall:4k,rock_face_03:4k`, run in `$W` | the CC0 photographs |
| once | `02_textures.py ashlar`, `flag`, `plaster`, `broken` | four tiling stones |
| 1 | `layout.py`, `layout_extra.py` | **the plan**: all measures, writes `anchors.json` |
| 2 | `10_build.py <part>` (uses `stonelib.py`) | the stones |
| 3 | `15_paint.py <part>` | dirt, water marks, moss and shade as vertex colours |
| 4 | `20_pack.mjs [draft\|final]` | thins and packs; `BUD` is the triangle budget per object |
| 5 | `25_check.py --fit`, three times | trims the candle ledges in `anchors.json` to the stone as it came out. Needed after every run of `layout.py` |

**Checks:** `25_check.py` (floor, cameras, shaft, niches, walk mesh, ledges), `26_holes.py` (did thinning open holes), `27_validate.mjs` (glTF validator, also on unpacked copies).
**Looking, all hidden:** `31_shots.mjs <out> all 1600x900` (plain test light), `41_game.mjs <out> mid,picture,wall` (the real WebGPU renderer, with `40_place_test.js` as a stand-in place; its lights are only a test). Stills in `shots/`.

## Measures
Metres, Y up, the camera looks toward -Z. A bearing is 0 at the far side, +90 at the right, 180 at the camera; a thing that faces the centre has `rotationY = -bearing`.

| | |
|---|---|
| Fight disc | radius 11, top of the stones at y 0, joints down to -0.04 |
| Water | y 0.085. Outside the disc it is 6 to 18 cm deep over nearly all of the floor (median 12), deepest in three sumps at the foot of the wall |
| Pillar ring | 18 cover slabs at radius 5.3, every 20 degrees, first at bearing 0. Pillars stand in the middle of a slab when their bearings are multiples of 20 |
| Piers | 8 at bearings 22.5 + 45n, ring radius 13.70, shaft radius 1.50, foot 2.15, capital top 4.95. The two beside the stair are stumps. Pointed arches run from pier to pier (crown about 12.4), the two nearest the camera are broken near their crown |
| Wall | inner face at radius 16.2; candle ledge under the niches y 0.35, 0.72 deep; sill 0.60; cornice 4.10, 0.55 deep; string course 6.55 |
| Niches | 20 in the wall 1.80 x 2.90 x 1.00 (floor y 0.60), 6 in the piers 1.26 x 2.70 x 0.80 (floor y 0.86) |
| Window | bearing -45, 3.3 wide, sill 4.75, springing 7.55, apex 10.3; its right jamb (seen from inside) is torn. Inside the tracery the jambs open to 4.54 at the face of the wall |
| Stair | bearing 174, 4.4 wide, 14 steps of 0.16, top y 2.12 |

## For the renderer
- `walk.glb` is for walking only (no material, not drawn): flat at 0 over the whole disc, up the stair to the entry.
- Materials: `choir_ashlar`, `choir_flag`, `choir_plaster`, `choir_broken`, `snow`. The same name is the same picture in every file (ashlar and plaster are 4096 in `walls.glb`, 2048 elsewhere), so the ones from `walls.glb` can be shared.
- Vertex colours carry the dirt and shade and must stay on; the textures alone are too pale.
- **`COLOR_0.a` is wetness:** 1 dry, 0 running with water (seep lines, the foot of the walls, limestone sheets). It is not transparency. `30_view.html` uses it to lower the roughness toward 0.24.
- Ledges of the kind `capital` are new: a few candles on top of the capitals light the ribs from below (`shots/picture_lit_with_capital_candles.jpg`). Without them, or a cold fill, the ribs stay dim.
- Give the stone `bump:1`, as the shrine does with its own value. Without it the renderer adds its rock relief and the dressed stone looks crumpled.
- `entry_steps` is named so that the loader treats it as ground. `drift...` is the snow on the sill.
