# Shrine terrain: how it is made

Everything in `game/vista/assets/shrine/` comes from these scripts. Blender runs in the background (`-b`), no window.
`. ./env.sh` sets the work folder `$W` (downloads and in-between files, not in git), Blender `$BL` and Python `$PY` (needs numpy, scipy, scikit-image, Pillow).

| Step | Script | Does |
|---|---|---|
| 1 | `01_download.py` | gets the CC0 scans and textures |
| 2 | `02_scans.py`, `03_grade.py` | light meshes with baked normals (near and `_far` version), one colour family |
| 3 | `04_ground.py` | ground heights and textures (`path`, `shrine`, `tiles`) |
| 4 | `05_stones.py`, `06_stones_bake.py`, `06a_stone_tex.py` | treads, flagstones, masonry and their 4K atlas |
| 5 | `07_core.py` | the mountains behind the scans |
| 6 | `08_scene.py` | puts it together, writes `anchors.json` and `shrine_terrain.blend` |
| 7 | `10a_webp.py`, `10_export.py` | WebP textures, the five `.glb` files |
| 8 | `11_verify.py`, `12_browser_run.mjs`, `13_measure.py`, `14_side_by_side.py` | fresh import, proof pictures, three.js test, sizes |

**To move something:** `place.py` (cliffs, far walls, boulders, posts, waymarkers), `layout.py` (path, stairs, landing, edges), `snow.py` (drifts, ice). For `place.py` and `snow.py`, steps 6 and 7 (`10_export.py` only) are enough, about 20 seconds.

- Scripts use game coordinates (metres, Y up). `B(x,y,z)` turns them into Blender's.
- `shrine_terrain.blend` is for looking and laying out: it holds 1K preview textures, the full ones are in the `.glb` files.
- The grey boxes are in the collection `placeholders` and are never exported.
- Run at most two heavy Blender jobs at once, or memory runs out.

## High-detail version for Unreal

`hi/` writes `unreal/Source/shrine/`. It needs steps 1 to 6 above, because it takes every placement from the finished browser scene.

| Order | Command | Does |
|---|---|---|
| 1 | `$PY hi/20_textures.py $W <scans>,tiles` | textures, and height maps from the scans' normal maps. 8K sources go in `$W/dl8/<scan>/` |
| 2 | `"$BL" -b -P hi/21_scans.py -- <scan> <levels> <near> <far>` | dense scans with that relief in the mesh |
| 3 | `$PY hi/22_ground_core.py $W ground`, then `core` | finer ground, mountain cores with carved strata |
| 4 | `"$BL" -b -P hi/23_stones.py`, then `$PY hi/20_textures.py $W stones` | full stone sculpts and their two 4K sets |
| 5 | `"$BL" -b -P hi/24_export.py` | the `.gltf` files |
| 6 | `"$BL" -b -P hi/25_verify.py -- hi @path+rocks start` | check and proof pictures. Without `@...` it loads everything and needs about 23 GB of memory |

Scan settings used (levels, near, far): mountainside `2 1400000 600000`, namaqualand_cliff_02 `2 1450000 600000`, coastal_cliff_02 `0 1 950000`, rock_face_01 and rock_face_02 `2 420000 0`, boulder_01, namaqualand_boulder_03 and namaqualand_boulder_04 `1 210000 0`, rock_moss_set_01 `1 330000 0`, rock_moss_set_02 `1 310000 0`, namaqualand_stones_01 and namaqualand_rocks_01 `0 1000000 0`.
