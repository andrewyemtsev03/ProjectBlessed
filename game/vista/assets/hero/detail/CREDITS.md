# The hero's new upper body (sample)

`hero.glb`: `../hero.glb` (see `../CREDITS.md`) with a new hood, scarf, shoulder cloth in two layers, cape in two layers, shoulder plates, clasp and mask. Skeleton, clips, legs, tabard, arms, sword and halo are the ones of `../hero.glb`.

- Shapes: made here. Cloth cut and dropped over him with Blender's cloth solver (bpy 4.5, headless), then worked over by hand in code; iron and mask sculpted as distance fields in numpy (`tools/vista/hero/detail/drape.py`, `forge.py`, `shape.py`).
- Pictures: painted by `tools/vista/hero/detail/paint.py`. Three materials under it (`tools/vista/hero/detail/src/wool`, `iron`, `bone`) were painted for this with the studio's `make_image` (ChatGPT).
- UV layout of the mask: xatlas (MIT).

No Tripo, no Meshy, no downloaded models or pictures.
