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

For close views of the browser meshes, run `"$BL" -b -P verify_mesh.py -- @terrain+rocks cliff tread`. Omit the @ filter to check all four visible mesh files against the anchors.

[Archived prototype credits and licences](archived-credits.md)
