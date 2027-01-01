# How the Chaos twin blade was made

One Tripo generation: HD v3.5, detailed geometry, 4K texture, PBR, delight, from `ref/half.png` (the approved picture's upper half, cut out). Model `01a2d256-5644-7f37-bd9d-f77e3b6b534a`. Nothing but the picture was sent. One half only, so that a whole 2048 set lies on it; the other end is the same, turned.

Python 3.11 with `bpy numpy scipy pillow xatlas`; `HERO_MODULES` = a folder with the node_modules of `tools/vista/package.json`.

```
python trace.py design/approved/items/twinblade-chaos.png    the picture for Tripo (run in a folder that has work/)
node ../tripo/plain.mjs export.glb half.glb                  unpacked
python shape.py half.glb work                                his hands' frame, the grip to 41 mm, blades ground thin. THICK, KEEN
node ../tripo/thin.mjs work/shape.glb work/thin.glb 15000
python bake.py work 2048
node finish.mjs work                                         surfaces, seam, both ends; writes the game's file. IRON, WORN, GLOW
python look.py twinblade.glb out.jpg                         a render
node hand.mjs outfolder                                      in his hands, in the place of the Harvester's scythe (see its first lines)
```

A second twin blade of the same build: a new `half.glb`, then the same steps. The traced points in `trace.py`, the groove in which the halves meet (`GROOVE`) and the seam's colour test in `finish.mjs` belong to this picture.
