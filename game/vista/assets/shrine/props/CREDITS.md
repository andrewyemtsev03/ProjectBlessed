# Shrine props: sources

- `statue.glb`, `alcove.glb` (body), `brazier.glb`, `waymarker.glb`: generated with Meshy (meshy.ai) from the studio's own concept art in `design/approved/vista-props/`, then resized, re-pivoted and recompressed here.
- `bridge.glb`, `post.glb`, back wall inside `alcove.glb`: modelled by the studio in code (`tools/vista/props/build-stone.mjs`) after the same concept art.
- Stone texture on the bridge, post and back wall: "Seaside Rock" by Dimitrios Savva, Poly Haven, CC0. Recoloured, lichen added by the studio. https://polyhaven.com/a/seaside_rock
- Rust texture on the post's rings: "Rust Coarse 01" by Dimitrios Savva and Rico Cilliers, Poly Haven, CC0. Darkened. https://polyhaven.com/a/rust_coarse_01

# Small dressing

Modelled by the studio in code (`tools/vista/props/build-dress.mjs`). Metres, Y up, front +Z. Preview sheets: `tools/vista/props/previews/<name>.jpg`.

| File | Size x, y, z (m) | y from, to | Triangles | MB | Pivot | Use |
|---|---|---|---|---|---|---|
| `lantern` | 0.24 x 0.46 x 0.21 | -0.460 to 0.003 | 12,306 | 0.75 | top of the chain, inside the first link | Hang at the bracket's `hang` point; swing the whole node about its pivot. Nodes `lantern_iron`, `lantern_glass` (alpha blend), `lantern_candle`, `lantern_wick`. Flame and light position in the JSON |
| `lantern_bracket` | 0.19 x 2.79 x 0.85 | -0.252 to 2.538 | 8,618 | 0.44 | centre of the pole at ground level | Tall crook as in the approved storm-night picture. Lantern pivot goes at (0, 2.4, 0.6); arm reaches out along +Z. Beside a chain post: `post.glb` at (0, 0, -0.33) turned 180 degrees, plain back to the pole, or at (0, 0, -0.31) with the cross side to the pole. Standing free: hide the node `lantern_bracket_clamps` |
| `lantern_bracket_wall` | 0.07 x 0.20 x 0.40 | -0.098 to 0.106 | 4,356 | 0.30 | centre of the back plate, on the wall plane z=0 | Short arm for cliffs and the alcove wall. Lantern pivot goes at (0, 0.012, 0.345) |
| `torch` | 0.11 x 0.71 x 0.10 | -0.193 to 0.514 | 12,025 | 0.93 | middle of the grip | Hand-held, shaft along +Y. Nodes `torch_shaft`, `torch_rag`. Unlit: fire position, burning height and light position in the JSON |
| `candles_a` | 0.61 x 0.24 x 0.25 | -0.004 to 0.239 | 18,083 | 0.95 | bottom centre | 15 candles, long and shallow: alcove ledge |
| `candles_b` | 0.36 x 0.26 x 0.32 | -0.003 to 0.255 | 11,072 | 0.68 | bottom centre | 9 candles, tall middle: knight's plinth, feet of the bridge posts |
| `candles_c` | 0.25 x 0.17 x 0.20 | -0.001 to 0.166 | 6,103 | 0.50 | bottom centre | 5 candles, small: feet of the bridge posts, waymarker feet |
| `ribbon_a` | 0.17 x 1.14 x 0.10 | -1.113 to 0.025 | 3,234 | 0.27 | centre of the knot | Two tails, 40 and 30 segments: bridge chains, brazier |
| `ribbon_b` | 0.11 x 0.92 x 0.06 | -0.893 to 0.025 | 2,486 | 0.23 | centre of the knot | One broad tail, 32 segments: posts |
| `ribbon_c` | 0.14 x 0.64 x 0.09 | -0.613 to 0.025 | 3,652 | 0.29 | centre of the knot | Three short tails, 28/28/26 segments: lantern bracket, sword hilts, waymarker |
| `sword_a` | 0.19 x 1.00 x 0.03 | -0.300 to 0.701 | 6,498 | 0.66 | ground level | Wheel pommel, straight guard. Lean it a few degrees |
| `sword_b` | 0.22 x 1.24 x 0.03 | -0.300 to 0.945 | 7,888 | 0.70 | ground level | Long grip, drooping guard. Lean it a few degrees |
| `sword_c` | 0.26 x 0.66 x 0.27 | -0.300 to 0.359 | 7,574 | 0.69 | ground level | Broken stump; the hilt is its own node `sword_c_hilt`, lying flat in front. Keep the stump upright or turn the hilt node back to the ground |
| `offerings` | 0.59 x 0.34 x 0.47 | -0.001 to 0.343 | 26,874 | 1.43 | bottom centre | Statue's foot. Helm on folded cloth, bowl, coins, iron beads. Needs flat ground |
| `shrub` | 1.18 x 1.13 x 1.68 | -0.058 to 1.071 | 25,320 | 1.43 | root at ground level, stems go 5 cm down | Cliff edges, path sides. Turn and scale 0.7 to 1.2 for variety |
| `grass_a` | 0.46 x 0.38 x 0.52 | -0.020 to 0.361 | 2,472 | 0.12 | root at ground level | Upright tuft with a few seed heads |
| `grass_b` | 0.65 x 0.23 x 0.62 | -0.020 to 0.212 | 1,920 | 0.09 | root at ground level | Low tuft already combed toward +X; turn +X downwind |
| `crow_perched` | 0.14 x 0.31 x 0.52 | 0.002 to 0.311 | 10,912 | 0.59 | between the feet | Alcove roof, posts, chains. Beak +Z |
| `crow_flying` | 1.19 x 0.17 x 0.63 | -0.077 to 0.095 | 13,670 | 0.73 | centre of the body | Circling above. Nodes `crow_body`, `wing_left` (+X side), `wing_right`, wing pivots at the shoulders. Beak +Z |

