# The cart, its wheel and the scarecrow's cross, from Tripo

They replace parts inside `hay_cart.glb` (`cart`, `cart_wheel`) and `scarecrow_post.glb` (timbers and lashings of `post`). Everything loose is still the hand-made one from `near.mjs`, wind included. **`near.mjs hay_cart` or `scarecrow_post` writes the old ones back, and `place.mjs` the old places and blockers: run `build.mjs` after them.**

| | From | How | Triangles, pictures |
|---|---|---|---|
| cart body | `ref/cart-upright.jpg` | HD v3.5, detailed, PBR, delight. Model `01a2b686-6ac8-74fa-b140-f20ec0eadd80` | 33,936, 2048 `cart_wood` |
| cross | `ref/cross.jpg` | the same. Model `01a2b684-e682-71a0-b204-b6de7b95c517` | 14,986, 2048 `post_wood` |
| wheel | `ref/wheel.jpg` | v2.5, shape only (the credits had run out). Model `01a2b683-ac4a-7c06-aaf4-ebe797ffd828`. Surface: the field's own timber and iron, laid along the grain by `wheel.py`; back of the hub mirrored from the front | 9,798, 1024 `cart_wheel_wood` |

The pictures in `ref/` were painted with the studio's `make_image` after the two crops of the approved one. `ref/cart-over.jpg` was not used.

## Again

`HERO_MODULES`, Python and `plain.mjs`, `thin.mjs`, `sheet.mjs` as in `tools/vista/weapons/tripo/README.md`. OLD = folder with the two glbs as `near.mjs` makes them, W = a scratch folder.

```
node plain.mjs export.glb W/cart.glb                        the same for cross and wheel
python wheel.py W/wheel.glb <timber_*.png, iron_*.png> W/wheel-thick.glb
node thin.mjs W/cart.glb W/cart-low.glb 34000               cross 15000, wheel-thick 9800
python bake.py W/cart.glb W/cart-low.glb W/cart-bake 2048   cross 2048, wheel 1024
node build.mjs cart OLD/hay_cart.glb W                      node build.mjs post OLD/scarecrow_post.glb W
node check.mjs OLD                                          are the loose parts and their wind untouched
```

- `build.mjs` stands the parts up, writes the glbs and changes only the lines of these two props in `props.json` and `dressing.json`. It says whether anything reaches into the room the wheel sweeps: nothing does.
- Cart: `tip` how far it is rolled over (125 degrees), `nod` how much the shaft end is lifted, `TURN` its turn in the field.
- Cross: `lean`; the beam is sheared to the slope the rags were cut for (.33). What was wound on the old beam is carried over to the new, thicker one.
- `look.py` any model from six sides.

`shots/`: `cart.jpg`, `post.jpg` (approved, before, now; fire, game camera, plain light), `field.jpg`.
