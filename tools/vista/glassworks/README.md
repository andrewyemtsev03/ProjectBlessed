# The Last Door's glassworks: how it is made

The bare hall after `design/approved/place-door-glassworks.png`: brick, timber, glass, no light, water, fire or steam in it. Files in `game/vista/assets/glassworks/`.

`./build.sh` builds the hall (about a minute), `python props/glass.py && node props/pack.mjs && node props/place.mjs` the props. `env.sh` sets the work folder `$W` and Python `$PY` (numpy, scipy, shapely, trimesh, mapbox_earcut, embreex, Pillow); source it first. Node packages go in `$W/node`: meshoptimizer, @gltf-transform/core, /extensions and /functions, sharp, gltf-validator, playwright-core. The generated models lie unpacked in `$W/flat` (not in the repository).

| Step | Script | Does |
|---|---|---|
| once | `01_download.py`, `02_textures.py brick\|timber\|iron\|dirt\|stone` | CC0 photographs; `brick` is an atlas of 96 single bricks |
| 1 | `layout.py` | **the plan**: all measures, writes `anchors.json` and the walk mesh |
| 2 | `10_build.py floor\|walls\|roof\|kilns\|front` (uses `bricklib.py`) | every brick, timber, pane |
| 3 | `15_paint.py <part>` | soot, damp, shade as vertex colours |
| 4 | `20_pack.mjs [part]` (uses `packlib.mjs`; `TRIPO` there holds how dark the generated pieces are) | thins and packs |
| 5 | `props/glass.py`, `props/pack.mjs`, `props/place.mjs` | the props, `props.json`, `dressing.json` (every piece placed by hand; the script finds the ground and the shelves and refuses overlaps) |

**Checks:** `node 24_dump.mjs && python 25_check.py` (floor, camera, kilns, blockers, walk mesh), `27_validate.mjs` (glTF validator, also unpacked).
**Looking, all hidden:** `31_shots.mjs <out> <shot,..|all>`, pieces `p:rack+bench@near=.8`; `41_game.mjs <out> picture,mid,left,kiln` (the real WebGPU renderer with stand-in lights). `30_view.html?walk` from any static server at the project root: walk through it. Stills in `shots/`.

## Measures
Metres, Y up, camera toward -Z, the hero comes in from +Z through the gap in the front wall (x -2.9 to 3.3).

| | |
|---|---|
| Fight floor | x ±12, z ±10, the two far corners cut off by 3.2; nothing on it higher than 0.11 |
| Hall | x ±18, z -17 to 14, wall top 7.0 where it still stands |
| Kilns | `kiln_far` (0, -13.9) r 3.56, 7.9 high; `kiln_left` (-14.2, -12.6) r 3.39, 6.7 high; `kiln_right` (13.85, -12.75) r 3.95, 4.5 high, its dome fallen in |
| Mouths | 1.9 x 2.0, 1.8 x 1.7, 1.4 x 1.4 |
| Water | y -0.019 in 13 puddles, up to 4.5 cm deep |
| Camera | pitch 48, dist 24, fov 46 (`camera.game`); 50/20 also holds (`camera.steep`) |

## For the renderer
- **Vertex colours.** `COLOR_0` rgb: tint, must stay on. `COLOR_0.a`: 1 dry, 0 running with rain, as in the crypt; it is not transparency. `COLOR_1` (hall only) r: soot and scorch; g: depth under the water line, 1 = 5 cm; b: nearness to a kiln's fire; a: always 1. Props carry only a tint, the generated ones none.
- **Fire.** `kilns[].mouth`: `fire` (over the coals), `light` (in the arch), `direction`, `spill` (where the light lands). Nodes `<id>_inside` (materials `kiln_mouth`, `kiln_mouth_joint`, `kiln_mouth_b`) and `<id>_embers` (`embers`). `kiln_right.hole`: firelight comes out of the broken dome. `vent`, `steam`, `rain.hiss`: smoke and steam.
- **Glass.** Own meshes, own materials: `glass_green`, `glass_aqua`, `glass_amber` (thin walled: transmission 1, ior 1.5, no volume; the wall is one outer face, the neck and the broken ones have an inner face too), `glass_window` (double sided). Cullet is opaque and faceted, `cullet_green/aqua/amber`, roughness .03: sharp highlights make it glitter.
- **Pieces are placed by their named node**; the mesh hangs under it as `<name>_mesh` with the packing offset. Move the named node, never the mesh.
- `props.json`: `size`, `min`, `front`, `blocks` (circle r or box half sizes [w, d, offset x, offset z]), `lod`, `glass`, `broken` (the stump and its shards, to put at the same position, rotation and scale), `shelves` of the rack. `shard_a` to `shard_h`: single flying shards round their own middle.
- `glass_pot` has green glass runs painted in, `sand_bin` has its sand and shovel in one mesh.
