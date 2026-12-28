# Credits: the two-headed serpent

`serpent.glb` is written by the scripts in `tools/vista/serpent/`.

| What | Licence | Source |
|---|---|---|
| The two heads with their necks (`ice_head`, `fire_head`) | the studio's own | made with Tripo (v3.5, HD, PBR, light removed) in the studio's account, from pictures painted with ChatGPT after `design/approved/boss-serpent-two-heads.png`; stood straight, cut open at the jaw, baked and made lighter by `heads.py`, `bake_head.py` |
| The sheet of her scales (`scales`): frosted, wet and burnt | the studio's own | three scales made with Tripo from pictures painted with ChatGPT; laid flat and baked by `scales.py` |
| The belly shield on the same sheet | the studio's own | painted with ChatGPT, its relief worked out in code (`scales.py`) |
| Masks for what glows, the fangs, the worn rims and the inside of the mouths | the studio's own | worked out in code (`maps.py`) |
| The hide itself, the tube beneath it, her icicles, hoarfrost, molten drool, eyes and lids (`js/serpent-body.js`), how she moves, her surfaces, the frost and the cracks | the studio's own | written for this project |

Published techniques used: distance to the edge of a Voronoi cell (after Inigo Quilez, https://iquilezles.org/articles/voronoilines/), written anew for the cracks.
