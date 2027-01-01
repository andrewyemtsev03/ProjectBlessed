# Credits: the Lost Shore

Everything here is written by the scripts in `tools/vista/shore/`.

| What | Licence | Source |
|---|---|---|
| The lie of the land, sea floor, tracks, where everything stands (`land.bin`, `anchors.json`, `plants.json`, `things.json`), shells, pebbles, weed and driftwood on the sand (`bits.json`), the sand blown up against bones and boulders (`drifts.bin`) | the studio's own | drawn by hand as numbers (`plan.mjs`, `plants.mjs`, `things.mjs`, `bits.mjs`) after `design/approved/place-lost-shore.png` |
| Temple gate, shut door, stair, plinth, horned-dinosaur statue, cycad trunk with its cone, beach boulder (`gate` `door` `stair` `plinth` `statue` `trunk` `rock` `.glb`) | the studio's own | sculpted with Tripo (7 generations, listed in `tools/vista/shore/TRIPO.md`) from pictures painted with ChatGPT (`make_image`), then cleaned, thinned and fitted together by `props/thin.mjs` and `props/fit.mjs` |
| Rib cage and skull, dead fish, driftwood, cliff, rock shelf, rock spur, arch, fallen giant, foot of an old tree, egg (`ribs` `skull` `fish` `wrack` `cliff` `shelf` `spur` `arch` `giant` `oldtree` `egg` `.glb`) | the studio's own | the same way (12 generations, same list; one of them a nest that is no longer used) |
| Empty egg shells (`shell.glb`) | the studio's own | cut out of `egg.glb` by `props/shell.mjs`, no generation of their own |
| The nesting ground: the great nest of rotting fern, the older one that is torn open, the bones of the old mother, the egg thief, the hatchling in its egg (`mound` `torn` `mother` `thief` `hatchling` `.glb`) | the studio's own | the same way (5 generations, same list) |
| The Tyrant's last kill, the dead tree it scores, six loose bones (`kill` `scored` `bones` `.glb`) | the studio's own | the same way (3 generations, same list) |
| The headland: its flat top, the rock with the tide pools, the stack with the nests, a heaved-up slab (`table` `pools` `rook` `slab` `.glb`) | the studio's own | the same way (4 generations, same list) |
| The sea cave: the hewn gateway, the wall the waves have hollowed, the rockfall (`gateway` `hollow` `rockfall` `.glb`) | the studio's own | the same way (3 generations, same list) |
| The hall of the sea cave: the head of the great stair, the carved stone before the passage, the man with the shell, the great beast, the bowl of the lamp (`stairhead` `lampstone` `hallman` `hallbeast` `halllamp` `.glb`) | the studio's own | the same way (5 generations, same list); the lamp's chains, oil and flame are drawn by the game itself |
| The rock of the fern glade, over which its stream falls (`grotto.glb`) | the studio's own | the same way (1 generation, same list), its moss toned down by `props/moss.py` |
| The flooded stair behind the arrival cove: its carved mouth, the fallen lintel, the flight of steps with its cheek, the standing stone (`mouth` `lintel` `flight` `marker` `.glb`) | the studio's own | the same way (4 generations, same list) |
| Leaves: cycad frond, tree fern, sago frond, broad-leaved spray, umbrella leaf, horsetail (`leaf.avif`, `leafm.avif`) | the studio's own | painted with ChatGPT (`make_image`), relief worked out by `leaves.mjs` |
| Foam, light on the sea floor, cracks in dried mud, small waves (`foam.avif`, `swell.avif`) | the studio's own | calculated by `water.mjs` |
| Ripples in the sand (`ripple.avif`) | the studio's own | wind over sand, calculated by `ripples.mjs` |
| Sand 03, by Charlotte Baglioni (relief of the dry sand, in `relief.avif`) | CC0 1.0 | https://polyhaven.com/a/sand_03 |
| Dense Sand, by Dimitrios Savva (its grain, in `relief.avif`) | CC0 1.0 | https://polyhaven.com/a/dense_sand |
| Rock Pitted Mossy, by Dimitrios Savva, Rico Cilliers (cracks of the sea-worn rock, in `shelf.avif`, `shelfn.avif`) | CC0 1.0 | https://polyhaven.com/a/rock_pitted_mossy |
| Rock Boulder Dry, by Dimitrios Savva, Rico Cilliers (its stains, in the same) | CC0 1.0 | https://polyhaven.com/a/rock_boulder_dry |
| Mud Forest, by eye-candy.xyz (dark earth, in `humus.avif`, `humusn.avif`) | CC0 1.0 | https://polyhaven.com/a/mud_forest |
| Forest Ground 01, by Rob Tuytel (moss and twigs, in the same) | CC0 1.0 | https://polyhaven.com/a/forrest_ground_01 |
| Ganges River Pebbles, by Amal Kumar (bed of the river, `shingle.avif`, `shinglen.avif`) | CC0 1.0 | https://polyhaven.com/a/ganges_river_pebbles |
| Forest Leaves 03, by Rob Tuytel, Dimitrios Savva (ground under the trees, `litter.avif`, `littern.avif`) | CC0 1.0 | https://polyhaven.com/a/forest_leaves_03 |

CC0 needs no attribution; it is listed so that everybody knows where it came from.
