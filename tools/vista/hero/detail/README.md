# The hero's upper body, made by hand

A sample for review: hood, scarf, shoulder cloth (two layers), cape (two layers), shoulder iron, clasp and mask on the rig the game has. The game itself is untouched. Legs, tabard, arms, sword and halo are still the old ones.

**See it:** `game/vista/assets/hero/detail/gpu-fight.html?enemy=bellwraith&place=shrine&tier=Medium`. Everything `gpu-fight.html` understands works here; `&hero=old` shows him as he was, `&enemy=serpent` takes him to the field.

## How it is made

Python with `numpy scipy pillow xatlas bpy==4.5.*`; for the `.mjs` files `HERO_MODULES` as in `../README.md`. `P` is any folder for the pieces, `O` one for the pictures.

| step | what |
|---|---|
| `python drape.py P dummy hood mantle over cowl cape tier` | cuts the cloth and drops it over him with Blender's cloth solver. In this order: scarf and upper layers lie on the ones before. 10 to 100 s a piece |
| `python forge.py P plates mask` | plates, rivets, strap, clasp and mask |
| `python build.py P O 2048` | presses creases into the wool, turns the hems in, sews on threads, gives every point its weight on his own bones, works out where light does not reach (`shape.py`), paints the pictures (`paint.py`). About 40 s, 20 s when only the paint changed |
| `node pack.mjs O 92` | `../../../../game/vista/assets/hero/hero.glb` + the new pieces - the old ones = `detail/hero.glb`. Thins the new meshes to 69,000 triangles without moving a surface by more than two millimetres |
| `node look.mjs <folder> marked front rear near-front face --hero old,new` | before and after in the real fight: same place, same gust, same breath |
| `node film.mjs out.mp4 --strip strip.jpg` | standing, sprint, turn, swing, as the game sees him and beside him |

Where to turn: `CREASE` and `THUMB` in `build.py` (depth of folds), `RENTS` in `drape.py` (tears in the hem), `tint` and `PATCH` in `paint.py` (shade of every layer, patches).

The game's camera sees four to five millimetres to a pixel. What carries there is folds a hand wide, a shade of its own for every layer and bright lips on dark iron; fine mottling only makes noise.

## Putting it into the game

1. In `js/hero.js`, the table of materials in the constructor (`hero_cloth:{...},hero_sleeves:{...}`), add three lines. The numbers are those of `detail/wear.js`:

       hero_weave:{doubleSided:true,snow:.20,porous:.45,film:.2,vary:.16,cloth:.35,foliage:0,bump:1.15,detail:{...wv,strength:.30,scale:K*7}},
       hero_cape:{doubleSided:true,snow:.20,hang:true,porous:.45,film:.2,vary:.16,cloth:.35,foliage:0,bump:1.15,detail:{...wv,strength:.30,scale:K*7}},
       hero_forged:{snow:.16,porous:0,film:0,vary:.12,bump:1.1}

   `cloth` matters: without it the wool throws back white light beside the torch and turns salmon.
2. Put `detail/hero.glb` in the place of `hero.glb`; `hero.json` stays. After every new run of `../build.mjs` run `pack.mjs` again, from the plain `hero.glb` (it looks for the old hood by place and colour, so it needs the old one).
3. Delete `game/vista/assets/hero/detail/`.

Clips, joints, sockets, `hero.json`, halo and sword are the same to the last number (`node ../same.mjs old.glb new.glb`).
