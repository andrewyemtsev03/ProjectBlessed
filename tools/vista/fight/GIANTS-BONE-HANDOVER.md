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

### Done and proven on ba28b34c (main was merged in afterwards as 8ec90385: only check.mjs ran on that)
- Seen in stills from the game camera, standing and walking: longsword right, dagger left, Mjolnir. The pound (longsword) and hook (dagger) were seen from wind-up to landing, before the last change of the wrist's thickness only.
- `bone-arms.mjs dead --part bare1`, `bare2`, `bare3` pass. `check.mjs` passes.

### Half done
- `bare4`: started, its browser was closed from outside while the page loaded. No result (it passed on the code before this turn).
- `giantbone-fist.jpg` and `giantbone-fist.mp4` in the media folder still show the OLD look.

### Not run on this code
- `bone-arms.mjs` bare4, `--part bare --only fategun`, 1/3 to 3/3, real, power1 to power5; `bone-first.mjs`; `bone-ready.mjs` demo and worn; `inventory.mjs page` parts; `bone-load.mjs cold`.
- Never looked at with this look: torch, pistol, Fate gun, Cinder Maw left, Severance both ways, longsword left, dagger right.
- Frame rate: unmeasured since the trails changed, nor with the second arm.

### Exact next step
`node tools/vista/fight/bone-arms.mjs dead --part bare4`, then the list above one by one, then the new sheet and film, then the frame rate under the BENCH flag.
