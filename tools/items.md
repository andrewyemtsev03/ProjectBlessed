# Equipment in the dark fantasy slice

Press **I** or click **Items** while free to move. Select a weapon and drag to turn it. The dark fantasy form is playable. The other tabs show how the same item might look in future worlds. Relics are automatic and gain a copy every three levels, up to three copies each.

| Identity | Dark fantasy | Japanese study | Retro study | Rule to preserve |
|---|---|---|---|---|
| Bloodletter | Greatsword | Crimson katana | Pressure shotgun | Pay life once per connecting attack for a heavier hit |
| Vesper | Sunblade | Sunburst tachi | Solar carbine | Trade damage for reach and healing on contact |
| Widow’s Thread | Twin needle | Split katana | Paired railgun | Count attacks across swaps and double every fifth one |

The current game can test a persistent loadout without changing the world. The live combat entry points are Game.strike and Game.slain. Hero already drives the sword, its shadow, the occlusion silhouette and the trail from the right hand. The tree recalculates its own totals from scratch, so item state must stay outside those totals.

Keep three boundaries.

- **Expedition** owns stable item IDs and stack counts. The current save stores the primary ID and the fifth-attack counter at equipment and progression checkpoints. Levels stand in for drops while the loot system is undecided. The current town respawn keeps equipment. A future expedition reset should create a fresh loadout and leave Sanctuary unlocks separate.
- **Combat** resolves the effect once per appropriate event. Bloodletter pays once on first contact per attack, even through a crowd. A shooter should group all pellets under one attack and scale the price by the weapon's fire interval. Health spent is a cost, so it cannot trigger retaliation. The input controller never charges the player.
- **Presentation** maps IDs to a form for each world. Keep the split red vein and toothed spine on Bloodletter when its greatsword becomes a shotgun. Carry Vesper’s broken sun into a focusing lens and the twin points of Widow’s Thread into paired rails. On a world change, load the incoming form before releasing the outgoing one. Carry the same equipment state and any unfinished attack across the boundary.

The largest design risk is triggering effects too often as attack rates and crowd sizes change. Compare life spent, effective healing, damage and effect counts per minute in matched fights in both world orders before expanding the roster. Test one target and a crowd, including a transition mid-attack. Delay any engine migration until the second controller demonstrates what the two actually share.

## Integration

Keep game/js/items/equipment.js independent of Three.js. The models and shaders live in forge.js and metal.js. The cabinet owns its own preview renderer, created on first open. If the world bootstrap changes, retain the cabinet binding, the I shortcut and the gear field in the existing save in scene.js. The combat hooks in game.js and passives.js use the equipment rules independently of any purchased skills. The model swap in hero.js keeps the original skeleton, trail sampling and shadow pass.

To check the slice, serve game/ on port 8123 and run `python tools/tests/items.py` with Playwright installed. Set the CHROME environment variable to your browser executable if necessary.
