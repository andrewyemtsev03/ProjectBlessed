# Skill cluster layouts

The table in `shapes.cjs` maps cluster indices in `game/tree/tree.json` to three
outlines, in Retro, Dark Fantasy and Japanese order. Check the effects of the
minor and major skills in all three catalogues before choosing a shape. Omitted
indices keep the original branches. Clusters spanning ring boundaries stay
simple so that changing the ring order never splits a silhouette.

An outline lists vertices in local tree units. The optional last argument
sets an interior reward position. The compiler walks the outline in both
directions from the inward road, tries a loop, branch or bridge, and checks
clearance. A corner between two skills bends the link without costing a point.
The katana in Fast Hands enters at vertex 8, the blade tip, from junction 28.

From the repository root, run these commands after editing a design or changing
the source graph. The game reads the generated file directly.

```sh
node tools/tree/clusters/build.cjs
node --test tools/tests/tree-clusters.mjs tools/tests/tree-worlds.mjs
```

Commit the generated `game/tree/cluster-layouts.json` with its source. The ordered
edge list must match across all runs and practice trees. The renderer rebuilds
positions and bends on a ring swap while pathfinding keeps that edge list.
If the graph changes between releases, the normal save loader keeps purchased
skills connected to the origin and returns points for disconnected ones.
