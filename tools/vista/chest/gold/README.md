# The gold chest: work in progress

`game/vista/assets/shrine/chest-gold.glb` is NOT in the shrine yet: the old coffer still stands there. `swap-into-shrine.patch` puts it in on the old `js/shrine-chest.js` (`git apply`); on Eirik's version use `goldChest`, `chest.join`, `chest.show`, `OPEN` and `POSTS` of `js/shrine-chest-model.js` instead.

Built by hand in `2_shape.py`; only the angel is generated: one Tripo HD v3.5 generation, detailed geometry, no texture, from `ref/angel-front.png`, model `01a2c532-f534-73bc-9a20-4ee5bece772c`. The pictures in `ref/` were painted with `make_image`.

Again: Python 3.11 with `bpy==4.5.4 numpy<2 scipy pillow`, venv in the work folder. `node 1_angel.mjs export.glb W 7000`, then `HERO_MODULES=.. bash all.sh W` (1.5 min), `node check.mjs` (lid sweep), `still.mjs` (pictures in the shrine), `look.py` (pictures on grey).

Open: the last tuning (gold less pale, coins brighter, thinner snow crust) is baked into the glb but nobody has looked at it yet. Then tests of the shrine (extents, post count and the open angle -1.92 are written into `tools/vista/fight/shrine-chest.mjs`), stills with and without torch on Medium and High, comparison sheet, CREDITS.md, cost in frames.
