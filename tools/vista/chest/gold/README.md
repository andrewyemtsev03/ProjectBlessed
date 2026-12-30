# The gold chest

`game/vista/assets/shrine/chest-gold.glb`, stood up by `js/shrine-chest-model.js`. It stands in the shrine (`js/shrine-chest.js`), with the opening of `js/shrine-chest-show.js`. The old `chest.glb` is not loaded any more.

It stands at `X=10.38, Z=5.62`, square, 14 cm to the right and 27 cm further back than the old coffer: there the left angel would shut the way along the edge (`node ways.mjs` shows it, without a browser). Its back is to the boulder: one goes past in front, no longer behind. Do not turn or push it further back without looking, the boulder is close to the open lid. The lamp that stays in it hangs 0.2 m above the rim (`MODEL.rest`), so that all the coins are lit.

**How it reads as gold at night** is not in the model but in `gpu/chest-gold.js`: the metal mirrors the lanterns and one wandering flame, most of the powder snow on the lid is blown off, the three lid straps are gilded with only a line of hide left, and the coins glow and flash with the lamp in the chest (`heat`, set by the show). It leans with the slope (`TILT`, `Y` in `js/shrine-chest.js`); the ground falls away under its right front foot, so `bank()` in the model file lays a low bank of snow round the foot.

| Part | Triangles near | far |
|---|---|---|
| coffer (body, angels, lock, ribbon) | 38,347 | 9,203 |
| lid | 10,434 | 3,842 |
| lid_snow, slides off (material `snow_crust`) | 2,599 | the same |
| interior, coins, coin_0..7 | 503 + 9,126 + 8 x 128 | 200 + 2,737 + 8 x 44 |

Metres, middle of the foot 0, +Z the front. Marks: `hinge`, `seam_l`, `seam_r`, `glow`, `heap_top`. The game's camera always sees the far mesh. One material, 2048: colour, normals, occlusion/roughness/metal. No tangents, on purpose: the game makes its own (the validator warns ten times, no errors). The gold is about three quarters metal: bare metal has nothing to mirror at night and goes black from up there. The coins are painted for a warm lamp in the mouth of the chest (the opening leaves one there); under the moon alone they look dull green.

Built by hand in `2_shape.py`; only the angel is generated: one Tripo HD v3.5 generation, detailed geometry, no texture, from `ref/angel-front.png`, model `01a2c532-f534-73bc-9a20-4ee5bece772c`. The pictures in `ref/` were painted with `make_image`.

Again: Python 3.11 with `bpy==4.5.4 numpy<2 scipy pillow`, venv in the work folder. `node 1_angel.mjs export.glb W 7000`, then `HERO_MODULES=.. bash all.sh W` (2 min; if only the paint changed: `3_paint.py W 2048`, `4_bin.py W`, `4_pack.mjs W`). `node check.mjs`: lid sweep. `still.mjs`: pictures in the shrine. `look.py`: pictures on grey. `shots/compare.jpg`: beside the approved sheets.
