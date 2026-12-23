# Skill rings

Press **P** and choose **All rings** to see the entire graph. Select a world repeatedly to visit its six diamond notables. Search for `world notable` to highlight all 18. A dormant diamond still connects its neighbours. The totals panel only adds its bonuses in the matching world.

## Connecting the expedition

The scene exposes `game.tree`. While the town is the only map, it defaults to Dark Fantasy combat and the existing respawn callback starts a fresh tree. When the world manager owns respawns, replace that one fallback call with the actual run seed and inner-to-outer ring order.

```js
game.tree.startRun(runSeed, ['retro', 'dark', 'ink']);
game.tree.setWorld('retro');
```

- Call `startRun` once per new expedition. It clears allocations and practice points, retaining points earned from the current character level. If the run manager resets levels, set the level first.
- The order can also contain objects with a `worldId`. The tree ignores unrelated worlds. Without three distinct recognised IDs it selects a permutation from the seed.
- On every boundary crossing call `setWorld(id)` before combat. Changing `game.worldId` directly is also picked up on the next passive update. Use `sanctuary` to suspend all local notables. The other recognised IDs are `japanese`, `darkFantasy` and `dark-fantasy`.
- On reload, restore the current world without calling `startRun`. The existing save keeps node IDs. Its companion key `blessed.save.1.rings` keeps the seed and order. A new game ignores an orphaned companion key.
- Combat controllers should consume the shared `Passives` methods. Conditional damage uses `inc(target)`, with the roll timer starting at 3 seconds. Strafe Drive reads horizontal speed from `game.vel`. Blood Tithe uses the sword hit path.

## Editing and testing

`game/tree/tree.json` owns positions, edges, base stat values and the original Dark Fantasy clusters. `game/js/tree-worlds.js` owns the world definitions, alternative stat mappings and the 18 stable socket IDs. Keep those IDs in place if editing the graph.

Run `node --test tools/tests/tree-worlds.mjs` from the repository root. The existing browser tests in `tools/tests/treetest.py` and `tools/tests/treeui.py` exercise rendering and input.
