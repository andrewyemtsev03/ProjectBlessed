# Cinder Maw (`pistol`)

Everything here follows `design/approved/weapon-cinder-maw.png`. No 3D service was used.

| File | |
|---|---|
| `shape.py` | the gun itself, written in the pixels of the painting: bell and barrel, plates, spine, ribs, claws, guard, handle. One side is built, the other is its mirror |
| `paint.py` | takes the painting apart by material and evens out its painted lamp; colour and small relief for every point. Where the painter could not look it lays on `materials.png` (painted for this with ChatGPT: bone, iron, plates, hide) |
| `bake.py` | thins it, unwraps it, bakes the pictures, slims the handle for his fist, stands it in the frame of the hand, writes `pistol.glb` |
| `raster.py` | draws triangles, for the two above |
| `look.mjs` | the model beside the painting and from all round (hidden browser) |
| `game.mjs` | in his hand in the real place, at the distance of the game (hidden browser) |
| `art.mjs` | card and both icons, cut out of the painting |

Python 3.12 with numpy, scipy, scikit-image, numba, pillow, xatlas, fast-simplification. `T` is any scratch folder. The first `shape.py` finds out which material the painter shows where (`T/ids.png`), the second cuts the relief with it: after a change of shape run it twice.

    python shape.py T && python shape.py T && python bake.py T game/vista/assets/weapons/pistol.glb
    node art.mjs

Metres; the middle of the wound handle is the origin, the bore +X, the top +Y; empty `muzzle` at the mouth, `extras.radius` inside. Going up, the handle leans 29 degrees forward of +Y. Materials `maw_body` and `maw_veins` (the red, with an emissive picture of its own).
