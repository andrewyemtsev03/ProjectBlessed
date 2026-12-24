# Equipment in the dark fantasy slice

A weapon keeps its own model, finish and attack across worlds. Origin tells you where it came from. There is no destination argument to the model builder or weapon selection. A future first-person controller should attach the same mesh to the new hand rig and translate camera input to an aim direction. Bloodletter still swings, and Blue Shift still fires.

## Inspecting the full collection

In town, press Esc to pause. Choose The Armoury for all items, The Bestiary for monster models and animation previews, or Controls for bindings and settings. Esc backs out one level at a time. Resume returns to play. Only monsters marked In town are active encounters. I still opens equipment. For the standalone view, serve the repository root with `python -m http.server 8124` and open [the Armoury](http://localhost:8124/tools/arsenal.html). Search by name or type, filter by world or availability, and select any item to rotate or zoom. Shift-drag pans the view. Previous and Next follow the filtered list.

The Armoury reads all 12 weapons and three passive relics from `game/js/items/equipment.js`. It adds eight gallery designs from `designs.js` and the 12 Drowned Parish pieces from `gothic.js`. Playable entries take precedence over gallery entries with the same ID, so Black Iris and Eventide each appear once. The new Dark Fantasy models are exclusive to the viewer.

## Bloodletter

Tap or hold left click for a two-handed cleave, rising cut and overhead slam. Each swing spends 3 life once on contact for 45% more damage, storing one drop up to three. At 3 life or less the combo still works without the cost, bonus or new drops. Vessel uses ward instead.

Right-click, press E or tap Rupture to tear a 6.5 metre line through enemies. The line deals 2.95 times base damage and stops at walls. A hit restores 3 life per stored drop and empties the counter. Missing leaves the counter intact. Rupture has a 2.6 second cooldown from the instant of release. Switching weapons clears stored drops.

## Killing blows

The killing attack sets the direction of the fall. Sweeps follow the tangent at each enemy, with a small outward push. Thrusts, overheads and Rupture drive forward. A shotgun uses the combined direction of the pellets that connected with each enemy. Weapon kills freeze the live pose on contact. The body spins around its centre and rebounds from walls and the ground, skipping the scripted collapse. Flight continues through hit-stop and off camera. The first landing triggers the existing kill reward once. Reset clears the body and motion.

Serve the game on port 8123 and run `python tools/tests/impact.py` to exercise each weapon and Rupture against both enemy types.

## Playing in Bell Square

Press **I** or click **Items** while free to move. All combat-ready weapons are available to try in this prototype, including those from worlds whose maps and loot tables do not exist yet. Choose an icon, drag to inspect the model and press **Equip weapon**. Close with I or Escape. Aim with the mouse and use left click or J. With click-to-move enabled, hold Shift to shoot at empty ground. Touch uses the closest target. Right-click or press E to use a weapon secondary attack when shown. Level rewards now arrive automatically.

| Origin | Item | Attack |
|---|---|---|
| Dark Fantasy | Penitent | Original longsword |
| Dark Fantasy | Bloodletter | Build drops with Cleave and reclaim them with Rupture |
| Dark Fantasy | Vesper | Heal on first contact with a longer reach |
| Dark Fantasy | Widow’s Thread | Double every fifth attack |
| Japanese | Red Camellia | Fast, short katana cuts |
| Japanese | First Sun | Slower, long-reaching tachi cuts |
| Japanese | Heron | Stronger return cut |
| Cosmic | Eventide | Broad sweep, rising return, full-circle finish |
| Art Nouveau | Black Iris | Thrust, rising cut and piercing lunge |
| Retro | Blue Shift | Long-range railgun that pierces targets until it meets a wall |
| Retro | Undertow | Pressure shotgun with five pellets that can converge on one target |
| Retro | Daybreak | Rapid-fire solar carbine |

## Eventide

Equip the scythe under Cosmic. Tap left click for each swing, hold left click or J to repeat, or tap Reap on touch. Reap sweeps across the front. The rising return swings the other way. Total Eclipse hits all around the player for 2.4× base damage. Each swing checks walls and damages each target once. Dodge with Space to break the chain.

The scythe and rapier share the input buffer, movement and melee clock in `fencing.js`. Eventide has its own two-hand poses, blade trail and hit effects in `eventide.js`.

## Black Iris

Equip the rapier under Art Nouveau. Aim with the mouse. Tap left click for each move, or hold left click or J to repeat. Touch uses the Fence button. The three diamonds under the rapier show progress. Each move takes a new aim direction. Three quick clicks can queue both follow-ups during the first thrust. A dodge takes priority over the queued attacks.

The first thrust has a narrow hit area. The rising cut reaches across the front of the player. The last move drives through a line of targets for double base damage and opens a seven-petal flower on contact. Obstacles block the blade. At base attack speed, waiting over 0.72 seconds after impact resets the sequence. Dodging, getting interrupted and changing weapon also reset it.

The fencing poses are sampled in `irisPose.js` from the same attack clock that triggers contact in `fencing.js`. If you retime a hit, match its full-extension key and the trail timing in `irisFX.js`. The cut samples the physical blade each frame. The straight strokes follow the point and clip at obstructions.

## Blue Shift

Aim with the mouse while moving with WASD. The guide and the actual shot share a ray and stop at the same wall. A gold sight means a damageable target is on that line. Tap to fire immediately or hold left click or J to repeat. The ring and action bar show recharge. A tap in the last 160 ms queues the next shot. Space cancels the firing pose into a dodge while the cooldown continues.

The railgun has 18 m of reach and a 0.62 s firing interval. In one shot, consecutive targets take 82, 98, 115, then 131 base damage before passives and critical hits. The bonus caps at +60%. Breakable props do not consume a bonus step.

## Integration

- **Equipment** stores the primary ID and fifth-attack counter in the existing save at equipment and progression checkpoints. The three relics unlock at levels 2, 3 and 4 and gain a stack every three levels up to three. Levels stand in for drops during testing. The current town respawn keeps equipment.
- **Combat** uses the selected weapon’s attack. The existing sword path handles the melee arc. Firearms cast rays against the same world obstructions as spells. They group pellets by target before applying damage, critical hits, on-hit effects and kill credit. The town controller owns the input and the character pose.
- **Presentation** uses the same cached geometry for inspection and combat. Hero equips the model with an appropriate grip and updates its shadow and silhouette. If the world bootstrap changes, retain the cabinet binding, I shortcut and gear field in scene.js.
- **Future transitions** should preserve the equipment instance, counters and active cooldowns. When a second world exists, test carrying the same weapon in both directions with the same model, materials and attack.

Serve game/ on port 8123 and run `python tools/tests/items.py` with Playwright installed. Set CHROME to the browser executable if necessary.
