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
(none yet)
