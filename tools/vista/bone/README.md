# The Giant's Bone, how it is made

No window, no Blender app: Python with `bpy`, `xatlas`, `numpy`, `scipy` and Node. `$W` is a scratch folder.

1. `ref/`: the pictures that were generated from: `arm-outer-4.png` (arm) and `longsword-whole-3.png` (sword), painted by ChatGPT after the approved picture and the present sword (`longsword-now.png`). The others are earlier tries.
2. Tripo HD v3.5 (detailed, 8K, delight), exported as GLB, unpacked with `../weapons/tripo/plain.mjs` -> `$W/plain.glb`.
3. `python sculpt.py longsword|arm $W/plain.glb $W/thick.glb`: into the game's frame and size (`shape.py`); on the sword the blade is cut anew at its full size (tears across the pull, splits, notches, hammer marks), on the arm a sixth finger is taken off.
4. `node ../weapons/tripo/thin.mjs $W/thick.glb $W/thin.glb 26000` (arm 24000).
5. `python lay.py asis $W/thick.glb $W/thin.glb $W/bake 2048`: hidden faces off, a UV layout, everything baked from the thick one.
6. Arm only: `python fist.py $W/bake`: bones and weights (`rig.py`), the fingers closed round the grip.
7. `python paint.py longsword|arm $W/bake $W/thick.npz 2048`: steel, bone, sinew, dried meat, rope, and the order of growing.
8. `python pack.py longsword|arm-r $W/bake`: writes `game/vista/assets/relics/bone/`.

Looking: `look.py` (a file from any side, no browser), `see.mjs` with `wear.js` (on the hero in the burning field, out of sight).
