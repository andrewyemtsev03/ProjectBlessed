# The hero, made by hand

A sample for review: all of him on the rig the game has. Hood, scarf, shoulder cloth, cape, shoulder iron, clasp and mask were approved first; now jerkin, sleeves, gloves, bracers, belts, lantern, tabard, coat, skirts, breeches and boots are of the same make, and the cape hangs in broader folds. Only his sword is still the old one. The game itself is untouched.

**See it:** `game/vista/assets/hero/detail/gpu-fight.html?enemy=bellwraith&place=shrine&tier=Medium`. Everything `gpu-fight.html` understands works here, and besides:

| in the address | who stands there |
|---|---|
| nothing | he as he is now: `detail/hero.glb` |
| `hero=accepted` | the approved upper body over the old legs, point for point: `detail/hero-accepted.glb` |
| `hero=old` | he as the game has him |
| `torch=off` | without the torch, for the field: `enemy=serpent&torch=off` |

None of the three wears the broken halo or its lights: the page runs the game's own `js/hero.js`, which leaves out a mesh called `hero_halo` unless it is asked for (`o.halo===true`) and makes no lights for it. The new file does not even contain that mesh, so it cannot come back; the joint `halo` is there.

## How it is made

Python with `numpy scipy pillow xatlas bpy==4.5.*`; for the `.mjs` files `HERO_MODULES` as in `../README.md`. `P` is any folder for the pieces, `O` one for the pictures.

| step | what |
|---|---|
| `python drape.py P dummy hood mantle over cowl cape tier` | upper cloth: cut, then dropped over him with Blender's cloth solver. In this order, scarf and upper layers lie on the ones before. 10 to 100 s a piece |
| `python forge.py P plates mask` | plates, rivets, strap, clasp and mask |
| `python tailor.py P jerkin sleeve_l sleeve_r breech_l breech_r shaft_l shaft_r` | the cloth below: too much stuff for the body in it, so that it buckles where he bends; the boots' shafts are stiff leather with air in them, which `slouch` then lets sink down on the ankle in folds (`slouch_l slouch_r` do only that again). These may run beside one another |
| `python tailor.py P skirt`, then `coat`, `scarlet`, `tabard` | what hangs from the belt, every layer over the one before |
| `python cobbler.py P feet gloves cuffs harness lantern` | boots, gloves closed round the grip (the same for sword, torch and Thorn-iron), bracers, belts with buckles, pouch, lantern. Needs what `tailor.py` made |
| `python build.py P O 2048` | presses creases, turns hems in, sews on threads, gives every point its weight on his own bones (`shape.py`, `below.py`), works out where light does not reach (`shade.py`), paints (`paint.py`). About 60 s |
| `node pack.mjs O 92` | the base `../../../../game/vista/assets/hero/hero.glb` + the new pieces - the old body = `detail/hero.glb` |
| `node look.mjs <folder> marked front rear near-front --hero old,accepted,new [--foe serpent --torch off]` | side by side in the real fight: same place, same gust, same breath |
| `node film.mjs out.mp4 --strip strip.jpg [--only sprint,swing,roll]` | standing, sprint, strike, roll, turning, as the game sees him and beside him |
| `DIRECTOR_BENCHMARK=1 node time.mjs` | what he costs, one after the other |

`build.py` makes only the upper body when `P` has no pieces from `tailor.py` (so the approved one was made).

Where to turn: `CREASE` and `THUMB` in `build.py` (depth of folds), `RENTS` in `drape.py` (tears), `T` in `linen()` and `TI` in `saddler()` in `paint.py` (shade of every layer of cloth and leather), `wear.js` (how it takes light and snow).

The game's camera sees four to five millimetres to a pixel. What carries there is folds a hand wide, a shade of its own for every layer and bright lips on dark iron; fine mottling only makes noise.

**Beside the torch** red wool goes pale, because so much light bleaches on the film, and what little green and blue is in the dye bleaches with it. Hence no water on the wool (`film:0`), all of it rough (`rough:1.2`), less green and blue in the red (`tint`), and gloves and bracers half as light as the other leather. Measured on twelve pictures of a sprint with the flame right against the cape: twice as much of it stays deep red (12 % instead of 7 %), the pale part is hardly smaller (15 % instead of 16 %). A cape dyed black still shows the flame there, and a cloth that mirrors nothing at flat angles (tried in light.wgsl, not kept) looks the same: the rest is the torch's own strength at arm's length and the haze round it, not his materials.

## Putting it into the game

1. In `js/hero.js`, the table of materials in the constructor (`hero_cloth:{...},hero_sleeves:{...}`), add five lines. The numbers are those of `detail/wear.js`:

       hero_weave:{doubleSided:true,snow:.20,porous:.45,film:0,rough:1.2,tint:[.86,.42,.42],vary:.16,cloth:.35,foliage:0,bump:1.15,detail:{...wv,strength:.30,scale:K*7}},
       hero_cape:{doubleSided:true,snow:.20,hang:true,porous:.45,film:0,rough:1.2,tint:[.86,.42,.42],vary:.16,cloth:.35,foliage:0,bump:1.15,detail:{...wv,strength:.30,scale:K*7}},
       hero_forged:{snow:.16,porous:0,film:0,vary:.12,bump:1.1},
       hero_linen:{doubleSided:true,snow:.16,hang:true,porous:.45,film:0,rough:1.2,vary:.16,cloth:.35,foliage:0,bump:1.15,detail:{...wv,strength:.30,scale:K*7}},
       hero_leather:{snow:.14,hang:true,porous:.25,film:.25,vary:.12,bump:1.1}

   `hero_cloth` stays in the table: the panes of the lantern carry that name, so the glow every place sets for it (`place.hero`) goes on working.
2. Keep the present `hero.glb` as the base (say `tools/vista/hero/src/hero-base.glb`, and let `pack.mjs` read it from there), then put `detail/hero.glb` in its place. `hero.json` stays. After every new run of `../build.mjs` (new clips) run `pack.mjs` again on that new base: it takes the old body out by itself, so it needs the plain one.
3. Delete `game/vista/assets/hero/detail/`.

What is the same to the last number: 84 joints with their names, parents, rest and bind pose, the joint `halo` on the head, all 197 clips, `hero.json`, the sword (`node ../same.mjs old.glb new.glb`). What is not there any more: the meshes `hero_sleeves` and `hero_halo` and the old body; nothing in `game/` asks for the first two by name except the line in js/hero.js that hides the halo, and that one asks whether it is there.
