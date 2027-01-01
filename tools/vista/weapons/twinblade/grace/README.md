# How the Grace twin blade was made

One Tripo generation: HD v3.5, detailed geometry, 4K texture, PBR, delight, from `ref/half.png` (the approved picture's lower half, turned up and cut out by `trace.py`). Model `01a2d261-5f3d-790b-82d2-e4f246137722`. Nothing but the picture was sent.

Its grip, rings and feathers are used. Its blade is not: it came out as a four-sided spear, as thick as it is wide. The blades are built in `finish.mjs` from the outline traced in the picture (`OUT`, half the width by height; `CH`, the channel), both sides evened out, and their surface is drawn from what each point is: flat, ground edge, lip, channel.

```
PY=<python 3.11 with bpy numpy scipy pillow xatlas> HERO_MODULES=<folder with the node_modules of tools/vista/package.json>
node ../../tripo/plain.mjs export.glb half.glb
sh all.sh half.glb work          everything, under a minute; or only  node finish.mjs work  for the look: STEEL, GOLD, BONE, GLOW
python ../look.py twinblade.glb out.jpg .5
```

`shape.py` stands it in his hands' frame, cuts Tripo's blade off, presses the collar flat; `hide.py` takes away what nobody can see; `bake.py` bakes.
