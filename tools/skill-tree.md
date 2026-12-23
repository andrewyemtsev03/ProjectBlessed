# Skill rings

Press **P** to open the mixed tree. On small screens, open **Tree setup** to see the menus.

- Select a world for **Inner**, **Middle** or **Outer**. Each choice exchanges two bands, keeps all purchased positions, and recalculates their effects immediately. The order lasts for the current run.
- Choose **Full trees** to practice with any complete tree. Each gets 150 practice points and its own allocation during the run. Practice changes never affect combat or the saved build. **Back to this run** restores the mixed tree.
- The diamond beside a menu visits the next world notable. Search for `world notable` to highlight all 18. A dormant diamond still connects its neighbours. The totals panel only adds its bonuses in the matching world.
- **All rings** fits the graph to the screen. Select the centre emblem to zoom in.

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

`game/tree/tree.json` owns positions, edges, base stat values and the original Dark Fantasy clusters. In `game/js/tree-worlds.js`, `buildTrees` constructs three complete catalogues. Each school defines its own minor stat cycles, major rewards and capstones. The 18 stable world-specific positions have independent skills in each catalogue. `weave` selects the source node from the catalogue assigned to its third of the radius. Keep these IDs in place if editing the graph.

`game/js/tree-art.js` defines the centre emblems, labels, flat ring colours and node shapes. Keep the areas behind paths quiet. Retro uses clipped neon squares, Dark Fantasy uses gold medallions and stars, and Japanese uses blossoms and vermilion seals. Purchased paths have a bright core and purchased nodes get a second outline across all three styles.

Run `node --test tools/tests/tree-worlds.mjs` from the repository root. With the game served on port 8123, run `python tools/tests/treeorders.py` to check order swaps, practice isolation, reload and respawn. Set `CHROME_PATH` if needed. The existing browser tests in `tools/tests/treetest.py` and `tools/tests/treeui.py` exercise rendering and input.
