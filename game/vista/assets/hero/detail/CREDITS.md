# The hero, refined (sample)

`hero.glb`: `../hero.glb` (see `../CREDITS.md`) with a new body, clothes and armour. Skeleton, clips and sword are the ones of `../hero.glb`.
`hero-accepted.glb`: the same with only the upper body new (hood, scarf, shoulder cloth, cape, shoulder plates, clasp, mask), as the owner approved it. To compare.

- Shapes: made here. Cloth and slack leather cut and dropped over him with Blender's cloth solver (bpy 4.5, headless), then worked over by hand in code (`tools/vista/hero/detail/drape.py`, `tailor.py`, `shape.py`, `below.py`); iron, mask, boots, gloves, belts, buckles and lantern sculpted in numpy as distance fields or drawn along lines (`forge.py`, `cobbler.py`).
- Pictures: painted by `tools/vista/hero/detail/paint.py`. Five materials under it (`tools/vista/hero/detail/src/wool`, `iron`, `bone`, `leather`, `linen`) were painted for this with the studio's `make_image` (ChatGPT).
- UV layout of mask, boots, gloves and iron: xatlas (MIT).

No Tripo, no Meshy, no downloaded models or pictures.
