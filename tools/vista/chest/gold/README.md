# The gold chest

`game/vista/assets/shrine/chest-gold.glb`, stood up by `js/shrine-chest-model.js`. It is NOT in the shrine until `swap-into-shrine.patch` is applied (`git apply`, from the root of the project). The patch is written on the shrine's chest WITH its opening (`js/shrine-chest-show.js`); it also brings what `tools/vista/fight/shrine-chest.mjs` has to expect then: lid at -1.92, five posts, the new width. Until then those tests hold for the old coffer.

The patch also moves the chest 14 cm to the right and 27 cm back and stands it square (`X=10.38, Z=5.62, YAW=0`): where the old coffer stands, the left angel would shut the way along the edge, and everybody coming from the bridge with it. `node ways.mjs` shows it, without a browser. Do not turn or push it further back without looking: the boulder behind it is close to the open lid. The lamp that stays in the open chest goes to 0.2 m above the rim (`MODEL.rest`), so that all the coins are lit and not only the crown of the heap.

| Part | Triangles near | far |
|---|---|---|
| coffer (body, angels, lock, ribbon) | 38,347 | 9,203 |
| lid | 10,434 | 3,842 |
| lid_snow, slides off (material `snow_crust`) | 2,599 | the same |
| interior, coins, coin_0..7 | 503 + 9,126 + 8 x 128 | 200 + 2,737 + 8 x 44 |

Metres, middle of the foot 0, +Z the front. Marks: `hinge`, `seam_l`, `seam_r`, `glow`, `heap_top`. The game's camera always sees the far mesh. One material, 2048: colour, normals, occlusion/roughness/metal. No tangents, on purpose: the game makes its own (the validator warns ten times, no errors). The gold is about three quarters metal: bare metal has nothing to mirror at night and goes black from up there. The coins are painted for a warm lamp in the mouth of the chest (the opening leaves one there); under the moon alone they look dull green.

Built by hand in `2_shape.py`; only the angel is generated: one Tripo HD v3.5 generation, detailed geometry, no texture, from `ref/angel-front.png`, model `01a2c532-f534-73bc-9a20-4ee5bece772c`. The pictures in `ref/` were painted with `make_image`.

Again: Python 3.11 with `bpy==4.5.4 numpy<2 scipy pillow`, venv in the work folder. `node 1_angel.mjs export.glb W 7000`, then `HERO_MODULES=.. bash all.sh W` (2 min; if only the paint changed: `3_paint.py W 2048`, `4_bin.py W`, `4_pack.mjs W`). `node check.mjs`: lid sweep. `still.mjs`: pictures in the shrine. `look.py`: pictures on grey. `shots/compare.jpg`: beside the approved sheets.
