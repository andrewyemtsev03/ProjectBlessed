# Equipment in the dark fantasy slice

The current game can test a persistent loadout without changing the renderer or the world. The live combat entry points are Game.strike and Game.slain. Hero already drives the sword, its shadow, the occlusion silhouette and the trail from the right hand. The tree recalculates its own totals from scratch, so item state must stay outside those totals.

Keep three boundaries.

- **Expedition** owns stable item IDs and stack counts. Only the selected primary and relic choices need saving in this slice. Levels stand in for drops while the loot system is undecided. The current town respawn keeps equipment. A future expedition reset should create a fresh loadout and leave Sanctuary unlocks separate.
- **Combat** resolves the effect once per appropriate event. Bloodletter pays once on first contact per attack, even through a crowd. A shooter should group all pellets under one attack and scale the price by the weapon's fire interval. Health spent is a cost, so it cannot trigger retaliation. The input controller never charges the player.
- **Presentation** maps IDs to a form for each world. Keep the split red vein and toothed spine on Bloodletter when its greatsword becomes a shotgun. Carry Vesper’s broken sun into a focusing lens and the twin points of Widow’s Thread into paired rails. On a world change, load the incoming form before releasing the outgoing one. Carry the same equipment state and any unfinished attack across the boundary.

The largest design risk is triggering effects too often as attack rates and crowd sizes change. Compare life spent, effective healing, damage and effect counts per minute in matched fights in both world orders before expanding the roster. Test one target and a crowd, including a transition mid-attack. Delay any engine migration until the second controller demonstrates what the two actually share.
