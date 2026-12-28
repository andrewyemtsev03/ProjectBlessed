# The Giant's Bone, how it is made

No window, no Blender app: Python with `bpy`, `xatlas`, `numpy`, `scipy` and Node. `$W` is a scratch folder.

1. `ref/`: the pictures that were generated from, painted by ChatGPT after the approved picture and his present weapons (`*-now.png`): `arm-outer-5.png` + `arm-inner-5.png` (both arms), `longsword-whole-3.png`, `torch-whole.png`, `dagger-whole.png`, `thornblade-whole-2.png`. The others are earlier tries.
2. Tripo HD v3.5 (detailed, 8K, delight), exported as GLB, unpacked with `../weapons/tripo/plain.mjs` -> `$W/plain.glb`.
3. `python sculpt.py longsword|arm-r|arm-l|torch|dagger|thornblade $W/plain.glb $W/thick.glb`: into the game's frame and size (`shape.py`). On the sword the blade is cut anew at its full size. On an arm `flesh.py` puts the bellies where a man has them (`BELLY`: height, angle, how far out) and lays the tendons over them as cords of their own (`CORD`: a path of height and angle, thickness, knots); the gaps are deepened. Length, elbow, wrist and hand do not depend on either, so the rig stays the same.
4. `node ../weapons/tripo/thin.mjs $W/thick.glb $W/thin.glb 24000` (longsword 26000, dagger 15000, Thorn-iron blade 40000).
5. `python lay.py asis $W/thick.glb $W/thin.glb $W/bake 2048`: hidden faces off, a UV layout, everything baked from the thick one (about four minutes).
6. Arms only: `python fist.py arm-r|arm-l $W/bake`: bones and weights (`rig.py`), the fingers closed round the grip.
7. `python paint.py <name> $W/bake $W/thick.npz 2048`: steel, bone, sinew, dried meat, rope, and the order of growing. The flesh keeps the generation's own colour, made old: grey-brown, black in the gaps.
8. `python pack.py <name> $W/bake`: writes `game/vista/assets/relics/bone/`. The left arm is worked as a right one until here and turned over.

In the game it is drawn by `game/vista/gpu/bone-wear.js`; `gear/` runs that by itself (live, checks, time, films). `wear.js` stays as the pattern it is checked against.

Looking: `look.py` (a file from any side, no browser), `see.mjs` with `wear.js` (on the hero in the burning field, out of sight), `show.py` (a thing with several materials, as a reference to paint after). In motion, with his swings: `../hero/movelook.mjs <folder> bone-sword-game --bone <this project>`.

`shots/`: `beside-approved` (the approved picture and the same stance in the game), `pair-*` (both arms, longsword, torch; his own clip `bone_idle`), `dagger*`, `thorn-*` (one sword in both fists), `growing` (grow 0, .42, .6, .72, .84, 1), `picture-pose-*`, `overhead` and `stance` (the right arm alone with the longsword), `gear-*` (bone-wear.js with his moves: `gear/stills.mjs`). The bakes need about 5 GB: one at a time.
