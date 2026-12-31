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
New: js/unique/harvester.js (moves, wiring), harvester-rules.js (hits, numbers), harvester-spirit.js (figure, pose), harvester-wisps.js (the streaks he sheds), harvester-fx.js (the fire of the swing, bursts, smoke, sparks), assets/harvester/, assets/ui/items/harvester.*, a rules test under tools/vista/weapons/harvester/.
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

## NOW: only his scythe, in shadow (the owner's choice, 31 December: "just make the big scythe in shadow")
No body at all. What was written below about hood, skull, bank and figure is history; the noise, the chessboard, the streaks' order and `rect` still hold.
- harvest-death.wgsl `shape`: haft and blade in the plane of the swing, 1 = from the hero to its point (HOOK, HEAD also in harvester-spirit.js: `along`). Black, a thin violet edge, a veil of shadow behind it. harvest-now.wgsl: what the shaders know. harvest-over.wgsl: laid over the finished picture (world.clear), with the ground dark under the sweep.
- harvester-spirit.js: `pose` reckons the blade of the rules as before, `stands` what is seen of it. path.mjs proves the blade's way unchanged.
- harvester-wisps.js: 45 streaks off the blade, 36 up from the ground into it while it gathers. harvester.js `drinks`: lanterns dip near it, dust is drawn up. No violet lamp under the sun (it was pink on the sand).
### State, 31 December: finished
- Seen in stills and film in the shrine and the Court: all three blows, the held turn, blows toward the eye. On the final files: test.mjs all good, exact.mjs PASS, path.mjs: the blade of the rules goes its old way (2 mm apart at most, at the start only).
- Speed, on a quiet card (pairs.mjs: every held full turn has a stretch without the scythe beside it, and a stretch counts only if other programs took under 3 % of the card; shrine, 2560x1440, three runs of five turns each, old and new by turns). Medium: 113, 113, 111 pictures a second in the turn (before this look 99, 105, 108; no scythe on screen 119 to 126). High: 81, 93, 83 (before 66, 68, 81; no scythe 99 to 113). Another browser at 20 to 40 % of the card pulls the same turn down to 53 to 60: that made the low numbers measured earlier.
- Rolling with it (`eased` in harvester.js): the shared solver for two arms does not come to an end in a roll and gave another answer in each picture (elbows half a metre). Now both arms are reckoned outright while he rolls and for CALM seconds after. Joints jump 34 m/s at most (rolls.mjs, was 88). Standing, going, turning and blows are the same to the last figure.
- `lamp` in harvester-fx.js gives no light by day (it made the sand pink). `stands` keeps the bend of the blade clear of the real ground (`rim`); only what is seen, not the rules.
- assets/harvester/skull.bin is removed: nothing loaded it. skull-far.py makes it again from skull.glb. To play a version older than this look, bake it first.

## Death as a spirit of living smoke (the owner's choice, 30 December: smoke alone)
There is no switch any more. Order of drawing: ground bank and body into a picture of their own at the picture's inner size (`stand` in harvester-fx.js), that laid over the scene, then the streaks, then the fire of the swing.
- harvest-noise.wgsl: the noise all of it is cut from, 128 cubed, worked out once at load. Heaps, small heaps, ropes (rounded backs, sharp creases), a smooth one.
- harvest-death.wgsl: a ray walks through his shape on every pixel. `shape` is the figure (hood, mantle, robe, sleeves, claws, skull), `dense` cuts strands out of it that run down him and along his arms. Violet outline: `haze`. Fire in the creases: `vein`. Eyes and maw: `burns`. `fp` is the bank on the ground.
- harvester-wisps.js, harvest-wisp.wgsl: 81 streaks that leave him all the time and are then carried by the air. While he comes and goes their roots run from and to the hero's three blades.
- `neck`: when his arms go up his hood rises above them, or they would hide his face.
- His face is a carved skull: how far each place is from skull.glb, baked by `skull-far.py` into assets/harvester/skull.bin and cut by the same ray (`skull`, `face`). Ash lit by the cold sky, the hood's smoke rolls over its edges, only sockets and throat burn. His jaw drops as he strikes.
- From behind: pointed cowl, a cape over the shoulders, a spine of smoke that parts into two tails.
- harvest-front.wgsl: depth with him in it, so that the dust of the fight goes behind him (`fx.draw` is wrapped in harvester-fx.js).
- Clouds of dust and snow (`behind()` in harvester-fx.js): the fight's, and those the air of the place throws up (court-air.js, sundial.js, snow.js), get a twin shader that is only as thick as the scythe and its wake leave room for; a bright puff on the black looked like a hole. The twin is cut from their shader by its line `@fragment fn fPuff(o:…)->@location(0) vec4f{`: change that line and test.mjs says so.
- Where the hero is, is `F.uSubj`. `F.uDraft` is the draught: in the shrine and the Court it stays at the middle of the place, and there it once cut a disc out of him.
- Parked, loaded by nothing: assets/harvester/skull.glb (Tripo Nexus v2.0, model 01a2c734-6801-79b4-bdf1-95b6913c316d, made by skull.mjs). The old cloth body (death.glb) is gone; its joints are kept as numbers in harvester-spirit.js.
- `portrait.mjs`: him standing, from the game's camera and near.
- What keeps him cheap: his body is marched on every other pixel, like a chessboard (`at`, `way`), and harvest-front.wgsl fills the gaps from the neighbours of the same depth. The card moves the streaks (harvest-move.wgsl) and puts them in order, far to near (harvest-order.wgsl); the script only says where they start. His pictures and shaders are made when the scythe is taken up (`ahead`, `room`), not at the first blow.
- Made cheaper on 31 December, not to be seen. `arm` and `grip` give only a bound from afar; from .05 on the ray took that bound for smoke and walked slowly through a wide empty shell round his arms and hands (now `AFAR`). Hood and cape are only worked out where they can matter. The bank asks its noise only below `tallest`. The streaks are ordered in blocks of eight, streaks hidden by him stop before their noise, his picture is laid over only where he can be (`rect`). `harvest body`: Medium 1.00 to 1.26 ms > .75 to .90, High 1.22 to 1.60 > .89 to 1.14; `harvest order` .10 > .05 to .08. Stills: design/harvester/faster-high.jpg, faster-medium.jpg.
- Tried and not worth it: one thick ray first for every 8 by 8 pixels (costs .09, saves .06); two samples for one look at the form (.02); first all rays search, then all shade (twice as slow: 2.04 ms); depth and body in two passes (nothing).
- What else grows while he stands there is not his: snow kicked up, the fallen bodies with their shadows (script .45 + .2 ms, shadows .1), the hero's light. Tools: passes.mjs (every pass with and without him, OVERLAY= for another version), lab.mjs (versions of his shader in one page, time and difference), exact.mjs (order of the streaks and `rect` must be exact), script.mjs (what the script spends).
- `still.mjs`: the same seeded moments again and again, to lay two versions side by side (`GAME=<other game folder>`). `rate.mjs`: pictures a second with him there, the first blow, script and card time; refuses to measure on a busy card.
