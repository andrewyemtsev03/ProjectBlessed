# The kit of the dungeons under the Hollow Sea

Models for `design/world/deep/BUILD.md`, piece 1, *Down to the light*, in `game/vista/assets/world/deep/<name>/<name>.glb`; `kit.json` beside them lists size, footprint, which side looks at the camera, where he can stand, and where the light goes. Names come from `design/world/deep/assets.md`, items 1 to 7. Seen from about 50 degrees above: nothing has a ceiling, nothing is see-through, no beasts on anything.

## Order

`HERO_MODULES=<folder with node_modules>` (gltf-transform, meshoptimizer, sharp); Python with numpy, scipy and Pillow.

1. `art/`: the painted pictures (ChatGPT, `make_image`). `TRIPO.md`: every generation.
2. `../shore/props/raw.mjs <raw>/<name>` unpacks a sculpt. `fit.mjs`: where its corners go (walls and kerbs onto one profile, so that they join). `thin.mjs <raw> <name>` makes the game's file.
3. The Empty Giant and the two standing hollows: `mould.py <folder> [giant|niche|niche_b]` cuts a drawn figure (`contours.py`) out of a block of rock as one field of heights and writes `outline.json`; `mould.mjs <folder> [name]` thins it, lays two stones on it (picked rock, dressed floor) and darkens the hollow.
4. `rope.py`, `rope.mjs`: the hauling rope.
5. `light.mjs` after every change of a big piece: its copy for the light that comes back, never seen.
6. `kit.mjs` writes `kit.json`. `ingame.mjs <out.png> [giant|road|stair] [distance,..]` is one look in `world.html`, in the place of its test court; no file of the game is changed.
