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

## The empty hand (31 December, after 6ab774c)
Owner: with a one-handed weapon in only one hand the other should become giant muscle too. The empty arm did grow before, but hung limp and did nothing.
- Look: `bulky` in `gpu/bone-wear.js` makes a heavier arm out of the same model (thicker all along, fist 1.72 times as large and closed). It is held up before him between blows (`raises`, `guard`).
- Blows: `assets/hero/bone-fist.json`, made by `tools/vista/hero/bone-fist.mjs` (HERO_MODULES needed, 45 s); hero.glb is untouched. Pound and hook for either side, each out of whatever the blow before left.
- Rules (`js/relic-bone.js`: bare, armed, joins, close): the empty hand's button is the fist; the weapon's button brings it as the third blow when somebody is within 2.9 m; a gun's button brings it while the gun loads. Numbers: `weapons.json`, kinds.fist (84 to 108, times 0.6 beside a gun), blows.hook (x1) and blows.pound (x1.25, furrow to 3.2 m).
- Mjolnir: his free left is the heavy arm as well, but only for the look: both buttons are the hammer's.
- Tests: `bone-arms.mjs --part bare1` .. `bare4`, `--part bare --only fategun`, `--part power1` .. `power5` (damage a second, beside the same without the fist and with two weapons).

## The fist made readable (31 December, last turn)
Director: the fist was lost in snow, dust and motion.
- `gpu/bone-wear.js`: `BULK` (fist 1.72, thicker bellies, wrist and elbow), `GUARD` farther out and higher, `rolls(dt)` keeps the back of the hand up at rest and in blows (the camera looked into the open grip), lighter `dusk` paint, no glow.
- `js/relic-bone.js` `dusty`/`grit`, `weapons.json` blows.hook and pound `dust` 0.2: a fist throws far less dust, in a ring round itself, no spark light, thinner wake (`WAKE.fist` .4), and stands .12 s in the ground. Damage unchanged.

### Finished and proven (cdea2ad4, 31 December evening)
- `bone-arms.mjs dead`: bare1 to bare4, `--part bare --only fategun`, 1/3 to 3/3, real. `bone-ready.mjs` demo and worn. `bone-first.mjs` fist (new: longsword and the empty hand), longsword, dagger, torch, pistol, mjolnir, widowhook. `inventory.mjs page` field, bare, after, next; `gallery dead --straight --part worn`. `bone-load.mjs cold`. `check.mjs`.
- Trial merge with main (db2d7001, no conflict, played from a copy with FIGHT_GAME): bare1, bare3, 1/3, bone-first fist and longsword pass.
- Seen: all ten ways to hold one weapon for one hand, and Mjolnir, standing and striking. Media folder: `giantbone-fist.jpg`, `giantbone-fist.mp4` (79.9 s, played through).
- Cost, `bone-cost.mjs` (new; RTX 4070, 2560x1440 High, card at 0 to 3 % before): in the one row no other program disturbed 8.89 ms without the relic and 9.00 with it, standing; 8.80 and 9.06 striking. The other rows were disturbed by other browsers (8.8 to 15.4 ms) and say nothing about so small a difference.

### Not run again
- power1 to power5 after the fist's hit stop in the ground went from .05 to .12 s: damage numbers are the same, damage a second can only be a little lower. bone-first thornblade and harvester: untouched since they passed.
