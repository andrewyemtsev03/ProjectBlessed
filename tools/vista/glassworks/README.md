# The Last Door's glassworks: how it is made

The bare hall after `design/approved/place-door-glassworks.png`: brick, timber, glass, no light, water, fire or steam in it. Files in `game/vista/assets/glassworks/`.

`./build.sh` builds the hall (about a minute), `python props/glass.py && node props/pack.mjs && node props/place.mjs` the props. `env.sh` sets the work folder `$W` and Python `$PY` (numpy, scipy, shapely, trimesh, mapbox_earcut, embreex, Pillow); source it first. Node packages go in `$W/node`: meshoptimizer, @gltf-transform/core, /extensions and /functions, sharp, gltf-validator, playwright-core. The generated models lie unpacked in `$W/flat` (not in the repository).

| Step | Script | Does |
|---|---|---|
| once | `01_download.py`, `02_textures.py brick\|timber\|iron\|dirt\|stone\|sand\|grime` | CC0 photographs; `brick` is an atlas of 96 single bricks |
| 1 | `layout.py` | **the plan**: all measures, writes `anchors.json` and the walk mesh |
| 2 | `10_build.py floor\|walls\|roof\|kilns\|front` (uses `bricklib.py`) | every brick, timber, pane |
| 3 | `15_paint.py <part>` | soot, damp, shade as vertex colours |
| 4 | `20_pack.mjs [part]` (uses `packlib.mjs`; `TRIPO` there holds how dark the generated pieces are) | thins and packs |
| 5 | `props/glass.py`, `props/pack.mjs`, `props/place.mjs` | the props, `props.json`, `dressing.json` (every piece placed by hand; the script finds the ground and the shelves and refuses overlaps) |

**Checks:** `node 24_dump.mjs && python 25_check.py` (floor, camera, kilns, blockers, walk mesh), `26_glass.mjs` (every vessel and shard is closed, has two walls, how thick, clean normals), `27_validate.mjs` (glTF validator, also unpacked).
**Looking, all hidden:** `31_shots.mjs <out> <shot,..|all>`, pieces `p:rack+bench@near=.8`; `41_game.mjs <out> picture,mid,left,kiln` (the real WebGPU renderer with stand-in lights). `30_view.html?walk` from any static server at the project root: walk through it. Stills in `shots/`.

## Measures
Metres, Y up, camera toward -Z, the hero comes in from +Z through the gap in the front wall (x -2.9 to 3.3).

| | |
|---|---|
| Fight floor | x ±8.5, z ±7, the two far corners cut off by 3.4; nothing on it higher than 0.12 |
| Hall | x ±13.2, z -15.4 to 10.9, wall top 7.0 where it still stands |
| Kilns | `kiln_far` (0, -12.1) r 3.87, 8.6 high; `kiln_left` (-10.2, -9.0) r 3.87, 6.23 high, four buttresses (circles of their own among the blockers); `kiln_right` (9.75, -9.7) r 3.80, 4.6 high, its dome fallen in |
| Mouths | 2.1 x 2.2, 1.36 x 1.45, 1.4 x 1.5 |
| Water | y -0.019 in 10 puddles, the biggest hangs together with the gutter |
| Gutter | x -3.3 from z -7 to 11.2, a branch along z 1.6 to the right wall, 0.30 wide, iron grate at the crossing (`anchors.gutter`) |
| Fallen timbers | `anchors.fallen`: high end, low end, width; the part below 2.2 m is among the blockers |
| Camera | pitch 48, dist 24, fov 46 (`camera.game`); 50/20 also holds (`camera.steep`) |

## For the renderer
- **Vertex colours.** `COLOR_0` rgb: tint, must stay on. `COLOR_0.a`: 1 dry, 0 running with rain, as in the crypt; it is not transparency. `COLOR_1` (hall only) r: soot and scorch; g: depth under the water line, 1 = 5 cm; b: nearness to a kiln's fire; a: always 1. Props carry only a tint, the generated ones none.
- **Fire.** `kilns[].mouth`: `fire` (over the coals), `light` (in the arch), `direction`, `spill` (where the light lands). Nodes `<id>_inside` (materials `kiln_mouth`, `kiln_mouth_joint`, `kiln_mouth_b`, `kiln_mouth_c`) and `<id>_embers` (`embers`). `kiln_right.hole`: firelight comes out of the broken dome. `vent`, `steam`, `rain.hiss`: smoke and steam.
- **Glass.** Own meshes, own materials: `glass_green`, `glass_aqua`, `glass_amber` (transmission 1, ior 1.5, no volume extension: the packer would clone the material for every vessel). Every vessel and shard is a closed body with an outer and an inner wall and a lip between them, carboys 16 to 27 mm thick, the tall green ones with fourteen faint mould ribs, bottles 6 to 11 (the thicker ones are the light models); so a refracting shader can trace in and out, `glass_window` (double sided). Cullet is opaque and faceted, `cullet_green/aqua/amber`, ior 1.55, with a dust map (`grime`): clean facets glitter, dusty ones are dull; every third piece is caked (`gw_dirt`) and shows only its shape. The splinters in the joints are `floor_glass`.
- **Soot.** The burnt tongues before the mouths have a material of their own, `gw_soot`: black, rough 1, KHR specular .3. Keep the wet film off it, or it shines like the bricks round it.
- **Floor nodes:** `floor_far/mid/near/side_left/side_right/yard`, `floor_gutter`, `floor_bed`, `floor_loose`, `floor_drift` (`gw_sand`, `gw_dirt`), `floor_glass`.
- **Light models.** `<name>_lod1` of racks, benches, crates, bins, buckets, carboys, bottles, heaps; `dressing.json` already uses them where the camera is far. Draw the same prop as instances: 340 pieces are 68 different ones.
- **Pieces are placed by their named node**; the mesh hangs under it as `<name>_mesh` with the packing offset. Move the named node, never the mesh.
- `props.json`: `size`, `min`, `front`, `blocks` (circle r or box half sizes [w, d, offset x, offset z]), `lod`, `glass`, `broken` (the stump and its shards, to put at the same position, rotation and scale), `shelves` of the rack. `shard_a` to `shard_h`: single flying shards round their own middle.
- **Beams.** The great timbers are three models (`gw_beam`, `gw_beamb`, `gw_beamc`) set by named nodes: `tie_*`, `principal_*`, `fallen_*`, `post_*`, and `hanging_left` / `hanging_right`, the two that cross the top of the picture. `fallen_right_3` lies on the annealing oven, `fallen_left_3` through `rack_b`.
- **The yard.** `group: "yard"` in `dressing.json` is what lies outside the side walls: leave it out if the yard is black anyway.
- `glass_pot` has green glass runs painted in, `sand_bin` has its sand and shovel in one mesh; `sand_fill` heaps it full.
