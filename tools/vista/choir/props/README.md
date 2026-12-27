# Dressing of the Sunken Crypt Choir

Saints, candles, the broken window and what the choir left behind. Everything is built by code; nothing in the game depends on this folder.
Results are in `game/vista/assets/choir/props/`: `saints.glb`, `candles.glb`, `window.glb`, `remains.glb`, `window_light.webp`, `props.json`, `dressing.json`.

## Files the renderer reads

- **A glb** holds many props. Each is one node named like the prop, standing at 0,0,0 with its own pivot, front on +Z. The window and the fallen glass have child nodes: `window_stone`, `window_glass`, `window_lead`, `glass_fall_a_glass`, ...
- **`props.json`**: per prop `file`, `size`, `min`, `triangles`, `pivot`, and for candles `flames: [{pos, candleRadius, flameHeight}]` in the prop's own space.
- **`dressing.json`**
  - `items`: `{prop, file, position, rotation [x,y,z] radians (three.js XYZ), scale, group, at}`. `at` is the id of the niche or ledge in `anchors.json`.
  - `lights`: one entry per group of candles (`position`, `flames`), for real light sources.
  - `niche_lights`: a faint cool fill in front of each saint, a suggestion. Without it the figures sink into the wall at 24 m. One entry (`wall_far_2_floor`) is for the fallen saint. Empty niches have none.
  - `optional`: floating candles nearer than 9.5 m to the middle. None at present; those between 9.5 m and the edge of the disc (11 m) are in `items`, flat (under .3 m) and harmless.
- **`window_light.webp`**: what the window lets through, seen from inside, edge to edge of the opening (3.3 x 5.55 m). As the picture of a light shining in from outside it has to be mirrored left to right (`stage.html` does this).
- Glass is standard glTF: `KHR_materials_transmission`, one material per colour (`glass_red`, `glass_blue`, `glass_green`, `glass_amber`, `glass_pale`), age and dirt in the vertex colours.

Pivots: rows and wax curtains sit on the front edge of a ledge at its top (candles towards -Z, wax down the face at +Z). Floats: the water line. Window: the middle of the opening. Chain: its top end. All others: the floor.

## Building

`NM` is a folder with `three sharp meshoptimizer playwright-core gltf-validator @gltf-transform/core @gltf-transform/extensions`. `OUT` is scratch space for textures and pieces.

    node textures.mjs <folder with the Poly Haven scans>   # texture sets
    node saints.mjs [names]                                 # also candles.mjs, window.mjs, remains.mjs
    node pack.mjs [family]                                  # glbs and props.json
    node place.mjs <folder with anchors.json and the chamber's glbs>   # dressing.json, and checks the rules
    node validate.mjs -t                                    # glTF validator, table of sizes
    node shot.mjs <out> a.jpg:"n=saint_key,row_a&yaw=20" b.jpg:"page=stage.html&cam=game"   # stills, no window; CHOIR=folder of the chamber

Which saint stands in which niche is chosen by hand: `CAST` in `place.mjs`. `saint_hooded_b`, `_praying_b`, `_book_b` and `_key_b` are the same saints broken and turned another way, so that repeats do not show.

**Run `place.mjs` again whenever the chamber changes.** It feels for the real stone: how far each ledge stands out, how high it is, where it has broken away (no candles there) and how high the floor is.