- Every piece has a small `<name>.json` beside it. Candles, lantern and torch: `flames: [{pos, candleRadius, flameHeight}]` (torch: `radius` instead of `candleRadius`), metres from the pivot, `pos` is where the flame starts on the wick. Both brackets: `hang`. Flying crow: `wings`.
- Wind data is in the second UV set (`TEXCOORD_1`, three.js `uv1`): x = how far that point bends, 0 at root or knot, 1 at the tip (loose threads up to 1.12); y = a phase per strip, branch or blade. Move by `wind * x * x`. Glb v is not flipped, but Unreal's glTF import may show it as 1 - v; only the phase is affected.
- Vertex colour holds joint shading and tone (white where nothing happens): multiply it into the base colour. three.js does this by itself.
- Crow flap: turn `wing_left` about Z by +a and `wing_right` by -a to raise both, about -25 to +45 degrees. The flying crow's `TEXCOORD_1.x` lets the feather tips lag.
- Ribbon tails hang along -Y; the chain runs through the knot along X. Cloth, grass and feathers are two-sided materials.
- No flames, snow or ice are modelled. Nothing is lit in the base colour.

Texture sources, all Poly Haven, CC0, recoloured and aged by the studio:

- Lantern, brackets, swords, helm, beads, torch iron: "Rust Coarse 01" by Dimitrios Savva and Rico Cilliers. https://polyhaven.com/a/rust_coarse_01
- Candle bases: "Seaside Rock" by Dimitrios Savva. https://polyhaven.com/a/seaside_rock
- Ribbons, folded cloth, torch rag: "Rough Linen" by colormass and Rico Cilliers. https://polyhaven.com/a/rough_linen
- Sword and torch grips: "Brown Leather" by Rob Tuytel. https://polyhaven.com/a/brown_leather
- Bowl, torch shaft: "Rough Wood" by Rob Tuytel. https://polyhaven.com/a/rough_wood
- Shrub: "Bark Willow" by Dario Barresi and Dimitrios Savva. https://polyhaven.com/a/bark_willow
- Wax, coins, grass, feathers, beak and legs, glass: made by the studio in code (`dress-textures.mjs`).
