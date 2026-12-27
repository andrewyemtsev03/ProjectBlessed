# Props of the burning field (the Scythecrow's place)

Result: `game/vista/assets/field/props/`: 23 glbs, `props.json` (every piece: size, pivot, front, moving parts, what blocks or slows the hero, its places), `dressing.json` (what stands where), `CREDITS.md`. Bare: no fire, light, smoke or movement inside.

- Moving parts are nodes with their own origin (`moving` in props.json): `cart_wheel` turns about its own X; `post_rope_1..4`, `post_rag_1..3` hang from their origin; `farmhouse_shutter` hangs from its upper hinge.
- Wind: `TEXCOORD_1` x = how far a point moves (0 held, 1 tip), y = phase. As in the shrine.
- Materials with the same name are the same picture in every file: load each once.
- `dressing.json`: `items` (position, rotation in radians, scale, group: middle, straw, stubble, sheaves, edge, burnt, far), `solids` and `slows` in the place's own measure. Straw, stubble and burnt pieces repeat a lot: draw them instanced.

Make it again (heavy files stay out of the repo): `export NM=<node_modules with three, sharp, meshoptimizer, playwright-core, gltf-validator> OUT=<scratch>`
1. `node textures.mjs <scans of the crypt props> <scans>`  2. `node near.mjs [names]`, `node far.mjs [names]`  3. `node place.mjs <folder with anchors.json of the field>`: heights, house, tree and fence line come from there; run it again if they move. It fails loudly if anything blocks inside 9.4 m.
4. Look: `node shot.mjs <out> a.jpg:"n=hay_cart&size=900x700"` (one piece), `a.jpg:"page=stage.html&cam=game&hero=2,2&size=1600x900"` (the place; `FIELD=<folder with anchors.json>`). `stage.html` is a stand-in: its soil, wheat, flames and moon are not the game's.
5. `node validate.mjs -t`

The cart, its wheel and the cross come from Tripo: `tripo/README.md`. After `near.mjs` or `place.mjs`, run `tripo/build.mjs` again.
