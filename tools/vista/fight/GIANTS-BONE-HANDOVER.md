# Giant's Bone: handover (Agent 155, 31 December 2026)

## Done and proven
- All nine weapons work as giants. Sheet and film of today's looks: `giantbone-all.jpg` and `giantbone-all.mp4` in the Director's media folder. The sheet was looked at; the film was played through (35.9 s, no error).
- The real Mjolnir: its own iron, the fitted proportions (`grow.fit` in `gpu/bone-wear.js`: `made`), glowing channels when charged. Seen; `bone-arms.mjs dead --part real --only mjolnir` and `bone-first.mjs mjolnir` pass.
- Trails: longsword, dagger, Mjolnir and Thorn-iron are threads of blown snow and dust (`gale` in `gpu/wgsl/edge.wgsl`, `WAKE` in `js/relic-bone.js`), no sheet. The giant scythe's trail has Death's frayed ends (`reaps` in `js/relic-bone.js`). Torch and Widow's Hook keep their fire.
- First Q: the arms load while the place loads when the bone is worn, or in the bag with `?demo=1` (`js/inventory-fight.js`: `back`). `bone-ready.mjs demo` and `worn` pass: they grow in the next picture. Taken up in the middle of a fight, or put on from the bag outside the demo, it still loads then.

## Proven after the merge of main (da222f09)
- `edge.wgsl` was joined by hand with main's `iron` trail. `gale` is taken when `own.r<0`, `iron` when `own.r>0` and `own.b<-.5`. It compiles; giant longsword, giant Thorn-iron and normal Thorn-iron were looked at, each has its own trail.
- The Ember step is drawn by `gpu/ember-step.js`, not by `edge.wgsl`. Looked at: he steps 2.7 m and 4.1 m, the way burns. Against the brink at (9.4, 3) he has no room and stays put; take another place for pictures.
- Passed: `bone-first.mjs` longsword, mjolnir, harvester, widowhook; `inventory.mjs page --part after` and `--part next`; `bone-load.mjs cold`.

## Not measured
- Frame rate since the trails changed.
