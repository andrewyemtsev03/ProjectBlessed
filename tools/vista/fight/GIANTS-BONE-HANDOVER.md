# Giant's Bone: handover (Agent 155, 31 December 2026, before the restart)

## Done and proven (before the last merge of main)
- All nine weapons work as giants. Sheet and film of today's looks: `giantbone-all.jpg` and `giantbone-all.mp4` in the Director's media folder. The sheet was looked at; this version of the film was joined but not played through.
- The real Mjolnir: its own iron, the fitted proportions (`grow.fit` in `gpu/bone-wear.js`: `made`), glowing channels when charged. Seen; `bone-arms.mjs dead --part real --only mjolnir` and `bone-first.mjs mjolnir` pass.
- Trails: longsword, dagger, Mjolnir and Thorn-iron are threads of blown snow and dust (`gale` in `gpu/wgsl/edge.wgsl`, `WAKE` in `js/relic-bone.js`), no sheet. The giant scythe's trail has Death's frayed ends (`reaps` in `js/relic-bone.js`). Torch and Widow's Hook keep their fire.
- First Q: the arms load while the place loads when the bone is worn, or in the bag with `?demo=1` (`js/inventory-fight.js`: `back`). `bone-ready.mjs demo` and `worn` pass: they grow in the next picture. Taken up in the middle of a fight, or put on from the bag outside the demo, it still loads then.

## Not proven
- `edge.wgsl` was joined by hand with main's new `iron` branch (Ember step). `gale` is taken when `own.r<0`, `iron` when `own.r>0` and `own.b<-.5`, so neither can catch the other. NOT compiled or looked at since: no test was allowed any more. A shader error there would take every blade's trail with it.
- `inventory.mjs page --part after` and `--part next` (just split in two): result lost with the session. The part before the split passed all it reached and ran out of time at its last page load.
- `bone-first.mjs harvester widowhook` after the trail change: never got a free card.
- Frame rate: not measured since the trails changed.

## Next step
1. `node tools/vista/fight/bone-first.mjs longsword mjolnir` (says at once if `edge.wgsl` does not compile), then `bone-first.mjs harvester` and `widowhook`.
2. `inventory.mjs page --part after`, then `--part next`.
3. Look at one giant longsword blow and one Ember step.
