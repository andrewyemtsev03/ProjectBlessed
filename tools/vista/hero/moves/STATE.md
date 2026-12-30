# Combos, where the work stands (30 Dec 2026, Sten)

Step 1 (sword and gun, both orders, with finishers), second design after the owner's "a whole new move for gun like jumping and then blasting":

- `gun_drop` (sword, then gun): leaps over them and fires straight down. `sword_rend` finishes it: low run, point ploughing, torn up through them.
- `sword_wheel` (gun, then sword): now off the ground, once round in the air. `gun_maw` finishes it, unchanged.
- Keyed by weapon type (`TYPES`, `typeOf` in `game/vista/js/hero-chain.js`); colours by element (`ELEMENTS`, `C.elementOf`). `gun_cross` and `sword_fell` are gone from the game, in git history.

Left for step 1, in this order:
1. `combo-check.mjs` over all 16 pairings, then `rules`, `scattergun`, `pairs`, `combo-real.mjs` (also `--off`), `combo-boss.mjs`, `weapons/test.mjs`, `walk-play.mjs`, `off.mjs` against main, `check.mjs`. The last full run was cut off; earlier passes were of the first design.
2. README.md here still describes the first design in "Chains of three".
3. New film and sheet: `combo-look.mjs <folder> longsword+pistol --film --size 1600x900 --rate 5`, and `--plain`. Those in the media folder show the first design.

After that: step 2 (all other pairings), then the Thorn-iron finishing pass (parked outside the repository in tmp/sten/parked-thorn, see its NOTE.txt).
