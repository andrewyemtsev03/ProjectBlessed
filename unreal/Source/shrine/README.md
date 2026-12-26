# Shrine terrain, high-detail version (for Nanite)

Same origin, scale, orientation and placements as `game/vista/assets/shrine/`: metres, Y up, camera looks toward -Z, origin at the centre of the bridge deck top. `anchors.json` is a copy of the browser version's.

| File | Contents | Own triangles |
|---|---|---|
| `shrine_path_ground.gltf` | soil and rock under the path, hill beside it | 2.30 M |
| `shrine_path_stairs.gltf` | path treads | 1.88 M |
| `shrine_landing_ground.gltf` | ground of the landing, shrine stair | 1.21 M |
| `shrine_landing_stones.gltf` | flagstones, masonry and bridge bearings | 1.45 M |
| `shrine_crevasse_mountainside.gltf`, `shrine_crevasse_strata.gltf`, `shrine_crevasse_ledges.gltf` | crevasse walls and shrine cliff, sorted by scan | 1.44 M, 1.49 M, 0.91 M |
| `shrine_crevasse_core.gltf` | the mountains behind the scans, the recess, the bottom | 1.75 M |
| `shrine_far_cliffs.gltf` | walls across the gorge | 2.62 M |
| `shrine_rocks.gltf` | boulders and loose stones | 1.40 M |
| `shrine_snow_ice.gltf` | `drift_*` and `ice_*`, materials without textures | 2.28 M |

- **Keep the instances.** Cliffs and rocks are nodes sharing a few meshes: 18.7 M triangles of their own, 120 M when drawn. Do not merge or bake them into single meshes.
- **Import one file at a time.** Loading all of it at once took about 23 GB of memory in Blender.
- All files share `textures/`: `_col` (sRGB), `_nor` (linear, OpenGL: green points up, so flip green for Unreal if the importer does not), `_orm` (linear: R occlusion, G roughness, B metallic = 0). `mountainside` and `namaqualand_cliff_02` are 8K, their `_orm` 4K, most others 4K with 2K `_orm`, the two loose-stone sets 2K.
- The coarser relief of the cliff and boulder scans is in the mesh and has been taken out of their normal maps. Use these normal maps with these meshes, not with the browser ones.
- `rock_core` multiplies its colour by the vertex colour. `rock_rim` and `rock_core` both use `tile_rock`.
- Sources: Poly Haven, CC0, listed in `game/vista/assets/shrine/CREDITS.md`. Made with `tools/vista/shrine/hi/`.
