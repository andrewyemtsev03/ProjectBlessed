# How the Sting-Tailed Beast was made

`game/vista/assets/scorpion/scorpion.glb` from the approved sheets `design/approved/boss-sting-tailed-beast-sheet-*.png` (the side is the master).

`W` is a work folder outside the repository. Python needs `bpy` 4.5, numpy, scipy, pillow, xatlas; node needs `HERO_MODULES` (see `../hero/modules.mjs`) with gltf-transform, meshoptimizer, sharp, gltf-validator. All of it runs without a window and on the processor.

| Step | |
|---|---|
| `source/beast.glb` | what Tripo made, untouched: 1,981,668 triangles in one closed skin, 8K colour. 38 MB |
| `1_shape.mjs source/beast.glb W` | into metres, nose to +Z |
| `2_feet.py W` | two surplus claws taken off each hind paw, paws levelled, body centred |
| `3_thin.mjs W` | a middle mesh of 300,000 for the weights |
| `4_weights.py W --cut` | cuts the teeth and tongue that were grown together, spreads the weights from fixed cores (chitin moves as plates, hide stretches) |
| `5_near.mjs W` | the near mesh, thinned by region, joints kept |
| `6_bake.py W unwrap`, then `6_bake.py W bake color 4096`, `normal 4096`, `rm 2048`, `ao 2048` | new layout, everything baked down from the sculpture. The tongue is modelled in `tongue.py` |
| `7_paint.py W` | graded to the sheet: matte hide, black chitin, old rust at its edges |
| `dump.py W` | **sets the hind legs in the stance of the side sheet** and makes that the rest pose; mends normals of no length |
| `8_pack.mjs W` | far mesh, shade mesh, bones, the file |

Looking at it: `look.py` (pictures on the processor, also `--wire`), `pose.py` (hard poses), `stage.mjs` (in the running game), `check.mjs` (Khronos validator and our own checks), `cost.mjs` (what it costs the card; refuses on a busy card). Results are in `shots/`.

## Generated

- Two pictures with ChatGPT, true front and true back, from the approved sheets: `ref/front.png`, `ref/back.png`. `ref/left.png` is the side sheet.
- **One** Tripo generation: multiview to model, HD v3.5 detailed, 2 million faces, 8K, PBR, task `01a2c342-a43a-7a2e-83b3-d81be6d3399a`, and one GLB export. Tripo's connection gave no credit figure. No other try, no Tripo rig.
