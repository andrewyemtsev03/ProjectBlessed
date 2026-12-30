# The stone hand: unfinished, not ready to merge (30 Dec 2026, 16:47)

Goal: carved colossus of fitted blocks, same place, pose, footprint, solids and walk mesh. Shape lives in `hand.py`; `peek.py` previews it on the processor.

- IN THE GAME FILES NOW (`hand.glb`, `finger_end.glb`, `gpu/baked/sundial.bin`): FIRST version. Good masonry, but nails and knuckle folds do not read from the player's camera. Do not show it as finished.
- IN `hand.py`: SECOND version, anatomy back in charge (cut nails, three folds a knuckle, fewer joints). Previewed only. Sculpted at full detail to `$W/high/hand.npz`; `finger_end` is also baked to `$W/low`. The bake of `hand` was cut off: `$W/low/hand.glb` is still the first version.
- `js/sundial-ruins.js`: sand on the hand (vertex colour from `bake.py`) and `banks()`, low mounds at its feet; highest 0.15 m where one can walk. `place-sundial.js`: one word, `sand:dune`. Mounds seen in only four stills.

Next, in this folder, W=A:/ProjectBlessed/tmp/hand (sculpts, `env.sh`, `snap.sh`, `views.js`, before stills in `shots/before17` and `before12`, painted target `ref/p0.png`):
1. `. $W/env.sh; $BPY bake.py hand` (about 4 min, processor), then `node pack.mjs hand finger_end`, `node check.mjs`.
2. From the root, modules linked from `tmp/naima/node/node_modules` (vesna's lack meshoptimizer): `node tools/vista/gpu/bake.mjs sundial`.
3. `bash $W/snap.sh a17 17.5 start near far beside back`, again at 12; judge the nails from `near`, sand mounds, wrist band.
4. Compare picture and three stills to media; `tools/check/check.mjs`, `tools/vista/scorpion/page.mjs`; credits and README lines for `hand.py`; delete this note.
