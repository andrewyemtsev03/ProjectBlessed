# How the Sting-Tailed Beast was made

`game/vista/assets/scorpion/scorpion.glb` from the approved sheets `design/approved/boss-sting-tailed-beast-sheet-*.png` (the side is the master).

`W` is a work folder outside the repository. Python needs `bpy` 4.5, numpy, scipy, pillow, xatlas; node needs `HERO_MODULES` (see `../hero/modules.mjs`) with gltf-transform, meshoptimizer, sharp, gltf-validator. All of it runs without a window and on the processor.

| Step | |
|---|---|
| `source/beast-v2.glb` | what Tripo made, untouched: 1,999,868 triangles in one closed skin, mouth open, 8K colour. 24 MB |
| `1_shape.mjs source/beast-v2.glb W` | into metres, nose to +Z |
| `2_fit.py W` | bends the sculpture by landmarks onto the joints of the first body (`rig.py`), which the animation is built on: **no joint moves** |
| `3_thin.mjs W` | a middle mesh of 300,000 for the weights |
| `4_weights.py W` | spreads the weights from fixed cores (chitin moves as plates, hide stretches) |
| `5_near.mjs W` | the near mesh, thinned by region, joints kept |
| `6_bake.py W unwrap`, then `6_bake.py W bake color 4096`, `normal 4096`, `rm 2048`, `ao 2048` | new layout, everything baked down from the sculpture. The tongue is modelled in `tongue.py` |
| `7_paint.py W` | matte hide, black chitin with old rust at its edges. The hide is greyer than the sheet on purpose: the evening sun of the arena turned the first one pink |
| `dump.py W` | shuts the jaw by 6°, draws the front claw tips back 7.5 cm to where the scratches in the floor are drawn (`js/scorpion-tells.js`), makes that the rest pose; mends normals of no length |
| `8_pack.mjs W` | far mesh, shade mesh, bones, the file |

Looking at it: `look.py` (pictures on the processor, also `--wire`), `see.py` (the raw meshes in `W`), `pose.py` (hard poses), `stage.mjs` (in the running game), `stills.mjs` (the same moments of the fight each time, `--glb` for another body), `check.mjs` (Khronos validator and our own checks), `cost.mjs` (what it costs the card; refuses on a busy card). Results are in `shots/`: `beside-sheet`, `face`, `wire`, `evening-before-after` and `ingame-*` show this body; the `*-before` and `*-after` pictures of the blows were taken with the first one.

## The first body

The owner approved it but found the art more muscular and its face scarier, so it was sculpted again. Kept: `scorpion-v1.glb` (the finished file), `source/beast.glb` (its sculpture) and `2_feet.py`, which belongs to it and is not used any more.

## Generated

For this body:

- Four pictures with ChatGPT; a fifth, another back view, was refused by its filter. Used: `ref/v2-left.png` and `ref/v2-front-b.png`. The other two, a front and a back, came out too wide and are deleted.
- **One** Tripo generation: multiview to model (front and left), HD v3.5 detailed, 2 million faces, 8K, PBR, task `01a2c52f-636d-72b3-a478-9e8ad1b14bf7`, and one GLB export. No credit figure from Tripo's connection. No other try, no Tripo rig.

For the first body:

- Two pictures with ChatGPT, true front and true back, from the approved sheets: `ref/front.png`, `ref/back.png`. `ref/left.png` is the side sheet.
- **One** Tripo generation: multiview to model, HD v3.5 detailed, 2 million faces, 8K, PBR, task `01a2c342-a43a-7a2e-83b3-d81be6d3399a`, and one GLB export. Tripo's connection gave no credit figure. No other try, no Tripo rig.

`node tools/vista/scorpion/once.mjs blasts` (then `blades`): in the real demo, with the real keys, every weapon, special and relic burst hurts it once a blow, wherever the hero stands. A second word takes another enemy: `once.mjs blasts serpent`.

`node tools/vista/scorpion/rates.mjs`: does his body hold together at 20 to 120 pictures a second and at uneven ones (offline). `node tools/vista/scorpion/wake.mjs`: a blow wakes him and he strikes at once, with each of his blows; his body stays whole (offline). `node tools/vista/scorpion/keys.mjs`: he is fought with real keys at human timing on the game's own clock, one phase at a time, and every joint, planted paw and the floor are watched.

`node tools/vista/scorpion/skull.mjs`: how fast its head is thrown when it is struck (offline). `FIGHT_GAME=<another game folder>` measures that one. Whether the fight itself is unchanged: `../old-foes/same.mjs`.
