# Chaos Harvester: plan (id `harvester`)
Status: BUILT and playable (30 Dec 2026): `gpu-fight.html?enemy=dead&arsenal=1&hold=harvester`. The numbers are in `harvester.js` (REAP, ENTRY), not here. The right button winds up by itself for .7 s; it is not held.

Owner: a scythe whose attacks summon a big Death who strikes as well; he reaches far wider than the hero. Pictures: design/approved/weapon-chaos-harvester-{look,death,steps}.png. Death is SMALLER than painted: 2.5 to 3 times the hero.

## Moves (both hands full, no other weapon has them)
| Click | Hero | Death | Hero dmg / reach | Death dmg / reach |
|---|---|---|---|---|
| left 1 | wide sweep right to left | the same sweep, about 0.12 s later | small / about 2.4 m | larger / about 7 m, 200 degrees |
| left 2 | back sweep | back sweep, called back while he fades | same | same |
| left 3 | overhead reap | blade comes down in a long lane | more | the most of the chain, lane about 8 m |
| right (hold to charge) | full spin | full circle, shake | heavy | biggest, about 8 m all round |

Two separate hits per attack, each with its own damage. First numbers are to be tuned against weapons.json. Crowds: Death at least 65% of the damage. Bosses are struck once by each.
Death: smoke leaves the blades (wind-up), he forms behind and above the hero, strikes, holds about 0.6 s waiting for the next click, streams back into the blades.

## How it is built
- Scythe: Tripo HD from the weapon inset cut out of the look picture; reduced and textures packed to assets/harvester/scythe.glb.
- Death: a skinned figure, not a picture. Tripo for skull, hood, shroud and arms; own small skeleton (spine, head, two arms by IK to the haft), so his hands stay on the scythe; the shroud is thinned to smoke below the waist in the shader. He holds the same scythe model, spectral.
- Colours: CHAOS / chaosColours() of js/maw-fx.js only.
- Sounds `harvest-*`: wind, cloth, iron, stone. Never musical.

## Files
New: js/unique/harvester.js (moves, wiring), harvester-rules.js (hits, numbers), harvester-death.js (figure, pose), harvester-fx.js (the fire of the swing, bursts, smoke, sparks), assets/harvester/, assets/ui/items/harvester.*, a rules test under tools/vista/weapons/harvester/.
Shared, a few lines each: js/unique/arsenal.js (being reworked by the Widow's Hook agent: keep to a line), js/item-rarity.js, js/item-cards.js, assets/ui/items/index.js, gpu/CREDITS.md.
Preview: gpu-fight.html?enemy=dead&arsenal=1&hold=harvester

## Tripo log
Each submitted ONCE, HD v3.5, detailed geometry, 4K texture, PBR, delight. Do not submit again: look the task up (tripo_get_model_task).
- Scythe, from design/harvester/scythe-ref.png: key harvester-scythe-a1, task 01a2c656-2a59-703f-a074-f0975f1fb206
- Death, from design/harvester/death-ref.png: key harvester-death-a1, task 01a2c656-2f38-758e-ae49-5bb12096b4b7

## Tools (tools/vista/weapons/harvester/)
`test.mjs` the rules in the real fight (`without`: nothing of it without the flag); `look.mjs`, `film.mjs` pictures from the game camera; `clips.mjs` the hero's four moves; `sounds.py` the sounds; `bake.py`, `finish.mjs` the models.

## The polish (after the owner's first play)
- Death rises BEHIND the hero, never between him and the eye (`place` in harvester-death.js), out of a pool of smoke; whatever of him or of the smoke would cover the hero is thinned out. Black shroud, lilac edges, pale skull and arms. 5.3 m tall, his scythe 4.5 times the hero's.
- Right button held: he waits from .64 s into the blow, full after 1.1 s more: Death 1.27 times as large, 1.35 times the reach, 1.6 times the damage (`MORE`). A roll calls it off.
- Nothing burns on the ground (owner, 30 December: "i dont want this after burner"). The purple is in the swing: harvest-arc.wgsl marches the Cinder Maw's fire through the way of both blades (life .24 s the hero, .36 s Death, on half the pixels), harvester-fx.js throws the gun's own burst (maw-blast.wgsl) and sparks where a blow hits. Hit-stop .095 s, .15 s for the two big ones.
- Death goes as soon as his blade has cut: LEAVES .08 s + GOES .40 s (was .55 + .80, counted from the end of the whole attack). test.mjs times it; cost.mjs asks the card.
- Carrying: own stand, walk, run and sprint over the shoulder, in moves.json, laid over the hero's two_ clips while he holds it.
- `boss.mjs <enemy>`: Death against a boss in its real fight. `look.mjs --hold s`, `film.mjs` plan `r@.4~1.75` keep the button down.

## Parked: Death as a spirit of living smoke (not in the game yet)
The owner wants him so (30 December): only smoke, bones as an option. It is unfinished and kept whole in commit 4b3b4cac: harvest-death.wgsl, harvester-death.js, harvester-fx.js, harvester.js, skull.glb, portrait.mjs, skull.mjs. To take it up: `git checkout 4b3b4cac -- <those files>`. A smoke alone, B with skull and hands of bone (`&death=bones`).
Next step: look at the last tuning (denser robe, less of it hidden at the hero, empty air skipped), which nobody has seen yet, from the game camera in the first left blow; then ask cost.mjs on a free card; then the tests.
