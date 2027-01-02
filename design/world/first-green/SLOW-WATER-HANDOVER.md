# The Slow Water (piece 17): where it stands, 2 January 2027

Files: `game/vista/js/wild/dress/slow-water.js` (the stretch), `js/slow-house.js` and `gpu/slow-paint.js` (the house), a line in `gpu/wild/places.js`, two views (`harvest`, `watcher`) in `js/wild/eye.js`, and `deeps` in `js/wild/soil.js` (holes in the bed of a wide shallow water: the opposite of `shoals`).

## Built
- **Part 1, metres 440 to 612:** finished and handed over.
- **Part 2, the reed harvest**, round `[611, 1980]`: rows of bundles, the wall of standing reed, stubble, the Mantis's ground (`reed_mantis`, 12 m; its empty place in the first row is about `[601.6, 1985]`). Looks right.
- **Part 2, the Watcher's house**, round `[640, 2216]`: lake, three floors, gangway, seat with plumb line, masks whose eyes open one after the other, ring of masks on poles. Looks right. Nobody has walked up the gangway yet.

## Half done
1. **The lake is two kinds of water with a hard line between them.** `stream.js` `flow` gives the distance to the bank, and `gpu/wgsl/wild-sea.wgsl` line 76 (`abs(rl.z)>30.`) drops the marsh water where that is over 30 m. The clear kind in the middle is the better one. Idea: a `clear:true` on that bank, so that `flow` leaves the stream out; then make the `deeps` about 1 m instead of 1.5 to 2, or they turn emerald.
2. **The drowned giant lies too deep: its face cannot be seen,** and the whole house is about that face. `HOUSE.giant` (`tilt`, `y`, `z`). Measure how far the face stands out of the model first (`guardian.glb` times 2.2), then raise it until the face is about 1.5 m over the water, the plinth under it. `HOUSE.brow` (the plumb bob) follows it.
3. The reeds in the lake, the slope (metres 780 to 910) and the lake's shore have hardly been looked at; white froth on the tufts in the lake.

## Next
- The three points above, one look, a keyboard walk up the gangway, `node tools/check/check.mjs`, stills.
- Swap the stand-in reeds for Agent 188's `reeds_*` (`assets/world/green/reeds.js`, `bed` and `bank`) once they are in `kit.js`. They do not stop him: the lanes hold because the water under the reeds is deeper than he wades; the wall at the harvest holds by its `thicket` line.
- **Part 3, metres 1090 to 2110:** not begun. Plan: a bridge of boats over the main river (metres 1205 to 1235), fish weirs in the basin near `[305, 2207]`, the west arm at about metre 1600, then the climb into the jungle.
