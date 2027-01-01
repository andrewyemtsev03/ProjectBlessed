# The kit of the First Green

Models for dressing the south-west mainland, in `game/vista/assets/world/green/<name>/<name>.glb`; `kit.json` beside them lists size, footprint, triangles and how to place each. **No beasts on anything**: the owner keeps the dinosaurs to the island. Same pipeline as the Lost Shore's sculpts (`tools/vista/shore/props/`).

Done: 1 edge stones of the Carved Road, 2 tree ferns and cycads. To come: 3 great buttress trees, 4 boulders and stepping stones, 5 the lookout, 6 the carvers' camp.

## Order

`HERO_MODULES=<folder with node_modules>` (gltf-transform, meshoptimizer, sharp); Python with numpy, scipy, Pillow and bpy.

1. `art/`: the painted pictures (ChatGPT, `make_image`); `_style.webp` is the piece of the approved fern road they follow. `TRIPO.md`: every generation.
2. `../shore/props/raw.mjs <raw>/<name>` unpacks a sculpt. `fit.mjs`: where its corners go; `quad` lays the four corners it really has onto a true rectangle, so the edge stones join. `thin.mjs <raw> <name>` makes the game's file (a copy of the shore's with its own list and folder).
3. Plants: `thin.mjs <raw> fern-trunk <raw>/fern-trunk/thin.glb`, `stem.py <raw>/fern-trunk <raw>/fern-trunk` (foot and shaft taken off as on a lathe), `leaves.py <leaves>` (side leaves cut out of a painted frond), `plants.mjs <raw> <leaves>`. Every crown is set by the numbers in `PLANTS`.
4. `kit.mjs` writes `kit.json`. `look.py` a render without a window, `ingame.mjs <out.png>` one look in `world.html`, in the place of its test court; no file of the game is changed.

Leaves are matt on purpose (roughness .92 and .80): glossier ones turn white under the open country's sky.
