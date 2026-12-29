# Hero

`hero-old.glb`, `hero.json`, and in `hero.glb` the skeleton, the moves and the sword: the hero of the painted game (`game/hero/`), converted by `tools/vista/hero/build.mjs`. Body, cape, sword and moves came into the project with the painted game (Meshy, see `tools/models/pack_hero.mjs`). New here: closed hands, cape bones, roughness, metalness and glow maps, the halo's mesh and texture. Nothing else from outside.

The body, clothes and armour in `hero.glb`:

- Shapes: made here. Cloth and slack leather cut and dropped over him with Blender's cloth solver (bpy 4.5, headless), then worked over by hand in code (`tools/vista/hero/detail/drape.py`, `tailor.py`, `shape.py`, `below.py`); iron, mask, boots, gloves, belts, buckles and lantern sculpted in numpy as distance fields or drawn along lines (`forge.py`, `cobbler.py`).
- Pictures: painted by `tools/vista/hero/detail/paint.py`. Five materials under it (`tools/vista/hero/detail/src/wool`, `iron`, `bone`, `leather`, `linen`) were painted for this with the studio's `make_image` (ChatGPT).
- UV layout of mask, boots, gloves and iron: xatlas (MIT).

No Tripo, no Meshy, no downloaded models or pictures.
