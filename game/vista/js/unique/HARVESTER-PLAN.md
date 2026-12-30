# Chaos Harvester: plan (id `harvester`)
Status: PLAN. Nothing below is built until it is ticked.

Owner: a scythe whose attacks summon a big Death who strikes as well; he reaches far wider than the hero. Pictures: design/approved/weapon-chaos-harvester-{look,death,steps}.png. Death is SMALLER than painted: 2.5 to 3 times the hero.

## Moves (both hands full, no other weapon has them)
| Click | Hero | Death | Hero dmg / reach | Death dmg / reach |
|---|---|---|---|---|
| left 1 | wide sweep right to left | the same sweep, about 0.12 s later | small / about 2.4 m | larger / about 7 m, 200 degrees |
| left 2 | back sweep | back sweep, he stays formed | same | same |
| left 3 | overhead reap | blade comes down in a long lane | more | the most of the chain, lane about 8 m |
| right (hold to charge) | full spin | full circle, fire ring, shake | heavy | biggest, about 8 m all round |

Two separate hits per attack, each with its own damage. First numbers are to be tuned against weapons.json. Crowds: Death at least 65% of the damage. Bosses are struck once by each.
Death: smoke leaves the blades (wind-up), he forms behind and above the hero, strikes, holds about 0.6 s waiting for the next click, streams back into the blades.

## How it is built
- Scythe: Tripo HD from the weapon inset cut out of the look picture; reduced and textures packed to assets/harvester/scythe.glb.
- Death: a skinned figure, not a picture. Tripo for skull, hood, shroud and arms; own small skeleton (spine, head, two arms by IK to the haft), so his hands stay on the scythe; the shroud is thinned to smoke below the waist in the shader. He holds the same scythe model, spectral.
- Colours: CHAOS / chaosColours() of js/maw-fx.js only.
- Sounds `harvest-*`: wind, cloth, iron, stone. Never musical.

## Files
New: js/unique/harvester.js (moves, wiring), harvester-rules.js (hits, numbers), harvester-death.js (figure, pose), harvester-fx.js (smoke, trail, wake), assets/harvester/, assets/ui/items/harvester.*, a rules test under tools/vista/weapons/harvester/.
Shared, a few lines each: js/unique/arsenal.js (being reworked by the Widow's Hook agent: keep to a line), js/item-rarity.js, js/item-cards.js, assets/ui/items/index.js, gpu/CREDITS.md.
Preview: gpu-fight.html?enemy=dead&arsenal=1&hold=harvester

## Tripo log
Each submitted ONCE, HD v3.5, detailed geometry, 4K texture, PBR, delight. Do not submit again: look the task up (tripo_get_model_task).
- Scythe, from design/harvester/scythe-ref.png: key harvester-scythe-a1, task 01a2c656-2a59-703f-a074-f0975f1fb206
- Death, from design/harvester/death-ref.png: key harvester-death-a1, task 01a2c656-2f38-758e-ae49-5bb12096b4b7

## Where this stopped (30 Dec 2026, about 16:47)
Built: nothing playable. Exists: this plan, the two reference pictures in design/harvester/, two Tripo jobs submitted (their results not yet seen).

Next, in order:
1. tripo_get_model_task on both task ids above; when finished, tripo_export_model (glb, 4096), tripo_get_model_export, save at once outside C:.
2. Reduce them the way tools/vista/weapons/tripo/README.md does (plain.mjs, thin.mjs, bake.py). Scythe: grip at the origin, haft along +Y. Write game/vista/assets/harvester/scythe.glb.
3. Holding it, read in the code but not tried: ITEMS entry in the style of `thornblade` (js/held.js: two:true, left:.20), added at run time as arsenal.js does for the hook; a weapon with hands:'two' in recruit() fills both hands by itself (weapons.js: TwoHands.take).
4. &hold=<id> (js/hero-moves.js:155) equips only what lies in the bag, and only where that file runs: the harvester has to be put into the bag first (inventory-fight.js:92 gives the torch that way).
5. For the FIRST look only, the thorn_1, thorn_2, thorn_3 clips can carry the hero; the finished weapon needs clips of its own.
6. Death's hit: weapons.js reaches() and TwoHands.blast() already give area hits with their own damage.
7. Send harvester-first.jpg before polishing.

Both Tripo jobs have since SUCCEEDED (not yet viewed, exported or downloaded), so step 1 starts at the export:
- Scythe: model 01a2c657-2de5-7e24-98aa-01dc3a17ebaf
- Death: model 01a2c657-9a80-76bd-af3b-ae04e09bf975
