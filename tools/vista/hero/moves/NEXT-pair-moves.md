# Handover: the moves of both buttons together (Sten, 31 Dec 2026)

Half done. Do not merge before the "Next" list is through.

**Done and proven**
- Foot slide of torch, then dagger. Cause: not sword-footwork.js. fight.js (pose) treats more than 16 m/s as being set down elsewhere, and the dive of `dagger_cinder` came to 16.01 at 30 pictures a second. `hero-chain.js` now holds every leap at 15.5 and gives the rest to the next picture (`late_`). combo-check torch+dagger, 2,920 cases, and pistol+longsword, 1,460: no slide left. Two silent steps of torch+dagger remain, as before. The other pairings have not been run with it.

**Written, not proven**
- `game/vista/js/hero-pair.js` (called by hero-combo.js, so not with ?combo=0): crescent, bite, bursts, dust and shake for the pair moves, the riposte and the plain dagger and torch; whoever burns before him burns low while he strikes. An earlier, weaker setting ran in the shrine and the Court without errors, and was too weak in the double sword cut. The stronger numbers in the file now have NEVER been run.
- `game/vista/gpu/wgsl/pair-fire.wgsl`: the thrown fire no longer ends in the square edge of its box, and dies in wisps. Seen in the shrine and the Court, but its peak had become too weak; the numbers now in the file (torn later) have NEVER been run. This shader is used with ?combo=0 too: the picture there changes, the rules do not.
- `pair-set.mjs`, `pair-order.mjs`: films and strips of every pair move. `pair-film.mjs`, named in their comments, does not exist yet.

**What was seen before (shrine)**: caught blow good; brand, thrown fire and two torches strong, but the fire ended in a square edge and flames hid the sword; double cuts, riposte and dagger showed next to nothing at the hit. Before-strips: `A:/ProjectBlessed/tmp/sten/ps0` (the Court and crypt ones there struck nobody: a fault of the tool, fixed since; the crypt has not been filmed with the fix). An untouched copy of the game before this job: `A:/ProjectBlessed/tmp/sten/baseP`.

**No move on both buttons**: every pairing with a gun (gun with sword, dagger, torch or gun, either way round): each hand acts by itself. Two torches only have the general "Joint strike". The owner picks new ones.

**Next**
1. Junction `tools/vista/node_modules` to `A:/ProjectBlessed/tmp/vesna/nm/node_modules` (removed for the restart; take it away again at the end).
2. `pair-set.mjs <folder> dead mill shears gout_tl`, then `pack mill shears parry_sword`, three moves a run (more goes over the time limit). Compare with ps0 and tune `HEAVY`. Watch the thin pale ring the sword's crescent draws on the snow in Brand: the owner dislikes hoops.
3. All of PAIRS in shrine, Court and crypt (`lady`, use --crop .3), also --walk. Before-pictures of Court and crypt again from baseP.
4. A check of the pair moves broken off by roll and wound (combo-check.mjs has none), all combo-check pairings, off.mjs against baseP, combo-real, combo-boss, tools/vista/weapons/pairs.mjs, tools/check/check.mjs.
5. Before/after sheet and film, README rows.
