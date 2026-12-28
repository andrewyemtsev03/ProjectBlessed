# Credits: the two-headed serpent

`serpent.glb` is written by the scripts in `tools/vista/serpent/`.

| What | Licence | Source |
|---|---|---|
| The ice head with its neck (`ice_head`) | the studio's own | sculpted with Tripo in the studio's account from pictures painted with ChatGPT after `design/approved/boss-serpent-real-whole-body.png` (`tools/vista/serpent/ref/`); thinned, given a tongue and painted by `head_shape.py`, `head_bake.py`, `shape.py`, `face.py` |
| The fire head with its neck (`fire_head`) | the studio's own | made with Tripo (v3.5, HD, PBR, light removed) in the studio's account, from pictures painted with ChatGPT after `design/approved/boss-serpent-two-heads.png`; stood straight, cut open at the jaw, baked and made lighter by `heads.py`, `bake_head.py` |
| Her hide (`hide`, `hide_mid`) | the studio's own | straight lengths of neck and body sculpted with Tripo from pictures painted with ChatGPT (`ref/`); peeled off, joined and shaped by `unroll.py`, `compose.py`, `shape.py` |
| The sheet her frost grows from | the studio's own | painted with ChatGPT (`ref/rime.png`), made to go on into itself by `rime.py` |
| The flesh of the ice mouth and the grain of the horn on her scales | the studio's own | painted with ChatGPT (`tools/vista/serpent/ref/gum.png`, `ref/horn.png`), laid onto the head by `face.py` |
| Masks for what glows, the fangs, the worn rims and the inside of the mouths | the studio's own | worked out in code (`maps.py`, `head_bake.py`) |
| The crest, her icicles, the ice on her teeth (`teeth.py`), how her lips draw back (`lips.py`), her forked tongue, her face and what it does, molten drool, eyes and lids, the soil and straw she lies in, how she moves, her surfaces, the frost and the cracks | the studio's own | written for this project |

Published techniques used: distance to the edge of a Voronoi cell (after Inigo Quilez, https://iquilezles.org/articles/voronoilines/), written anew for the cracks.
