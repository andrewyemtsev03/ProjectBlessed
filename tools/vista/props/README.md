# Vista props

Needs Node and a folder with `@gltf-transform/core @gltf-transform/extensions meshoptimizer sharp three playwright-core` installed (called NM below; keep it outside the project).

1. `textures.mjs NM scans tex`: tiling stone and rust from the 2K Poly Haven scans `seaside_rock` and `rust_coarse_01` (diff, nor_gl, arm).
2. `build-stone.mjs NM tex hand`: bridge, post and the alcove's back wall, stone by stone (`stone.mjs`).
3. `finish.mjs NM raw hand game/vista/assets/shrine/props`: Meshy downloads (`raw/<name>/<name>.glb`) to real size, pivot, WebP textures.
4. `info.mjs NM *.glb` lists bounds; `shot.mjs` takes headless pictures with `viewer.html`; `sheets.mjs` puts them beside the reference (`previews/`).

Full-detail versions for Unreal (`unreal/Source/shrine/props/`):

5. `FULL=1 textures.mjs NM scans4k tex4`, then `FULL=1 build-stone.mjs NM tex4 hand4`: bridge, post and wall from the same seeds, finer cells, 4K maps.
6. `full.mjs NM raw pre out statue|alcove|brazier|waymarker`: `pre/<name>/<name>.glb` is Meshy's `pre_remeshed_glb` (statue and alcove). `full.mjs NM raw hand4 out alcove_back_wall` places the wall.

Meshy tasks: statue 01a2b25b-4f31-7031-a48d-7615d0570de7, alcove 01a2b25d-e2c6-7143-bef8-f113fe7f3a88, brazier 01a2b25b-5b4b-7392-b8ee-4a85c8997973, waymarker 01a2b25d-eff3-7324-a776-941aca272eb4.

## Small dressing

7. `dress-textures.mjs NM scans4k dtex`: iron, blade, cloth, leather, bark, wood, wax, brass, straw, feather, horn, glass, from the 4K scans `rust_coarse_01 rough_linen brown_leather bark_willow rough_wood`. Copy the `stone_*` maps from step 1 into `dtex` (512 px for the browser).
8. `build-dress.mjs NM dtex out [names]`: the 19 dressing pieces and their JSON (`kit.mjs` holds the modelling helpers). `FULL=1` on steps 7 and 8 makes the Unreal set.
9. `check-dress.mjs NM folder`: reads the files back: bounds, triangles, wind data, flames on their wicks.
10. `sheets-dress.mjs NM folder previews [names]`: front, above at 50 degrees, close-up. The flames in the close-ups are test markers from the JSON, not part of the models.
