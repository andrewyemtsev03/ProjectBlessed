# Vista props

Needs Node and a folder with `@gltf-transform/core @gltf-transform/extensions meshoptimizer sharp three playwright-core` installed (called NM below; keep it outside the project).

1. `textures.mjs NM scans tex`: tiling stone and rust from the 2K Poly Haven scans `seaside_rock` and `rust_coarse_01` (diff, nor_gl, arm).
2. `build-stone.mjs NM tex hand`: bridge, post and the alcove's back wall, stone by stone (`stone.mjs`).
3. `finish.mjs NM raw hand game/vista/assets/shrine/props`: Meshy downloads (`raw/<name>/<name>.glb`) to real size, pivot, WebP textures.
4. `info.mjs NM *.glb` lists bounds; `shot.mjs` takes headless pictures with `viewer.html`; `sheets.mjs` puts them beside the reference (`previews/`).

Meshy tasks: statue 01a2b25b-4f31-7031-a48d-7615d0570de7, alcove 01a2b25d-e2c6-7143-bef8-f113fe7f3a88, brazier 01a2b25b-5b4b-7392-b8ee-4a85c8997973, waymarker 01a2b25d-eff3-7324-a776-941aca272eb4.

## Small dressing

5. `dress-textures.mjs NM scans4k dtex`: iron, blade, cloth, leather, bark, wood, wax, brass, straw, feather, horn, glass, from the 4K scans `rust_coarse_01 rough_linen brown_leather bark_willow rough_wood`. Copy the `stone_*` maps from step 1 into `dtex` (512 px for the browser).
6. `build-dress.mjs NM dtex out [names]`: the 19 dressing pieces and their JSON (`kit.mjs` holds the modelling helpers).
7. `check-dress.mjs NM folder`: reads the files back: bounds, triangles, wind data, flames on their wicks.
8. `sheets-dress.mjs NM folder previews [names]`: front, above at 50 degrees, close-up. The flames in the close-ups are test markers from the JSON, not part of the models.
