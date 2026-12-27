# Credits: the two-headed serpent

`serpent.glb` is written by the scripts in `tools/vista/serpent/`.

| What | Licence | Source |
|---|---|---|
| The two heads with their necks (`ice_head`, `fire_head`) | the studio's own | made with Tripo (v3.5, HD, PBR, light removed) in the studio's account, from pictures painted with ChatGPT after `design/approved/boss-serpent-two-heads.png`; stood straight, cut open at the jaw, baked and made lighter by `bake_head.py` |
| The two scales every plate of her body is a copy of, and their sheet (`scales`) | the studio's own | made with Tripo from pictures painted with ChatGPT; made lighter and baked by `scales.py`, `maps.py` |
| Masks for what glows, the eyes and the inside of the mouths | the studio's own | worked out in code (`bake_head.py`) |
| Her armour, the hide beneath it, her icicles (`js/serpent-body.js`), how she moves, her surfaces, the cracks in the burning scales | the studio's own | written for this project |

Published techniques used: distance to the edge of a Voronoi cell (after Inigo Quilez, https://iquilezles.org/articles/voronoilines/), written anew for the cracks.
