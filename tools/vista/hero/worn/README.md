# Armour on the hero

The iron set: one piece for each of the five slots of the belt. How it gets onto him, and how the next set would.

| step | what | writes |
|---|---|---|
| `items/*.png`, `ref/*.png` | item pictures (ChatGPT, after the approved ones in `design/approved/items`; proposals, not yet approved) and the pictures the sculptor saw. `ref/set-front.png` is the aim: him in the whole set | |
| Tripo | each `ref/<piece>.png` to one sculpt (table below) | `<SOURCE>/<piece>.glb`, not in the repository (119 MB) |
| `SOURCE=.. node 1_take.mjs W` | thins the sculpts, pictures at 2048 | `W/<piece>_*` |
| `python 2_fit.py W --look out.jpg` | sets them on his bones, weights, and which of his old clothes each takes the place of | `W/worn_<slot>.npz`, `W/hide.json` |
| `python 3_pack.py W` | | `game/vista/assets/hero/worn/` |
| `ITEMS_FROM=tools/vista/hero/worn/items/ node tools/vista/ui/items.mjs iron_helm ..` | the pictures of the belt | `game/vista/assets/ui/items/iron_*` |

In the game: `js/armour.js` (what there is, the rules, the save), `js/hero-worn.js` (his body, the belt). Python needs numpy, scipy, pillow; the scripts for node need `tools/vista/node_modules`.

**After any change of `hero.glb` run 2 and 3 again.** `worn.json` holds numbers of its corners. If they do not match, the game shows no armour and says so in the console.

## How it bends

Helm: stiff on the head. Breastplate: hips, belly, ribs and chest with short seams between. Shoulders: from half shoulder, half arm at the top to all arm at the lowest lame. Gauntlets: cuff with the forearm, fist with the hand. Leg plates: thigh above the knee, a lame with the shin. Boots: shaft, foot, toes. Nothing is simulated: tabard, scarf and cape are his own and swing as before.

What lies under the iron is not drawn: a whole piece of cloth shrinks to a point, cloth that is only partly covered is drawn in to its edge.

## What he came in

His own clothes are pieces too (`own` in `js/armour.js`), one for each slot: Carrion Hood, Half-Buried Jerkin, Gravedigger's Gloves, Mourning Rags, Dead Man's Boots. They have a picture and a card and no model: they are what `hero.glb` shows when nothing is hidden. A new game and every old save have them on wherever no iron is worn, and a slot is never empty: iron that is taken off changes places with his own piece, his own comes off only for another. Scarf, cape, tabard, belts and lantern belong to no slot and always stay.

## Where plates meet

`node poses.mjs out.json` writes his bones through strokes, a walk and a roll. The shoulder plates were set by that: as far out as keeps them off helm and scarf when the arm goes up, the weight spread over the whole plate so that the lames keep their shape.

## Triangles

helm 8,998, cuirass 17,998 (breast 7,998, two shoulders), gauntlets 14,000, leg plates 9,996, boots 12,996: 63,988 for the set. He himself has about 155,000.

## Tripo

HD v3.5-20261108, one picture each, detailed geometry, 4K pictures. Six generations and six exports; the service names no price.

| piece | task | model |
|---|---|---|
| helm | 01a2c597-c305-7eaf-8ae8-0bbaf7bce48e | 01a2c599-c50c-7d29-b48f-416727c80889 |
| torso | 01a2c597-cee8-783d-9f5e-3738e177606c | 01a2c599-bdb9-7d0a-9287-62a62c88dd57 |
| pauldron | 01a2c597-d2f1-757c-abce-6581c4491999 | 01a2c599-fb6c-7658-8dd6-51e392bbd4c2 |
| fist | 01a2c597-d76b-7647-be1a-18817903db0a | 01a2c599-3ded-71fe-8014-ab34fd26e213 |
| leg | 01a2c597-de94-759d-883b-b4685ac574cd | 01a2c599-c5ee-74e3-b515-77025f6b17b5 |
| boot | 01a2c597-e546-731f-9d84-5b3de693492f | 01a2c599-77bd-7a1f-923d-3dcb3f876148 |

## Tests

`rules.mjs` (no browser), `page.mjs` (mouse, belt, body, reload), `stills.mjs`, `film.mjs`.
