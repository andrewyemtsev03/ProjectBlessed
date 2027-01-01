# Chaos Harvester: plan (id `harvester`)
Status: BUILT and playable (30 Dec 2026): `gpu-fight.html?enemy=dead&arsenal=1&hold=harvester`. The numbers are in `harvester.js` (REAP, ENTRY), not here. The right button winds up by itself for .7 s; it is not held.

Owner: a scythe whose attacks summon a big Death who strikes as well; he reaches far wider than the hero. Pictures: design/approved/weapon-chaos-harvester-{look,death,steps}.png. Death is SMALLER than painted: 2.5 to 3 times the hero.

## Moves (both hands full, no other weapon has them)
| Click | Hero | Death | Hero dmg / reach | Death dmg / reach |
|---|---|---|---|---|
| left 1 | wide sweep right to left | the same sweep, in the same moment | small / about 2.4 m | larger / about 7 m, 200 degrees |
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
New: js/unique/harvester.js (moves, wiring), harvester-rules.js (hits, numbers), harvester-spirit.js (figure, pose), harvester-fx.js (the fire of the swing, bursts, smoke, sparks), assets/harvester/, assets/ui/items/harvester.*, a rules test under tools/vista/weapons/harvester/.
Shared, a few lines each: js/unique/arsenal.js (being reworked by the Widow's Hook agent: keep to a line), js/item-rarity.js, js/item-cards.js, assets/ui/items/index.js, gpu/CREDITS.md.
Preview: gpu-fight.html?enemy=dead&arsenal=1&hold=harvester

## Tripo log
Each submitted ONCE, HD v3.5, detailed geometry, 4K texture, PBR, delight. Do not submit again: look the task up (tripo_get_model_task).
- Scythe, from design/harvester/scythe-ref.png: key harvester-scythe-a1, task 01a2c656-2a59-703f-a074-f0975f1fb206
- Death, from design/harvester/death-ref.png: key harvester-death-a1, task 01a2c656-2f38-758e-ae49-5bb12096b4b7

## Tools (tools/vista/weapons/harvester/)
`test.mjs` the rules in the real fight (`without`: nothing of it without the flag); `look.mjs`, `film.mjs` pictures from the game camera; `clips.mjs` the hero's four moves; `sounds.py` the sounds; `bake.py`, `finish.mjs` the models.

## The polish (after the owner's first play)
- Death rises BEHIND the hero, never between him and the eye (`place` in harvester-spirit.js), out of a pool of smoke; whatever of him or of the smoke would cover the hero is thinned out. Black shroud, lilac edges, pale skull and arms. 5.3 m tall, his scythe 4.5 times the hero's.
- Right button held: he waits from .64 s into the blow, full after 1.1 s more: Death 1.27 times as large, 1.35 times the reach, 1.6 times the damage (`MORE`). A roll calls it off.
- Nothing burns on the ground (owner, 30 December: "i dont want this after burner"). The purple is in the swing: harvest-arc.wgsl marches the Cinder Maw's fire through the way of both blades (life .24 s the hero, .36 s Death, on half the pixels), harvester-fx.js throws the gun's own burst (maw-blast.wgsl) and sparks where a blow hits. Hit-stop .095 s, .15 s for the two big ones.
- Death goes as soon as his blade has cut: LEAVES .08 s + GOES .40 s (was .55 + .80, counted from the end of the whole attack). test.mjs times it; cost.mjs asks the card.
- Carrying: on the right shoulder, both fists before his breast, the blades hanging behind and to his right. The body of stand, walk, run and sprint is the hero's own (moves.json, laid over his two_ clips while he holds it); where the haft lies is asked of his shoulder itself in every picture (harvester.js: bears), so his leaning and turning never drive it through his neck. It rides on his steps, hangs back when he starts, swings up when he stops, and goes round with him (at most .10 rad behind).
- Struck, or breathing the Still Heart: it stays on the shoulder. Rolling: crosswise before his belly. Before the chest: stood on its foot in the snow, blades up (stands).
- The left fist slides: .42 m from the right one borne, .50 m in a blow. Each blow (tools/vista/weapons/harvester/clips.mjs) is driven from the hips: wound up low, hips first, then breast, then blades, and out through the follow-through back to the shoulder. Damage, timings, reach and steps are the ones they were.
- Looking at it: tools/vista/weapons/harvester/carry.mjs plays it with real keys and measures how near the iron comes to head, trunk, legs, cape and ground; poses.mjs draws those pictures in a bright room.
- `boss.mjs <enemy>`: Death against a boss in its real fight. `look.mjs --hold s`, `film.mjs` plan `r@.4~1.75` keep the button down.

## NOW: his own scythe grown large (the owner, 1 January 2027: "my small scythe is facing one direction and big scythe is facing another")
Nobody is seen, only the scythe. What is seen is also what strikes (the owner, 1 January 2027: "Yes, land it with the blade"):
- WHOM IT STRIKES: the steel as it is drawn (`D.steel`: places on haft and blades; `lead`: the foremost or hindmost of it at a distance). `reaps` in harvester.js: whoever lies between where it was in the last picture and where it is now, at his own distance from the hero, each in the picture it reaches him. `falls` and `cleaves`: the third blow strikes each when the iron is down to his head (1.3 m at the most over the ground), the rest of its lane when it lies; the burst of the ground then. Reach, arcs and damage are the ones they were. There is no delay any more: `lag`, `keep`, `blade` and path.mjs are gone.
- WHAT IS SEEN (`great`): the very mesh of the scythe in his hands, grown about the grip until it reaches as far as the rules (`grows` in harvester.js), without delay. It used to be drawn where the rules have it: at swing speed that is up to half a circle behind, so its edge pointed the other way. orient.mjs compares the two in every picture of every move (fails above 5 degrees) and looks that the iron is in whoever is struck, in that very picture. Only the ground may lift it, 3.4 degrees at the most (`TILT`).
- harvest-great.wgsl: black iron lit by sun, sky and lanterns, two layers of chaos fire in its depth, a ground edge that burns; the shapes between two pictures before it, thinner and thinner (the blur of speed). assets/harvester/great.bin is the flat map of its blades (how far from the edge, how deep the carving), baked by great.mjs from scythe.glb: bake again if the scythe changes.
- harvest-arc.wgsl: the wake. Behind the steel it parts into the ways of the three blades; gone after .32 s. The third blow has none: the ground answers it (`falls`).
- harvest-scar.wgsl: three scratches where the points go through sand or snow, gone in .9 s. harvest-over.wgsl: lays it over the scene, its shadow under the sun. harvest-front.wgsl: depth with it in it, so that dust goes behind.
- By day and by night the same fire needs other strengths: `D.day`, `A.n.z`.
- Gone: the streaks (harvester-wisps.js and its shaders), the marched figure, lab.mjs, shade.mjs.
- Rolling with it (`eased` in harvester.js): the shared solver for two arms does not come to an end in a roll and gave another answer in each picture (elbows half a metre). Now both arms are reckoned outright while he rolls and for CALM seconds after. Joints jump 34 m/s at most (rolls.mjs, was 88). Standing, going, turning and blows are the same to the last figure.
- `lamp` in harvester-fx.js gives no light by day (it made the sand pink). `stands` keeps the bend of the blade clear of the real ground (`rim`); only what is seen, not the rules.
### Still true from before
- harvest-noise.wgsl: the noise all of it is cut from, 128 cubed, worked out once at load. Heaps, small heaps, ropes (rounded backs, sharp creases), a smooth one.
- Clouds of dust and snow (`behind()` in harvester-fx.js): the fight's, and those the air of the place throws up (court-air.js, sundial.js, snow.js), get a twin shader that is only as thick as the scythe and its wake leave room for; a bright puff on the black looked like a hole. The twin is cut from their shader by its line `@fragment fn fPuff(o:…)->@location(0) vec4f{`: change that line and test.mjs says so.
- Where the hero is, is `F.uSubj`. `F.uDraft` is the draught: in the shrine and the Court it stays at the middle of the place, and there it once cut a disc out of him.
- Parked, loaded by nothing: assets/harvester/skull.glb (Tripo Nexus v2.0, model 01a2c734-6801-79b4-bdf1-95b6913c316d, made by skull.mjs). The old cloth body (death.glb) is gone; its joints are kept as numbers in harvester-spirit.js.
- `still.mjs`: the same seeded moments again and again, to lay two versions side by side (`GAME=<other game folder>`). `rate.mjs`: pictures a second with him there, the first blow, script and card time; refuses to measure on a busy card.

### Handover, 1 January 2027
- Done: the fix of the direction and the new look. They are one piece of work (the fix is that the real mesh is drawn instead of the old shadow shape) and can only be merged together.
- Checked on the change of the hits: orient.mjs, test.mjs, check.mjs, a film by day and at night (the held turn with the cursor sweeping: he is 1.7 degrees behind it at the most).
- The hit: stop from js/hit-stop.js (.08, a kill +.02), once for a whole swing, whether his own scythe or the great one comes first; the sound of the cut in the same picture, several in one picture .035 s apart.
- The first blow of the great one comes .07 to .2 s before his own small one lands: it swings wider and its points run ahead.
- Not measured: frame cost.

Looked at by day on the beach, the Court and the sun arena (Agent 153, 1 January 2027): the grown blades read alike in all three (bevels, violet fire, bright edge). Nothing of the scythe was changed.
